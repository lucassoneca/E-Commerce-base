import { randomUUID } from 'crypto';
import * as request from 'supertest';
import { createTestApp, TestContext } from './helpers';

describe('Catálogo e administração', () => {
  let ctx: TestContext;

  beforeAll(async () => (ctx = await createTestApp()));
  afterAll(() => ctx.app.close());

  it('combina busca e categoria, sem diferenciar maiúsculas', async () => {
    const tag = randomUUID();
    const category = await ctx.prisma.category.create({ data: { name: tag, slug: tag } });
    const wanted = await ctx.createProduct({ name: `Teclado ${tag}`, categoryId: category.id });
    await ctx.createProduct({ name: `Mouse ${tag}`, categoryId: category.id });
    await ctx.createProduct({ name: `Teclado ${tag}` });

    const res = await request(ctx.http)
      .get('/api/products')
      .query({ search: `TECLADO ${tag.toUpperCase()}`, category: tag })
      .expect(200);

    expect(res.body.data.products.map((p: { id: string }) => p.id)).toEqual([wanted.id]);
  });

  it.each([
    ['999999', 100],
    ['-5', 12],
    ['abc', 12],
  ])('normaliza limit=%s para %i', async (limit, expected) => {
    const res = await request(ctx.http).get('/api/products').query({ limit }).expect(200);
    expect(res.body.data.pagination.limit).toBe(expected);
  });

  const adminRoutes: ['get' | 'post' | 'put' | 'patch' | 'delete', string][] = [
    ['get', '/api/admin/dashboard'],
    ['get', '/api/admin/audit-logs'],
    ['get', '/api/orders/admin/all'],
    ['patch', '/api/orders/admin/x/status'],
    ['post', '/api/products'],
    ['put', '/api/products/x'],
    ['delete', '/api/products/x'],
    ['post', '/api/products/categories'],
    ['put', '/api/tracking/orders/x'],
    ['post', '/api/tracking/orders/x/events'],
  ];

  it.each(adminRoutes)('%s %s: 401 sem login e 403 para cliente', async (method, url) => {
    const { auth } = await ctx.createUser();
    await request(ctx.http)[method](url).expect(401);
    await request(ctx.http)[method](url).set('Authorization', auth).expect(403);
  });

  it('permite o painel ao admin', async () => {
    const { auth } = await ctx.createUser('admin');
    await request(ctx.http).get('/api/admin/dashboard').set('Authorization', auth).expect(200);
  });
});
