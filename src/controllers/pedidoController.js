const db = require('../DB/db');
const { mapearParaEN, mapearParaPT, validarPedidoPT } = require('../models/orderPedidos');

/**
 * POST /order
 * Recebe pedido em PT, mapeia para EN, salva no banco
 */
async function criarPedido(req, res) {
    try {
        // Validação
        const validacao = validarPedidoPT(req.body);
        if (!validacao.valido) {
            return res.status(400).json({ erro: validacao.erro });
        }

        // Mapeamento PT → EN
        const orderEN = mapearParaEN(req.body);

        // Verifica se já existe um pedido com o mesmo orderId
        const existente = await db.consultarPedidoPorId(orderEN.orderId);
        if (existente) {
            return res.status(409).json({ erro: `Pedido "${orderEN.orderId}" já existe` });
        }

        // Inserção no banco
        await db.inserirPedido(orderEN);

        // Busca o pedido salvo para retornar completo
        const pedidoSalvo = await db.consultarPedidoPorId(orderEN.orderId);

        res.status(201).json({
            mensagem: 'Pedido criado com sucesso!',
            pedido: pedidoSalvo
        });
    } catch (err) {
        console.error('Erro ao criar pedido:', err.message);
        res.status(500).json({ erro: 'Erro interno ao criar pedido' });
    }
}

/**
 * GET /order/list
 * Lista todos os pedidos
 */
async function listarPedidos(req, res) {
    try {
        const pedidos = await db.consultarPedidos();
        res.status(200).json({
            total: pedidos.length,
            pedidos
        });
    } catch (err) {
        console.error('Erro ao listar pedidos:', err.message);
        res.status(500).json({ erro: 'Erro interno ao listar pedidos' });
    }
}

/**
 * GET /order/:orderId
 * Busca pedido pelo orderId
 */
async function buscarPedidoPorId(req, res) {
    try {
        const { orderId } = req.params;
        const pedido = await db.consultarPedidoPorId(orderId);

        if (!pedido) {
            return res.status(404).json({ erro: `Pedido "${orderId}" não encontrado` });
        }

        res.status(200).json({ pedido });
    } catch (err) {
        console.error('Erro ao buscar pedido:', err.message);
        res.status(500).json({ erro: 'Erro interno ao buscar pedido' });
    }
}

/**
 * PUT /order/:orderId
 * Recebe dados em PT, mapeia para EN, atualiza no banco
 */
async function atualizarPedido(req, res) {
    try {
        const { orderId } = req.params;

        // Validação
        const validacao = validarPedidoPT(req.body);
        if (!validacao.valido) {
            return res.status(400).json({ erro: validacao.erro });
        }

        // Mapeamento PT → EN
        const orderEN = mapearParaEN(req.body);

        // Atualização no banco
        const resultado = await db.atualizarPedido(orderId, orderEN);
        if (!resultado) {
            return res.status(404).json({ erro: `Pedido "${orderId}" não encontrado` });
        }

        // Busca o pedido atualizado
        const pedidoAtualizado = await db.consultarPedidoPorId(orderId);

        res.status(200).json({
            mensagem: 'Pedido atualizado com sucesso!',
            pedido: pedidoAtualizado
        });
    } catch (err) {
        console.error('Erro ao atualizar pedido:', err.message);
        res.status(500).json({ erro: 'Erro interno ao atualizar pedido' });
    }
}

/**
 * DELETE /order/:orderId
 * Remove pedido e seus itens
 */
async function deletarPedido(req, res) {
    try {
        const { orderId } = req.params;
        const resultado = await db.deletarPedido(orderId);

        if (!resultado) {
            return res.status(404).json({ erro: `Pedido "${orderId}" não encontrado` });
        }

        res.status(200).json({
            mensagem: `Pedido "${orderId}" removido com sucesso!`
        });
    } catch (err) {
        console.error('Erro ao deletar pedido:', err.message);
        res.status(500).json({ erro: 'Erro interno ao deletar pedido' });
    }
}

module.exports = {
    criarPedido,
    listarPedidos,
    buscarPedidoPorId,
    atualizarPedido,
    deletarPedido
};