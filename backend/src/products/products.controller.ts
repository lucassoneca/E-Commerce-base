import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto, CreateCategoryDto } from './dto/query-product.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Produtos & Catálogo')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @ApiOperation({ summary: 'Listar produtos com filtros, busca e paginação' })
  @Get()
  async findAll(@Query() query: QueryProductDto) {
    const result = await this.productsService.findAll(query);
    return {
      success: true,
      message: 'Produtos listados com sucesso.',
      data: result,
    };
  }

  @ApiOperation({ summary: 'Listar todas as categorias da loja' })
  @Get('categories')
  async getCategories() {
    const categories = await this.productsService.getCategories();
    return {
      success: true,
      data: { categories },
    };
  }

  @ApiOperation({ summary: 'Obter detalhes de um produto por slug ou ID' })
  @Get(':identifier')
  async findOne(@Param('identifier') identifier: string) {
    const product = await this.productsService.findOne(identifier);
    return {
      success: true,
      data: { product },
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Cadastrar novo produto' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  async create(@Body() dto: CreateProductDto) {
    const product = await this.productsService.create(dto);
    return {
      success: true,
      message: 'Produto cadastrado com sucesso!',
      data: { product },
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Atualizar dados e estoque de um produto' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    const product = await this.productsService.update(id, dto);
    return {
      success: true,
      message: 'Produto atualizado com sucesso!',
      data: { product },
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Excluir um produto do catálogo' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const result = await this.productsService.remove(id);
    return {
      success: true,
      data: result,
    };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Criar nova categoria' })
  @Roles('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto) {
    const category = await this.productsService.createCategory(dto);
    return {
      success: true,
      message: 'Categoria criada com sucesso!',
      data: { category },
    };
  }
}
