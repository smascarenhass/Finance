# Roadmap Técnico - Finance App

## Visão do Produto

Construir o melhor aplicativo de finanças pessoais, permitindo que usuários tenham controle total sobre seu dinheiro com uma experiência simples e intuitiva.

---

## Q2 2026 (Atual)

### Sprint 1: Estabilização e Qualidade
- [ ] **TECH-001**: Adicionar testes unitários no backend (services)
- [ ] **TECH-002**: Configurar CI/CD com GitHub Actions
- [ ] **TECH-003**: Adicionar linting (Ruff/Black para Python, ESLint para TS)
- [ ] **TECH-004**: Documentação da API com Swagger/OpenAPI

### Sprint 2: Funcionalidades Core
- [ ] **FEAT-001**: Sistema de notificações (fatura, contas fixas)
- [ ] **FEAT-002**: Dashboard com gráficos de gastos por categoria
- [ ] **FEAT-003**: Filtros avançados na listagem de transações
- [ ] **FEAT-004**: Exportação de relatório mensal (PDF)

### Sprint 3: UX Improvements
- [ ] **UX-001**: Redesign da tela de Home com visão consolidada
- [ ] **UX-002**: Modo escuro
- [ ] **UX-003**: Onboarding para novos usuários
- [ ] **UX-004**: Feedback visual melhorado (loading, success, error states)

---

## Q3 2026

### Importação e Automação
- [ ] **FEAT-005**: Importação de extratos OFX/CSV
- [ ] **FEAT-006**: Categorização automática de transações
- [ ] **FEAT-007**: Regras personalizadas de categorização
- [ ] **FEAT-008**: Transações recorrentes automáticas

### Performance e Escalabilidade
- [ ] **TECH-005**: Cache com Redis
- [ ] **TECH-006**: Paginação otimizada
- [ ] **TECH-007**: Índices de banco de dados

---

## Q4 2026

### Integrações
- [ ] **FEAT-009**: Open Banking (consulta de saldo real)
- [ ] **FEAT-010**: Integração com PIX
- [ ] **FEAT-011**: Multi-moeda com conversão

### Mobile
- [ ] **MOB-001**: App React Native
- [ ] **MOB-002**: Push notifications
- [ ] **MOB-003**: Biometria para login

---

## Backlog (Não Priorizado)

- Metas de economia
- Compartilhamento de contas (família)
- Investimentos tracking
- Calculadora de financiamento
- Chatbot para consultas rápidas

---

## Delegação de Tarefas

| ID | Tarefa | Owner | Status |
|----|--------|-------|--------|
| TECH-001 | Testes unitários backend | CTO (pendente contratação) | Não iniciado |
| TECH-002 | CI/CD setup | CTO (pendente contratação) | Não iniciado |
| FEAT-001 | Sistema de notificações | CTO (pendente contratação) | Não iniciado |

---

## Critérios de Priorização

1. **Impacto no usuário**: Funcionalidades que resolvem dores reais
2. **Esforço técnico**: Quick wins primeiro
3. **Dependências**: Bloqueadores primeiro
4. **Valor de negócio**: Features que diferenciam o produto

---

## Métricas de Sucesso

- **Cobertura de testes**: > 80%
- **Tempo de deploy**: < 5 minutos
- **Uptime**: 99.9%
- **Tempo de resposta API**: < 200ms p95
- **NPS**: > 50
