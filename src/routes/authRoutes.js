const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * POST /auth/register
 * Registra novo usuário
 */
router.post('/register', authController.registrar);

/**
 * POST /auth/login
 * Autentica e retorna JWT
 */
router.post('/login', authController.login);

module.exports = router;
