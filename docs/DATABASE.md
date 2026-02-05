# Documentação do banco de dados – Finance

Este documento descreve a conexão com o banco, as tabelas, relacionamentos e regras de negócio do projeto Finance.

---

## 1. Conexão e tecnologia

- **SGBD:** PostgreSQL
- **ORM:** SQLAlchemy (Python)
- **Configuração:** variável de ambiente `DATABASE_URL` (padrão: `postgresql://postgres:postgres@db:5432/finance`)
- **Criação das tabelas:** na subida da aplicação, `Base.metadata.create_all(bind=engine)` cria as tabelas que não existirem. Migrações manuais (colunas novas) são aplicadas por funções `_ensure_*` no `main.py` (ex.: `_ensure_balance_column`, `_ensure_transaction_title`).

---

## 2. Diagrama de relacionamentos (resumo)

```
users (1) ──────< banks          (contas bancárias)
   │
   ├──────────< cards           (cartões de crédito)
   │
   ├──────────< fixed_expenses   (contas fixas mensais)
   │
   └──────────< transactions    (movimentações)
                    │
                    ├── bank_id  ──> banks (conta usada)
                    └── card_id  ──> cards (opcional; gasto no cartão)
```

- **users** é a entidade central: um usuário tem várias contas (banks), vários cartões (cards), várias despesas fixas (fixed_expenses) e várias transações (transactions).
- **transactions** referenciam sempre um **bank** (conta onde entrou/saiu o dinheiro) e opcionalmente um **card** (quando a saída é no cartão de crédito).

---

## 3. Tabelas e colunas

### 3.1 `users`

| Coluna           | Tipo           | Obrigatório | Descrição |
|------------------|----------------|-------------|-----------|
| id               | INTEGER        | sim (PK)    | Identificador do usuário |
| name             | VARCHAR(255)   | sim         | Nome |
| email            | VARCHAR(255)   | sim, único  | E-mail (login) |
| hashed_password  | VARCHAR(255)   | sim         | Senha em hash (bcrypt) |
| balance          | NUMERIC(14,2)  | sim, default 0 | Saldo “legado”; hoje o saldo exibido vem da soma dos **banks** |
| salary_amount    | NUMERIC(14,2)  | não         | Valor do salário (para previsões) |
| salary_day       | INTEGER        | não         | Dia do mês em que o salário cai (1–31) |

- **Regra:** O saldo mostrado na API (`GET /balance`) é a **soma dos saldos de todas as contas (banks)** do usuário, não o campo `users.balance`. O `users.balance` é mantido por compatibilidade com transações antigas sem `bank_id`.

---

### 3.2 `banks`

| Coluna   | Tipo          | Obrigatório | Descrição |
|----------|---------------|-------------|-----------|
| id       | INTEGER       | sim (PK)    | Identificador da conta |
| user_id  | INTEGER (FK)  | sim         | Dono da conta → `users.id` |
| name     | VARCHAR(255)  | sim         | Nome da conta (ex.: Nubank, Conta corrente) |
| balance  | NUMERIC(14,2)  | sim, default 0 | Saldo atual da conta |

- **Regras:**
  - Só o dono (`user_id`) pode ver/alterar a conta.
  - Conta só pode ser excluída se `balance = 0`.
  - Transações de **entrada** e **saída (sem cartão)** alteram o `balance` da conta escolhida.

---

### 3.3 `cards`

| Coluna         | Tipo          | Obrigatório | Descrição |
|----------------|---------------|-------------|-----------|
| id             | INTEGER       | sim (PK)    | Identificador do cartão |
| user_id        | INTEGER (FK)  | sim         | Dono → `users.id` |
| name           | VARCHAR(255)  | sim         | Nome do cartão |
| due_day        | INTEGER       | sim         | Dia do vencimento da fatura (1–31) |
| closing_day    | INTEGER       | sim         | Dia do fechamento da fatura (1–31) |
| limit          | NUMERIC(14,2) | sim, default 0 | Limite de crédito (R$) |
| invoice_amount | NUMERIC(14,2) | sim, default 0 | Valor atual da fatura (soma dos gastos com `add_to_invoice = true`) |

- **Regras:**
  - Ao criar uma **saída** vinculada ao cartão com **add_to_invoice = true**, o valor é somado em `invoice_amount` e não pode ultrapassar `limit`.
  - Com **add_to_invoice = false**, o gasto só fica no histórico da fatura; `invoice_amount` não muda.
  - Ao **excluir** uma transação de saída no cartão com `add_to_invoice = true`, o valor é subtraído de `invoice_amount`.

---

### 3.4 `transactions`

| Coluna        | Tipo            | Obrigatório | Descrição |
|---------------|-----------------|-------------|-----------|
| id            | INTEGER         | sim (PK)    | Identificador da transação |
| user_id       | INTEGER (FK)    | sim         | Dono → `users.id` |
| bank_id       | INTEGER (FK)    | não*        | Conta usada → `banks.id` (*obrigatório na criação pela API) |
| card_id       | INTEGER (FK)    | não         | Cartão (só para type = expense) → `cards.id` |
| add_to_invoice| BOOLEAN         | sim, default true | Se true e for gasto no cartão, soma em `cards.invoice_amount` |
| type          | VARCHAR(20)    | sim         | `income` ou `expense` |
| category      | VARCHAR(50)    | sim         | Categoria (ex.: salary, purchase, card) |
| amount        | NUMERIC(14,2)   | sim         | Valor (sempre positivo) |
| title         | VARCHAR(200)   | não         | Título (ex.: nome do estabelecimento) |
| description   | TEXT            | não         | Descrição livre |
| created_at    | TIMESTAMP TZ    | sim         | Data/hora de criação |

**Categorias válidas:**

- **Entrada (income):** salary, bonus, other_income  
- **Saída (expense):** card, purchase, fixed, internet, subscription, other_expense  

- **Regras:**
  - **Entrada:** credita o valor no `balance` da conta (`bank_id`).
  - **Saída sem cartão:** debita o valor do `balance` da conta; não pode ficar negativa.
  - **Saída com cartão:** pode somar o valor na fatura (`add_to_invoice = true`) ou só registrar (`add_to_invoice = false`). Se somar, `fatura + valor` não pode passar do `limit` do cartão. O saldo da **conta** não é debitado quando a saída é no cartão.
  - **Exclusão:** reverte o saldo da conta (ou `user.balance` se não houver `bank_id`) e, se for gasto no cartão com `add_to_invoice = true`, reverte o `invoice_amount` do cartão.

---

### 3.5 `fixed_expenses`

| Coluna  | Tipo          | Obrigatório | Descrição |
|---------|---------------|-------------|-----------|
| id      | INTEGER       | sim (PK)    | Identificador |
| user_id | INTEGER (FK)  | sim         | Dono → `users.id` |
| name    | VARCHAR(255)  | sim         | Nome (ex.: Energia, Internet) |
| amount  | NUMERIC(14,2) | sim         | Valor mensal (R$) |

- Contas fixas são usadas para **previsões** (saldo do mês, projeções). Não alteram saldo nem fatura ao serem criadas/alteradas; são apenas cadastro para cálculo de “quanto vai sobrar no mês”.

---

## 4. Regras de negócio resumidas

| Ação | Efeito no banco |
|------|------------------|
| **Criar entrada** | `banks.balance` da conta escolhida aumenta. |
| **Criar saída (sem cartão)** | `banks.balance` da conta diminui (não pode ficar negativo). |
| **Criar saída (com cartão, add_to_invoice = true)** | `cards.invoice_amount` aumenta (não pode passar de `cards.limit`). Conta não é debitada. |
| **Criar saída (com cartão, add_to_invoice = false)** | Só grava a transação; `invoice_amount` e conta não mudam. |
| **Excluir transação** | Reverte o que foi feito: conta (ou user.balance) e, se for o caso, `cards.invoice_amount`. |
| **Saldo exibido (GET /balance)** | Soma de `banks.balance` de todas as contas do usuário. |
| **Excluir conta (bank)** | Só permitido se `banks.balance = 0`. |
| **Excluir cartão** | Sem restrição de fatura; cuidado com integridade se houver transações referenciando. |

---

## 5. Integridade e segurança

- **Isolamento por usuário:** todas as consultas filtram por `user_id` (ou por entidade que pertence ao usuário). O usuário autenticado só acessa seus próprios dados.
- **Foreign keys:** `banks.user_id`, `cards.user_id`, `fixed_expenses.user_id`, `transactions.user_id`, `transactions.bank_id`, `transactions.card_id` garantem que não existam contas, cartões ou transações órfãos.
- **Valores monetários:** `NUMERIC(14,2)` em todos os campos de valor para evitar erro de arredondamento.

---

## 6. Migrações aplicadas no startup (main.py)

As funções `_ensure_*` adicionam colunas em bancos já existentes, se ainda não existirem:

- `users`: balance, salary_amount, salary_day  
- `banks`: tabela e colunas (se criada depois)  
- `transactions`: bank_id, card_id, add_to_invoice, title  
- `cards`: invoice_amount  

Assim, deploys novos conseguem rodar em bancos antigos sem rodar scripts SQL à mão (para essas colunas).

---

## 7. Onde está no código

| Conceito | Onde |
|----------|------|
| Conexão e engine | `backend/app/database.py` |
| Config da URL | `backend/app/config.py` → `database_url` |
| Modelos (tabelas) | `backend/app/models/*.py` (user, bank, card, transaction, fixed_expense) |
| Saldo total (soma dos banks) | `backend/app/services/bank_service.py` → `get_total_balance`; `routers/balance.py` usa esse valor |
| Criação de transação e regras de conta/cartão | `backend/app/services/transaction_service.py` → `create_transaction`, `delete_transaction` |
| Categorias de transação | `backend/app/models/transaction.py` (constantes e CATEGORY_LABELS) |
