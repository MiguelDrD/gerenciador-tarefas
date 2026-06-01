# Gerenciador de Tarefas (estilo Trello)

App web com autenticação local, projetos e board Kanban (a fazer / em progresso / concluído) com prazo, prioridade e status. Os dados ficam no `localStorage` do navegador — **não precisa de backend**, basta rodar e usar.

## Rodando na sua máquina

Pré-requisitos: [Bun](https://bun.sh) ou Node 20+.

```bash
# 1. Instalar dependências
bun install     # ou: npm install

# 2. Iniciar em modo dev
bun run dev     # ou: npm run dev

# 3. Abrir no navegador
# http://localhost:8080
```

### Build de produção

```bash
bun run build
bun run start
```

### Deploy na Vercel

1. Confirme que o projeto está no GitHub ou em um repositório remoto acessível.
2. Crie um projeto no Vercel e aponte para este repositório.
3. A Vercel deve usar automaticamente `npm run build` e escrever para `.vercel/output`.

> Se preferir, use o `vercel.json` já incluído para exigir o build com `npm run build`.

## Funcionalidades

- Criar conta / fazer login (armazenamento local).
- Criar e excluir projetos.
- Adicionar tarefas com título, descrição, **prazo**, **prioridade** (Baixa/Média/Alta) e **status**.
- Mover tarefas entre colunas do Kanban.
- Indicador visual de prazo vencido.

## Observações

- Autenticação é apenas local (demo). Para uso real, integre um backend (ex.: Supabase, Lovable Cloud).
- Os dados ficam no navegador. Limpar o `localStorage` apaga tudo.
