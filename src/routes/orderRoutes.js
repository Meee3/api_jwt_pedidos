const express = require('express');
const router = express.Router();
const pedidoController = require('../controllers/pedidoController');
const { verificarToken } = require('../middleware/auth');

// Todas as rotas de pedido exigem autenticação JWT

/**
 * POST /order
 * Cria um novo pedido (body em PT)
 */
router.post('/', verificarToken, pedidoController.criarPedido);

/**
 * GET /order/list
 * Lista todos os pedidos
 */
router.get('/list', verificarToken, pedidoController.listarPedidos);

/**
 * GET /order/:orderId
 * Busca pedido por ID
 */
router.get('/:orderId', verificarToken, pedidoController.buscarPedidoPorId);

/**
 * PUT /order/:orderId
 * Atualiza pedido (body em PT)
 */
router.put('/:orderId', verificarToken, pedidoController.atualizarPedido);

/**
 * DELETE /order/:orderId
 * Remove pedido e seus itens
 */
router.delete('/:orderId', verificarToken, pedidoController.deletarPedido);

module.exports = router;
