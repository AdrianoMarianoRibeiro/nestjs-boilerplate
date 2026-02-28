Resumo das combinações possíveis de vendas na API:

---

## Métodos de pagamento (`method`)

| Método       | Descrição                     | `installments`   | `customerId` obrigatório |
|-------------|-------------------------------|------------------|---------------------------|
| `CASH`      | Dinheiro                      | Opcional         | Não                       |
| `CREDIT_CARD` | Crédito                    | Opcional (≥ 1)   | Não                       |
| `DEBIT_CARD`  | Débito                     | Opcional         | Não                       |
| `PIX`       | PIX                           | Opcional         | Não                       |
| `TERM`      | A prazo (fiado)               | Obrigatório (≥ 1) | Sim                     |

---

## Formas de pagamento e uso de `installments`

### 1. **Um único pagamento (à vista)**
```json
{
  "items": [{ "productId": "uuid-produto", "quantity": 2 }],
  "payments": [
    { "method": "PIX", "amount": 179.80 }
  ]
}
```

### 2. **Vários pagamentos combinados**
```json
{
  "customerId": "uuid-cliente",
  "items": [
    { "productId": "uuid-produto-1", "quantity": 2 },
    { "productId": "uuid-produto-2", "quantity": 1 }
  ],
  "payments": [
    { "method": "PIX", "amount": 100 },
    { "method": "CREDIT_CARD", "amount": 79.80, "installments": 2 }
  ]
}
```

### 3. **CREDIT_CARD com parcelas**
- `installments` é opcional (padrão é 1).
- Se informado, deve ser `>= 1`.

```json
{ "method": "CREDIT_CARD", "amount": 300, "installments": 3 }
```

### 4. **TERM (a prazo / fiado)**
- **Regras específicas:**
  - `customerId` obrigatório.
  - Apenas um pagamento com `method: "TERM"` por venda.
  - `installments` obrigatório e `>= 1`.

```json
{
  "customerId": "uuid-cliente",
  "items": [{ "productId": "uuid-produto", "quantity": 1 }],
  "payments": [
    { "method": "TERM", "amount": 179.80, "installments": 3 }
  ]
}
```

---

## Validações obrigatórias

1. Soma de `payments[].amount` deve ser igual ao total dos itens.
2. Todos os `productId` e `quantity` devem existir e ter estoque suficiente.
3. Para `TERM`, `customerId` e `installments` são obrigatórios, e não pode haver mais de um pagamento TERM por venda.

---

## Exemplos rápidos

| Cenário              | Métodos usados            | `customerId` | `installments`      |
|----------------------|---------------------------|--------------|---------------------|
| Tudo em PIX          | `PIX`                     | Opcional     | Não usa             |
| Tudo em dinheiro     | `CASH`                    | Opcional     | Não usa             |
| Crédito 1x           | `CREDIT_CARD`             | Opcional     | 1 (ou omitido)      |
| Crédito parcelado    | `CREDIT_CARD`             | Opcional     | 2, 3, 4...          |
| Fiado                | `TERM`                    | Obrigatório  | Obrigatório (≥ 1)   |
| Misturado (PIX+Crédito) | `PIX`, `CREDIT_CARD` | Opcional | Apenas no CREDIT_CARD |

---

**Endpoint para listar métodos disponíveis:** `GET /api/v1/sales/payment-methods` — retorna os 5 métodos com id e nome.