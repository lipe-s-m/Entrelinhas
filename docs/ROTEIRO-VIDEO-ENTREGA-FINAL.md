# Roteiro do vídeo da entrega final — Entrelinhas

Este roteiro serve para **gravar todas as funcionalidades** e mostrar ao professor.
Ele funciona com ou sem narração: cada cena tem uma **legenda** (para escrever no
vídeo) e uma **fala** opcional. A sugestão é um vídeo de **10 a 12 minutos**, mais um
trecho opcional de testes e código.

Para a apresentação ao vivo, com perguntas e código, use o
[roteiro da apresentação final](ROTEIRO-APRESENTACAO-FINAL.md). Os dois seguem a
mesma ordem.

## 1. O que o vídeo precisa comprovar

| Requisito do enunciado | Cena |
| --- | --- |
| Cadastro | 2 |
| Login | 4 |
| Meu perfil | 2 e 3 |
| Editar perfil | 3 |
| Enviar vídeo | 5 |
| Buscar vídeos | 1 e 9 |
| Detalhar vídeos | 9 |
| Remover vídeo | 12 |
| Listar usuários (BO) | 11 |
| Listar vídeos (BO) | 11 |
| Estilização e mobile | todas; 14 |
| JavaScript no cliente | 3, 9 e 12 |
| Componentização | 13 (páginas de erro) e trecho de código |
| Autenticação e autorização | 4, 10 e 11 |
| Validação dos dados | 3, 6 e 7 |
| ORM | trecho de código |
| Extra: história ramificada (nova tela/caso de uso) | 6, 7, 8 e 9 |
| Extra: integração com IA | 5 e 7 |
| Extra: testes | 15 |
| Extra: paginação | 11 |
| Extra: middleware | 10 |
| Extra: factories e seeds | 0 |
| Extra: mobile | 14 |

## 2. Prepare antes de gravar

1. **Suba o site com o banco atualizado.** No Windows: `.\iniciar.ps1` (faz backup e
   migra antes de subir). No Linux: `node ace migration:run` e `npm run dev`.
2. **Popule o banco** para o catálogo e a paginação do BO ficarem cheios:
   `.\iniciar.ps1 -Tarefa seed` (ou `node ace db:seed`). Isso também cria a história
   de exemplo "A caminho da Rural".
3. **Conta administradora:** use uma conta sua já cadastrada e rode
   `.\iniciar.ps1 -Tarefa admin -Email "email-da-conta"`.
4. **IA:** confira se `DEEPSEEK_API_KEY` está no `.env` e faça um "Gerar com IA" de
   teste. Cada geração leva de 10 a 15 segundos: na edição, corte a espera.
5. **Quatro MP4 curtos** (até 80 MB, de preferência verticais, 20–30 s), com nomes
   fáceis: `1-inicio.mp4`, `2-floresta.mp4`, `3-estrada.mp4`, `4-chegada.mp4`.
   Os vídeos do seed têm só 1 segundo e não servem para mostrar o player.
6. **Navegador:** uma janela normal sem login e uma **janela anônima** (para a
   pessoa que assiste e para a conta comum). Zoom em 110% deixa o texto legível.
7. **Terminal** aberto na pasta do projeto, para a cena 15.
8. **Ensaie uma vez.** Se o e-mail de demonstração já foi usado no ensaio, troque o
   número (`demo-final-02@example.test`).

Nunca mostre senhas, o conteúdo do `.env` ou a chave da IA na gravação.

## 3. Dados prontos para copiar

| Campo | Texto |
| --- | --- |
| Nome (cadastro) | Conta de demonstração |
| E-mail (cadastro) | `demo-final-01@example.test` |
| Nome novo (editar perfil) | Conta de demonstração editada |
| Ideia para a IA | um estudante perde o ônibus no dia da prova e precisa escolher um caminho |
| Cena 2 | Título: `Pela floresta` |
| Cena 3 | Título: `Pela estrada` |
| Cena 4 | Título: `Chegada à Rural` |
| Escolhas da cena inicial | `Cortar pela floresta` → Pela floresta · `Seguir pela estrada` → Pela estrada |
| Escolhas de "Pela floresta" | `Correr pela trilha` → Chegada à Rural · `Parar para descansar` → Final em texto: *Você cochila e perde a aula. Fim.* |
| Escolhas de "Pela estrada" | use **Sugerir escolhas com IA** e depois troque a escolha 1 para → Chegada à Rural |

A senha precisa ter de 8 a 32 caracteres.

## 4. Sequência da gravação

| Tempo | Cena | Legenda principal |
| --- | --- | --- |
| 0:00–0:30 | 1. Catálogo e busca | **Entrelinhas — histórias em vídeo com escolhas** |
| 0:30–1:00 | 2. Cadastro → Meu perfil | **Cadastro e Meu perfil** |
| 1:00–2:00 | 3. Editar perfil | **Editar perfil com validação** |
| 2:00–2:20 | 4. Sair e entrar | **Login** |
| 2:20–3:20 | 5. Enviar vídeo com IA | **Enviar vídeo — rascunho sugerido pela IA** |
| 3:20–4:40 | 6. Montar a história | **História ramificada: cenas e escolhas** |
| 4:40–5:20 | 7. Regras do grafo e IA no editor | **Regras: sem ciclos e até 3 partes** |
| 5:20–5:50 | 8. Editar cena | **Editar cena e trocar o vídeo** |
| 5:50–7:20 | 9. Assistir como visitante | **Cada pessoa escolhe o próprio caminho** |
| 7:20–7:50 | 10. Conta comum bloqueada | **Autorização** |
| 7:50–8:40 | 11. BO do administrador | **Área administrativa (BO)** |
| 8:40–9:20 | 12. Remover vídeo | **Remover vídeo** |
| 9:20–9:35 | 13. Página de erro | **Página de erro do site** |
| 9:35–10:00 | 14. Celular | **Versão mobile** |
| 10:00–10:30 | 15. Testes (opcional) | **104 testes automatizados** |

---

### Cena 0 — (fora da gravação) banco populado

Rode o seed antes. Se quiser mostrar o extra "Factories e Seeds", grave 10 segundos do
terminal com `node ace db:seed` terminando em "completed".

> Fala: "O seed usa factories para criar contas, vídeos e uma história ramificada de exemplo."

### Cena 1 — Catálogo e busca

1. Abra `http://localhost:3333`. Mostre o título "Pequenas histórias. Grandes escolhas."
   e os cartões. Aponte um cartão com "História ramificada · 4 cenas".
2. Busque `misterio` (sem acento): aparecem os vídeos de **Mistério**.

Legenda: **Busca por título, gênero ou sinopse, ignorando acentos.**

> Fala: "O Entrelinhas é o nosso e-commerce de histórias: um catálogo de vídeos curtos
> em que quem assiste escolhe o caminho."

### Cena 2 — Cadastro e Meu perfil

1. **Criar conta** → preencha com os dados da seção 3 → **Criar conta**.
2. O site entra sozinho e abre **Meu perfil**: avatar com as iniciais, e-mail,
   "Membro desde" e "Minhas histórias" vazia.

Legenda: **Depois do cadastro a conta já entra e abre o perfil.**

### Cena 3 — Editar perfil

1. **Editar perfil** → troque o nome.
2. Preencha **só** "Nova senha" e clique em **Salvar alterações**: o navegador
   bloqueia e pede a senha atual.
   Legenda: **Validação no navegador (JavaScript).**
3. Preencha uma **senha atual errada**, a nova senha e a confirmação → **Salvar**.
   Volta com "A senha atual não confere." e o nome digitado continua no campo.
   Legenda: **Validação no servidor: a senha atual é conferida pelo hash.**
4. Corrija a senha atual → **Salvar**. Aparece "Perfil atualizado com sucesso!" e o
   nome novo no perfil.

### Cena 4 — Sair e entrar

1. **Sair da conta**.
2. **Entrar** com o e-mail e a **senha nova** → abre **Meu perfil**.

Legenda: **Login com a senha nova.**

### Cena 5 — Enviar vídeo com IA

1. **Enviar vídeo**. Em **Começar com IA**, cole a ideia da seção 3 e clique em
   **Gerar com IA** (o botão mostra "Gerando…"). Corte a espera na edição.
2. O formulário volta preenchido: título, gênero, sinopse e duas escolhas.
   Mostre que dá para **editar** algum texto.
   Legenda: **A IA só sugere; a pessoa revisa antes de enviar.**
3. Selecione `1-inicio.mp4`: aparece a prévia. Clique em **Enviar vídeo**.
4. Na confirmação, clique em **Montar história**.

> Fala: "A sugestão vem da API da DeepSeek e passa pelas mesmas regras do formulário.
> Nada é salvo sem eu enviar."

### Cena 6 — Montar a história ramificada

1. No editor, em **Adicionar cena**, envie `2-floresta.mp4` com o título
   "Pela floresta". Repita com "Pela estrada" e "Chegada à Rural".
   Mostre a seção **Cenas ainda sem ligação**.
2. Na cena inicial, **Editar escolhas**: escolha 1 "Cortar pela floresta" → *Cena:
   Pela floresta*; escolha 2 "Seguir pela estrada" → *Cena: Pela estrada*. Salve.
3. Em "Pela floresta", **Editar escolhas**: "Correr pela trilha" → *Chegada à Rural*;
   "Parar para descansar" → *Final em texto*. Mostre que o campo do texto final só
   aparece ao escolher "Final em texto". Salve.
4. Volte ao editor e mostre as colunas **Parte 1, Parte 2, Parte 3**.

Legenda: **Cada cena é um vídeo; cada escolha leva a outra cena ou a um final em texto.**

### Cena 7 — Regras do grafo e IA no editor

1. Em "Pela estrada", clique em **Sugerir escolhas com IA**. As escolhas voltam
   preenchidas como "Final em texto". Troque a escolha 1 para *Cena: Chegada à Rural*
   e salve.
   Legenda: **Dois caminhos diferentes chegam à mesma cena final.**
2. Em "Chegada à Rural", **Editar escolhas**: tente levar a escolha 1 para
   *Pela floresta* e salve. Aparece "Esta ligação criaria um ciclo…".
   Legenda: **O servidor impede ciclos e histórias com mais de 3 partes.**
3. Limpe os campos e salve: "Chegada à Rural" agora é um final.

### Cena 8 — Editar cena

1. No editor, **Editar cena** em "Pela estrada": mude o título para
   "Pela estrada de terra". Se quiser, selecione `3-estrada.mp4` de novo para mostrar a
   troca de vídeo e a prévia.
2. **Salvar cena**: o cartão mostra o título novo e as ligações continuam iguais.

Legenda: **Editar cena sem perder as escolhas que levam a ela.**

### Cena 9 — Assistir como visitante

Use a **janela anônima**, sem login.

1. Abra o catálogo, busque o título da sua história e clique em **Assistir vídeo**.
2. Dê play. As escolhas **só aparecem quando o vídeo termina** (ou ao clicar em
   **Pular para as escolhas**).
   Legenda: **As escolhas aparecem no fim do vídeo.**
3. Clique em "Seguir pela estrada": a barra no topo mostra "Você escolheu: …".
4. Siga até **Chegada à Rural**: aparece **Fim da história**.
5. **Recomeçar a história** e vá por "Cortar pela floresta" → "Correr pela trilha":
   chega à **mesma** cena final.
   Legenda: **Caminhos diferentes, mesmo final: a história é um grafo.**
6. Volte e escolha "Parar para descansar": aparece o **final em texto**.

### Cena 10 — Conta comum bloqueada

Na janela anônima, entre com outra conta comum (crie uma, se precisar).

1. Abra o vídeo criado na cena 5: o botão **Remover** e o link **Montar história**
   não aparecem.
2. Digite `/bo/videos` na barra de endereço: página **403 · Acesso restrito**.

Legenda: **Esconder o botão não basta: o servidor confere a permissão em toda requisição.**

### Cena 11 — Administrador e BO

Na janela normal, saia e entre com a **conta administradora**.

1. O perfil mostra o selo **Administrador** e **Abrir área administrativa**.
2. **BO → Usuários**: a conta da cena 2 aparece no topo. Use **Próxima** para mostrar
   a paginação.
3. **BO → Vídeos**: cenas aparecem com "cena da história #…". Clique em **Assistir**
   em um vídeo.

Legenda: **Listagens administrativas com paginação, só para administradores.**

### Cena 12 — Remover vídeo

1. No BO, clique em **Remover** em um vídeo de outra pessoa (um vídeo do seed).
   O navegador pede confirmação: clique em **Cancelar** primeiro (nada acontece),
   depois **Remover** de novo e confirme. Volta para o BO com o aviso de sucesso.
2. Em **Meu perfil** (da conta de demonstração), mostre que remover a história avisa
   que **todas as cenas** serão removidas. Pode cancelar aqui para manter a história.

Legenda: **O autor remove os próprios vídeos; o administrador, qualquer um.**

### Cena 13 — Página de erro

Digite `/historia-perdida` na barra de endereço: aparece o **404** com o visual do site
e o botão para voltar ao catálogo.

Legenda: **Páginas de erro 403, 404 e 500 com um componente só.**

### Cena 14 — Celular

F12 → modo celular (Ctrl+Shift+M), largura de um celular. Mostre o catálogo, o perfil
e o BO: o layout vira coluna e as tabelas rolam para o lado.

Legenda: **Versão mobile.**

### Cena 15 — Testes (opcional, mas vale ponto)

No terminal: `npm test`. Deixe visível `Tests 104 passed (104)`.

Legenda: **104 testes: 50 unitários e 54 funcionais. A IA é simulada nos testes.**

## 5. Trecho opcional: código

Se o professor pedir o código no vídeo, acrescente 1 a 2 minutos depois da cena 15.
Mostre poucos arquivos, com o texto legível:

| Arquivo | O que destacar | Legenda |
| --- | --- | --- |
| `start/routes.ts` | grupos com `middleware.auth()` e `middleware.admin()` | **Rotas e middlewares** |
| `app/controllers/videos_controller.ts` | `destroy`: 404, 403 e remoção | **Autorização no controller** |
| `app/services/story_graph.ts` | `linkProblem` | **Regras do grafo, com testes unitários** |
| `app/models/video.ts` | `hasMany scenes`, `hasMany choices` | **Relacionamentos no ORM (Lucid)** |
| `resources/views/components/delete_video_button.edge` | componente usado em 3 telas | **Componentização com Edge** |

O [roteiro da apresentação final](ROTEIRO-APRESENTACAO-FINAL.md) tem a lista completa
de arquivos e as respostas para perguntas do professor.

## 6. Legendas prontas, em ordem

```text
Entrelinhas — histórias em vídeo com escolhas
Busca por título, gênero ou sinopse, ignorando acentos
Cadastro e Meu perfil
Editar perfil — validação no navegador (JavaScript)
Validação no servidor: a senha atual é conferida pelo hash
Login com a senha nova
Enviar vídeo — rascunho sugerido pela IA
A IA só sugere; a pessoa revisa antes de enviar
História ramificada: cada cena é um vídeo
Cada escolha leva a outra cena ou a um final em texto
Dois caminhos diferentes chegam à mesma cena final
O servidor impede ciclos e histórias com mais de 3 partes
Editar cena sem perder as escolhas que levam a ela
As escolhas aparecem no fim do vídeo
Caminhos diferentes, mesmo final: a história é um grafo
Autorização: o servidor confere a permissão em toda requisição
Área administrativa (BO) com paginação
Remover vídeo: o autor remove os próprios; o administrador, qualquer um
Páginas de erro com o visual do site
Versão mobile
104 testes automatizados: 50 unitários e 54 funcionais
Entrega final — AdonisJS + Edge + Lucid ORM + SQLite
```

## 7. Confira o vídeo antes de entregar

- [ ] Cadastro, login com senha nova e Meu perfil aparecem.
- [ ] Editar perfil mostra o bloqueio no navegador, o erro do servidor e o sucesso.
- [ ] O envio mostra a IA preenchendo o formulário e a confirmação real.
- [ ] O editor mostra as três partes e o reencontro na cena final.
- [ ] A tentativa de ciclo mostra a mensagem de erro.
- [ ] O visitante chega ao **Fim da história** por dois caminhos diferentes.
- [ ] A conta comum recebe o 403 no BO.
- [ ] O BO mostra usuários, vídeos e paginação.
- [ ] A remoção mostra a confirmação e o aviso de sucesso.
- [ ] O 404 e a versão mobile aparecem.
- [ ] Nenhuma senha, `.env` ou chave de API aparece na tela.
- [ ] O texto está legível e cada resultado fica na tela por uns 3 segundos.

Depois da gravação: commit, push e as tags `entrega-parcial` e `entrega-final` no
GitHub. O vídeo não substitui esses artefatos.
