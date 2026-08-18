const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const routes = require('./routes');
const { globalLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');
const { ApiResponse } = require('./utils/apiResponse');

const app = express();

// 1. Headers de Segurança Avançados via Helmet
app.use(
  helmet({
    contentSecurityPolicy: false, // Desabilita interferência no consumo via SPA externa
    crossOriginEmbedderPolicy: false,
  })
);

// 2. Configuração Estrita de CORS
const corsOptions = {
  origin: (origin, callback) => {
    // Permite requisições sem origin (como mobile apps, Postman ou curl em dev) ou origens permitidas
    if (!origin || env.CORS_ORIGIN.indexOf(origin) !== -1 || env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Origem bloqueada pela política de segurança CORS.'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};
app.use(cors(corsOptions));

// 3. Logger de Requisições HTTP
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 4. Proteção contra Payload Flooding / Denial of Service
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// 5. Rate Limiter Global para todos os endpoints da API
app.use('/api', globalLimiter);

// 6. Montagem das Rotas
app.use('/api', routes);

// 7. Rota de Boas-vindas na Raiz
app.get('/', (req, res) => {
  res.json({
    name: 'Nexus Catalog & Store API',
    status: 'online',
    documentation: '/api/health',
    version: '1.0.0',
  });
});

// 8. Tratamento de Rota Não Encontrada (404)
app.use((req, res) => {
  return ApiResponse.error(
    res,
    `O endpoint ${req.method} ${req.originalUrl} não existe nesta API.`,
    404
  );
});

// 9. Middleware Centralizado de Tratamento de Erros
app.use(errorHandler);

module.exports = app;
