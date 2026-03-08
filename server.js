const express = require('express');
const swaggerUi = require('swagger-ui-express');
const path = require('path');
const db = require('./src/DB/db');
const orderRoutes = require('./src/routes/orderRoutes');
const authRoutes = require('./src/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Swagger UI — servir documentação em /api-docs
const swaggerFile = path.join(__dirname, 'swagger-output.json');
try {
    const swaggerDocument = require(swaggerFile);
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (err) {
    console.warn('⚠️  swagger-output.json não encontrado. Execute "npm run swagger" para gerar.');
}

// Rotas
app.use('/auth', authRoutes);
app.use('/order', orderRoutes);

// Rota raiz
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API de Pedidos — Desafio Jitterbit',
        documentacao: `http://localhost:${PORT}/api-docs`,
        endpoints: {
            auth: {
                register: 'POST /auth/register',
                login: 'POST /auth/login'
            },
            order: {
                criar: 'POST /order',
                listar: 'GET /order/list',
                buscar: 'GET /order/:orderId',
                atualizar: 'PUT /order/:orderId',
                deletar: 'DELETE /order/:orderId'
            }
        }
    });
});

// Inicialização
async function iniciar() {
    try {
        await db.criarTabelas();
        app.listen(PORT, () => {
            console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
            console.log(`📄 Swagger UI em http://localhost:${PORT}/api-docs\n`);
        });
    } catch (err) {
        console.error('Erro ao iniciar servidor:', err.message);
        process.exit(1);
    }
}

iniciar();
