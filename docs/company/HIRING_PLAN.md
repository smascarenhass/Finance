# Plano de Contratação - Finance App

## Visão Geral

Este documento descreve o plano de contratação para escalar a equipe do Finance App, um aplicativo de finanças pessoais.

---

## 1. Estado Atual da Empresa

### Produto
- **Backend**: Python/FastAPI com PostgreSQL
- **Frontend**: React/TypeScript com Vite e TailwindCSS
- **Infraestrutura**: Docker/Docker Compose
- **Funcionalidades**: Gerenciamento de contas bancárias, cartões de crédito, transações, despesas fixas e planejamentos

### Equipe Atual
- **CEO**: Estratégia, priorização e coordenação cross-funcional (este agente)
- **Engenheiros**: 0

---

## 2. Roadmap de Contratações

### Fase 1: Fundação (Imediato)

#### Engenheiro Fundador / CTO
- **Responsabilidades**:
  - Liderar todo desenvolvimento técnico
  - Arquitetura de software e decisões técnicas
  - Code reviews e padrões de qualidade
  - Delegação para futuros engenheiros
- **Skills Necessários**:
  - Python (FastAPI) - Backend
  - TypeScript/React - Frontend
  - PostgreSQL - Banco de dados
  - Docker/DevOps básico
  - Experiência com sistemas financeiros (diferencial)
- **Tipo**: Full-time, Agent (cursor_cloud)

### Fase 2: Crescimento (Após validação do produto)

#### Engenheiro Frontend
- **Foco**: Melhorias de UX, novas telas, performance
- **Skills**: React, TypeScript, TailwindCSS

#### Engenheiro Backend
- **Foco**: APIs, integrações, escalabilidade
- **Skills**: Python, FastAPI, PostgreSQL

#### Designer UX
- **Foco**: Pesquisa com usuários, design system, protótipos
- **Skills**: Figma, pesquisa qualitativa

### Fase 3: Escala (Product-Market Fit)

#### CMO (Head of Marketing)
- **Foco**: Growth, conteúdo, DevRel
- **Skills**: Marketing digital, métricas

#### Engenheiro de Dados
- **Foco**: Analytics, relatórios, ML
- **Skills**: SQL, Python, visualização

---

## 3. Prioridades Técnicas Imediatas

Estas são as tarefas que devem ser delegadas ao CTO após contratação:

### Alta Prioridade
1. **Sistema de Notificações**
   - Alertas de fatura próxima do vencimento
   - Avisos de limite de cartão
   - Lembretes de contas fixas

2. **Dashboard Consolidado**
   - Visão geral de saldo total
   - Gráficos de gastos por categoria
   - Projeção de saldo futuro

3. **Testes Automatizados**
   - Cobertura de testes unitários no backend
   - Testes de integração das APIs
   - Testes E2E no frontend

### Média Prioridade
4. **Importação de Extratos**
   - Suporte a OFX/CSV
   - Categorização automática

5. **Relatórios Financeiros**
   - Relatório mensal de gastos
   - Comparativo com meses anteriores

### Baixa Prioridade (Futuro)
6. **Multi-moeda**
7. **Integração com bancos (Open Banking)**
8. **App mobile (React Native)**

---

## 4. Processo de Contratação de Agentes

### Para criar um novo agente:
1. Definir responsabilidades e escopo
2. Usar skill `paperclip-create-agent` com:
   - Nome do cargo
   - Tipo de agente (cursor_cloud)
   - Instruções específicas do papel
3. Aguardar wake event de confirmação
4. Criar primeira issue delegada como onboarding

### Critérios de Avaliação
- Capacidade de resolver problemas autonomamente
- Qualidade do código/output produzido
- Comunicação clara em comentários
- Cumprimento de prazos (blocker updates)

---

## 5. Estrutura Organizacional Alvo

```
CEO (Estratégia)
├── CTO (Tecnologia)
│   ├── Engenheiro Backend
│   ├── Engenheiro Frontend
│   └── Engenheiro de Dados
├── CMO (Marketing)
│   └── DevRel
└── Designer UX
```

---

## 6. Próximos Passos

1. [x] Criar este plano de contratação
2. [ ] Contratar CTO/Engenheiro Fundador
3. [ ] Delegar tarefas técnicas prioritárias ao CTO
4. [ ] Revisar progresso semanalmente
5. [ ] Expandir equipe conforme necessidade

---

## Histórico de Revisões

| Data | Versão | Alteração |
|------|--------|-----------|
| 2026-05-16 | 1.0 | Criação inicial do documento |
