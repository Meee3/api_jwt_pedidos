# Desafio Jitterbit — API REST de Pedidos

API REST em Node.js para gerenciamento de pedidos (orders) com **mapeamento de campos PT→EN**, autenticação **JWT**, banco de dados **SQLite**, documentação **Swagger**, e coleção **Postman**.

## Requisitos

- Node.js >= 18
- npm

## Instalação

```bash
npm install
```

## Executar

```bash
# Gerar documentação Swagger (primeira vez)
npm run swagger

# Iniciar o servidor
npm start
```

O servidor roda em `http://localhost:3000`.  
Documentação Swagger em `http://localhost:3000/api-docs`.

## Mapeamento de Campos (Requisito Central)

A API recebe dados em **português** e armazena/retorna em **inglês**:

| Input (PT)               | Stored (EN)    |
| ------------------------ | -------------- |
| `numeroPedido`           | `orderId`      |
| `valorTotal`             | `value`        |
| `dataCriacao`            | `creationDate` |
| `items[].idItem`         | `productId`    |
| `items[].quantidadeItem` | `quantity`     |
| `items[].valorItem`      | `price`        |

## Endpoints

### Auth (público)

| Método | Rota             | Descrição           |
| ------ | ---------------- | ------------------- |
| POST   | `/auth/register` | Registrar usuário   |
| POST   | `/auth/login`    | Login → retorna JWT |

### Pedidos (requer JWT)

| Método | Rota              | Descrição                  |
| ------ | ----------------- | -------------------------- |
| POST   | `/order`          | Criar pedido (body em PT)  |
| GET    | `/order/list`     | Listar todos os pedidos    |
| GET    | `/order/:orderId` | Buscar pedido por ID       |
| PUT    | `/order/:orderId` | Atualizar pedido (body PT) |
| DELETE | `/order/:orderId` | Remover pedido             |

## Exemplo de Request (Criar Pedido)

**Header:** `Authorization: Bearer <token>`

```json
{
  "numeroPedido": "PED-001",
  "valorTotal": 350.75,
  "dataCriacao": "2026-03-08T10:00:00.000Z",
  "items": [
    {
      "idItem": "PROD-A1",
      "quantidadeItem": 2,
      "valorItem": 100.25
    },
    {
      "idItem": "PROD-B2",
      "quantidadeItem": 1,
      "valorItem": 150.25
    }
  ]
}
```

**Response (201):**

```json
{
  "mensagem": "Pedido criado com sucesso!",
  "pedido": {
    "orderId": "PED-001",
    "value": 350.75,
    "creationDate": "2026-03-08T10:00:00.000Z",
    "items": [
      { "productId": "PROD-A1", "quantity": 2, "price": 100.25 },
      { "productId": "PROD-B2", "quantity": 1, "price": 150.25 }
    ]
  }
}
```

## Postman

Importe a coleção de `postman/Jitterbit_API.postman_collection.json`.  
O token é salvo automaticamente ao executar o Login.

## Estrutura do Projeto

```
├── server.js                    # Entrada principal
├── swagger.js                   # Gerador Swagger
├── swagger-output.json          # Docs geradas (auto)
├── database.sqlite              # Banco SQLite (auto)
├── package.json
├── postman/
│   └── Jitterbit_API.postman_collection.json
└── src/
    ├── controllers/
    │   ├── authController.js    # Login/Register
    │   └── pedidoController.js  # CRUD Pedidos
    ├── DB/
    │   └── db.js                # Acesso ao SQLite
    ├── middleware/
    │   └── auth.js              # Middleware JWT
    ├── models/
    │   └── orderPedidos.js      # Mapeamento PT↔EN
    └── routes/
        ├── authRoutes.js        # Rotas auth
        └── orderRoutes.js       # Rotas pedidos
```

## Tecnologias

- **Express 5** — Framework HTTP
- **SQLite3** — Banco de dados local
- **JWT (jsonwebtoken)** — Autenticação
- **bcryptjs** — Hash de senhas
- **swagger-autogen + swagger-ui-express** — Documentação interativa
