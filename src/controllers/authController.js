const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../DB/db');
const { JWT_SECRET } = require('../middleware/auth');

/**
 * POST /auth/register
 * Registra um novo usuário
 */
async function registrar(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ erro: 'Campos "username" e "password" são obrigatórios' });
        }

        if (password.length < 4) {
            return res.status(400).json({ erro: 'A senha deve ter pelo menos 4 caracteres' });
        }

        // Verifica se usuário já existe
        const existente = await db.buscarUsuarioPorUsername(username);
        if (existente) {
            return res.status(409).json({ erro: 'Usuário já existe' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await db.criarUsuario(username, passwordHash);

        res.status(201).json({ mensagem: 'Usuário registrado com sucesso!' });
    } catch (err) {
        console.error('Erro ao registrar:', err.message);
        res.status(500).json({ erro: 'Erro interno ao registrar usuário' });
    }
}

/**
 * POST /auth/login
 * Autentica e retorna JWT
 */
async function login(req, res) {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ erro: 'Campos "username" e "password" são obrigatórios' });
        }

        const usuario = await db.buscarUsuarioPorUsername(username);
        if (!usuario) {
            return res.status(401).json({ erro: 'Credenciais inválidas' });
        }

        const senhaValida = await bcrypt.compare(password, usuario.password);
        if (!senhaValida) {
            return res.status(401).json({ erro: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            { id: usuario.id, username: usuario.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token,
            expiresIn: '24h'
        });
    } catch (err) {
        console.error('Erro ao fazer login:', err.message);
        res.status(500).json({ erro: 'Erro interno ao fazer login' });
    }
}

module.exports = { registrar, login };
