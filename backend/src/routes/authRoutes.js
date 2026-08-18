const express = require('express');
const AuthController = require('../controllers/authController');
const { authenticate } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');
const {
  validate,
  registerSchema,
  loginSchema,
  googleAuthSchema,
} = require('../middlewares/validatorMiddleware');

const router = express.Router();

// Rotas públicas de autenticação protegidas por rate limiting estrito contra ataques de força bruta
router.post('/register', authLimiter, validate(registerSchema), AuthController.register);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/google', authLimiter, validate(googleAuthSchema), AuthController.googleLogin);

// Rota privada do usuário
router.get('/me', authenticate, AuthController.getProfile);

module.exports = router;
