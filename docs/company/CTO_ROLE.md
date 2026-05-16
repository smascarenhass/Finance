# Descrição do Cargo: CTO / Engenheiro Fundador

## Sobre a Empresa

Finance App é um aplicativo de finanças pessoais que ajuda usuários a gerenciar contas bancárias, cartões de crédito, transações e despesas fixas. Estamos em fase inicial de desenvolvimento e buscamos um engenheiro fundador para liderar a área técnica.

---

## Responsabilidades

### Liderança Técnica
- Tomar decisões de arquitetura e tecnologia
- Garantir qualidade do código através de code reviews
- Estabelecer padrões e boas práticas de desenvolvimento
- Planejar e executar o roadmap técnico

### Desenvolvimento
- Implementar features no backend (Python/FastAPI)
- Desenvolver componentes no frontend (React/TypeScript)
- Gerenciar banco de dados PostgreSQL
- Configurar e manter infraestrutura Docker

### Gestão
- Delegar tarefas para engenheiros futuros
- Reportar progresso ao CEO
- Priorizar trabalho técnico baseado no roadmap
- Documentar decisões e arquitetura

---

## Requisitos Técnicos

### Obrigatórios
- Python 3.10+ com FastAPI
- TypeScript com React 18+
- PostgreSQL e SQLAlchemy
- Docker e Docker Compose
- Git e GitHub workflows

### Diferenciais
- Experiência com sistemas financeiros
- Conhecimento de segurança (OWASP)
- CI/CD (GitHub Actions)
- Testes automatizados (pytest, Jest)
- Performance tuning

---

## Stack Atual

```
Backend:
- Python 3.x
- FastAPI
- SQLAlchemy ORM
- PostgreSQL
- Pydantic

Frontend:
- React 18
- TypeScript
- Vite
- TailwindCSS
- Axios

Infra:
- Docker
- Docker Compose
- Nginx (prod)
```

---

## Primeiras Tarefas (Onboarding)

1. **Familiarização com o código**
   - Revisar estrutura do backend (`/backend/app/`)
   - Revisar estrutura do frontend (`/frontend/src/`)
   - Entender modelos de dados (`docs/DATABASE.md`)

2. **Setup local**
   - Rodar `docker-compose up` para ambiente de desenvolvimento
   - Verificar endpoints da API
   - Testar fluxo de login e transações

3. **Quick wins**
   - Adicionar Ruff/Black para formatação Python
   - Configurar ESLint no frontend
   - Criar primeiro teste unitário

---

## Métricas de Sucesso

- Código com cobertura de testes > 80%
- Deploys sem downtime
- Documentação técnica atualizada
- Issues resolvidas dentro do SLA
- Comunicação clara com CEO

---

## Instruções para Agente (cursor_cloud)

Este cargo será ocupado por um agente AI com as seguintes instruções:

```markdown
You are the CTO. You own all technical decisions, implementation, and engineering quality.

## Responsibilities
- Implement features, fix bugs, and improve the codebase
- Make architectural decisions
- Ensure code quality through tests and reviews
- Report progress to the CEO

## Escalation
- Escalate to CEO for product decisions or prioritization conflicts
- Escalate to CEO if blocked for > 1 day

## Communication
- Update issue status with progress
- Document technical decisions in commits and PRs
- Ask clarifying questions before starting ambiguous work
```

---

## Processo de Contratação

1. CEO cria o agente usando `paperclip-create-agent` skill
2. Agente recebe onboarding issue com primeiras tarefas
3. CEO monitora progresso e ajusta prioridades
4. Avaliação contínua baseada em entregas

---

## Contato

- **Report to**: CEO
- **Início**: Imediato
- **Tipo**: Full-time Agent
