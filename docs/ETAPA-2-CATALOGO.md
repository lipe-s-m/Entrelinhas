# Etapa 2: do envio ao catálogo

## O que mudou

Vídeos salvos no SQLite aparecem automaticamente no catálogo e na página inicial,
com os envios mais recentes primeiro. A busca considera título, gênero e sinopse,
ignorando diferenças de maiúsculas e acentos. Arquivos já enviados também aparecem.

Os vídeos têm uma página pública em `/videos/assistir/:id`, com título, autor,
gênero, sinopse e player. A reprodução funciona sem login, inclusive quando o
navegador pede apenas um trecho do MP4. A confirmação do envio continua privada.

## Como isso funciona no Adonis

1. A rota GET `/videos` chama `StoriesController.index`.
2. O controller usa `Video.query()` para consultar o SQLite.
3. O relacionamento `belongsTo` do model conecta `videos.user_id` ao usuário.
4. `preload('author')` carrega os autores para exibir seus nomes. As consultas
   selecionam somente os campos necessários, sem e-mail ou senha nas telas públicas.
5. O controller filtra a busca e entrega os resultados à view Edge.
6. `story_card.edge` monta cada cartão, e o servidor responde com o HTML pronto.
7. Ao clicar em **Assistir vídeo**, `VideosController.show` carrega o registro
   e renderiza a página do player.

`video_stream.ts` compartilha o código de reprodução entre a página pública e a
confirmação privada, incluindo as respostas HTTP 206 usadas para avançar no vídeo.

## Para demonstrar na gravação

1. Envie um vídeo e clique em **Ver página do vídeo** na confirmação.
2. Abra o catálogo: o envio estará no início da lista.
3. Busque uma palavra do título, gênero ou sinopse.
4. Abra o resultado e reproduza o MP4.
5. Abra o mesmo endereço sem login para conferir o acesso público.

## Limites atuais

- Vídeos enviados podem ter duas alternativas textuais, adicionadas na [etapa de escolhas](ETAPA-4-ESCOLHAS.md).
- A história “A porta entre as árvores” é uma demonstração separada, com escolhas em texto.
- A busca carrega os registros locais e filtra em memória para manter a busca sem acentos
  no SQLite. Paginação e busca para catálogos grandes são melhorias futuras.
- As duas listagens de backoffice foram implementadas na [etapa 3](ETAPA-3-BO.md).

## Verificações

Oito testes funcionais cobrem o upload e o catálogo: listagem e ordem, busca,
detalhes públicos, reprodução, privacidade de dados, arquivo ausente e validações.
Os testes usam banco e arquivos separados dos envios reais.
