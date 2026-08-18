const prisma = require('../config/prisma');
const { AppError } = require('../utils/apiResponse');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

class ProductService {
  /**
   * Listagem pública de produtos com filtros avançados, busca e paginação
   */
  static async listProducts({
    page = 1,
    limit = 12,
    search,
    category,
    minPrice,
    maxPrice,
    featured,
    inStock,
    sort = 'newest',
  }) {
    const skip = (page - 1) * limit;
    const where = {};

    // Filtro por busca textual (nome, descrição ou tags)
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    // Filtro por categoria (ID ou Slug)
    if (category && category !== 'all') {
      where.OR = [
        { categoryId: category },
        { category: { slug: category } },
      ];
    }

    // Filtro por faixa de preço
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = parseFloat(minPrice);
      if (maxPrice !== undefined) where.price.lte = parseFloat(maxPrice);
    }

    // Filtro por produtos em destaque
    if (featured === 'true' || featured === true) {
      where.featured = true;
    }

    // Filtro por disponibilidade em estoque
    if (inStock === 'true' || inStock === true) {
      where.stock = { gt: 0 };
    }

    // Ordenação
    let orderBy = { createdAt: 'desc' };
    if (sort === 'price-asc') orderBy = { price: 'asc' };
    else if (sort === 'price-desc') orderBy = { price: 'desc' };
    else if (sort === 'rating') orderBy = { rating: 'desc' };
    else if (sort === 'name-asc') orderBy = { name: 'asc' };
    else if (sort === 'name-desc') orderBy = { name: 'desc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Parse de JSON gallery e specs
    const formattedProducts = products.map((prod) => ({
      ...prod,
      gallery: prod.gallery ? JSON.parse(prod.gallery) : [],
      specs: prod.specs ? JSON.parse(prod.specs) : {},
    }));

    return {
      products: formattedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Busca detalhes do produto por Slug ou ID
   */
  static async getProductBySlugOrId(identifier) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

    const product = await prisma.product.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new AppError('Produto não encontrado.', 404);
    }

    return {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [],
      specs: product.specs ? JSON.parse(product.specs) : {},
    };
  }

  /**
   * Listagem de categorias com contagem de produtos
   */
  static async getCategories() {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return categories;
  }

  /**
   * [ADMIN] Criação de Produto
   */
  static async createProduct(data) {
    let slug = data.slug ? slugify(data.slug) : slugify(data.name);

    // Evita conflito de slug
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        price: parseFloat(data.price),
        compareAtPrice: data.compareAtPrice ? parseFloat(data.compareAtPrice) : null,
        stock: parseInt(data.stock, 10) || 0,
        imageUrl: data.imageUrl,
        gallery: data.gallery ? JSON.stringify(data.gallery) : null,
        featured: Boolean(data.featured),
        tags: data.tags || null,
        specs: data.specs ? JSON.stringify(data.specs) : null,
        categoryId: data.categoryId || null,
      },
      include: { category: true },
    });

    return {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [],
      specs: product.specs ? JSON.parse(product.specs) : {},
    };
  }

  /**
   * [ADMIN] Edição de Produto
   */
  static async updateProduct(id, data) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Produto não encontrado para atualização.', 404);
    }

    const updateData = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = slugify(data.slug);
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = parseFloat(data.price);
    if (data.compareAtPrice !== undefined) updateData.compareAtPrice = data.compareAtPrice ? parseFloat(data.compareAtPrice) : null;
    if (data.stock !== undefined) updateData.stock = parseInt(data.stock, 10);
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.gallery !== undefined) updateData.gallery = JSON.stringify(data.gallery);
    if (data.featured !== undefined) updateData.featured = Boolean(data.featured);
    if (data.tags !== undefined) updateData.tags = data.tags;
    if (data.specs !== undefined) updateData.specs = JSON.stringify(data.specs);
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    return {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [],
      specs: product.specs ? JSON.parse(product.specs) : {},
    };
  }

  /**
   * [ADMIN] Exclusão de Produto
   */
  static async deleteProduct(id) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Produto não encontrado para exclusão.', 404);
    }

    await prisma.product.delete({ where: { id } });
    return { id, message: 'Produto excluído com sucesso.' };
  }

  /**
   * [ADMIN] Criação de Categoria
   */
  static async createCategory(data) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
    return await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        icon: data.icon,
      },
    });
  }
}

module.exports = ProductService;
