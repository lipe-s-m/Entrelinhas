# Etapa 6: história ramificada (grafo de cenas)

As escolhas deixaram de terminar só em texto. Agora cada vídeo é uma **cena**, e cada
escolha pode levar a **outra cena**. Caminhos diferentes podem chegar à mesma cena:
os ramos se reencontram.

```
A caminho da Rural (parte 1)
  ├─ "Cortar pela floresta" ─▶ Pela floresta (parte 2) ─ "Correr pela trilha" ─┐
  │                                  └─ "Parar para descansar" → final em texto │
  └─ "Seguir pela estrada"  ─▶ Pela estrada  (parte 2) ─ "Pegar o ônibus" ─────┴─▶ Chegada à Rural (parte 3, fim)
                                     └─ "Voltar para casa" → final em texto
```

Essa história de exemplo é criada pelo `node ace db:seed`.

## Regras

- A **cena inicial** representa a história no catálogo; as demais cenas não aparecem soltas.
- Cada cena tem **duas escolhas ou nenhuma**. Sem escolhas, a cena é um **final**.
- Cada escolha leva a **outra cena** ou termina em um **texto** (o formato antigo).
- No máximo **3 partes** por caminho. Nada de ciclos, de voltar à cena inicial ou de
  uma cena levar a ela mesma. As duas escolhas de uma mesma cena não podem ir para o
  mesmo lugar.
- **Reencontro é permitido**: escolhas de cenas diferentes podem apontar para a mesma cena.

## Como usar

1. Envie um vídeo normalmente: ele vira a cena inicial.
2. Em **Meu perfil → Montar** (ou na confirmação do envio), abra o editor da história.
3. Em **Adicionar cena**, envie o vídeo de cada parte seguinte.
4. Em **Editar cena**, mude título e descrição ou troque o vídeo (opcional). Na cena
   inicial também dá para mudar a sinopse e o gênero, que passa para todas as cenas.
5. Em **Editar escolhas** de uma cena, dê o texto do botão e escolha o destino:
   uma cena da lista ou **Final em texto**.
6. O editor mostra as cenas por parte (1, 2, 3) e avisa quais ainda estão sem ligação.

Quem assiste vê as escolhas **quando o vídeo termina** (ou clica em *Pular para as
escolhas*), segue para a próxima cena e, na última, vê **Fim da história**. A barra no
topo mostra a história, a escolha que trouxe a pessoa até ali e **Recomeçar**.

## Como funciona no código

| Peça | Arquivo |
| --- | --- |
| Migration | `database/migrations/1794800000000_create_video_choices_table.ts`: cria `video_choices` e `videos.root_video_id`, e **copia** as escolhas em texto antigas antes de remover as quatro colunas |
| Models | `Video` ganhou `root`, `scenes` e `choices`; novo `VideoChoice` com `target` |
| Regras do grafo | `app/services/story_graph.ts`: funções puras `reaches`, `longestPath`, `scenePart`, `linkProblem` e `planSceneChoices` |
| Editor | `app/controllers/story_controller.ts`, views em `resources/views/pages/story/` |
| Editar cena | `StoryController.updateScene`: o MP4 novo é gravado antes e o antigo só é apagado depois que o banco aponta para o novo |
| Player | `VideosController.show` e `pages/videos/show.edge`; `resources/js/story_player.js` revela as escolhas no fim do vídeo |
| Formulário de escolhas | `resources/js/scene_choices.js` mostra o campo de texto só para "Final em texto" |
| Remoção | `VideosController.destroy`: remover a cena inicial remove a história inteira e os arquivos; remover uma cena apaga as escolhas que levavam a ela |

Rotas novas, todas com login e só para o autor (outra conta recebe 404):

- `GET /meus-videos/:id/historia`
- `POST /meus-videos/:id/cenas`
- `GET /meus-videos/:id/cenas/:sceneId/editar` e `PUT /meus-videos/:id/cenas/:sceneId`
- `GET|PUT /meus-videos/:id/cenas/:sceneId/escolhas`

### Cuidado registrado na migration

No SQLite, remover colunas faz o knex **recriar** a tabela `videos`. Com chaves
estrangeiras ativas, isso apagaria em cascata as linhas de `video_choices` já criadas.
Por isso a migration lê as escolhas antigas para a memória, remove as colunas primeiro
e só depois cria a tabela nova e insere os dados. A ida e a volta (`migration:rollback`)
foram testadas num banco com envios reais.

## Testes

- `tests/unit/story_graph.spec.ts` (18): caminhos, partes, reencontro permitido,
  ciclo, volta ao início, quarta parte e as mensagens do formulário.
- `tests/functional/story.spec.ts` (11): envio de cena pelo editor, ligação com
  reencontro e navegação até o fim, recusa de ciclo, acesso só do autor, remoções e
  edição de cena (textos, gênero da cena inicial, troca de vídeo e validação).
