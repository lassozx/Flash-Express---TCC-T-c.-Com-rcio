# Flash Express — MVP 1.0.0

Projeto acadêmico de uma gráfica e loja de produtos personalizados em Santo Anastácio/SP, baseado no TCC de Técnico em Comércio. Interface preta e dourada. Catálogo com 10 produtos das prioridades A e B do TCC. Ilustrações próprias em SVG; não representam fotografias de produtos reais. Preços de referência do plano estão no seed para uso futuro; nesta interface, a cotação é sob orçamento.

## Stack
Angular 20 (standalone components, Router, Reactive Forms, HttpClient), TypeScript, Tailwind CSS 4 e Angular CLI. Backend TypeScript com Node.js nativo (`node:http`, `node:sqlite`, `node:fs`, `node:path`), sem Express, Prisma ou driver externo. SQLite e SQL parametrizado. Node 22.16+ da série 22 ou Node 24 LTS; o módulo SQLite em Node 22 pode emitir aviso experimental.

## Rodar em desenvolvimento
Abra a pasta `flash-express-angular` no VS Code e, na raiz:

```bash
node -v
npm install
```

Terminal 1:
```bash
npm run dev:api
```

Terminal 2:
```bash
npm run dev:web
```

Abra http://localhost:4200. A API roda em http://127.0.0.1:3000. O proxy do Angular encaminha `/api/**` para o backend. Caso a porta 3000 esteja em uso, libere-a ou altere a porta tanto no `.env` do backend quanto no `frontend/proxy.conf.json`.

## Configuração e privacidade
O arquivo `backend/.env` está configurado com o número pessoal fornecido para testes locais. Se necessário, copie `backend/.env.example` para `backend/.env` e preencha `WHATSAPP_NUMBER` com DDI, DDD e número, só dígitos. Não compartilhe este ZIP sem remover o `.env`; utilize um número comercial próprio antes de publicar. O `.gitignore` exclui `.env` e o banco SQLite. O número de destino ficará visível no link de WhatsApp gerado pela API quando a solicitação for registrada; mantê-lo no servidor não o torna secreto. Nenhuma mensagem é enviada automaticamente: o cliente precisa confirmar o envio no WhatsApp. O status `registered` significa registro local, não envio ou venda confirmada. Nenhum contato real foi acionado durante os testes.

## Banco de dados
Na primeira execução, `backend/database/flash-express.db` é criado e preenchido com `schema.sql` e `seed.sql`. As tabelas são `categories`, `products`, `quotes` e `quote_items`. Para reinicializar os dados de demonstração, pare o servidor e remova o arquivo de banco e seus arquivos `-wal` e `-shm` se existirem (isso apaga os orçamentos registrados). Use o SQLite CLI ou uma ferramenta local para inspecionar o banco. Não há painel administrativo nem endpoint público para consultar orçamentos.

## API
- GET `/api/health` — estado do servidor
- GET `/api/categories` — categorias
- GET `/api/products` — catálogo
- GET `/api/products/:id` — detalhes
- POST `/api/quotes` — recebe `{"items":[{"productId":"camisetas","quantity":10,"details":"5 M e 5 G"}],"notes":"Para evento"}`, grava o orçamento em transação e retorna protocolo, mensagem e link de WhatsApp (ou null se não configurado).

## Testes
```bash
npm test
```
Os testes nativos usam um banco temporário e um telefone fictício: catálogo, detalhes, persistência, link codificado, validação, rotas privadas e JSON inválido. Não exigem instalar dependências.

## Build local
```bash
npm run build
npm start
```
Abra http://127.0.0.1:3000. O backend serve o build Angular e a API na mesma origem. Esta configuração é para execução local, não uma configuração de produção pronta.

## Limites do MVP
Sem login, checkout, pagamento, painel administrativo ou upload de imagens. Carrinho em memória (recarregar a página perde itens); não coleta nome ou telefone do cliente. Valida a quantidade, limita tamanho das requisições e usa consultas parametrizadas. Para expor na internet, utilize HTTPS, número comercial, controles de abuso/rate limit, política de privacidade, regras de retenção e backup do SQLite, além de testar o frontend em dispositivos reais. Não publicar este arquivo privado de configuração. O acesso ao registro npm estava indisponível no ambiente de criação, portanto o build Angular ainda precisa ser executado localmente. Os testes de integração do backend foram executados com sucesso.
