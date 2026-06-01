## Gerenciador de Tarefas (estilo Trello)

Aplicação web full-stack que permite criar conta, gerenciar projetos e tarefas com prazo, prioridade e status — pronta para rodar localmente.

### Funcionalidades
- **Autenticação**: cadastro e login com email/senha (Lovable Cloud).
- **Projetos**: criar, listar e excluir projetos do usuário.
- **Tarefas (board Kanban)**: colunas A Fazer / Em Progresso / Concluído.
  - Criar tarefa com título, descrição, prazo (data) e prioridade (Baixa/Média/Alta).
  - Mudar status, editar e excluir.
  - Indicadores visuais de prioridade e prazo vencido.

### Stack
- React + TanStack Start + Tailwind + shadcn/ui (já no template).
- Lovable Cloud (Supabase) para auth + banco com RLS por usuário.

### Modelo de dados
- `projects` (id, user_id, name, created_at)
- `tasks` (id, project_id, title, description, due_date, priority, status, created_at)
- RLS: cada usuário só vê/edita seus próprios registros.

### Telas
1. `/auth` — login/cadastro.
2. `/` — lista de projetos (protegida).
3. `/project/$id` — board Kanban do projeto.

### Para rodar na sua máquina
Vou incluir um `README.md` com instruções:
- `bun install` (ou `npm install`)
- configurar `.env` com as credenciais do Lovable Cloud (geradas automaticamente — basta exportar do projeto)
- `bun run dev`

Posso seguir com a implementação?
