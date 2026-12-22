import { randomUUID } from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import * as jsonwebtoken from 'jsonwebtoken';
import * as request from 'supertest';
import { createTestApp, TestContext } from './helpers';

describe('Autenticação', () => {
  let ctx: TestContext;
  const verifyIdToken = jest.spyOn(OAuth2Client.prototype, 'verifyIdToken') as jest.SpyInstance;

  const googleReturns = (payload: object) =>
    verifyIdToken.mockResolvedValue({ getPayload: () => payload });

  const googleLogin = (body: object) => request(ctx.http).post('/api/auth/google').send(body);

  beforeAll(async () => (ctx = await createTestApp()));
  afterEach(() => verifyIdToken.mockReset());
  afterAll(() => ctx.app.close());

  it('cadastra, autentica e nunca devolve a senha', async () => {
    const credentials = { email: `${randomUUID()}@teste.com`, password: 'Senha@123' };

    await request(ctx.http)
      .post('/api/auth/register')
      .send({ name: 'Maria', role: 'admin', ...credentials })
      .expect(201);
    const login = await request(ctx.http).post('/api/auth/login').send(credentials).expect(201);

    expect(login.body.data.user.role).toBe('customer');
    expect(JSON.stringify(login.body)).not.toContain('password');

    const me = await request(ctx.http)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.data.token}`)
      .expect(200);
    expect(me.body.data.user.email).toBe(credentials.email);
  });

  it('recusa token assinado com o segredo que esteve público no repositório', async () => {
    const { user } = await ctx.createUser('admin');
    const forged = jsonwebtoken.sign(
      { id: user.id },
      'nexus_super_secret_jwt_key_2026_production_grade_token_secure',
    );
    await request(ctx.http)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${forged}`)
      .expect(401);
  });

  describe('login com Google', () => {
    it('não aceita e-mail e googleId enviados pelo cliente', async () => {
      const { user } = await ctx.createUser('admin');
      const res = await googleLogin({ name: 'x', email: user.email, googleId: 'inventado' });

      expect(res.status).toBe(400);
      expect(res.body.data).toBeUndefined();
      expect(verifyIdToken).not.toHaveBeenCalled();
    });

    it('recusa token que o Google não valida', async () => {
      verifyIdToken.mockRejectedValue(new Error('assinatura inválida'));
      await googleLogin({ credential: 'forjado' }).expect(401);
    });

    it('recusa e-mail não verificado', async () => {
      googleReturns({ sub: randomUUID(), email: 'a@teste.com', email_verified: false });
      await googleLogin({ credential: 'token' }).expect(401);
    });

    it('não assume uma conta com senha que tenha o mesmo e-mail', async () => {
      const { user } = await ctx.createUser('admin');
      googleReturns({ sub: randomUUID(), email: user.email, email_verified: true });
      await googleLogin({ credential: 'token' }).expect(409);
    });

    it('cria a conta no primeiro acesso e a reutiliza no segundo', async () => {
      const profile = {
        sub: randomUUID(),
        email: `${randomUUID()}@gmail.com`,
        email_verified: true,
        name: 'Ana',
      };
      googleReturns(profile);
      const first = await googleLogin({ credential: 'token' }).expect(201);
      const second = await googleLogin({ credential: 'token' }).expect(201);

      expect(second.body.data.user.id).toBe(first.body.data.user.id);
      expect(first.body.data.user.role).toBe('customer');
      expect(verifyIdToken).toHaveBeenCalledWith({
        idToken: 'token',
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    });
  });

  it('só libera CORS para origens autorizadas', async () => {
    const allowed = await request(ctx.http)
      .get('/api/products')
      .set('Origin', 'https://loja.exemplo.com');
    const denied = await request(ctx.http)
      .get('/api/products')
      .set('Origin', 'https://site-malicioso.com');

    expect(allowed.headers['access-control-allow-origin']).toBe('https://loja.exemplo.com');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });

  // Último teste do arquivo: esgota o limite de login deste IP.
  it('bloqueia força bruta após 15 tentativas e audita as falhas', async () => {
    const email = `${randomUUID()}@teste.com`;
    const statuses: number[] = [];
    for (let i = 0; i < 16; i++) {
      const res = await request(ctx.http)
        .post('/api/auth/login')
        .send({ email, password: 'errada' });
      statuses.push(res.status);
    }

    expect(statuses[0]).toBe(401);
    expect(statuses.at(-1)).toBe(429);
    expect(await ctx.prisma.loginLog.count({ where: { email, status: 'failed' } })).toBeGreaterThan(0);
  });
});
