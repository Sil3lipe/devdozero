# `<devdozero/>` — Plataforma Interativa de Aprendizagem Web

Plataforma completa em português para aprender **HTML, CSS e JavaScript do zero ao portfólio**, combinando trilhas progressivas, playground de código ao vivo no navegador, repetição espaçada, desafios práticos e projetos guiados.

---

## Principais Funcionalidades

- **3 Trilhas Progressivas (44 lições):** HTML (Estrutura), CSS (Estilo) e JavaScript (Lógica, DOM e APIs), cada uma com explicação direta, exemplo de código, exercício prático, quiz rápido e retomada automática na URL (`?licao=...`).
- **Playground Ao Vivo no Navegador:** Editor integrado de HTML, CSS e JS com preview isolado (`<iframe sandbox>`) e saída do `console.log` em tempo real nas lições, desafios e projetos.
- **Painel de Evolução e Ofensiva (*Streak*):** Acompanhamento de dias seguidos estudando, contadores gerais, botão inteligente *"Continuar de onde parou"* e selos de trilha dominada.
- **100 Desafios + 100 Projetos de Portfólio:** Filtros por tecnologia e nível, dicas graduais, passo a passo, prototipagem rápida e registro dos links entregues no GitHub / GitHub Pages.
- **Memorização Ativa:** Flashcards com persistência de cartões dominados e quiz dinâmico de múltipla escolha, além de guia de **Referência** pesquisável.
- **Tira-dúvidas Integrado:** Busca em tempo real nas respostas mais votadas do Stack Overflow (PT/EN) com sanitização de HTML no cliente.
- **Sincronização Offline-First + Nuvem:** Estude sem conta salvando no `localStorage`; ao entrar, todo o progresso é mesclado automaticamente na nuvem (Supabase).
- **Segurança, Privacidade (LGPD) e Painel Admin:**
  - Row Level Security (RLS), limites anti-abuso via *triggers* PostgreSQL, cabeçalhos HTTP/CSP, proteção CSRF e detecção de novo dispositivo.
  - Sugestão criptográfica de senha forte, exportação completa dos dados em `.json` e exclusão definitiva da conta (*server function*).
  - Rota `/admin` protegida no servidor por validação JWT (`ADMIN_EMAIL`).

---

## Stack Tecnológica

- **Frontend & SSR:** [TanStack Start](https://tanstack.com/start) · [TanStack Router](https://tanstack.com/router) · React 19 · TypeScript
- **Estilização:** Tailwind CSS v4 (Design System em `oklch` com tema claro e escuro)
- **Autenticação & Banco de Dados:** Supabase (PostgreSQL + Auth + RLS)
- **Servidor & Deploy:** Nitro (`node-server` / Serverless) · Docker (*multi-stage* em `node:22-alpine`)

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 20+ e npm

### Passo a passo

```bash
# 1. Instale as dependências
npm install

# 2. Crie o arquivo .env a partir do exemplo e preencha suas chaves do Supabase
cp .env.example .env

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:8080` no navegador.

---

## Executando com Docker

O projeto conta com `Dockerfile` *multi-stage* enxuto (sem `node_modules` na imagem final, executando com usuário não-root e `HEALTHCHECK`):

```bash
docker compose up --build
```

Acesse `http://localhost:3000`.

---

## Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento na porta `8080` |
| `npm run build` | Gera o build de produção otimizado |
| `npm run test` | Executa os testes automatizados com Vitest |
| `npm run lint` | Verifica padrões de código com ESLint |

---

## Licença

Projeto desenvolvido para fins educacionais e de portfólio.
