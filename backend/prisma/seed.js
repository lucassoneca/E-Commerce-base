require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const isProduction = process.env.NODE_ENV === 'production';
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@catalogo.com';
/** Senha que já esteve publicada no repositório: serve só para desenvolvimento. */
const PUBLIC_PASSWORD = 'Admin@123456';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || (isProduction ? null : PUBLIC_PASSWORD);

function requireStrongPassword() {
  if (!adminPassword || adminPassword.length < 12 || adminPassword === PUBLIC_PASSWORD) {
    throw new Error(
      'Defina SEED_ADMIN_PASSWORD com 12+ caracteres, diferente da senha de exemplo do repositório.',
    );
  }
}

/** Em banco já populado nada é apagado; só a senha pública do admin é substituída. */
async function replacePublicAdminPassword() {
  const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin?.password || !(await bcrypt.compare(PUBLIC_PASSWORD, admin.password))) {
    console.log('ℹ️ Banco já populado: nenhum dado será apagado.');
    return;
  }
  requireStrongPassword();
  await prisma.user.update({
    where: { id: admin.id },
    data: { password: await bcrypt.hash(adminPassword, 12) },
  });
  console.log('🔒 Senha pública do admin substituída por SEED_ADMIN_PASSWORD.');
}

/** Catálogo de demonstração. As fotos ficam em frontend/public/produtos. */
const PHOTOS = `${process.env.STORE_URL || 'https://lojalucas.vercel.app'}/produtos`;
const photos = (...names) => names.map((name) => `${PHOTOS}/${name}.webp`);

const CATEGORIES = [
  { name: 'Celulares', oldName: 'Smartphones & Tablets', slug: 'smartphones-tablets', description: 'Celulares e tablets.', icon: 'Smartphone' },
  { name: 'Notebooks', oldName: 'Notebooks & Computadores', slug: 'notebooks-computadores', description: 'Notebooks e computadores.', icon: 'Laptop' },
  { name: 'Fones', oldName: 'Áudio & Fones', slug: 'audio-fones', description: 'Fones de ouvido.', icon: 'Headphones' },
  { name: 'Relógios', oldName: 'Smartwatches & Wearables', slug: 'smartwatches-wearables', description: 'Relógios inteligentes.', icon: 'Watch' },
  { name: 'Teclados e mouses', oldName: 'Acessórios & Periféricos', slug: 'acessorios-perifericos', description: 'Teclados e mouses.', icon: 'Keyboard' },
  { name: 'Casa inteligente', oldName: 'Casa Inteligente', slug: 'casa-inteligente', description: 'Iluminação e automação.', icon: 'Home' },
];

/** `oldSlug` e `oldName` identificam o item do seed anterior num banco já populado. */
const PRODUCTS = [
  {
    oldSlug: 'iphone-16-pro-max-256gb-titanio-negro',
    oldName: 'iPhone 16 Pro Max 256GB Titânio Negro',
    category: 'smartphones-tablets',
    data: {
      name: 'iPhone 16 Pro Max',
      slug: 'iphone-16-pro-max',
      description: 'Corpo de titânio na cor deserto, 256 GB e zoom óptico de 5x.',
      price: 8999,
      compareAtPrice: null,
      stock: 15,
      featured: false,
      tags: 'apple,iphone,celular',
    },
    photos: photos('iphone-16-pro-max'),
    specs: { Tela: '6,9 polegadas, 120 Hz', Chip: 'A18 Pro', Armazenamento: '256 GB', Câmeras: '48 MP principal, 48 MP ultra-angular e 12 MP teleobjetiva' },
  },
  {
    oldSlug: 'macbook-pro-16-m3-max-36gb-1tb-space-black',
    oldName: 'MacBook Pro 16" M3 Max 36GB 1TB Space Black',
    category: 'notebooks-computadores',
    data: {
      name: 'MacBook Pro 13 M1',
      slug: 'macbook-pro-13-m1',
      description: 'Notebook de 1,4 kg com chip M1 e Touch Bar.',
      price: 6499,
      compareAtPrice: null,
      stock: 8,
      featured: false,
      tags: 'macbook,apple,notebook,m1',
    },
    photos: photos('macbook-pro-13-m1'),
    specs: { Tela: '13,3 polegadas, 2560 x 1600', Chip: 'M1, CPU e GPU de 8 núcleos', Memória: '8 GB', Armazenamento: 'SSD de 256 GB', Peso: '1,4 kg' },
  },
  {
    oldSlug: 'sony-wh-1000xm5-headphone-noise-cancelling',
    oldName: 'Sony WH-1000XM5 Headphone Noise Cancelling',
    category: 'audio-fones',
    data: {
      name: 'Sony WH-1000XM3',
      slug: 'sony-wh-1000xm3',
      description: 'Fone sem fio que cancela o ruído de avião, ônibus e escritório. Dobra e vem com estojo.',
      price: 1499,
      compareAtPrice: 1799,
      stock: 20,
      featured: false,
      tags: 'sony,fone,bluetooth,headphone',
    },
    photos: photos('sony-wh-1000xm3-1', 'sony-wh-1000xm3-2', 'sony-wh-1000xm3-3'),
    specs: { Bateria: '30 horas com cancelamento de ruído', Conexão: 'Bluetooth ou cabo P2', Recarga: 'USB-C', Peso: '255 g' },
  },
  {
    oldSlug: 'apple-watch-ultra-2-titanio-49mm-gps-cellular',
    oldName: 'Apple Watch Ultra 2 Titânio 49mm GPS + Cellular',
    category: 'smartwatches-wearables',
    data: {
      name: 'Apple Watch Ultra 2',
      slug: 'apple-watch-ultra-2',
      description: 'Relógio para trilha e mergulho, com GPS de dupla frequência e tela legível no sol.',
      price: 5499,
      compareAtPrice: null,
      stock: 12,
      featured: false,
      tags: 'apple,relogio,smartwatch',
    },
    photos: photos('apple-watch-ultra-2'),
    specs: { Caixa: 'Titânio, 49 mm', Tela: 'Até 3.000 nits', Água: 'Resistente até 100 m', Bateria: 'Até 36 horas' },
  },
  {
    oldSlug: 'teclado-mecanico-keychron-q1-pro-custom-wireless',
    oldName: 'Teclado Mecânico Keychron Q1 Pro Custom Wireless',
    category: 'acessorios-perifericos',
    data: {
      name: 'Keychron K8',
      slug: 'keychron-k8',
      description: 'Teclado mecânico sem o bloco numérico, para sobrar espaço para o mouse. Funciona com até três aparelhos.',
      price: 799,
      compareAtPrice: null,
      stock: 18,
      featured: false,
      tags: 'teclado,mecanico,keychron',
    },
    photos: photos('keychron-k8-1', 'keychron-k8-2'),
    specs: { Formato: '87 teclas, sem numérico', Conexão: 'Bluetooth ou cabo USB-C', Sistemas: 'Windows e macOS' },
  },
  {
    oldSlug: 'logitech-mx-master-3s-wireless-performance',
    oldName: 'Mouse Logitech MX Master 3S Wireless Performance',
    category: 'acessorios-perifericos',
    data: {
      name: 'Logitech MX Master 3S',
      slug: 'logitech-mx-master-3s',
      description: 'Mouse sem fio com cliques silenciosos, roda lateral para rolar na horizontal e sensor que funciona até no vidro.',
      price: 589,
      compareAtPrice: 699,
      stock: 30,
      featured: true,
      tags: 'mouse,logitech,ergonomico',
    },
    photos: photos('logitech-mx-master-3s-1', 'logitech-mx-master-3s-2', 'logitech-mx-master-3s-3'),
    specs: { Sensor: '8.000 DPI', Bateria: 'Até 70 dias', Conexão: 'Bluetooth ou receptor USB', Peso: '141 g' },
  },
];

function productRecord({ data, photos: images, specs }) {
  return { ...data, imageUrl: images[0], gallery: JSON.stringify(images), specs: JSON.stringify(specs) };
}

/**
 * Leva um banco já populado para o catálogo atual. Só mexe em itens que ainda têm
 * o nome original do seed: o que foi renomeado ou criado no painel fica como está.
 */
async function refreshDemoCatalog() {
  await prisma.$transaction(async (tx) => {
    for (const { slug, name, oldName, description } of CATEGORIES) {
      await tx.category.updateMany({ where: { slug, name: oldName }, data: { name, description } });
    }
    for (const product of PRODUCTS) {
      const current = await tx.product.findFirst({ where: { slug: product.oldSlug, name: product.oldName } });
      if (!current) continue;
      // O estoque atual é mantido: ele reflete os pedidos já simulados.
      const { stock, ...record } = productRecord(product);
      await tx.product.update({ where: { id: current.id }, data: record });
      await tx.orderItem.updateMany({
        where: { productId: current.id, order: { orderNumber: 'ORD-982341' } },
        data: { productName: record.name, productImage: record.imageUrl },
      });
      console.log(`🔄 Produto de demonstração atualizado: ${record.name}`);
    }
  });
}

async function main() {
  // O seed apaga todos os dados. Em produção só roda em banco vazio.
  if (isProduction) {
    if ((await prisma.user.count()) > 0) {
      await replacePublicAdminPassword();
      await refreshDemoCatalog();
      return;
    }
    requireStrongPassword();
  }

  console.log('🌱 Iniciando Seed do Banco de Dados NestJS...');

  // 1. Limpar dados existentes
  try {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.loginLog.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();
  } catch (error) {
    console.log('ℹ️ Primeira inicialização.');
  }

  // 2. Criar Usuários Padrão
  const salt = await bcrypt.genSalt(12);
  const adminPasswordHash = await bcrypt.hash(adminPassword, salt);
  const customerPasswordHash = await bcrypt.hash('Cliente@123456', salt);

  const admin = await prisma.user.create({
    data: {
      name: 'Administrador Master',
      email: adminEmail,
      password: adminPasswordHash,
      role: 'admin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'Lucas Silva',
      email: 'cliente@exemplo.com',
      password: customerPasswordHash,
      role: 'customer',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log(`👤 Admin: ${admin.email} | Senha: ${isProduction ? '(definida em SEED_ADMIN_PASSWORD)' : adminPassword}`);
  console.log(`👤 Cliente: ${customer.email} | Senha: Cliente@123456`);

  // 3. Log de Auditoria
  await prisma.loginLog.create({
    data: {
      userId: admin.id,
      email: admin.email,
      ipAddress: '127.0.0.1',
      userAgent: 'NestJS-System/1.0',
      method: 'credentials',
      status: 'success',
    },
  });

  // 4. Categorias
  const categories = {};
  for (const { oldName, ...category } of CATEGORIES) {
    categories[category.slug] = (await prisma.category.create({ data: category })).id;
  }

  // 5. Produtos
  for (const product of PRODUCTS) {
    await prisma.product.create({
      data: { ...productRecord(product), categoryId: categories[product.category] },
    });
  }

  // 6. Pedido Demonstrativo com Rastreamento Completo
  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    const demoTrackingHistory = [
      {
        status: 'PEDIDO_REALIZADO',
        title: 'Pedido Recebido e Confirmado',
        location: 'São Paulo - SP',
        description: 'Seu pedido foi recebido pelo sistema da NEXUS Store.',
        timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
      {
        status: 'PAGAMENTO_APROVADO',
        title: 'Pagamento Confirmado',
        location: 'São Paulo - SP',
        description: 'Transação PIX validada com sucesso pelo gateway de pagamentos.',
        timestamp: new Date(Date.now() - 47 * 3600 * 1000).toISOString(),
      },
      {
        status: 'EM_SEPARACAO',
        title: 'Em Separação e Embalagem',
        location: 'Centro de Distribuição NEXUS - Barueri / SP',
        description: 'Nota fiscal eletrônica emitida e mercadoria embalada com lacre de segurança.',
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
      {
        status: 'COLETADO_TRANSPORTADORA',
        title: 'Objeto Coletado pela Transportadora',
        location: 'Unidade de Tratamento dos Correios - São Paulo / SP',
        description: 'Objeto postado e em processamento na agência central.',
        timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      },
      {
        status: 'EM_TRANSITO',
        title: 'Em Trânsito para Unidade de Distribuição',
        location: 'Em Trânsito - São Paulo / SP para Destinatário',
        description: 'Mercadoria em rota de transferência entre centros operacionais.',
        timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
    ];

    const demoOrder = await prisma.order.create({
      data: {
        orderNumber: 'ORD-982341',
        userId: customer.id,
        totalAmount: firstProduct.price,
        subtotal: firstProduct.price,
        shippingFee: 0.0,
        discount: 0.0,
        status: 'SHIPPED',
        paymentMethod: 'PIX',
        paymentStatus: 'COMPLETED',
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: '(11) 98765-4321',
        shippingAddress: JSON.stringify({
          street: 'Av. Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01310-100',
        }),
        trackingCode: 'NX98234177BR',
        carrier: 'Correios Sedex Expresso',
        shippingStatus: 'IN_TRANSIT',
        estimatedDelivery: 'Em até 2 dias úteis',
        trackingHistory: JSON.stringify(demoTrackingHistory),
        items: {
          create: [
            {
              productId: firstProduct.id,
              productName: firstProduct.name,
              productPrice: firstProduct.price,
              productImage: firstProduct.imageUrl,
              quantity: 1,
              total: firstProduct.price,
            },
          ],
        },
      },
    });
    console.log(`📦 Pedido com rastreio criado: ${demoOrder.orderNumber} (Rastreio: ${demoOrder.trackingCode})`);
  }

  console.log('✅ Seed finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
