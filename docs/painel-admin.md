# Painel da loja (`/admin`)

A loja atualiza o catálogo sozinha, sem mexer no código:

- **Produtos:** foto (comprimida no navegador), preço inicial, categoria, atributo, prazo e **situação** (Disponível, Sob encomenda ou Esgotado). A situação vale na hora.
- **Vitrine:** chamada, título e texto da capa, as duas fotos com descrição e o destaque.
- **Mensagens do WhatsApp:** o texto que o cliente já recebe escrito, com prévia de como chega.
- **Loja:** nome, WhatsApp, cor, logo, título da seção e rótulos (Material e Prazo, Tamanho e Entrega...).

No site, produto esgotado aparece com a etiqueta e o botão "Avise-me quando voltar". Produto sob encomenda aparece com "Encomendar esta peça". A mensagem do WhatsApp muda junto.

`src/loja.ts` vira o catálogo inicial de cada implantação. Depois do primeiro "Salvar", vale o que está gravado no servidor. Na demonstração (`demonstracao: true`) o painel funciona, mas as alterações ficam só no navegador de quem testa.

## Hospedagem no Cloudflare Pages (sem custo)

1. **Workers & Pages → Create → Pages**, ligado a este repositório. Build: `npm run build`, pasta `dist`.
2. **Storage & Databases → KV**: crie um namespace (por exemplo `loja-nome-do-cliente`).
3. No projeto, **Settings → Bindings**: adicione um KV namespace com o nome `LOJA`.
4. **Settings → Variables and Secrets**: crie o segredo `ADMIN_SENHA` e entregue a senha à loja.
5. Refaça o deploy e entre em `https://seu-endereco/admin`.

## Testes

`npm test` (Vitest) cobre as regras e as funções do servidor em `tests/unit`. `npm run test:e2e` (Playwright) inclui o painel em `tests/painel.spec.ts`.
