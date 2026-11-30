# Flash Express

Site desenvolvido para o meu TCC do curso Técnico em Comércio da Etec Professor Milton Gazzetti.

A Flash Express é uma proposta de gráfica e loja de produtos personalizados em Santo Anastácio (SP). O site permite consultar o catálogo, personalizar produtos e solicitar orçamentos pelo WhatsApp.

## Tecnologias

- Angular
- TypeScript
- Tailwind CSS
- Node.js (No pelo)
- SQLite

## Como executar

É necessário ter o Node.js 22.16 ou superior instalado.

Na raiz do projeto, instale as dependências:

```bash
npm i
```

Crie o arquivo de configuração do backend:

```bash
cp backend/.env.example backend/.env
```

Para habilitar o WhatsApp, preencha `WHATSAPP_NUMBER` no `.env` com um número comercial, incluindo DDI e DDD, sem espaços ou símbolos.

Inicie a API:

```bash
npm run dev:api
```

Em outro terminal, inicie o frontend:

```bash
npm run dev:web
```

Acesse `http://localhost:4200`. O banco SQLite é criado automaticamente na primeira execução da API.
