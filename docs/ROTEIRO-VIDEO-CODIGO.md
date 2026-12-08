# Roteiro do vídeo de código — arquitetura do Entrelinhas

Este roteiro é para gravar **o código**, mostrando como o projeto está organizado. É o
complemento do vídeo das funcionalidades
([roteiro do vídeo da entrega final](ROTEIRO-VIDEO-ENTREGA-FINAL.md)).

- **Duração sugerida:** 5 a 7 minutos.
- **Narração:** opcional. Cada trecho tem uma **fala** curta (para gravar a voz) e uma
  **legenda** (para usar se for sem voz).
- **Objetivo:** o professor precisa ver *onde* está cada requisito (rotas, autenticação,
  autorização, validação, ORM, componentes, JavaScript no cliente, estilização) e
  entender o caminho de uma requisição.

## Antes de gravar

1. Abra a pasta do projeto no VS Code (ou outro editor).
2. **Aumente a fonte** do editor (Ctrl + `+` duas ou três vezes) para ficar legível
   no vídeo. Feche painéis que não serão usados.
3. Para abrir um arquivo rápido: **Ctrl+P** e digite o nome (ex.: `routes.ts`).
4. Para ir a uma linha: **Ctrl+G** e o número. As linhas indicadas abaixo são
   aproximadas; procure pelo nome da função se tiver mudado.
5. **Nunca abra o arquivo `.env`**: ele tem a chave da IA. Se aparecer por engano,
   corte ou borre na edição.

## Visão geral: o caminho de uma requisição

Mostre este desenho na tela (pode ser deste próprio arquivo) no começo do vídeo:

```
Navegador
   │  GET/POST (formulários HTML)
   ▼
start/routes.ts ──► middlewares (auth, guest, admin)   ── start/kernel.ts
   ▼
app/controllers/*        (coordena a ação)
   ├─► app/validators/*  (VineJS: valida os dados)
   ├─► app/models/*      (Lucid ORM: banco SQLite)
   ├─► app/services/*    (regras: grafo da história, IA, arquivos)
   ▼
resources/views/*.edge   (Edge monta o HTML no servidor — SSR)
   ▼
HTML pronto + resources/css + resources/js (Alpine e scripts pequenos)
```

## Sequência

| # | Tempo | Arquivo | Legenda |
| --- | --- | --- | --- |
| 1 | 0:00–0:40 | Árvore de pastas | **Organização do projeto (AdonisJS 7)** |
| 2 | 0:40–1:20 | `start/routes.ts` | **Rotas e middlewares** |
| 3 | 1:20–1:50 | `app/middleware/admin_middleware.ts` | **Autorização do BO** |
| 4 | 1:50–2:40 | `app/models/video.ts`, `video_choice.ts` e a migration | **ORM: models, relacionamentos e migrations** |
| 5 | 2:40–3:20 | `app/controllers/videos_controller.ts` | **Controller: remover vídeo com autorização** |
| 6 | 3:20–3:50 | `app/validators/user.ts` | **Validação com VineJS** |
| 7 | 3:50–4:40 | `app/services/story_graph.ts` | **Regras do grafo da história** |
| 8 | 4:40–5:20 | `app/services/story_writer.ts` | **Integração com IA (DeepSeek)** |
| 9 | 5:20–6:00 | Views e componentes Edge | **Componentização e SSR** |
| 10 | 6:00–6:30 | `resources/js` e `resources/css` | **JavaScript no cliente e estilização** |
| 11 | 6:30–7:00 | `tests/` e terminal | **Testes automatizados** |

---

### 1. Organização do projeto

Mostre a árvore de pastas no painel lateral, abrindo uma por uma:
`app/` (controllers, models, validators, services, middleware), `start/` (rotas),
`resources/` (views, css, js), `database/` (migrations, factories, seeders), `tests/`
e `docs/`.

> **Fala:** "O Entrelinhas é feito em AdonisJS 7, com renderização no servidor. Em `app`
> ficam controllers, models, validators, services e middlewares; em `resources`, as
> views Edge, o CSS e o JavaScript do navegador; em `database`, as migrations, as
> factories e o seed; e em `tests`, os testes automatizados."

### 2. Rotas e middlewares — `start/routes.ts`

- Linha ~24: o grupo do BO com `.use([middleware.auth(), middleware.admin()])`.
- Linha ~34: `router.delete('/videos/:id', ...)` dentro do grupo com login.
- Linhas ~36–55: as rotas do editor da história e da IA.
- Linha ~80: as rotas do perfil (`/perfil`, `/perfil/editar` com `put`).

> **Fala:** "Cada URL aponta para a ação de um controller. Os grupos aplicam
> middlewares: `auth` exige login e `admin` exige permissão de administrador. Como
> formulário HTML só envia GET e POST, o Adonis simula PUT e DELETE com `_method`."

### 3. Autorização do BO — `app/middleware/admin_middleware.ts`

Mostre a linha ~8: `if (!auth.user?.isAdmin)` devolvendo **403** com a página de erro.

> **Fala:** "Esse middleware roda antes do controller do BO. Mesmo digitando a URL, quem
> não é administrador recebe 403. Esconder o link não basta: a regra está no servidor."

### 4. ORM — `app/models/video.ts`, `app/models/video_choice.ts` e a migration

- Em `video.ts`, linhas ~13–23: `belongsTo author`, `belongsTo root`,
  `hasMany scenes` e `hasMany choices`.
- Linha ~35: `canBeRemovedBy(user)`.
- Em `video_choice.ts`: `belongsTo target`, a cena para onde a escolha leva.
- Abra `database/migrations/1794800000000_create_video_choices_table.ts` e mostre
  `legacyChoices` (linha ~17) e o comentário acima dele.

> **Fala:** "Cada vídeo é uma cena. A tabela `videos` se relaciona com ela mesma: as
> cenas apontam para a cena inicial. As escolhas ficam em `video_choices` e apontam
> para a cena de destino. Essa migration também moveu os dados antigos: as escolhas
> que eram colunas viraram linhas da tabela nova, sem perder nada."

### 5. Controller — `app/controllers/videos_controller.ts`

Vá até `destroy` (linha ~126):
- 404 se o vídeo não existe; **403** se `!video.canBeRemovedBy(user)`.
- Se for a cena inicial, junta todas as cenas da história.
- `db.transaction(...)` (linha ~145): apaga escolhas e vídeos juntos.
- Depois apaga os arquivos MP4 e redireciona com a mensagem de sucesso.

> **Fala:** "O controller coordena a ação. Primeiro confere a permissão: só o autor ou
> um administrador removem. A remoção roda numa transação, então ou tudo sai do banco
> ou nada sai. Remover a cena inicial remove a história inteira."

### 6. Validação — `app/validators/user.ts`

Mostre `updateProfileValidator` (linha ~25) e o `filter` da regra `unique` (linha ~30).

> **Fala:** "Os dados são validados no servidor com VineJS. Ao editar o perfil, o e-mail
> precisa ser único, mas ignorando a própria conta: é isso que esse `filter` faz. Se a
> validação falha, o Adonis volta ao formulário com os erros e os textos digitados."

### 7. Grafo da história — `app/services/story_graph.ts`

- Comentário do topo do arquivo: nós, arestas e reencontro.
- `linkProblem` (linha ~79): proíbe ligar a cena a ela mesma, voltar à cena inicial,
  criar ciclo e passar de 3 partes.
- `planSceneChoices` (linha ~113): transforma o formulário nas escolhas a gravar.
- Abra `tests/unit/story_graph.spec.ts` e mostre a lista de casos recusados.

> **Fala:** "As regras da história ramificada ficam num service separado, sem banco e sem
> HTTP. Duas escolhas podem levar à mesma cena, mas ciclos e histórias com mais de três
> partes são recusados. Como são funções puras, cada regra tem teste unitário."

### 8. Integração com IA — `app/services/story_writer.ts`

- Linha ~13: a IA só aparece se `DEEPSEEK_API_KEY` existir **no .env** (não abra o .env).
- `complete` (linha ~86): chamada à API da DeepSeek com `response_format: json_object`.
- Linha ~124: uma nova tentativa se a resposta vier inválida.
- `withDistinctEndings` (linha ~77): pede de novo se os dois finais vierem iguais.
- Abra `tests/helpers/fake_deepseek.ts`: nos testes a IA é um servidor falso.

> **Fala:** "A IA só sugere textos: ela preenche o formulário e a pessoa revisa antes de
> salvar. A chave fica no `.env`, fora do Git. A resposta passa pela mesma validação do
> VineJS. Nos testes, um servidor local imita a DeepSeek, então nenhum teste gasta
> crédito."

### 9. Componentização e SSR — views Edge

- `resources/views/components/layouts/site.edge`: o layout de todas as páginas.
- `resources/views/components/delete_video_button.edge`: um componente usado no perfil,
  na página do vídeo e no BO.
- `resources/views/components/error_page.edge`: usado pelas páginas 403, 404 e 500.
- `resources/views/pages/videos/show.edge`: o `@each` das escolhas e o
  `@!deleteVideoButton(...)`.

> **Fala:** "As telas são montadas no servidor com Edge. Um layout serve todas as
> páginas, e os componentes são reaproveitados: o botão de remover aparece em três
> telas, e um único componente desenha as três páginas de erro."

### 10. JavaScript no cliente e estilização — `resources/js` e `resources/css`

- `resources/js/story_player.js`, linhas ~23–25: as escolhas ficam escondidas e
  aparecem no evento `ended` do vídeo.
- `resources/js/confirm_action.js`: a confirmação antes de remover.
- `resources/css/stories.css`: as cores no topo (paleta verde e azul) e um
  `@media (max-width: ...)` para a versão mobile.

> **Fala:** "O JavaScript no navegador melhora a experiência sem ser obrigatório: as
> escolhas aparecem quando o vídeo termina, e a remoção pede confirmação. O estilo usa
> a paleta do projeto e tem regras para celular."

### 11. Testes — `tests/` e terminal

1. Mostre `tests/unit` e `tests/functional` no painel lateral.
2. No terminal integrado: `npm test`. Espere aparecer `Tests 104 passed (104)`.

> **Fala:** "São 104 testes: 50 unitários, para regras isoladas como o grafo, e 54
> funcionais, que usam o site via HTTP como um navegador, com banco e arquivos
> separados dos dados reais."

## Legendas prontas, em ordem

```text
Organização do projeto (AdonisJS 7)
Rotas e middlewares: auth e admin
Autorização do BO: 403 para quem não é administrador
ORM: models, relacionamentos e migrations
Controller: remover vídeo com autorização e transação
Validação com VineJS: e-mail único ignorando a própria conta
Regras do grafo da história: sem ciclos e até 3 partes
Integração com IA (DeepSeek): só sugere, a pessoa revisa
Componentização com Edge: layout e componentes reutilizados
JavaScript no cliente: escolhas no fim do vídeo e confirmação
Estilização e versão mobile
104 testes automatizados
```

## Conferir antes de entregar

- [ ] A fonte está grande o bastante para ler o código no vídeo.
- [ ] O arquivo `.env` e a chave da IA **não aparecem**.
- [ ] Aparecem: rotas com middlewares, middleware admin, models com relacionamentos,
      controller com autorização, validator, service do grafo, IA, componentes Edge,
      JavaScript, CSS e os testes passando.
