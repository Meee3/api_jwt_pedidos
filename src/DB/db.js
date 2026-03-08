const path = require('path');
const sqlite = require('sqlite3').verbose();

const dbPath = path.join(__dirname, '..', '..', 'database.sqlite');
const db = new sqlite.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco SQLite em:', dbPath);
        db.run('PRAGMA foreign_keys = ON');
    }
});

// ─── Helpers para Promisificar o sqlite3 ───────────────────────────────────

function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function dbGet(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

// ─── Criação das Tabelas ───────────────────────────────────────────────────

async function criarTabelas() {
    await dbRun(`
        CREATE TABLE IF NOT EXISTS "Order" (
            orderId TEXT PRIMARY KEY,
            value REAL NOT NULL,
            creationDate TEXT NOT NULL
        )
    `);

    await dbRun(`
        CREATE TABLE IF NOT EXISTS "Items" (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            orderId TEXT NOT NULL,
            productId TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            FOREIGN KEY(orderId) REFERENCES "Order"(orderId) ON DELETE CASCADE
        )
    `);

    await dbRun(`
        CREATE TABLE IF NOT EXISTS "Users" (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    `);

    console.log('Tabelas criadas/verificadas com sucesso.');
}

// ─── Operações de Pedido (Order) ───────────────────────────────────────────

async function inserirPedido(order) {
    const { orderId, value, creationDate, items } = order;

    await dbRun('BEGIN TRANSACTION');
    try {
        await dbRun(
            `INSERT INTO "Order" (orderId, value, creationDate) VALUES (?, ?, ?)`,
            [orderId, value, creationDate]
        );

        for (const item of items) {
            await dbRun(
                `INSERT INTO "Items" (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)`,
                [orderId, item.productId, item.quantity, item.price]
            );
        }

        await dbRun('COMMIT');
        return { orderId };
    } catch (err) {
        await dbRun('ROLLBACK');
        throw err;
    }
}

async function consultarPedidos() {
    const orders = await dbAll(`SELECT * FROM "Order"`);
    for (const order of orders) {
        order.items = await dbAll(
            `SELECT productId, quantity, price FROM "Items" WHERE orderId = ?`,
            [order.orderId]
        );
    }
    return orders;
}

async function consultarPedidoPorId(orderId) {
    const order = await dbGet(`SELECT * FROM "Order" WHERE orderId = ?`, [orderId]);
    if (!order) return null;

    order.items = await dbAll(
        `SELECT productId, quantity, price FROM "Items" WHERE orderId = ?`,
        [orderId]
    );
    return order;
}

async function atualizarPedido(orderId, order) {
    const existe = await dbGet(`SELECT orderId FROM "Order" WHERE orderId = ?`, [orderId]);
    if (!existe) return null;

    await dbRun('BEGIN TRANSACTION');
    try {
        await dbRun(
            `UPDATE "Order" SET value = ?, creationDate = ? WHERE orderId = ?`,
            [order.value, order.creationDate, orderId]
        );

        // Remove itens antigos e insere os novos
        await dbRun(`DELETE FROM "Items" WHERE orderId = ?`, [orderId]);
        for (const item of order.items) {
            await dbRun(
                `INSERT INTO "Items" (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)`,
                [orderId, item.productId, item.quantity, item.price]
            );
        }

        await dbRun('COMMIT');
        return { orderId };
    } catch (err) {
        await dbRun('ROLLBACK');
        throw err;
    }
}

async function deletarPedido(orderId) {
    const existe = await dbGet(`SELECT orderId FROM "Order" WHERE orderId = ?`, [orderId]);
    if (!existe) return null;

    await dbRun(`DELETE FROM "Items" WHERE orderId = ?`, [orderId]);
    await dbRun(`DELETE FROM "Order" WHERE orderId = ?`, [orderId]);
    return { orderId };
}

// ─── Operações de Usuário (Auth) ───────────────────────────────────────────

async function criarUsuario(username, passwordHash) {
    return dbRun(
        `INSERT INTO "Users" (username, password) VALUES (?, ?)`,
        [username, passwordHash]
    );
}

async function buscarUsuarioPorUsername(username) {
    return dbGet(`SELECT * FROM "Users" WHERE username = ?`, [username]);
}

// ─── Exports ───────────────────────────────────────────────────────────────

module.exports = {
    db,
    criarTabelas,
    inserirPedido,
    consultarPedidos,
    consultarPedidoPorId,
    atualizarPedido,
    deletarPedido,
    criarUsuario,
    buscarUsuarioPorUsername
};