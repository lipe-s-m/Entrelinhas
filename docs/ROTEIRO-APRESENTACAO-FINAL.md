# Roteiro da apresentação final — Entrelinhas

A apresentação final é feita **ao vivo para o professor, com demonstração de código**.
O roteiro tem duas partes: primeiro o site funcionando, depois o código de cada
requisito obrigatório e dos extras. A sugestão é de **13 a 16 minutos**: cerca de 7
de demonstração e 6 a 8 de código. Ajuste ao tempo combinado com o professor.

Em dupla, uma pessoa pode conduzir a demonstração e a outra o código.

Para **gravar** as funcionalidades em vídeo, cena por cena e com legendas, use o
[roteiro do vídeo da entrega final](ROTEIRO-VIDEO-ENTREGA-FINAL.md). Os dois seguem a mesma ordem.

## 1. O que precisa ficar comprovado

**Telas da entrega final**

- Remover vídeo
- Meu perfil
- Editar perfil
- Login
- Extra 1 e Extra 2 (mostramos sete, veja a seção 6)

**Obrigatórios no código**

- Estilização
- JavaScript no cliente
- Componentização e organização de layout
- Autenticação e autorização
- Validação dos dados
- ORM

As telas da parcial (cadastro, busca, detalhe, envio e as duas listas do BO) continuam
funcionando. Passe por elas rapidamente durante o fluxo, sem repetir a demonstração inteira.

## 2. Prepare antes de apresentar

1. Atualize o projeto e instale as dependências, se for outra máquina:
   ```bash
   npm ci
   node ace migration:run
   ```
2. Popule o banco para o catálogo e a paginação do BO ficarem cheios:
   ```bash
   node ace db:seed
   ```
3. Garanta uma conta administradora. Cadastre-a no site e rode:
   ```bash
   node ace bo:admin email-da-conta-admin
   ```
4. Rode os testes uma vez para confirmar que está tudo verde (104 testes):
   ```bash
   npm test
   ```
5. Suba o servidor e abra `http://localhost:3333`:
   ```bash
   npm run dev          # Linux/macOS
   .\iniciar.ps1        # Windows (PowerShell)
   ```
6. Confira se `DEEPSEEK_API_KEY` está no `.env` e faça um teste de "Gerar com IA" antes de entrar
   na sala. Se a internet falhar na hora, a IA mostra um aviso e o resto do site segue normal.
7. Separe um **MP4 de verdade** de até 80 MB. Os vídeos do seed são um clipe técnico de 1 segundo.
8. Deixe abertos: o navegador **sem login**, uma **janela anônima** e o editor de código
   com os arquivos da seção 5 em abas.
9. Confirme que o commit final e a tag estão no GitHub (seção 8).

Não mostre senhas na tela. Se precisar digitar, faça com o campo do tipo senha.

## 3. Dados prontos para a demonstração

| Campo | Texto |
| --- | --- |
| Nome no cadastro | Conta de demonstração |
| E-mail no cadastro | `apresentacao-01@example.test` (ou outro ainda não cadastrado) |
| Nome novo (Editar perfil) | Conta de demonstração editada |
| Título do vídeo | Uma escolha a caminho da Rural |
| Gênero | Aventura |
| Sinopse | Um estudante está a caminho da universidade quando encontra dois caminhos. Qual deles vai escolher para chegar à aula? |
| Escolha 1 / Resultado 1 | Seguir pela floresta / Você encontra um atalho entre as árvores e chega a tempo da aula. |
| Escolha 2 / Resultado 2 | Continuar pela estrada / Um ônibus aparece e você consegue uma carona até a entrada. |

## 4. Parte 1 — Demonstração do site (≈ 6 min)

| Tempo | O que mostrar | Requisito |
| --- | --- | --- |
| 0:00–0:30 | Catálogo e apresentação do tema | Tema e-commerce |
| 0:30–1:15 | Cadastro → cai direto em **Meu perfil** | Cadastro, Meu perfil |
| 1:15–2:15 | **Editar perfil**: nome e troca de senha | Editar perfil, validação, JS no cliente |
| 2:15–2:45 | **Sair** e **Login** com a senha nova | Login, autenticação |
| 2:45–4:00 | **Gerar com IA** e enviar vídeo → aparece no perfil e no catálogo | IA, envio, busca, detalhe |
| 3:45–4:30 | **Remover vídeo** pelo perfil | Remover vídeo |
| 4:30–5:15 | Conta comum tentando acessar o BO e remover vídeo alheio | Autorização |
| 5:15–6:00 | Admin: BO com paginação, remover pelo BO | BO, paginação, autorização |
| 6:00–7:00 | **História ramificada**: assistir a um caminho até o fim e mostrar o editor | Nova tela/caso de uso, JS no cliente |
| 7:00–7:15 | Modo celular no DevTools | Mobile |

### Cena 1 — Apresentar o projeto e o tema

Abra `/videos` sem login.

> "O Entrelinhas é o nosso e-commerce: um catálogo de histórias em vídeo curtas.
> Quem cria publica o vídeo com duas escolhas, e quem assiste decide o caminho."

Busque `misterio` (sem acento): aparecem os vídeos do gênero **Mistério**, mostrando que a busca ignora acentos.

### Cena 2 — Cadastro e Meu perfil

1. **Criar conta** → preencha com os dados da seção 3 → **Criar conta**.
2. O sistema entra sozinho e abre **Meu perfil**.
3. Aponte: avatar com as iniciais, e-mail, "Membro desde" e a lista **Meus vídeos** vazia.

> "Depois do cadastro a pessoa já fica autenticada e cai no perfil.
> Aqui ficam os dados da conta e os vídeos que ela publicou."

### Cena 3 — Editar perfil (validação no cliente e no servidor)

1. **Editar perfil** → mude o nome.
2. Preencha **só** "Nova senha" e clique em **Salvar**.
   O navegador bloqueia: *"Informe a senha atual para trocar a senha."*
   > "Isso é JavaScript no cliente: ele valida antes de enviar."
3. Preencha uma **senha atual errada**, a nova senha e a confirmação → **Salvar**.
   Volta com *"A senha atual não confere."*
   > "Agora quem recusou foi o servidor. A mesma regra existe dos dois lados:
   > o cliente ajuda quem usa, o servidor garante."
4. Corrija com a senha atual certa → **Salvar**. Mostre o aviso verde
   *"Perfil atualizado com sucesso!"* e o nome novo no perfil.

### Cena 4 — Logout e Login

1. **Sair da conta**.
2. **Entrar** com o e-mail e a **senha nova**. Volta para **Meu perfil**.

> "O login confere a senha pelo hash guardado no banco. A senha nova já vale."

### Cena 5 — Enviar vídeo (fluxo da parcial, rápido)

1. **Enviar vídeo** → em **Começar com IA**, digite uma ideia (ex.: *um estudante perde o
   ônibus no dia da prova*) e clique em **Gerar com IA**. O formulário volta preenchido.
   > "A IA só sugere: eu reviso, ajusto e sou eu quem envia. A resposta passa pelo mesmo
   > tipo de validação do formulário antes de aparecer aqui."
   Ajuste algum texto, selecione o MP4 e mostre a prévia.
2. **Enviar vídeo** → confirmação → **Ver página do vídeo**.
3. Dê play por 2–3 segundos e clique em uma escolha.
4. Volte a **Meu perfil**: o vídeo aparece em **Meus vídeos**.

### Cena 6 — Remover vídeo

1. Em **Meus vídeos**, clique em **Remover**.
2. O navegador pede confirmação (*"Remover o vídeo … ? Essa ação não pode ser desfeita."*).
   Clique em **Cancelar** primeiro, para mostrar que nada acontece.
3. Clique em **Remover** de novo e confirme.
4. Mostre o aviso de sucesso, a lista vazia e que o vídeo sumiu do catálogo.

> "A remoção apaga o registro do banco e também o arquivo MP4 do disco."

### Cena 7 — Autorização com uma conta comum

Use a **janela anônima** com outra conta comum (crie uma se precisar).

1. Abra um vídeo de outra pessoa: o botão **Remover** não aparece.
2. Digite `/bo/videos` na barra de endereço: tela **Acesso restrito** (HTTP 403).

> "Esconder o botão não basta. O servidor confere a permissão em toda requisição:
> mesmo digitando a URL, a conta comum é bloqueada."

### Cena 8 — Administrador e BO

1. Na janela principal, saia e entre com a **conta administradora**.
2. O perfil mostra o selo **Administrador** e o link **Abrir área administrativa**.
3. **BO → Usuários**: a conta criada no começo aparece. Mostre a **paginação**.
4. **BO → Vídeos**: clique em **Remover** em um vídeo de outra pessoa e confirme.
   Volta para a lista do BO com o aviso de sucesso.

> "O administrador pode remover qualquer vídeo. A pessoa comum, só os próprios."

### Cena 9 — História ramificada (o diferencial)

1. No catálogo, abra **A caminho da Rural** (criada pelo seed; o cartão diz
   "História ramificada · 4 cenas").
2. Dê play: as escolhas **só aparecem quando o vídeo termina**. Mostre também o
   botão **Pular para as escolhas**.
3. Clique em **Seguir pela estrada** → a barra no topo mostra *"Você escolheu: Seguir pela estrada"*.
4. **Pegar o ônibus** → **Chegada à Rural**: tela **Fim da história**.
5. Clique em **Recomeçar**, vá por **Cortar pela floresta → Correr pela trilha**:
   chega à **mesma** cena final.
   > "Os dois ramos se reencontram no mesmo final. A história é um grafo, não uma árvore."
6. Como autor (conta que enviou um vídeo), abra **Meu perfil → Montar**: mostre as
   colunas **Parte 1, 2 e 3**, **Adicionar cena**, **Editar cena** (textos e troca de
   vídeo) e **Editar escolhas**.
7. Em **Editar escolhas** da cena final, tente levar a uma cena anterior:
   aparece *"Esta ligação criaria um ciclo…"*.
   > "As regras do grafo ficam num service separado e têm testes unitários próprios."

O seed cria a história com uma conta fictícia. Para mostrar o editor, monte uma
história curta com a sua conta antes da apresentação (3 vídeos bastam).

### Cena 10 — Página de erro

Digite um endereço que não existe, como `/historia-perdida`: aparece o **404** do
Entrelinhas, com o mesmo visual do site e o caminho de volta ao catálogo.

### Cena 11 — Mobile

Abra o DevTools (F12) → modo celular (Ctrl+Shift+M). Mostre o perfil e o BO:
o cartão vira coluna e as tabelas ganham rolagem horizontal própria.

## 5. Parte 2 — Demonstração do código (≈ 6–8 min)

Siga o caminho de uma requisição: **rota → middleware → controller → validator → model → view**.
Use a remoção e a edição de perfil como fio condutor, porque elas passam por quase todos os
requisitos.

| # | Requisito | Arquivo | O que mostrar |
| --- | --- | --- | --- |
| 1 | Rotas e autenticação | [start/routes.ts](../start/routes.ts) | Grupo do BO com `auth()` + `admin()` (l. 27); `router.delete('/videos/:id')` e as rotas do editor da história (l. 37–45); rotas de perfil com `put` (l. 70–72) |
| 2 | Autorização (middleware) | [app/middleware/admin_middleware.ts](../app/middleware/admin_middleware.ts) | Confere `isAdmin` e devolve 403 (l. 8–9) |
| 3 | Autorização (regra de negócio) | [app/models/video.ts](../app/models/video.ts) | `canBeRemovedBy(user)`: autor ou admin (l. 35) |
| 4 | Remover vídeo | [app/controllers/videos_controller.ts](../app/controllers/videos_controller.ts) | `destroy` (l. 124): 404, 403, remoção da cena ou da história inteira e dos MP4 |
| 5 | Validação | [app/validators/user.ts](../app/validators/user.ts) | `updateProfileValidator` (l. 33): e-mail único **ignorando a própria conta** com `filter` e `meta.userId` |
| 6 | Editar perfil | [app/controllers/profile_controller.ts](../app/controllers/profile_controller.ts) | `update` (l. 34): `hash.verify` da senha atual (l. 43) e por que as senhas não voltam ao formulário (l. 61) |
| 7 | ORM | [app/controllers/profile_controller.ts](../app/controllers/profile_controller.ts) e [database/migrations](../database/migrations) | `Video.query().where(...).paginate(...)`, `user.merge().save()`, `belongsTo` no model e as migrations |
| 8 | Componentização | [resources/views/components/delete_video_button.edge](../resources/views/components/delete_video_button.edge) | Um componente usado em 3 telas (perfil, página do vídeo, BO); layout `layouts/site.edge` com menu e avisos |
| 9 | View SSR | [resources/views/pages/profile/show.edge](../resources/views/pages/profile/show.edge) | Edge monta o HTML no servidor: `@each`, `@if(user.isAdmin)`, `@!deleteVideoButton` |
| 10 | JavaScript no cliente | [confirm_action.js](../resources/js/confirm_action.js), [profile_form.js](../resources/js/profile_form.js) e [story_player.js](../resources/js/story_player.js) | Confirmação antes de remover; validação das senhas; escolhas reveladas no evento `ended` do vídeo |
| 11 | Estilização | [resources/css/stories.css](../resources/css/stories.css) e [profile.css](../resources/css/profile.css) | Tokens de cor no topo (paleta verde/azul) e `@media (max-width: 560px)` |
| 12 | Grafo da história | [app/services/story_graph.ts](../app/services/story_graph.ts) | `linkProblem` (l. 79): ciclo, volta ao início e limite de 3 partes; `planSceneChoices` (l. 113) transforma o formulário em escolhas |
| 13 | Relacionamentos no ORM | [app/models/video.ts](../app/models/video.ts) e [video_choice.ts](../app/models/video_choice.ts) | `hasMany scenes`, `hasMany choices`, `belongsTo target`: a mesma tabela `videos` se relaciona com ela mesma |
| 14 | Integração com IA | [app/services/story_writer.ts](../app/services/story_writer.ts) | Chamada à DeepSeek em modo JSON, validação da resposta com Vine, nova tentativa e intervalo de 5 s; a chave vem do `.env` |

Frases curtas para cada passo:

- **Rotas:** "Formulário HTML só envia GET e POST. O Adonis simula PUT e DELETE com `?_method=`."
- **Middleware:** "O middleware roda antes do controller. Sem login vai para `/login`; sem ser admin, 403."
- **Validação:** "O VineJS valida no servidor. Se falhar, o Adonis volta ao formulário com os erros e os textos preenchidos."
- **ORM:** "Não escrevemos SQL: o Lucid traduz `Video.query().where('userId', ...)` e a paginação."
- **SSR:** "O navegador recebe o HTML pronto. O JavaScript só melhora a experiência; tudo funciona sem ele."

### Segurança (vale 30 segundos, impressiona)

Mostre [resources/views/components/input/control.edge](../resources/views/components/input/control.edge) (l. 14)
e [alert/title.edge](../resources/views/components/alert/title.edge) (l. 3):

> "Descobrimos com os testes que o `toAttrs()` do Edge não escapa valores. Um título como
> `"><script>` voltaria sem escape no formulário ou no aviso de sucesso. Escapamos com
> `html.escape` e deixamos um teste para isso."

## 6. Os extras

| Extra | Onde mostrar | Fala curta |
| --- | --- | --- |
| **Integração com IA** | "Gerar com IA" no envio e "Sugerir escolhas com IA" no editor | "A IA escreve rascunhos; a pessoa revisa. Nos testes ela é simulada por um servidor local." |
| **Nova tela/caso de uso** | Editor da história e o player navegando entre cenas | "Criamos um caso de uso novo: montar uma história em grafo, com caminhos que se reencontram." |
| **Testes** | `npm test` no terminal; [tests/unit](../tests/unit) e [tests/functional](../tests/functional) | "São 104 testes: 50 unitários, que testam regras isoladas como o grafo da história, e 54 funcionais, que usam o site via HTTP como um navegador. A IA é testada com um servidor falso, sem gastar crédito." |
| **Factories e Seeds** | [database/factories](../database/factories) e [database/seeders/main_seeder.ts](../database/seeders/main_seeder.ts); rodar `node ace db:seed` | "Geram contas e vídeos fictícios. Usamos nos testes e para popular a demonstração." |
| **Paginação** | BO e "Meus vídeos"; `paginate(page, 10)` | "Dez itens por página, com página inválida voltando para a primeira." |
| **Middleware** | [admin_middleware.ts](../app/middleware/admin_middleware.ts) | "Middleware próprio para o BO, além do `auth` e `guest`." |
| **Mobile** | DevTools, modo celular | "Layout responsivo com tabelas que rolam sem quebrar a página." |

### Rodar os testes ao vivo

```bash
npm test
```

Deixe o resultado visível: `Tests 104 passed (104)`. Se o professor pedir detalhes, abra um teste curto:

- Unitário: [tests/unit/models.spec.ts](../tests/unit/models.spec.ts), grupo *"Video: permissão de remoção"*.
- Funcional: [tests/functional/profile.spec.ts](../tests/functional/profile.spec.ts), teste
  *"outra pessoa não vê o botão nem consegue remover"*.

> "Um teste unitário achou um bug real: a mensagem das escolhas incompletas nunca aparecia,
> porque o VineJS reporta a regra `requiredWhen` como `required`. Corrigimos e o teste ficou."

## 7. Perguntas que o professor pode fazer

| Pergunta | Resposta curta |
| --- | --- |
| Onde fica a chave da IA? | Só no `.env`, que não vai para o Git. O código lê com `env.get('DEEPSEEK_API_KEY')`; sem chave, os botões de IA nem aparecem. |
| E se a IA responder errado? | A resposta passa por um validator Vine. Se vier fora do formato, tentamos uma vez de novo e depois mostramos um aviso. A IA só preenche o formulário; nada é salvo sem a pessoa enviar. |
| Como a história vira um grafo? | Cada vídeo é uma cena (nó). Cada escolha que leva a outra cena é uma aresta, guardada em `video_choices.target_video_id`. Duas arestas podem chegar ao mesmo nó. |
| E se alguém criar um ciclo? | O servidor confere antes de salvar (`linkProblem`): ciclo, volta ao início, cena para ela mesma e mais de 3 partes são recusados com mensagem no campo. |
| O que aconteceu com as escolhas antigas? | A migration copiou as escolhas em texto para a tabela nova antes de remover as colunas. Elas viraram "Final em texto". |
| Por que é um e-commerce? | É uma loja/catálogo de conteúdo: vitrine, busca, página de produto (o vídeo), conta do cliente e área administrativa. |
| Onde fica a autenticação? | Sessão do Adonis (`config/auth.ts`). `auth.use('web').login(user)` no login e no cadastro; middleware `auth` nas rotas privadas. |
| E a autorização? | Dois níveis: `admin_middleware` para o BO e `video.canBeRemovedBy(user)` para remover vídeo. Tudo conferido no servidor. |
| Como a senha é guardada? | Com hash (mixin `withAuthFinder`). A troca de senha exige a senha atual, conferida com `hash.verify`. |
| O que acontece com o arquivo ao remover? | O controller apaga o registro e depois o MP4 em `storage/videos`. Se o arquivo já não existir, a remoção continua. |
| Por que o e-mail não dá erro de "já existe" ao salvar o mesmo? | A regra `unique` tem um `filter` que ignora o id da própria conta. |
| Por que SSR e não React? | É requisito da disciplina. O servidor monta o HTML com Edge; o JS no cliente só complementa. |
| O que é o `?_method=DELETE`? | Method spoofing: HTML só tem GET e POST, então o Adonis lê `_method` para tratar o POST como DELETE/PUT. |
| Como provam que funciona? | `npm test`: 104 testes rodando em banco e pasta de uploads separados dos dados reais. |

## 8. Checklist antes de entrar na sala

- [ ] `npm test` passou (104 testes).
- [ ] Banco populado com `node ace db:seed` e conta administradora funcionando.
- [ ] MP4 de verdade separado para o envio.
- [ ] Janela anônima pronta com uma conta comum.
- [ ] Arquivos da seção 5 abertos no editor.
- [ ] Commit final enviado ao GitHub.
- [ ] Tag da entrega final criada e enviada (`git tag entrega-final && git push origin entrega-final`).
