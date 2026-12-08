# Roteiro do vídeo de demonstração — Entrelinhas

Este roteiro permite apresentar o funcionamento sem narração. Use a gravação da tela e legendas curtas para identificar cada funcionalidade. A sugestão é uma demonstração de aproximadamente **4 a 5 minutos**, sem contar um trecho opcional de código. Esse tempo é uma sugestão de edição, não uma exigência informada pelo professor.

## 1. O que precisa ficar comprovado

O vídeo deve mostrar estas seis funcionalidades da parcial:

- Cadastro.
- Listar usuários no BO.
- Listar vídeos no BO.
- Buscar vídeos.
- Detalhar vídeos.
- Enviar vídeo.

Login, reprodução do MP4 e escolhas ajudam a conectar a apresentação. **O catálogo público e a lista de vídeos do BO são telas diferentes: mostre as duas.**

## 2. Prepare antes de gravar

1. Inicie o projeto com `./iniciar.ps1` no PowerShell da pasta `entrelinhas`.
2. Abra o endereço exibido pelo servidor, normalmente `http://localhost:3333`.
3. Separe um MP4 de até 80 MB numa pasta fácil de encontrar. Use um arquivo que você já conferiu que reproduz no site.
4. Tenha a conta administradora e a senha disponíveis para entrar na parte final.
5. Escolha um e-mail de demonstração que ainda não esteja cadastrado. O cadastro novo entra como usuário comum.
6. Deixe os textos da seção seguinte prontos para copiar e colar, reduzindo o tempo de digitação.
7. Comece sem login. Se estiver autenticado, abra **Minha conta → Sair da conta**.

Grave a janela do navegador com o texto legível e mantenha o enquadramento estável. Faça uma ação por vez e deixe cada resultado visível por cerca de 3 segundos. As legendas podem ser acrescentadas depois, no editor de vídeo que você já usa.

Faça um ensaio antes da tomada final. Se você já usou o e-mail de demonstração no ensaio, use outro na gravação: não é necessário apagar usuários para repetir a apresentação.

## 3. Dados prontos para o envio

Você pode usar estes dados de demonstração:

| Campo              | Texto                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Nome no cadastro   | Conta de demonstração                                                                                                  |
| E-mail no cadastro | `demo-video-01@example.test`, ou outro endereço de demonstração ainda não cadastrado                                   |
| Título do vídeo    | Uma escolha a caminho da Rural                                                                                         |
| Gênero             | Aventura                                                                                                               |
| Sinopse            | Um estudante está a caminho da universidade quando encontra dois caminhos. Qual deles vai escolher para chegar à aula? |
| Escolha 1          | Seguir pela floresta                                                                                                   |
| Resultado 1        | Você encontra um atalho entre as árvores e chega à universidade a tempo da aula.                                       |
| Escolha 2          | Continuar pela estrada                                                                                                 |
| Resultado 2        | Um ônibus aparece e você consegue uma carona até a entrada da universidade.                                            |

A senha de cadastro deve ter de 8 a 32 caracteres, repetida no campo de confirmação. Não é necessário revelar a senha durante a demonstração.

## 4. Sequência da gravação

Os horários são aproximados. Se você precisar de mais tempo para preencher um formulário, ajuste o ritmo ou corte somente a espera, preservando o envio e seu resultado.

| Tempo sugerido | O que mostrar                                    | Legenda sugerida                                  |
| -------------- | ------------------------------------------------ | ------------------------------------------------- |
| 0:00–0:10      | Tela inicial e nome do projeto                   | **Entrelinhas — Histórias em vídeo com escolhas** |
| 0:10–0:45      | Cadastro de uma conta nova                       | **1. Cadastro de usuário**                        |
| 0:45–1:55      | Formulário, MP4, escolhas e confirmação do envio | **2. Envio de vídeo com escolhas textuais**       |
| 1:55–2:20      | Catálogo e busca do vídeo recém-enviado          | **3. Busca de vídeos**                            |
| 2:20–3:05      | Detalhes, reprodução e os dois caminhos          | **4. Detalhes e escolhas da história**            |
| 3:05–3:30      | Logout da conta comum e login administrativo     | **Acesso à área administrativa**                  |
| 3:30–3:55      | Lista de usuários do BO                          | **5. Listagem de usuários — BO**                  |
| 3:55–4:20      | Lista de vídeos do BO                            | **6. Listagem de vídeos — BO**                    |
| 4:20–4:30      | Volta ao catálogo ou tela final                  | **Entrega parcial — AdonisJS + Edge + SQLite**    |

### Cena 1 — Apresentar o projeto

Abra `/videos` e deixe a tela inicial visível por alguns segundos. Mostre o nome Entrelinhas e os cartões do catálogo.

Legenda:

> Entrelinhas: uma plataforma para publicar e assistir a histórias em vídeo com escolhas.

Não precisa percorrer toda a página: esta cena só situa quem está assistindo.

### Cena 2 — Cadastrar uma pessoa

1. Clique em **Criar conta**.
2. Preencha nome, e-mail, senha e confirmação.
3. Clique em **Criar conta**.
4. Mostre a tela **Minha conta** com o nome da pessoa cadastrada.

Legenda inicial:

> Cadastro de usuário com validação dos campos.

Legenda após o sucesso:

> Conta criada. O sistema autentica o novo usuário automaticamente.

**O que comprova o funcionamento:** mostrar o formulário, o clique de envio e a tela que confirma a entrada. Depois, essa mesma conta aparecerá no BO.

### Cena 3 — Enviar um vídeo

1. Clique em **Enviar vídeo**.
2. Preencha título, gênero e sinopse.
3. Selecione o MP4 e mostre a prévia local por alguns segundos.
4. Role até **Escolhas da história**.
5. Preencha as duas opções e seus dois resultados.
6. Clique em **Enviar vídeo**.
7. Mostre a página **Seu vídeo foi salvo!**.

Legendas, em momentos diferentes:

> Envio de MP4 com título, gênero e sinopse.

> O autor também pode definir duas escolhas e suas continuações em texto.

> Vídeo e informações salvos. O envio já está disponível no catálogo.

**O que comprova o funcionamento:** o clique em enviar e a confirmação real. A prévia sozinha ainda não demonstra que o arquivo foi salvo.

### Cena 4 — Buscar o vídeo enviado

1. Clique em **Voltar ao catálogo**.
2. Mostre o novo cartão na lista.
3. Digite `Rural` na busca, se usou o título sugerido.
4. Clique em **Buscar**.
5. Mostre o vídeo correspondente no resultado.

Legenda:

> Busca por título, gênero ou sinopse. O vídeo recém-enviado já aparece nos resultados.

Use o título único da sua demonstração se já houver muitos vídeos com a mesma palavra.

### Cena 5 — Detalhes, player e escolhas

1. No resultado da busca, clique em **Assistir vídeo**.
2. Mostre título, autor, gênero e sinopse.
3. Dê play e deixe o MP4 rodar por alguns segundos. Pause depois, para não competir com a leitura dos textos.
4. Role até as escolhas e clique na primeira.
5. Mostre o resultado textual e deixe tempo para leitura.
6. Clique em **Experimentar outro caminho** e depois na segunda opção.
7. Mostre que apareceu uma continuação diferente.

Legendas possíveis:

> Página de detalhes com as informações da história e reprodução do MP4.

> Cada escolha revela uma continuação diferente em texto.

**O que comprova o funcionamento:** o player realmente avança, os botões respondem e os resultados são diferentes. Não precisa assistir ao MP4 inteiro.

Não apresente essas opções como ligação com outros vídeos: nesta versão, as continuações são textuais.

### Cena 6 — Entrar como administrador

1. Abra **Minha conta → Sair da conta**.
2. Clique em **Entrar**.
3. Entre com a conta que já recebeu acesso administrativo.
4. Mostre o link **BO** no menu ou **Abrir área administrativa** em Minha conta.

Legenda:

> A área administrativa exige uma conta com permissão de administrador.

Pode cortar parte da digitação da senha, mas preserve a ação de entrar e a tela seguinte.

### Cena 7 — Listar usuários no BO

1. Abra **BO → Usuários**.
2. Mostre as colunas de nome, e-mail, acesso e cadastro.
3. Localize a conta criada no começo da gravação. Ela deve estar entre as mais recentes.
4. Se houver mais de uma página, navegue brevemente pela paginação.

Legenda:

> Listagem de usuários cadastrados. A conta criada nesta demonstração já aparece no banco.

**O que comprova o funcionamento:** a lista administrativa e o registro criado durante o próprio vídeo.

### Cena 8 — Listar vídeos no BO

1. Clique em **Vídeos** na navegação do BO.
2. Localize o envio realizado durante a gravação.
3. Mostre título, autor, gênero, tamanho e data.
4. Clique em **Assistir** para demonstrar que o registro leva à página pública.

Legenda:

> Listagem administrativa dos vídeos enviados, com autor, metadados e acesso à reprodução.

**O que comprova o funcionamento:** o vídeo enviado aparece também no BO, não apenas no catálogo.

### Cena 9 — Encerrar

Volte ao catálogo e deixe a tela por alguns segundos.

Legenda final:

> Entrega parcial: cadastro, envio, busca, detalhes e listagens administrativas.
>
> Desenvolvido com AdonisJS, Edge e Lucid ORM, utilizando SQLite.

Você pode encerrar aqui a demonstração de funcionamento.

## 5. Trecho opcional: mostrar o código sem narrar

A especificação menciona demonstração de código nas apresentações. Para incluir isso também no vídeo, acrescente aproximadamente 45–60 segundos após o funcionamento. Mostre os arquivos no editor com o texto legível, sem percorrer rapidamente blocos longos.

| Arquivo                                                                             | Trecho a destacar                            | Legenda                                                               |
| ----------------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------- |
| [start/routes.ts](../start/routes.ts)                                               | Rotas de vídeos e grupo protegido do BO      | **As rotas ligam URLs aos controllers e aplicam middlewares.**        |
| [app/controllers/videos_controller.ts](../app/controllers/videos_controller.ts)     | Validação e `Video.create` dentro de `store` | **O controller valida o formulário e grava os dados pelo Lucid ORM.** |
| [app/models/video.ts](../app/models/video.ts)                                       | `belongsTo` e getter `choices`               | **O model relaciona o vídeo ao autor e organiza as escolhas.**        |
| [resources/views/pages/videos/show.edge](../resources/views/pages/videos/show.edge) | HTML do player e bloco das escolhas          | **O Edge monta o HTML no servidor: SSR.**                             |

Se precisar reduzir esse trecho, mostre apenas rotas, controller e view. O [guia do projeto](GUIA-DO-PROJETO-E-ADONIS.md) explica esses arquivos para você conseguir acompanhá-los antes de gravar.

## 6. Legendas prontas, em ordem

Copie apenas as que for usar. Cada linha pode ser uma legenda separada:

```text
Entrelinhas — Histórias em vídeo com escolhas
1. Cadastro de usuário
Conta criada e autenticada com sucesso
2. Envio de vídeo com escolhas textuais
Prévia local do arquivo MP4
Duas opções de escolha, cada uma com seu resultado
Vídeo salvo e disponível no catálogo
3. Busca de vídeos
Busca por título, gênero ou sinopse
4. Detalhes da história e reprodução do MP4
Cada escolha revela uma continuação diferente em texto
Acesso administrativo com autenticação e autorização
5. Listagem de usuários — BO
6. Listagem de vídeos — BO
Entrega parcial — AdonisJS + Edge + Lucid ORM + SQLite
```

## 7. Como deixar claro sem fala

- Use uma legenda principal por cena, sem cobrir botões, mensagens ou resultados.
- Deixe as telas de sucesso e os textos das escolhas visíveis tempo suficiente para leitura.
- Faça rolagens curtas e mantenha o cursor próximo do elemento que vai usar.
- Corte pausas e digitação demorada; preserve os cliques importantes e a resposta do sistema.
- Você pode deixar o vídeo totalmente sem áudio. Música não é necessária para comprovar o funcionamento.
- Se algo falhar na tomada, corrija o problema e grave novamente o trecho antes de montar a versão final.

## 8. Confira o arquivo final antes de entregar

Assista ao vídeo exportado e marque:

- [ ] A conta nova foi criada e apareceu na tela Minha conta.
- [ ] O formulário de envio foi submetido e a confirmação apareceu.
- [ ] O envio apareceu no catálogo e foi encontrado pela busca.
- [ ] A página de detalhes abriu e o MP4 foi reproduzido.
- [ ] As escolhas mostraram resultados diferentes.
- [ ] A listagem de usuários do BO apareceu.
- [ ] A listagem de vídeos do BO apareceu.
- [ ] Os textos ficaram legíveis e houve tempo para leitura.
- [ ] O arquivo de vídeo abre e chega ao final normalmente.

Repositório no GitHub e tag da entrega são artefatos separados previstos na especificação; a gravação não os substitui.
