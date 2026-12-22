import * as request from 'supertest';
import { createTestApp, orderPayload, TestContext } from './helpers';

describe('Pedidos', () => {
  let ctx: TestContext;

  beforeAll(async () => (ctx = await createTestApp()));
  afterAll(() => ctx.app.close());

  const placeOrder = (auth: string, body: object) =>
    request(ctx.http).post('/api/orders').set('Authorization', auth).send(body);

  const stockOf = async (id: string) =>
    (await ctx.prisma.product.findUniqueOrThrow({ where: { id } })).stock;

  it('exige autenticação', () =>
    request(ctx.http).post('/api/orders').send(orderPayload([])).expect(401));

  it('calcula os valores no servidor e ignora preços enviados pelo cliente', async () => {
    const { auth } = await ctx.createUser();
    const product = await ctx.createProduct({ price: 19.9, stock: 5 });
    const items = [{ productId: product.id, quantity: 3, price: 0.01 }];

    const res = await placeOrder(auth, { ...orderPayload(items), totalAmount: 0.01 }).expect(201);

    expect(res.body.data.order).toMatchObject({
      subtotal: 59.7,
      shippingFee: 29.9,
      totalAmount: 89.6,
      paymentStatus: 'SIMULATED',
    });
    expect(await stockOf(product.id)).toBe(2);
  });

  it('dá frete grátis a partir de R$ 500', async () => {
    const { auth } = await ctx.createUser();
    const product = await ctx.createProduct({ price: 250 });
    const res = await placeOrder(
      auth,
      orderPayload([{ productId: product.id, quantity: 2 }]),
    ).expect(201);
    expect(res.body.data.order).toMatchObject({ shippingFee: 0, totalAmount: 500 });
  });

  it('soma linhas repetidas do mesmo produto antes de conferir o estoque', async () => {
    const { auth } = await ctx.createUser();
    const product = await ctx.createProduct({ stock: 3 });
    const line = { productId: product.id, quantity: 2 };

    await placeOrder(auth, orderPayload([line, line])).expect(400);
    expect(await stockOf(product.id)).toBe(3);
  });

  it.each([0, -1, 1.5])('recusa quantidade %p', async (quantity) => {
    const { auth } = await ctx.createUser();
    const product = await ctx.createProduct();
    await placeOrder(auth, orderPayload([{ productId: product.id, quantity }])).expect(400);
  });

  it('recusa pedido sem itens', async () => {
    const { auth } = await ctx.createUser();
    await placeOrder(auth, orderPayload([])).expect(400);
  });

  it('vende a última unidade uma única vez em compras simultâneas', async () => {
    const { auth } = await ctx.createUser();
    const product = await ctx.createProduct({ stock: 1 });
    const body = orderPayload([{ productId: product.id, quantity: 1 }]);

    const statuses = (
      await Promise.all(Array.from({ length: 8 }, () => placeOrder(auth, body)))
    ).map((res) => res.status);

    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 400)).toHaveLength(7);
    expect(await stockOf(product.id)).toBe(0);
    expect(await ctx.prisma.orderItem.count({ where: { productId: product.id } })).toBe(1);
  });

  it('só mostra o pedido ao dono e ao admin', async () => {
    const owner = await ctx.createUser();
    const stranger = await ctx.createUser();
    const admin = await ctx.createUser('admin');
    const product = await ctx.createProduct();
    const { body } = await placeOrder(
      owner.auth,
      orderPayload([{ productId: product.id, quantity: 1 }]),
    );
    const read = (auth: string) =>
      request(ctx.http).get(`/api/orders/${body.data.order.id}`).set('Authorization', auth);

    await read(owner.auth).expect(200);
    await read(admin.auth).expect(200);
    await read(stranger.auth).expect(403);
  });

  it('não expõe dados pessoais no rastreio público', async () => {
    const { auth, user } = await ctx.createUser();
    const product = await ctx.createProduct();
    const { body } = await placeOrder(auth, orderPayload([{ productId: product.id, quantity: 1 }]));

    const res = await request(ctx.http)
      .get(`/api/tracking/${body.data.order.trackingCode}`)
      .expect(200);

    expect(res.body.data.tracking.customerName).toBe('Maria L.');
    expect(JSON.stringify(res.body)).not.toContain(user.email);
    expect(JSON.stringify(res.body)).not.toContain('Av. Paulista');
  });
});
