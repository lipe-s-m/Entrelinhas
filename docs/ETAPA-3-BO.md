# Etapa 3: área administrativa (BO)

BO significa backoffice. É a área que permite ao administrador consultar os dados
da comunidade, enquanto o catálogo continua acessível aos visitantes.

## Telas

- `/bo` redireciona para a lista de vídeos.
- `/bo/usuarios` mostra ID, nome, e-mail, acesso e data de cadastro.
- `/bo/videos` mostra título, ID, autor, gênero, tamanho, data e link para assistir.

As duas listas usam registros reais do SQLite, ordenados do mais recente para o
mais antigo. Cada página mostra até dez registros. A história demonstrativa não é
um envio do banco e, por isso, não aparece na lista administrativa de vídeos.
Em telas estreitas, a tabela tem rolagem horizontal própria, inclusive pelo teclado.

## Dar acesso à sua conta

A migration adiciona `users.is_admin`, inicialmente falso para todas as contas.
Nenhuma conta se torna administradora pelo formulário de cadastro. Para autorizar
uma conta existente, abra o terminal na pasta `entrelinhas`:

```powershell
.\iniciar.ps1 -Tarefa admin -Email 'email-da-sua-conta'
```

Esse script usa o Node local e executa o comando Ace `bo:admin`. Ele não cria contas
nem altera senhas. Ao atualizar o site, o administrador verá **BO** na navegação e
**Abrir área administrativa** em Minha conta. Não precisa refazer o login.

Para revogar o acesso:

```powershell
.\iniciar.ps1 -Tarefa admin -Email 'email-da-sua-conta' -Revogar
```

## Recuperar uma senha local

Se esquecer a senha de uma conta local, existe um comando de recuperação no terminal
da pasta `entrelinhas`:

```powershell
& '../.tools/node_modules/node/bin/node.exe' ace user:reset-password 'email-da-sua-conta'
```

Ele gera uma nova senha, grava seu hash e verifica as credenciais antes de mostrar
a senha no terminal. O comando não envia e-mail. Use o comando apenas quando quiser
substituir a senha atual daquela conta.

## Como isso funciona no Adonis

1. `start/routes.ts` define as três rotas dentro de um grupo protegido.
2. `AuthMiddleware` exige uma sessão autenticada; visitantes vão para `/login`.
3. `AdminMiddleware` verifica `auth.user.isAdmin` no servidor. Uma conta comum
   recebe HTTP 403 e a tela de acesso restrito, mesmo digitando a URL diretamente.
4. `BackofficeController` consulta `User` ou `Video` pelo Lucid. As consultas
   selecionam os campos usados na tabela; a consulta de usuários não carrega senhas.
5. `paginate(page, 10)` limita os resultados e calcula o total de páginas.
6. `preload('author')` carrega os autores dos vídeos, como no catálogo.
7. As views em `resources/views/pages/backoffice` montam as tabelas em Edge.
   Os componentes `backoffice_nav` e `backoffice_pagination` são reutilizados.
8. O navegador recebe o HTML pronto: SSR, sem React ou consulta ao banco no cliente.

O middleware envia `Cache-Control: private, no-store` para evitar cache das telas
administrativas. A permissão é conferida novamente a cada requisição: revogar o
acesso também bloqueia uma sessão já aberta.

## Para demonstrar

1. Entre com a conta autorizada e abra **Minha conta → Abrir área administrativa**.
2. Mostre a lista de vídeos e clique em **Assistir** em um envio real.
3. Volte ao BO e abra **Usuários** para mostrar as contas cadastradas.
4. Se houver mais de dez registros, navegue pelas páginas.
5. Em uma conta comum, acesse `/bo/usuarios` para demonstrar o bloqueio.

## Validação e estado da entrega

Oito testes do BO verificam login obrigatório, permissão administrativa, listagens,
paginação, conteúdo escapado, revogação e tentativa de enviar permissão pelo cadastro.
Somados aos testes de catálogo e envio, são 16 testes funcionais. Todos usam banco
de teste isolado dos usuários e vídeos reais.

Com o BO, as seis telas solicitadas na parcial estão implementadas. Ainda é
necessário revisar a demonstração, gravar o vídeo e preparar o repositório GitHub
com a tag da entrega. Perfil, edição do perfil e remoção de vídeos pertencem às
próximas etapas. As escolhas textuais já podem ser cadastradas no envio de vídeos;
veja o [guia das escolhas](ETAPA-4-ESCOLHAS.md).
