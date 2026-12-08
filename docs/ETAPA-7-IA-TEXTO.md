# Etapa 7: sugestões de texto com IA (DeepSeek)

A IA **ajuda a escrever**, não publica nada sozinha. Ela preenche formulários e a
pessoa revisa tudo antes de salvar. Os vídeos continuam sendo enviados pela pessoa.

## Onde aparece

- **Enviar vídeo → Começar com IA**: a partir de uma ideia em uma frase, a IA sugere
  título, gênero, sinopse e as duas escolhas com seus resultados.
- **Editor da história → Editar escolhas → Sugerir escolhas com IA**: sugere as duas
  escolhas do fim de uma cena, usando o título e a sinopse da história, a cena atual e
  as próximas cenas que já existem. As sugestões chegam como "Final em texto"; o autor
  pode trocar o destino por uma cena.

Sem chave configurada, esses botões simplesmente não aparecem.

## Configurar

No arquivo `.env` (que não vai para o Git):

```
DEEPSEEK_API_KEY=sua-chave
# opcional; o padrão é deepseek-flash
# DEEPSEEK_MODEL=deepseek-flash
```

Reinicie o servidor depois de alterar o `.env`. **Nunca** coloque a chave no código,
em commits ou no `.env.example`: uma chave que entra no histórico do Git precisa ser
trocada no painel da DeepSeek.

## Como funciona

1. O formulário da IA faz um POST normal (`/videos/rascunho-ia` ou
   `/meus-videos/:id/cenas/:sceneId/escolhas/ia`), protegido por login e CSRF.
2. `app/services/story_writer.ts` chama `POST https://api.deepseek.com/chat/completions`
   com `response_format: { type: 'json_object' }` e um exemplo do JSON esperado,
   como pede a documentação da DeepSeek. Tempo limite: 30 segundos.
3. A resposta passa por um validator do VineJS (gênero da lista, tamanhos máximos).
   Se vier vazia ou fora do formato, o service repete **uma vez** e depois desiste
   com uma mensagem amigável.
4. O controller devolve o rascunho como os "valores antigos" do formulário
   (`session.flash`): é o mesmo mecanismo que mantém os textos depois de um erro de
   validação. Por isso funciona sem JavaScript; o Alpine só mostra "Gerando…".
5. Cada pessoa pode fazer um pedido a cada 5 segundos, para cliques repetidos não
   gastarem a cota.

Os textos da IA são exibidos sempre escapados, como qualquer texto digitado.

## Testes

Nenhum teste chama a API de verdade. `tests/helpers/fake_deepseek.ts` sobe um servidor
local que imita a DeepSeek (o `.env.test` aponta `DEEPSEEK_BASE_URL` para ele).

- `tests/unit/story_writer.spec.ts`: validação das respostas e intervalo entre pedidos.
- `tests/functional/story_writer.spec.ts`: formulário preenchido e escapado, cabeçalho
  de autorização e modo JSON enviados, falha da API, resposta inválida com uma nova
  tentativa, limite de pedidos, visitante bloqueado e sugestões para uma cena com o
  contexto da história (só o autor).
