const swaggerAutogen = require('swagger-autogen')();

const doc = {
    info: {
        title: 'API de Pedidos — Desafio Jitterbit',
        description: 'API REST para gerenciamento de pedidos com mapeamento de campos PT→EN, autenticação JWT, e CRUD completo.',
        version: '1.0.0'
    },
    host: 'localhost:3000',
    basePath: '/',
    schemes: ['http'],
    securityDefinitions: {
        Bearer: {
            type: 'apiKey',
            name: 'Authorization',
            in: 'header',
            description: 'Insira o token JWT com o prefixo Bearer. Ex: "Bearer eyJhbGciOi..."'
        }
    },
    tags: [
        { name: 'Auth', description: 'Autenticação — Registro e Login' },
        { name: 'Pedidos', description: 'CRUD de Pedidos (Orders)' }
    ],
    definitions: {
        AuthRegister: {
            username: 'admin',
            password: 'senha123'
        },
        AuthLogin: {
            username: 'admin',
            password: 'senha123'
        },
        LoginResponse: {
            mensagem: 'Login realizado com sucesso!',
            token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            expiresIn: '24h'
        },
        PedidoPT: {
            numeroPedido: 'PED-001',
            valorTotal: 150.50,
            dataCriacao: '2026-03-08T10:00:00.000Z',
            items: [
                {
                    idItem: 'PROD-A1',
                    quantidadeItem: 2,
                    valorItem: 75.25
                }
            ]
        },
        OrderEN: {
            orderId: 'PED-001',
            value: 150.50,
            creationDate: '2026-03-08T10:00:00.000Z',
            items: [
                {
                    productId: 'PROD-A1',
                    quantity: 2,
                    price: 75.25
                }
            ]
        },
        CriarPedidoResponse: {
            mensagem: 'Pedido criado com sucesso!',
            pedido: {
                $ref: '#/definitions/OrderEN'
            }
        },
        ListarPedidosResponse: {
            total: 1,
            pedidos: [{ $ref: '#/definitions/OrderEN' }]
        },
        ErroResponse: {
            erro: 'Mensagem de erro'
        }
    }
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./server.js'];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
    console.log('✅ swagger-output.json gerado com sucesso!');
});
