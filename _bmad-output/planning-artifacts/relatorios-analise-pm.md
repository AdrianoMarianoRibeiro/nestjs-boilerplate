# Análise: Relatórios Necessários para os Clientes (API Clothing Store)

**Autor:** PM (Product Manager)  
**Data:** 2026-03-07  
**Destinatário:** Adriano  
**Contexto:** Sistema multi-tenant (loja de roupas) — cada licença (cliente) precisa de relatórios para gestão do negócio.

---

## 1. O que já existe no projeto (base para relatórios)

| Área                   | O que existe hoje                                                                                                                             | Fonte (schema / API)                                  |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **Resumo operacional** | Dashboard por período (vendas, cancelamentos, pagamentos por método, itens vendidos, estoque in/out, dívidas criadas/pagas, sessões de caixa) | `DashboardSummary`, `GET /dashboard/summary`          |
| **Transações**         | Listagem paginada de transações do dashboard (auditoria)                                                                                      | `DashboardTransaction`, `GET /dashboard/transactions` |
| **Vendas por período** | Listagem paginada de vendas em um período                                                                                                     | `GET /dashboard/sales` (Sale)                         |
| **Contas a receber**   | Listagem por cliente com dívidas (PENDING/PARTIAL/PAID), agrupada por cliente                                                                 | `FindAccountsReceivableUseCase`, API customer-debt    |
| **Sessão de caixa**    | Resumo de uma sessão (vendas, totais por pagamento, sangria/suprimento, saldo esperado)                                                       | `CashierSessionSummaryUseCase`                        |
| **Recibo**             | Geração de recibo em texto para uma venda                                                                                                     | `GenerateReceiptUseCase`                              |
| **Listagens**          | Vendas, movimentações de estoque, sessões de caixa, produtos, categorias, clientes (todos paginados via API)                                  | Múltiplos controllers                                 |

**Conclusão:** Há **dados e consultas** para alimentar relatórios; não há hoje **relatórios formalizados** (PDF/Excel, filtros de negócio claros, entregáveis para o usuário final).

---

## 2. Relatórios necessários para os clientes (priorizados)

Com base no schema Prisma e no domínio loja de roupas (vendas, estoque, caixa, clientes, dívidas), estes são os relatórios que fazem sentido para **gerar para os clientes** (por licença).

### Prioridade alta (gestão diária e financeira)

1. **Relatório de vendas**
   - **Objetivo:** Ver quanto vendeu em um período, por forma de pagamento, por operador.
   - **Dados:** Sale, SaleItem, SalePayment, User (operador). Filtros: data início/fim, opcional vendedor, método de pagamento.
   - **Entregável:** Listagem + totais. Exportação PDF/Excel desejável.
   - **Base no projeto:** Dashboard summary + `GET /dashboard/sales`; pode precisar agrupamentos (por dia, por vendedor, por método).

2. **Relatório de contas a receber (a receber / inadimplência)**
   - **Objetivo:** Saber quem deve, quanto, parcelas vencidas e a vencer.
   - **Dados:** CustomerDebt, CustomerDebtInstallment, Customer. Filtros: status (PENDING/PARTIAL/PAID), data de vencimento.
   - **Entregável:** Listagem por cliente (já existe em parte); relatório de “vencimentos” (por data) e opção de exportação.
   - **Base no projeto:** `FindAccountsReceivableUseCase`; falta relatório de vencimentos por data e export.

3. **Relatório de caixa (sessões / consolidado)**
   - **Objetivo:** Fechamento por sessão e visão consolidada por período (sangria, suprimento, totais por pagamento).
   - **Dados:** CashierSession, CashierMovement, Sale (pagamentos). Filtros: data início/fim, opcional por operador.
   - **Entregável:** Resumo por sessão (já existe) + relatório consolidado de várias sessões + export.
   - **Base no projeto:** `CashierSessionSummaryUseCase`, listagem de sessões; falta consolidado e export.

### Prioridade média (estoque e produtos)

4. **Relatório de movimentação de estoque**
   - **Objetivo:** Entradas e saídas por período, por produto ou por tipo.
   - **Dados:** StockMovement, Product, Category. Filtros: data início/fim, produto, tipo (IN/OUT).
   - **Entregável:** Listagem + totais (entradas x saídas). Export PDF/Excel.
   - **Base no projeto:** `FindAllStockMovementsUseCase`, `FindStockMovementsByProductUseCase`; falta agregação e formato “relatório”.

5. **Relatório de produtos (estoque atual e alertas)**
   - **Objetivo:** Ver estoque atual, produtos abaixo do mínimo, margem (preço custo x venda).
   - **Dados:** Product, Category. Filtros: categoria, status, “abaixo do mínimo”.
   - **Entregável:** Listagem com quantidade, mínimo, margem; destaque para abaixo do mínimo. Export.
   - **Base no projeto:** Listagem de produtos; falta visão “relatório” com margem e alerta de mínimo.

### Prioridade média-baixa (visão gerencial e clientes)

6. **Relatório de desempenho por vendedor/operador**
   - **Objetivo:** Quem vendeu quanto em um período.
   - **Dados:** Sale, User. Filtros: data início/fim.
   - **Entregável:** Listagem por usuário com totais (quantidade de vendas, valor). Export.
   - **Base no projeto:** Dados em Sale.userId; falta agregação e endpoint/relatório dedicado.

7. **Relatório de clientes (base e comportamento)**
   - **Objetivo:** Base de clientes, opcionalmente quem mais comprou ou quem tem dívida.
   - **Dados:** Customer, Sale (opcional), CustomerDebt (opcional). Filtros: busca, “com dívida”, “mais compras”.
   - **Entregável:** Listagem enriquecida (total comprado, dívida atual). Export.
   - **Base no projeto:** CRUD clientes + contas a receber; falta relatório consolidado e export.

### Prioridade baixa (complementares)

8. **Relatório resumo executivo (dashboard exportável)**
   - **Objetivo:** Mesmos indicadores do dashboard, em PDF/Excel, para um período.
   - **Dados:** DashboardSummary (ou recálculo a partir de Sales, Stock, Debt, Cashier).
   - **Entregável:** Um PDF/Excel com totais e, se possível, gráficos (pode ser fase 2).
   - **Base no projeto:** `GetDashboardSummaryUseCase`; falta apenas export.

9. **Relatório de parcelas a vencer (próximos N dias)**
   - **Objetivo:** Parcelas que vencem nos próximos X dias para cobrança.
   - **Dados:** CustomerDebtInstallment (status PENDING), Customer.
   - **Entregável:** Listagem por data de vencimento. Export.
   - **Base no projeto:** Extensão do domínio de contas a receber.

---

## 3. O que está faltando no sistema (gaps)

- **Exportação:** Nenhum endpoint gera PDF ou Excel hoje; só JSON e recibo em texto.
- **Agregações “de relatório”:** Várias listagens existem; faltam agrupamentos (por dia, por vendedor, por método de pagamento) e totais consolidados em formato de relatório.
- **Filtros de período unificados:** Vários DTOs já têm período; padronizar e reutilizar em relatórios.
- **Permissões:** Definir quais relatórios são ADMIN apenas e quais OPERATOR pode ver (alinhar com Roles existentes).

---

## 4. Recomendações do PM

1. **Tratar “relatórios” como um bloco de produto:** Um epic “Relatórios para clientes” com stories por relatório (e, se fizer sentido, uma story “Exportação PDF/Excel” compartilhada).
2. **Priorizar:** Vendas → Contas a receber → Caixa → Estoque/Produtos → Vendedor/Clientes → Resumo executivo e parcelas a vencer.
3. **Reaproveitar ao máximo:** Use cases e repositórios atuais (dashboard, sales, customer-debt, cashier, stock, products); novas use cases podem apenas orquestrar e formatar para “relatório” + export.
4. **Formato de entrega:** Decidir cedo se a primeira entrega é só API (JSON estruturado para relatório) e depois export, ou já API + export; isso impacta backlog (bibliotecas PDF/Excel).

---

## 5. Próximo passo sugerido

Usar o comando **[CE] Create Epics and Stories** (Create Epics and Stories) com este documento como contexto para gerar a lista de épicos e user stories que vão guiar o desenvolvimento dos relatórios.

---

_Documento gerado a partir da análise do repositório (schema Prisma, módulos e use cases) e do papel de Product Manager do BMAD._
