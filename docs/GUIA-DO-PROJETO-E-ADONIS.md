# Entendendo o Entrelinhas e o AdonisJS

Este guia acompanha o projeto que está neste repositório: uma aplicação em AdonisJS 7, com páginas Edge renderizadas no servidor, SQLite e vídeos salvos no disco. Os exemplos usam os arquivos que já existem aqui.

Você pode ler primeiro as seções 1 a 5, abrir o projeto e acompanhar uma funcionalidade por vez. Não precisa compreender toda a configuração do framework para conseguir se orientar.

**Navegação pelo guia**

- [1. Executar o projeto](#1-comece-por-aqui)
- [2. Funcionalidades e ferramentas](#2-o-que-estamos-construindo)
- [3. Entender SSR](#3-ssr-o-que-muda-em-relação-ao-frontend-que-você-conhece)
- [4. Encontrar as pastas](#4-um-mapa-das-pastas)
- [5. Acompanhar uma requisição](#5-acompanhe-uma-requisição-completa)
- [6. Rotas e controllers](#6-rotas-controllers-e-contexto-http)
- [7. Banco, migrations e models](#7-banco-migrations-schema-e-models)
- [8. Templates Edge](#8-edge-páginas-layouts-e-componentes)
- [9. Fluxos de cadastro, envio, escolhas e BO](#9-os-fluxos-que-já-existem-explicados-pelo-código)
- [10. CSS e JavaScript](#10-css-javascript-e-arquivos-públicos)
- [11. Onde fazer cada alteração](#11-como-se-guiar-quando-quiser-mudar-alguma-coisa)
- [12. Comandos e testes](#12-comandos-e-testes)
- [13. Investigar problemas](#13-como-investigar-um-problema)
- [14. Roteiro de estudo e apresentação](#14-um-roteiro-para-estudar-este-projeto)
- [15. Referências](#15-referências-para-continuar)

## 1. Comece por aqui

A pasta da aplicação é:

```text
C:\Users\Lipe\Documents\ChatGPT\Video IA\entrelinhas
```

Abra essa pasta no editor. A pasta acima contém também o ambiente local `.tools`, que não faz parte do código da aplicação.

No terminal do PowerShell, dentro de `entrelinhas`:

```powershell
.\iniciar.ps1
```

O script escolhe o Node 24 local, quando disponível, e executa o servidor de desenvolvimento. Seu Node global pode ter outra versão: por isso usamos esse script neste computador.

Abra [o catálogo local](http://localhost:3333/videos). Se o terminal indicar outra porta, use o endereço que ele mostrar. Mantenha o terminal aberto enquanto usa o site; `Ctrl+C` encerra o servidor iniciado nele.

Para começar a entender o código, abra estes arquivos, nesta ordem:

1. [Rotas](../start/routes.ts): qual código atende cada endereço?
2. [Controller do catálogo](../app/controllers/stories_controller.ts): de onde vêm as histórias?
3. [View do catálogo](../resources/views/pages/stories/index.edge): como os dados viram HTML?
4. [Cartão de história](../resources/views/components/story_card.edge): como um resultado é exibido?
5. [Model Video](../app/models/video.ts): como o código representa um vídeo do banco?

## 2. O que estamos construindo

O Entrelinhas permite que uma pessoa publique um vídeo e proponha duas escolhas com continuações em texto. Outras pessoas podem assistir e experimentar os caminhos.

Hoje existem dois tipos de conteúdo no catálogo:

| Conteúdo                            | Onde fica                        | Como funciona                                                           |
| ----------------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| Vídeos enviados                     | Banco SQLite e pasta de arquivos | Têm MP4, autor, título, gênero, sinopse e, opcionalmente, duas escolhas |
| História “A porta entre as árvores” | `app/services/story_catalog.ts`  | Demonstração com capa e escolhas textuais; não possui um MP4 próprio    |

Também existem cadastro, login, logout, **Meu perfil** com edição e o BO, que é a área administrativa com listagens de usuários e vídeos.

Cada vídeo é uma cena, e as escolhas levam a outras cenas ou terminam em texto, com até três partes e caminhos que se reencontram ([etapa 6](ETAPA-6-HISTORIA-RAMIFICADA.md)). O autor e o administrador podem remover vídeos. O progresso de quem assiste não fica salvo na conta.

A IA (DeepSeek) sugere textos da história, mas não gera vídeos ([etapa 7](ETAPA-7-IA-TEXTO.md)). O código recebe um MP4 pronto; templates de animação e Three.js continuam como ideias para evolução.

### As ferramentas e suas responsabilidades

| Ferramenta     | Papel neste projeto                                                   |
| -------------- | --------------------------------------------------------------------- |
| Node.js        | Executa a aplicação no servidor                                       |
| TypeScript     | Linguagem usada nos controllers, models, validators e configurações   |
| AdonisJS       | Organiza rotas, requisições, respostas e os serviços da aplicação     |
| Edge           | Transforma templates e dados em HTML no servidor                      |
| Lucid          | ORM: permite consultar e salvar registros usando models               |
| SQLite         | Banco de dados local, armazenado em um arquivo                        |
| VineJS         | Valida os dados recebidos pelos formulários                           |
| Auth e Session | Identificam a conta autenticada entre requisições                     |
| Shield         | Aplica proteções como a verificação de CSRF nos formulários           |
| Vite           | Processa CSS e JavaScript para o navegador e ajuda no desenvolvimento |
| Alpine.js      | Está disponível para pequenas interações em componentes do starter    |
| Japa           | Executa os testes automatizados                                       |

## 3. SSR: o que muda em relação ao frontend que você conhece

SSR significa **Server-Side Rendering**, ou renderização no servidor.

Neste projeto, ao abrir `/videos`, o navegador recebe um HTML que já contém os títulos, autores e cartões. Isso acontece porque o controller consulta os dados e entrega esses dados ao Edge antes de responder à requisição.

O navegador continua responsável por mostrar a página, aplicar CSS, executar JavaScript e reproduzir o MP4. SSR não significa que tudo acontece no servidor: significa que o HTML da tela é preparado lá.

| Pergunta                                     | Resposta neste projeto                                    |
| -------------------------------------------- | --------------------------------------------------------- |
| Quem consulta o SQLite?                      | O código do servidor, usando Lucid                        |
| Quem repete um cartão para cada história?    | O Edge, durante a renderização                            |
| Quem mostra uma prévia do arquivo escolhido? | O JavaScript do navegador                                 |
| Quem verifica se o upload é permitido?       | O servidor; o navegador também ajuda no preenchimento     |
| Quem reproduz o vídeo?                       | O player nativo do navegador, recebendo bytes do servidor |

Uma busca funciona com um formulário HTML comum:

```html
<form action="/videos" method="GET">
  <input name="q" />
  <button type="submit">Buscar</button>
</form>
```

Ao buscar “floresta”, o navegador pede `/videos?q=floresta`. O servidor prepara outro HTML com os resultados. Não precisamos de um `fetch` para montar essa lista no cliente.

Para enxergar isso, abra as ferramentas do navegador, vá em **Network/Rede** e faça uma busca. A resposta do documento já contém os resultados. Também é possível usar “Exibir código-fonte da página”.

**Edge é uma ferramenta de templates.** Uma view `.edge` é a apresentação da tela. Um model, como `Video`, representa dados e comportamento ligados ao banco. São responsabilidades diferentes. A documentação oficial apresenta essa integração em [EdgeJS no Adonis](https://docs.adonisjs.com/guides/frontend/edgejs).

## 4. Um mapa das pastas

```text
entrelinhas/
├── app/
│   ├── controllers/       Coordenação de cada requisição
│   ├── middleware/        Verificações antes de chegar ao controller
│   ├── models/            Models User e Video
│   ├── services/          Catálogo demonstrativo e serviços de arquivos
│   ├── validators/        Regras de cadastro, login e envio
│   └── exceptions/        Tratamento de erros HTTP
├── bin/                  Entradas para iniciar servidor e testes
├── commands/             Comando para conceder ou revogar acesso ao BO
├── config/               Configurações de banco, sessão, autenticação etc.
├── database/
│   ├── migrations/       Histórico de alterações da estrutura do banco
│   └── schema.ts         Classes geradas a partir das tabelas
├── docs/                 Guias de funcionamento e das etapas
├── public/               Imagens e outros arquivos públicos
├── resources/
│   ├── css/              Estilos
│   ├── js/               JavaScript que será executado no navegador
│   └── views/
│       ├── components/   Layouts e partes reutilizáveis das telas
│       └── pages/        Páginas Edge
├── start/                Rotas, middleware e configurações de inicialização
├── storage/videos/       MP4 enviados
├── tests/functional/     Testes dos fluxos HTTP
├── tmp/                  Banco local e arquivos temporários
├── .adonisjs/            Código gerado pelo framework
├── .env                  Configuração local e segredos
├── adonisrc.ts           Registro dos recursos e inicialização do Adonis
├── iniciar.ps1           Atalho para executar tarefas com o Node correto
└── package.json          Dependências, scripts e aliases de importação
```

Você vai trabalhar principalmente em `app`, `resources`, `start/routes.ts` e `database/migrations`.

`node_modules` contém dependências instaladas; `build` contém a saída de compilação. Não edite esses diretórios para implementar funcionalidades. `database/schema.ts` e `.adonisjs` também são gerados: o lugar das alterações próprias está nos arquivos de origem.

## 5. Acompanhe uma requisição completa

Vamos usar a abertura do catálogo como exemplo:

```mermaid
sequenceDiagram
    actor Pessoa
    participant Navegador
    participant Adonis
    participant Controller as StoriesController
    participant Banco as SQLite via Lucid
    participant Edge
    Pessoa->>Navegador: Abre /videos
    Navegador->>Adonis: GET /videos
    Adonis->>Adonis: Middleware e resolução da rota
    Adonis->>Controller: index(contexto)
    Controller->>Banco: Consulta vídeos e autores
    Banco-->>Controller: Registros
    Controller->>Edge: Renderiza com stories e search
    Edge-->>Adonis: HTML pronto
    Adonis-->>Navegador: Resposta HTTP
    Navegador-->>Pessoa: Mostra a tela
```

No código, isso se distribui assim:

1. [start/routes.ts](../start/routes.ts) associa `GET /videos` a `StoriesController.index`.
2. [start/kernel.ts](../start/kernel.ts) registra o processamento de formulário, sessão, proteção dos formulários e identificação da conta. Há middleware do servidor e middleware das rotas; nem todas as requisições passam por um controller, como o acesso a um arquivo estático.
3. [StoriesController](../app/controllers/stories_controller.ts) usa `Video.query()` e carrega os autores com `preload`.
4. O controller combina os envios com a história demonstrativa e aplica o filtro da busca.
5. `view.render('pages/stories/index', { stories, search })` prepara a resposta.
6. [index.edge](../resources/views/pages/stories/index.edge) repete o componente `storyCard` para cada história.
7. [layouts/site.edge](../resources/views/components/layouts/site.edge) acrescenta cabeçalho, navegação, rodapé e referências ao CSS e JavaScript.

Para investigar uma tela, siga esse caminho: encontre a rota, abra o método do controller e veja qual view ele renderiza. Depois procure os models e serviços que esse método utiliza.

## 6. Rotas, controllers e contexto HTTP

### Lendo uma rota

Este trecho existe no projeto:

```ts
router.get('/videos/assistir/:id', [VideosController, 'show']).as('videos.show')
```

| Parte                  | Significado                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `get`                  | Método HTTP usado para consultar a página                       |
| `/videos/assistir/:id` | Endereço, com um parâmetro variável                             |
| `VideosController`     | Controller que vai atender a requisição                         |
| `'show'`               | Método que será chamado                                         |
| `.as('videos.show')`   | Nome interno da rota, usado para gerar URLs e redirecionamentos |

`/videos/assistir/1` entrega `id = '1'` ao controller. O nome interno da rota não muda o endereço que a pessoa digita. Há mais exemplos na [documentação de rotas](https://docs.adonisjs.com/guides/basics/routing).

Métodos como `create`, `store`, `index` e `show` são convenções úteis: mostrar formulário, salvar, listar e detalhar. Aqui a ligação com a URL é definida em `routes.ts`.

As rotas fixas, como `/videos/enviar`, vêm antes de `/videos/:slug`, para que a palavra “enviar” não seja interpretada como o identificador da história demonstrativa.

### O contexto da requisição

Quando você vê:

```ts
async show({ params, request, view, response }: HttpContext) {
  // ...
}
```

O Adonis fornece um contexto para aquela requisição. A desestruturação pega apenas as partes usadas pelo método:

| Objeto     | Uso no Entrelinhas                                               |
| ---------- | ---------------------------------------------------------------- |
| `params`   | Ler `id` ou `slug` que vieram na URL                             |
| `request`  | Ler busca, escolha, campos de formulário e arquivo enviado       |
| `response` | Definir status, redirecionar ou devolver arquivo                 |
| `view`     | Renderizar uma página Edge                                       |
| `auth`     | Consultar ou autenticar a conta atual                            |
| `session`  | Guardar informação entre requisições, como mensagens temporárias |

`request.input('q', '')` lê um dado recebido, com um valor padrão. `request.validateUsing(...)` valida um conjunto de campos antes de permitir que o fluxo continue.

`async` e `await` aparecem porque operações como consulta ao banco, gravação de arquivo e renderização são assíncronas. `await` espera o resultado daquela operação para usar os dados na etapa seguinte.

### Principais endereços

| Método e caminho                   | Responsável                             | Quem acessa                     |
| ---------------------------------- | --------------------------------------- | ------------------------------- |
| `GET /` e `GET /videos`            | `StoriesController.index`               | Público                         |
| `GET /videos/:slug`                | `StoriesController.show`                | Público; história demonstrativa |
| `GET /videos/assistir/:id`         | `VideosController.show`                 | Público                         |
| `GET /videos/assistir/:id/arquivo` | `VideosController.publicFile`           | Público; entrega o MP4          |
| `GET /videos/enviar`               | `VideosController.create`               | Conta autenticada               |
| `POST /videos`                     | `VideosController.store`                | Conta autenticada               |
| `GET /meus-videos/:id`             | `VideosController.receipt`              | Autor do envio                  |
| `GET /meus-videos/:id/arquivo`     | `VideosController.file`                 | Autor do envio                  |
| `GET /signup` e `POST /signup`     | `NewAccountController`                  | Visitante sem login             |
| `GET /login` e `POST /login`       | `SessionController`                     | Visitante sem login             |
| `GET /perfil`, `GET /perfil/editar`, `PUT /perfil` | `ProfileController`      | Conta autenticada               |
| `DELETE /videos/:id`               | `VideosController.destroy`              | Autor ou administrador          |
| `GET /meus-videos/:id/historia` e rotas de cenas | `StoryController`          | Autor da história               |
| `POST /videos/rascunho-ia` e `.../escolhas/ia` | `StoryWriterController`      | Conta autenticada               |
| `POST /logout`                     | `SessionController.destroy`             | Conta autenticada               |
| `GET /bo`                          | Redirecionamento para a lista de vídeos | Administrador                   |
| `GET /bo/usuarios`                 | `BackofficeController.users`            | Administrador                   |
| `GET /bo/videos`                   | `BackofficeController.videos`           | Administrador                   |

GET é usado para consultar e navegar. POST é usado para ações como criar conta, enviar vídeo e encerrar sessão. A mesma URL pode ter comportamentos diferentes conforme o método HTTP.

## 7. Banco, migrations, schema e models

Essas quatro palavras se relacionam, mas cada uma tem um trabalho específico:

| Elemento      | Função                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| Banco SQLite  | Guarda os registros de verdade                                            |
| Migration     | Descreve uma alteração na estrutura das tabelas                           |
| Schema gerado | Declara no TypeScript as colunas e tipos encontrados no banco             |
| Model         | Usa essas colunas e acrescenta consultas, relacionamentos e comportamento |

### Onde os dados estão

O banco usado pelo site está em `tmp/db.sqlite3`. O arquivo é configurado em [config/database.ts](../config/database.ts).

Ele tem duas tabelas da aplicação:

```mermaid
erDiagram
    USERS ||--o{ VIDEOS : publica
    USERS {
        integer id PK
        string full_name
        string email
        string password
        boolean is_admin
    }
    VIDEOS {
        integer id PK
        integer user_id FK
        string title
        string genre
        string file_name
        string choice_one_label
        string choice_two_label
    }
```

O diagrama mostra os campos principais, não todas as colunas. Em `videos` também existem sinopse, tamanho, nome original, os dois resultados das escolhas e datas.

`videos.user_id` aponta para `users.id`. Assim sabemos quem publicou cada vídeo. O MP4 não fica dentro da tabela: o banco guarda seu nome e seus metadados; os bytes ficam em `storage/videos`.

### O histórico de mudanças

Em [database/migrations](../database/migrations), existem migrations para criar usuários, criar vídeos, acrescentar `is_admin` e acrescentar as escolhas textuais.

O método `up()` aplica uma alteração. O método `down()` descreve sua reversão. O Adonis registra quais migrations já foram aplicadas. Quando precisamos acrescentar um campo a um banco existente, criamos uma nova migration; editar uma migration já aplicada não reaplica a alteração nesse banco. Veja [migrations no Lucid](https://lucid.adonisjs.com/docs/migrations).

Depois de executar as migrations, este projeto gera [database/schema.ts](../database/schema.ts). Por exemplo, `VideoSchema` declara os campos herdados por `Video`. Por isso o model não repete manualmente todos os `@column()`.

Para alterar a estrutura, trabalhe nas migrations. Para acrescentar comportamento, trabalhe no model. Não escreva código próprio no schema gerado, pois ele pode ser sobrescrito. Esse fluxo é explicado na [documentação de schema classes](https://lucid.adonisjs.com/docs/schema-classes).

### Lendo uma consulta Lucid

```ts
const videos = await Video.query()
  .preload('author', (query) => query.select(['id', 'fullName']))
  .orderBy('createdAt', 'desc')
  .orderBy('id', 'desc')
```

Essa consulta busca vídeos, carrega seus autores e ordena do mais recente para o mais antigo. O segundo critério estabiliza a ordem quando as datas coincidem. `preload` evita que o código precise fazer uma consulta manual de autor dentro de cada iteração da lista.

O relacionamento está no [model Video](../app/models/video.ts):

```ts
@belongsTo(() => User, { foreignKey: 'userId' })
declare author: BelongsTo<typeof User>
```

Isso informa ao Lucid que cada vídeo pertence a um usuário, usando `userId` como chave. No banco, o nome da coluna é `user_id`; no TypeScript, usamos `userId`.

O model também tem getters: `sizeLabel` transforma bytes em um texto como “1 MB”; `choices` transforma quatro campos salvos em duas opções para a tela. Getters são calculados ao acessar a propriedade e não criam novas colunas.

## 8. Edge: páginas, layouts e componentes

Uma página Edge contém HTML com instruções executadas no servidor. Exemplo simplificado:

```edge
@layouts.site({ title: 'Vídeos' })
  @each(video in videos)
    <h2>{{ video.title }}</h2>
  @else
    <p>Nenhum vídeo encontrado.</p>
  @end
@end
```

Nesse exemplo, o controller precisa passar uma variável `videos` à view. O nome passado no objeto de `view.render` é o nome disponível no template.

| Sintaxe                  | Uso                                                  |
| ------------------------ | ---------------------------------------------------- |
| `{{ video.title }}`      | Escrever um valor com escape de HTML                 |
| `@if(...)`               | Mostrar um trecho quando a condição for verdadeira   |
| `@each(item in items)`   | Repetir um trecho para cada item                     |
| `@else`                  | Alternativa da condição ou estado vazio da repetição |
| `@end`                   | Encerrar o bloco                                     |
| `@layouts.site(...)`     | Abrir o componente de layout usado pelas páginas     |
| `@!storyCard({ story })` | Renderizar o componente do cartão                    |

O arquivo [components/layouts/site.edge](../resources/views/components/layouts/site.edge) fornece o documento HTML compartilhado. O conteúdo da página entra no espaço chamado slot, usando `$slots.main()`.

Os componentes de formulário também são reutilizados. `field.root` define o contexto do campo; `field.label`, `input.control`, `textarea.control` e `field.error` usam esse contexto para nome, valor anterior e mensagem de erro.

Os nomes são resolvidos a partir de `resources/views/components`: `storyCard` corresponde a `story_card.edge`, e `layouts.site` corresponde a `layouts/site.edge`.

Use `{{ ... }}` para textos enviados por usuários. Você verá `{{{ ... }}}` no layout e em componentes para inserir HTML já produzido pelos próprios templates; não use essa forma para imprimir sinopses ou resultados de escolhas sem escape.

## 9. Os fluxos que já existem, explicados pelo código

### Cadastro e login

O cadastro começa em `NewAccountController.create`, que mostra o formulário. O POST chama `store`, valida os campos com [validators/user.ts](../app/validators/user.ts), cria o `User`, autentica a conta e redireciona para `/perfil`.

O model [User](../app/models/user.ts) usa `withAuthFinder(hash)`. Essa integração cuida do hash da senha ao salvá-la e permite verificar credenciais. O algoritmo configurado neste projeto está em [config/hash.ts](../config/hash.ts): scrypt. A senha não é guardada como texto puro.

No login, `User.verifyCredentials(email, password)` verifica os dados. Depois, `auth.use('web').login(user)` inicia a autenticação por sessão. No logout, `logout()` encerra essa autenticação.

O driver local de sessão é `cookie`, definido no `.env`. Nesse modo, os dados da sessão ficam em um cookie protegido pelo framework; não existe uma tabela de sessões em uso só porque há login. A identificação da conta é recuperada nas próximas requisições. Essa distinção entre drivers aparece na [documentação de sessões](https://docs.adonisjs.com/guides/basics/session).

### Quem pode acessar o quê

Autenticação responde “quem está usando?”. Autorização responde “essa conta pode fazer isso?”.

Os [middlewares](../app/middleware) implementam essas verificações:

| Middleware               | Comportamento                                               |
| ------------------------ | ----------------------------------------------------------- |
| `silent_auth_middleware` | Tenta reconhecer a conta, mas deixa visitantes continuarem  |
| `auth_middleware`        | Exige login; visitantes são redirecionados para `/login`    |
| `guest_middleware`       | Reserva cadastro e login para quem ainda não entrou         |
| `admin_middleware`       | Exige permissão administrativa; conta comum recebe HTTP 403 |

No BO, `auth` roda antes de `admin`. Esconder o link do menu é uma decisão da interface; a proteção real está na verificação do servidor. O controller da confirmação de envio faz outra autorização: consulta o vídeo com o ID recebido **e** o ID do autor autenticado.

### Enviar um vídeo

O fluxo em [VideosController.store](../app/controllers/videos_controller.ts) é:

1. Receber um formulário `multipart/form-data`, que transporta campos e arquivo.
2. Validar os dados com [validators/video.ts](../app/validators/video.ts).
3. Obter o autor a partir da conta autenticada, sem aceitar um `userId` escolhido pelo formulário.
4. Gerar um nome UUID para o arquivo e movê-lo para `storage/videos`.
5. Criar o registro `Video` com metadados e escolhas.
6. Se a gravação falhar após o movimento, tentar remover o arquivo recém-criado para não deixá-lo sem registro.
7. Redirecionar para a confirmação privada de envio.

Esse redirecionamento faz o navegador sair do POST e abrir uma página GET. Recarregar a confirmação não repete o envio do mesmo formulário.

O validator limita o MP4 a 80 MB. Os 20–30 segundos e a orientação vertical são recomendações da tela; não há uma análise de duração e resolução impondo esses limites no backend.

Os formulários POST incluem um token CSRF pelo componente `form`. O Shield verifica esse token. Se os dados forem inválidos, o tratamento de validação preserva textos e disponibiliza os erros para os componentes. O arquivo precisa ser selecionado novamente no navegador.

### Catálogo, busca e reprodução

O catálogo consulta os envios e seus autores, combina os resultados com a demonstração e filtra título, gênero e sinopse. A normalização permite buscar ignorando maiúsculas e acentos.

**Atualmente a busca pública carrega os registros e filtra em memória.** Ela ainda não usa uma pesquisa SQL paginada. As listas do BO, por outro lado, usam `paginate(page, 10)` no banco.

A página do vídeo e o arquivo MP4 têm rotas diferentes. A página devolve HTML; a rota terminada em `/arquivo` devolve os bytes do vídeo. O serviço [video_stream.ts](../app/services/video_stream.ts) atende pedidos de trechos do arquivo com HTTP 206, usados pelo player ao reproduzir e avançar.

Os MP4 ficam fora de `public`, mas os envios publicados têm uma rota de reprodução pública. Estar fora de `public` permite controlar a entrega pelo servidor; não torna o vídeo do catálogo privado.

### As escolhas

Quatro colunas opcionais guardam os dois botões e seus dois resultados. Preencher apenas uma parte do grupo gera erro de validação. Deixar tudo vazio publica um vídeo sem escolhas.

Na página pública, o botão envia um formulário GET:

```text
/videos/assistir/1?caminho=1
/videos/assistir/1?caminho=2
```

O controller compara `caminho` com os IDs das opções e passa `chosenPath` à view. O Edge mostra apenas o resultado selecionado. Uma opção inválida não mostra resultado.

Essa interação não grava progresso no banco: cada pessoa navega para sua própria URL. Abrir o endereço sem `caminho` começa sem seleção. Os botões já aparecem na página; não há um bloqueio que exija terminar o MP4, e o GET pode reiniciar o player ao recarregar a tela.

### O BO

[BackofficeController](../app/controllers/backoffice_controller.ts) seleciona os campos das tabelas e pagina em dez registros. A consulta da lista de usuários não carrega a coluna de senha. A de vídeos carrega os nomes dos autores com `preload`.

Toda conta começa com `is_admin = false`. O cadastro público não permite alterar essa permissão. O comando [backoffice_admin.ts](../commands/backoffice_admin.ts) autoriza uma conta já existente pelo terminal:

```powershell
.\iniciar.ps1 -Tarefa admin -Email 'voce@exemplo.com'
```

Para revogar:

```powershell
.\iniciar.ps1 -Tarefa admin -Email 'voce@exemplo.com' -Revogar
```

A permissão é conferida a cada requisição. O comando não cria a conta nem altera sua senha.

## 10. CSS, JavaScript e arquivos públicos

O layout usa `@vite` para carregar [resources/css/app.css](../resources/css/app.css) e [resources/js/app.js](../resources/js/app.js).

| Arquivo                                               | O que você encontra                                         |
| ----------------------------------------------------- | ----------------------------------------------------------- |
| [stories.css](../resources/css/stories.css)           | Tokens da paleta, layout, catálogo e escolhas               |
| [video_upload.css](../resources/css/video_upload.css) | Formulário de envio, player e detalhes dos vídeos           |
| [backoffice.css](../resources/css/backoffice.css)     | Tabelas e navegação administrativa                          |
| [app.js](../resources/js/app.js)                      | Inicialização do Alpine e importação das interações         |
| [video_upload.js](../resources/js/video_upload.js)    | Prévia local, ajuda na validação e estado do botão de envio |
| [public/images](../public/images)                     | Capa demonstrativa e favicon                                |

O JavaScript da prévia usa `URL.createObjectURL(file)` para mostrar um arquivo ainda no computador da pessoa. Ver a prévia não significa que o vídeo já foi enviado ou salvo no servidor.

Os atributos `data-video-upload` e `data-choice-text` conectam elementos HTML ao JavaScript. Quando são passados como props dos componentes Edge, usamos o valor `'true'`, porque o serializador atual omite props com valor vazio.

Controllers e models não são enviados para o navegador por estarem escritos em TypeScript. O código de cliente é o que entra no fluxo de assets do Vite. Também não usamos React ou Vue para montar estas páginas.

## 11. Como se guiar quando quiser mudar alguma coisa

| Quero…                            | Começo por…                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------- |
| Mudar o cabeçalho ou rodapé       | `resources/views/components/layouts/site.edge`                               |
| Mudar um cartão do catálogo       | `resources/views/components/story_card.edge`                                 |
| Mudar as cores principais         | Variáveis de `.story-app` em `resources/css/stories.css`                     |
| Mudar um texto da página de envio | `resources/views/pages/videos/create.edge`                                   |
| Mudar o limite de um campo        | `app/validators/video.ts` e atributos do campo na view                       |
| Mudar a pesquisa pública          | `StoriesController.index`                                                    |
| Mudar o resultado de uma escolha  | Dados salvos no envio e `VideosController.show`; não há tela de edição ainda |
| Mudar quem acessa o BO            | `start/routes.ts` e `admin_middleware.ts`                                    |
| Acrescentar um dado persistente   | Nova migration, depois validator, controller e view                          |
| Mudar a reprodução do arquivo     | `app/services/video_stream.ts`                                               |
| Mudar as regras de cadastro       | `app/validators/user.ts`                                                     |
| Entender o que roda ao iniciar    | `bin/server.ts`, `adonisrc.ts` e arquivos de `start`                         |

Os aliases `#models/video` e `#controllers/videos_controller` são atalhos de importação definidos no `package.json`. Eles apontam para arquivos do projeto; não são URLs do site. O prefixo `@adonisjs/` identifica pacotes instalados.

`adonisrc.ts` registra providers, comandos, preloads e suítes de teste. Providers integram recursos como banco, views e autenticação à aplicação. Os preloads carregam arquivos como rotas e kernel durante a inicialização. Você pode estudar isso depois de acompanhar os fluxos das telas.

### Como acrescentar uma funcionalidade

Por exemplo, se futuramente quisermos favoritos:

1. Defina a ação e quem pode realizá-la: uma conta autenticada favorita um vídeo.
2. Planeje os dados necessários e o vínculo entre conta e vídeo.
3. Crie a migration e aplique a mudança ao banco.
4. Crie ou adapte os models e relacionamentos.
5. Defina a rota e os middlewares.
6. Implemente a operação no controller, com validação e autorização.
7. Acrescente o botão e a confirmação na view.
8. Teste o caso válido e o acesso de quem não tem permissão.

Esse é um exemplo de planejamento, não uma funcionalidade já presente. Alterar só o HTML cria a aparência de um recurso; o fluxo completo também precisa tratar os dados no servidor.

## 12. Comandos e testes

As tarefas mais frequentes já estão no script:

```powershell
.\iniciar.ps1                       # Desenvolvimento
.\iniciar.ps1 -Tarefa typecheck      # Confere tipos TypeScript
.\iniciar.ps1 -Tarefa test           # Executa testes
.\iniciar.ps1 -Tarefa build          # Gera a compilação em build/
```

`typecheck` não substitui um teste de comportamento. `build` compila o projeto, mas não o publica. O script de desenvolvimento usa HMR para acompanhar mudanças; a compilação cria uma saída separada para execução em produção.

### Ace: o terminal do Adonis

Ace é a ferramenta de comandos do framework. No computador atual, você pode chamar o Node local explicitamente. Execute a primeira linha antes dos demais comandos nesta sessão do terminal:

```powershell
$nodeAdonis = (Resolve-Path '../.tools/node_modules/node/bin/node.exe').Path
& $nodeAdonis ace list:routes
& $nodeAdonis ace migration:status
```

Quando houver uma nova migration para aplicar:

```powershell
& $nodeAdonis ace migration:run
```

Há geradores como `make:controller` e `make:migration`. Para consultar as opções de um comando, use `--help`. Gerar um controller cria um arquivo inicial; ainda é necessário implementar a operação e ligá-la a uma rota.

Em uma máquina com Node 24+ global, o equivalente é `node ace ...`. Para instalar o projeto em outra máquina, consulte [Primeiros passos](PRIMEIROS-PASSOS.md).

O `package.json` executa `ace codegen` antes de `build` e `typecheck`, atualizando os arquivos gerados, inclusive as informações usadas nas rotas tipadas.

### O que os testes verificam

Na versão documentada, existem 20 testes funcionais distribuídos em:

- [video_upload.spec.ts](../tests/functional/video_upload.spec.ts): envio, validação, arquivo, acesso do autor e escolhas.
- [video_catalog.spec.ts](../tests/functional/video_catalog.spec.ts): catálogo, busca, página pública e reprodução.
- [backoffice.spec.ts](../tests/functional/backoffice.spec.ts): listagens, paginação e permissão administrativa.

Eles fazem requisições HTTP reais ao servidor de testes, com cookies, CSRF e formulários. Não são vinte gravações de cliques em um navegador: a aparência das telas exige uma conferência visual adicional.

O banco dos testes é `tmp/test.sqlite3`; os arquivos de teste usam `tmp/test-uploads/videos`. Os grupos aplicam migrations e isolam as alterações dos casos de teste. O site usa `tmp/db.sqlite3` e `storage/videos`.

### Código, configuração e dados

O Git guarda o código, migrations e testes. O `.gitignore` exclui o `.env`, o banco local, os MP4 enviados e as dependências. Portanto, clonar o repositório não traz automaticamente as contas e os vídeos da sua máquina.

Para preservar seus dados locais, você precisa guardar o banco **e** os arquivos de vídeo. Faça a cópia com o servidor parado. Não apague `tmp/db.sqlite3` para tentar corrigir uma tela, e não use comandos de reset do banco como rotina de desenvolvimento de interface.

O `.env.example` é o modelo de configuração que pode acompanhar o código. O `.env` contém os valores locais, incluindo `APP_KEY`. `start/env.ts` valida essas variáveis. Não troque a chave a cada inicialização: ela é usada na proteção de dados como os cookies de sessão.

## 13. Como investigar um problema

Comece identificando a etapa em que o fluxo parou.

| Sintoma                        | Onde conferir primeiro                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| O site não abre                | Terminal do servidor e endereço/porta exibidos                                       |
| O endereço não existe          | Método e caminho em `start/routes.ts`                                                |
| Vai para o login               | Middleware `auth` e sessão atual                                                     |
| Aparece “Acesso restrito”      | Permissão `isAdmin` da conta                                                         |
| Falha ao enviar formulário     | Erros dos campos, aba Network e validator                                            |
| Um valor está vazio na página  | Objeto passado em `view.render` e nome usado no Edge                                 |
| MP4 não reproduz               | Requisição `/arquivo`, existência do arquivo e formato suportado pelo navegador      |
| Escolhas não aparecem          | Se os quatro textos foram cadastrados naquele envio; vídeos antigos podem não tê-los |
| CSS ou JavaScript não atualiza | Terminal do Vite, Console do navegador e recarregamento da página                    |
| Mensagem de versão do Node     | Use `iniciar.ps1`, que seleciona o runtime local                                     |

Na aba Network, observe o status: `200` é sucesso; `302` costuma indicar redirecionamento; `403` indica acesso negado; `404` indica que o recurso não foi encontrado; `500` indica falha interna. Na reprodução do MP4, `206` é esperado quando o navegador pede só um trecho.

O terminal pode mostrar consultas SQL e erros do backend. O Console do navegador mostra erros do JavaScript do cliente. Um erro do controller não será resolvido apenas olhando o Console do navegador.

## 14. Um roteiro para estudar este projeto

Faça um percurso por vez, com o navegador e o editor lado a lado.

### Percurso 1: catálogo e SSR

Abra a rota `/videos`, siga até `StoriesController.index` e depois até `index.edge`. Identifique onde os registros são buscados e onde o HTML se repete. Mude um texto fixo da view, salve e confira no navegador.

### Percurso 2: banco e ORM

Leia `Video`, a migration que cria `videos` e o schema gerado. Localize `userId`, `author` e o `preload` no controller. Explique, com suas palavras, por que o autor não precisa ser salvo de novo como texto em cada vídeo.

### Percurso 3: envio e validação

Siga `GET /videos/enviar` até a view e `POST /videos` até `store`. Encontre o `name` de um campo no HTML e a mesma chave no validator. Perceba que essa chave conecta formulário, validação, controller e model.

### Percurso 4: escolhas

Em um vídeo com escolhas, clique em cada opção e observe a URL. Encontre a leitura de `caminho`, a variável `chosenPath` e a condição da view que mostra o resultado. A escolha usa uma nova resposta do servidor, sem precisar salvar progresso.

### Percurso 5: acesso administrativo

Siga as rotas `/bo/usuarios` e `/bo/videos`. Leia `auth`, depois `admin`, depois o controller. Confira como a paginação gera URLs com `page` e como os componentes do BO são reaproveitados.

### Para explicar ao professor

Você pode usar esta descrição como ponto de partida e depois abrir os arquivos que comprovam cada trecho:

> O projeto usa AdonisJS com Edge para SSR. As rotas recebem as requisições e passam pelos middlewares de sessão, autenticação e autorização. Os controllers coordenam as operações, os validators conferem os dados e os models Lucid acessam o SQLite. O Edge monta o HTML com os dados preparados no servidor. Os MP4 ficam no disco e são entregues por rotas próprias. As escolhas atuais usam parâmetros na URL e exibem resultados em texto.

Antes de apresentar, tente responder sem consultar: “qual rota abriu esta tela?”, “qual método buscou os dados?”, “qual arquivo gerou este HTML?” e “onde a permissão foi verificada?”. Essas quatro perguntas ajudam a acompanhar quase todos os fluxos implementados.

## 15. Referências para continuar

Os guias das etapas detalham decisões específicas deste repositório:

- [Primeiros passos](PRIMEIROS-PASSOS.md).
- [Envio de vídeos](ETAPA-1-ENVIO.md).
- [Catálogo e reprodução](ETAPA-2-CATALOGO.md).
- [Área administrativa](ETAPA-3-BO.md).
- [Escolhas textuais](ETAPA-4-ESCOLHAS.md).

Para aprofundar os conceitos do framework, consulte as fontes oficiais conforme o assunto que estiver estudando:

- [Controllers](https://docs.adonisjs.com/guides/basics/controllers).
- [Middleware](https://docs.adonisjs.com/guides/basics/middleware).
- [Contexto HTTP](https://docs.adonisjs.com/guides/basics/http-context).
- [Models Lucid](https://lucid.adonisjs.com/docs/models).
- [Paginação no Lucid](https://lucid.adonisjs.com/docs/pagination).
- [Validação condicional no VineJS](https://vinejs.dev/docs/conditional_validation).
