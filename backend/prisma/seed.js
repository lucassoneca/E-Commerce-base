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
    console.log('ℹ️ Banco já populado: seed ignorado em produção.');
    return;
  }
  requireStrongPassword();
  await prisma.user.update({
    where: { id: admin.id },
    data: { password: await bcrypt.hash(adminPassword, 12) },
  });
  console.log('🔒 Senha pública do admin substituída por SEED_ADMIN_PASSWORD.');
}

async function main() {
  // O seed apaga todos os dados. Em produção só roda em banco vazio.
  if (isProduction) {
    if ((await prisma.user.count()) > 0) {
      await replacePublicAdminPassword();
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
  const categoriesData = [
    { name: 'Smartphones & Tablets', slug: 'smartphones-tablets', description: 'Smartphones premium e tablets.', icon: 'Smartphone' },
    { name: 'Notebooks & Computadores', slug: 'notebooks-computadores', description: 'Laptops e computadores profissionais.', icon: 'Laptop' },
    { name: 'Áudio & Fones', slug: 'audio-fones', description: 'Fones com cancelamento de ruído.', icon: 'Headphones' },
    { name: 'Smartwatches & Wearables', slug: 'smartwatches-wearables', description: 'Relógios inteligentes e fitness.', icon: 'Watch' },
    { name: 'Acessórios & Periféricos', slug: 'acessorios-perifericos', description: 'Teclados mecânicos e mouses.', icon: 'Keyboard' },
    { name: 'Casa Inteligente', slug: 'casa-inteligente', description: 'Iluminação e automação residencial.', icon: 'Home' },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categories[cat.slug] = created.id;
  }

  // 5. Produtos
  const productsData = [
    {
      name: 'iPhone 16 Pro Max 256GB Titânio Negro',
      slug: 'iphone-16-pro-max-256gb-titanio-negro',
      description: 'Design refinado em titânio de grau aeroespacial, chip A18 Pro com poder gráfico incomparável, sistema de câmera quádrupla de 48MP com zoom óptico 5x.',
      price: 8999.00,
      compareAtPrice: 9999.00,
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: true,
      rating: 4.9,
      reviewsCount: 38,
      tags: 'apple,iphone,smartphone,titânio,promocao',
      specs: JSON.stringify({
        'Tela': '6.9" Super Retina XDR OLED ProMotion 120Hz',
        'Processador': 'Apple A18 Pro (3nm)',
        'Armazenamento': '256GB NVMe',
        'Câmeras': '48MP Principal + 48MP Ultra-Wide + 12MP Telefoto 5x',
      }),
      categoryId: categories['smartphones-tablets'],
    },
    {
      name: 'MacBook Pro 16" M3 Max 36GB 1TB Space Black',
      slug: 'macbook-pro-16-m3-max-36gb-1tb-space-black',
      description: 'A máquina definitiva para desenvolvedores e criadores. Equipado com a arquitetura revolucionária do chip M3 Max e tela Liquid Retina XDR de 120Hz.',
      price: 18499.00,
      compareAtPrice: 19999.00,
      stock: 8,
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: true,
      rating: 5.0,
      reviewsCount: 24,
      tags: 'macbook,apple,notebook,laptop,m3',
      specs: JSON.stringify({
        'Processador': 'Apple M3 Max (CPU 14-core, GPU 30-core)',
        'Memória': '36GB RAM Unificada',
        'Armazenamento': '1TB SSD Ultra-rápido',
      }),
      categoryId: categories['notebooks-computadores'],
    },
    {
      name: 'Sony WH-1000XM5 Headphone Noise Cancelling',
      slug: 'sony-wh-1000xm5-headphone-noise-cancelling',
      description: 'Líder em cancelamento de ruído ativo com processador V1 integrado, áudio de alta resolução LDAC sem perdas e 30 horas de bateria.',
      price: 2199.00,
      compareAtPrice: 2499.00,
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: true,
      rating: 4.8,
      reviewsCount: 45,
      tags: 'sony,fone,audio,anc,bluetooth',
      specs: JSON.stringify({
        'Cancelamento de Ruído': 'Processador Integrado V1 + QN1',
        'Bateria': 'Até 30 horas com ANC',
      }),
      categoryId: categories['audio-fones'],
    },
    {
      name: 'Apple Watch Ultra 2 Titânio 49mm GPS + Cellular',
      slug: 'apple-watch-ultra-2-titanio-49mm-gps-cellular',
      description: 'O relógio mais resistente da Apple. Caixa de titânio de 49mm, tela de 3000 nits com cristal de safira e GPS de dupla frequência.',
      price: 5499.00,
      compareAtPrice: 6299.00,
      stock: 12,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: false,
      rating: 4.9,
      reviewsCount: 19,
      tags: 'smartwatch,apple,relogio,ultra',
      specs: JSON.stringify({
        'Material': 'Titânio Aeroespacial 49mm',
        'Resistência': 'Resistente à água até 100m',
      }),
      categoryId: categories['smartwatches-wearables'],
    },
    {
      name: 'Teclado Mecânico Keychron Q1 Pro Custom Wireless',
      slug: 'teclado-mecanico-keychron-q1-pro-custom-wireless',
      description: 'Corpo em alumínio CNC usinado, switches hotswap lubrificados de fábrica e suporte VIA/QMK.',
      price: 1499.00,
      compareAtPrice: 1699.00,
      stock: 18,
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: false,
      rating: 4.9,
      reviewsCount: 31,
      tags: 'teclado,mecanico,keychron,custom',
      specs: JSON.stringify({
        'Estrutura': 'Alumínio CNC Double-Gasket',
        'Conexão': 'Bluetooth 5.1 + USB-C',
      }),
      categoryId: categories['acessorios-perifericos'],
    },
    {
      name: 'Mouse Logitech MX Master 3S Wireless Performance',
      slug: 'logitech-mx-master-3s-wireless-performance',
      description: 'Sensor óptico de 8000 DPI com rastreamento em vidro, rolagem MagSpeed silenciosa e até 70 dias de bateria.',
      price: 589.00,
      compareAtPrice: 699.00,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
      gallery: JSON.stringify([
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80'
      ]),
      featured: false,
      rating: 4.9,
      reviewsCount: 52,
      tags: 'mouse,logitech,ergonomico',
      specs: JSON.stringify({
        'Sensor': 'Darkfield 8000 DPI',
        'Bateria': 'Recarregável Li-Po 500 mAh',
      }),
      categoryId: categories['acessorios-perifericos'],
    }
  ];

  for (const prod of productsData) {
    await prisma.product.create({ data: prod });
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
