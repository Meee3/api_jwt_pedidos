/**
 * Mapeamento de campos Português → Inglês (requisito central do desafio)
 *
 * Input (PT)         →  Stored (EN)
 * ─────────────────────────────────
 * numeroPedido       →  orderId
 * valorTotal         →  value
 * dataCriacao        →  creationDate
 * items[].idItem     →  productId
 * items[].quantidadeItem → quantity
 * items[].valorItem  →  price
 */

/**
 * Converte payload recebido em PT para formato EN (armazenamento)
 * @param {Object} pedidoPT - Body da request em português
 * @returns {Object} Pedido mapeado para inglês
 */
function mapearParaEN(pedidoPT) {
    const { numeroPedido, valorTotal, dataCriacao, items } = pedidoPT;

    if (!numeroPedido || valorTotal === undefined || !items || !Array.isArray(items)) {
        throw new Error('Campos obrigatórios: numeroPedido, valorTotal, items (array)');
    }

    return {
        orderId: String(numeroPedido),
        value: Number(valorTotal),
        creationDate: dataCriacao || new Date().toISOString(),
        items: items.map((item, index) => {
            if (!item.idItem || item.quantidadeItem === undefined || item.valorItem === undefined) {
                throw new Error(`Item [${index}]: campos obrigatórios: idItem, quantidadeItem, valorItem`);
            }
            return {
                productId: String(item.idItem),
                quantity: Number(item.quantidadeItem),
                price: Number(item.valorItem)
            };
        })
    };
}

/**
 * Converte pedido do formato EN (banco) para PT (resposta ao cliente)
 * @param {Object} orderEN - Pedido armazenado em inglês
 * @returns {Object} Pedido mapeado para português
 */
function mapearParaPT(orderEN) {
    return {
        numeroPedido: orderEN.orderId,
        valorTotal: orderEN.value,
        dataCriacao: orderEN.creationDate,
        items: (orderEN.items || []).map(item => ({
            idItem: item.productId,
            quantidadeItem: item.quantity,
            valorItem: item.price
        }))
    };
}

/**
 * Valida campos obrigatórios do payload PT
 * @param {Object} pedidoPT
 * @returns {{ valido: boolean, erro?: string }}
 */
function validarPedidoPT(pedidoPT) {
    if (!pedidoPT.numeroPedido) {
        return { valido: false, erro: 'Campo "numeroPedido" é obrigatório' };
    }
    if (pedidoPT.valorTotal === undefined || pedidoPT.valorTotal === null) {
        return { valido: false, erro: 'Campo "valorTotal" é obrigatório' };
    }
    if (!pedidoPT.items || !Array.isArray(pedidoPT.items) || pedidoPT.items.length === 0) {
        return { valido: false, erro: 'Campo "items" deve ser um array com pelo menos 1 item' };
    }
    for (let i = 0; i < pedidoPT.items.length; i++) {
        const item = pedidoPT.items[i];
        if (!item.idItem) return { valido: false, erro: `items[${i}]: "idItem" é obrigatório` };
        if (item.quantidadeItem === undefined) return { valido: false, erro: `items[${i}]: "quantidadeItem" é obrigatório` };
        if (item.valorItem === undefined) return { valido: false, erro: `items[${i}]: "valorItem" é obrigatório` };
    }
    return { valido: true };
}

module.exports = { mapearParaEN, mapearParaPT, validarPedidoPT };
