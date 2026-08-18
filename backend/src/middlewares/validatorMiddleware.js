const { z } = require('zod');
const { ApiResponse } = require('../utils/apiResponse');

/**
 * Middleware genérico para validação de esquemas Zod
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorDetails = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));
        return ApiResponse.error(res, 'Dados de entrada inválidos.', 422, errorDetails);
      }
      next(error);
    }
  };
}

// Schemas de Validação Comuns

const registerSchema = z.object({
  name: z.string().min(2, 'O nome deve conter pelo menos 2 caracteres').max(100),
  email: z.string().email('E-mail em formato inválido'),
  password: z
    .string()
    .min(6, 'A senha deve conter no mínimo 6 caracteres')
    .max(100),
});

const loginSchema = z.object({
  email: z.string().email('E-mail em formato inválido'),
  password: z.string().min(1, 'A senha é obrigatória'),
});

const googleAuthSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  googleId: z.string().min(5),
  avatarUrl: z.string().url().optional().nullable(),
});

const productSchema = z.object({
  name: z.string().min(2, 'Nome do produto é obrigatório').max(200),
  description: z.string().min(5, 'Descrição detalhada é obrigatória'),
  price: z.number().positive('O preço deve ser maior que zero'),
  compareAtPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0, 'O estoque não pode ser negativo'),
  imageUrl: z.string().url('URL da imagem principal inválida'),
  gallery: z.array(z.string().url()).optional().nullable(),
  featured: z.boolean().optional(),
  tags: z.string().optional().nullable(),
  specs: z.record(z.string()).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
});

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid('ID do produto inválido'),
        quantity: z.number().int().positive('Quantidade deve ser no mínimo 1'),
      })
    )
    .min(1, 'O pedido deve conter pelo menos 1 item'),
  shippingAddress: z.object({
    street: z.string().min(2, 'Rua é obrigatória'),
    number: z.string().min(1, 'Número é obrigatório'),
    neighborhood: z.string().min(2, 'Bairro é obrigatório'),
    city: z.string().min(2, 'Cidade é obrigatória'),
    state: z.string().length(2, 'Estado (UF) deve ter 2 letras'),
    zipCode: z.string().min(8, 'CEP inválido'),
    complement: z.string().optional().nullable(),
  }),
  paymentMethod: z.enum(['PIX', 'CREDIT_CARD', 'BOLETO']).default('PIX'),
  customerPhone: z.string().optional().nullable(),
});

const orderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED']),
});

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  googleAuthSchema,
  productSchema,
  orderSchema,
  orderStatusSchema,
};
