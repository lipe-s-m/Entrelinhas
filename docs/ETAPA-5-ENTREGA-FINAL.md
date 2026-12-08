# Etapa 5: entrega final

## Telas novas

- **Meu perfil** (`/perfil`): nome, e-mail, data de cadastro, selo de administrador
  e a lista paginada dos vídeos da pessoa, com **Assistir** e **Remover**.
  O login e o cadastro levam para cá.
- **Editar perfil** (`/perfil/editar`): troca nome e e-mail; a troca de senha é
  opcional e exige a senha atual.
- **Remover vídeo**: botão no perfil, na página do vídeo e no BO. O navegador pede
  confirmação; o servidor apaga o registro e o MP4 em `storage/videos`.

## Como funciona no Adonis

1. `start/routes.ts`: `GET /perfil`, `GET /perfil/editar`, `PUT /perfil` e
   `DELETE /videos/:id`, todas atrás de `middleware.auth()`.
   Formulários HTML só enviam GET/POST; o `@form` gera `?_method=PUT|DELETE`
   (method spoofing, habilitado em `config/app.ts`).
2. `ProfileController` mostra, edita e salva o perfil. `updateProfileValidator`
   (Vine) valida nome, e-mail único **ignorando a própria conta** (`meta.userId`)
   e as regras da senha. A senha atual é conferida com `hash.verify`; o hook do
   `withAuthFinder` gera o hash da nova senha ao salvar.
3. Em erro de validação, o controller devolve só nome e e-mail ao formulário:
   as senhas não são guardadas na sessão.
4. `VideosController.destroy` usa `video.canBeRemovedBy(user)` (autorização):
   o autor remove os próprios vídeos e o administrador remove qualquer um.
   Outra conta recebe 403 com a tela "Ação não permitida".
5. O componente `delete_video_button.edge` é reutilizado nas três telas.
   `resources/js/confirm_action.js` confirma a remoção; `profile_form.js`
   valida os campos de senha no navegador antes do envio.

## Extras da entrega final

| Extra | Onde |
|---|---|
| Testes | 104 testes: 50 unitários (`tests/unit`) e 54 funcionais (`tests/functional`) |
| Nova tela/caso de uso | História ramificada: editor de cenas e escolhas em grafo ([etapa 6](ETAPA-6-HISTORIA-RAMIFICADA.md)) |
| Integração com IA | Sugestões de texto pela DeepSeek no envio e no editor ([etapa 7](ETAPA-7-IA-TEXTO.md)) |
| Factories e Seeds | `database/factories`, `database/seeders/main_seeder.ts` |
| Paginação | BO de usuários e vídeos, e "Meus vídeos" no perfil |
| Middleware | `admin_middleware.ts` (BO) e `auth`/`guest` |
| Mobile | tabelas com rolagem própria e layouts em coluna abaixo de 560px |

### Testes

```bash
npm test                 # todas as suítes
node ace test unit       # só os unitários: regras isoladas, sem servidor HTTP
node ace test functional # fluxos reais: HTTP, sessão, CSRF, banco e arquivos
```

- **Unitários**: paginação, permissão de remoção (`canBeRemovedBy`), cenas e
  tamanho do vídeo, iniciais do avatar, regras do validador de envio e as regras
  do grafo da história.
- **Funcionais**: cadastro/login, envio de MP4, catálogo e busca, BO, perfil,
  edição com troca de senha, remoção, história ramificada e proteção contra XSS.

### Popular o banco para a demonstração

```bash
node ace migration:run
node ace db:seed
```

O seed cria 6 contas fictícias, 18 vídeos e a história ramificada "A caminho da Rural", copiando o
clipe técnico `tests/fixtures/video-teste.mp4` para `storage/videos`. As contas
têm senhas aleatórias: entre com a sua própria conta e use `bo:admin` para o BO.

## Páginas de erro e limpeza do starter kit

- `components/error_page.edge` monta as páginas 403, 404 e 500 com o visual do site
  (`pages/errors/*`). O 404 aparece sempre; o 500, em produção e nos testes. Em
  desenvolvimento, um 500 mostra a tela de debug do Adonis, com o stack trace.
- Saíram do projeto os layouts, componentes, CSS e o seletor de tema do starter kit
  do Adonis que não eram usados. O `app.css` ficou só com a base do site.

## Segurança corrigida nesta etapa

O `toAttrs()` do Edge não escapa valores de atributos. O `input.control` agora
escapa o valor (`html.escape`), e os alertas escapam o texto das mensagens flash.
Sem isso, um título como `"><script>` voltaria sem escape ao formulário ou no aviso.
