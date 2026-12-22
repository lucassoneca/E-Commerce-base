import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getPagination } from '../common/pagination';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto, CreateCategoryDto } from './dto/query-product.dto';

function slugify(text: string): string {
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

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryProductDto) {
    const { page, limit, skip } = getPagination(Number(query.page), Number(query.limit), 12);
    // Cada filtro entra em AND: busca e categoria usam OR e não podem se sobrescrever.
    const where: any = { AND: [] };

    if (query.search) {
      const contains = { contains: query.search, mode: 'insensitive' };
      where.AND.push({ OR: [{ name: contains }, { description: contains }, { tags: contains }] });
    }

    if (query.category && query.category !== 'all') {
      where.AND.push({
        OR: [{ categoryId: query.category }, { category: { slug: query.category } }],
      });
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {};
      if (query.minPrice) where.price.gte = parseFloat(query.minPrice);
      if (query.maxPrice) where.price.lte = parseFloat(query.maxPrice);
    }

    if (query.featured === 'true') {
      where.featured = true;
    }

    if (query.inStock === 'true') {
      where.stock = { gt: 0 };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (query.sort === 'price-asc') orderBy = { price: 'asc' };
    else if (query.sort === 'price-desc') orderBy = { price: 'desc' };
    else if (query.sort === 'rating') orderBy = { rating: 'desc' };
    else if (query.sort === 'name-asc') orderBy = { name: 'asc' };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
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
      this.prisma.product.count({ where }),
    ]);

    const formatted = products.map((prod) => ({
      ...prod,
      gallery: prod.gallery ? JSON.parse(prod.gallery) : [],
      specs: prod.specs ? JSON.parse(prod.specs) : {},
    }));

    return {
      products: formatted,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

    const product = await this.prisma.product.findFirst({
      where: isUuid ? { id: identifier } : { slug: identifier },
      include: {
        category: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado.');
    }

    return {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [],
      specs: product.specs ? JSON.parse(product.specs) : {},
    };
  }

  async getCategories() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  }

  async create(dto: CreateProductDto) {
    let slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);

    const existing = await this.prisma.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        price: dto.price,
        compareAtPrice: dto.compareAtPrice || null,
        stock: dto.stock,
        imageUrl: dto.imageUrl,
        gallery: dto.gallery ? JSON.stringify(dto.gallery) : null,
        featured: Boolean(dto.featured),
        tags: dto.tags || null,
        specs: dto.specs ? JSON.stringify(dto.specs) : null,
        categoryId: dto.categoryId || null,
      },
      include: { category: true },
    });

    return {
      ...product,
      gallery: product.gallery ? JSON.parse(product.gallery) : [],
      specs: product.specs ? JSON.parse(product.specs) : {},
    };
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Produto não encontrado para atualização.');
    }

    const updateData: any = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.slug !== undefined) updateData.slug = slugify(dto.slug);
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.price !== undefined) updateData.price = dto.price;
    if (dto.compareAtPrice !== undefined) updateData.compareAtPrice = dto.compareAtPrice;
    if (dto.stock !== undefined) updateData.stock = dto.stock;
    if (dto.imageUrl !== undefined) updateData.imageUrl = dto.imageUrl;
    if (dto.gallery !== undefined) updateData.gallery = JSON.stringify(dto.gallery);
    if (dto.featured !== undefined) updateData.featured = Boolean(dto.featured);
    if (dto.tags !== undefined) updateData.tags = dto.tags;
    if (dto.specs !== undefined) updateData.specs = JSON.stringify(dto.specs);
    if (dto.categoryId !== undefined) updateData.categoryId = dto.categoryId;

    const product = await this.prisma.product.update({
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

  async remove(id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Produto não encontrado para exclusão.');
    }
    await this.prisma.product.delete({ where: { id } });
    return { id, message: 'Produto excluído com sucesso.' };
  }

  async createCategory(dto: CreateCategoryDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        icon: dto.icon,
      },
    });
  }
}
