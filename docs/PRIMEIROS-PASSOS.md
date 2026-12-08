      # Entrelinhas: como esta primeira tela funciona

AdonisJS 7, TypeScript, Edge e o starter Hypermedia oficial.
O nome Entrelinhas ainda é provisório.

## Executar

Abra o terminal na pasta `entrelinhas` e execute:

```powershell
.\iniciar.ps1
```

O script usa Node 24 da pasta irmã `.tools`, quando disponível.
Em outra máquina, instale Node 24+, execute `npm ci`, copie `.env.example`
para `.env`, rode `node ace generate:key` e `node ace migration:run`.
Depois, use `npm run dev`. Não envie `.env` ou banco local para o GitHub.

## Leia nesta ordem

1. `start/routes.ts`: associa URL e método do controller.
2. `app/controllers/stories_controller.ts`: prepara os dados para a tela.
3. `app/models/video.ts`: classe Lucid para consultar vídeos e carregar o autor.
   `app/services/story_catalog.ts` mantém somente a história demonstrativa.
4. `resources/views/pages/stories/index.edge`: transforma dados em HTML.
5. `resources/views/components/layouts/site.edge`: layout compartilhado.
6. `resources/css/stories.css`: cores, responsividade, cantos e sombras.

Ao abrir `/videos?q=fantasia`, o navegador faz uma requisição GET. O controller
lê `q`, filtra a lista e entrega os resultados ao Edge. O servidor devolve HTML
pronto. O navegador não precisa chamar uma API para montar a lista.

As escolhas usam o mesmo princípio: o formulário envia `caminho=porta` ou
`caminho=trilha`. O controller encontra a consequência e o Edge a exibe.
Isso funciona com JavaScript desativado. JavaScript e Alpine continuam
disponíveis para acrescentarmos outras interações depois.

## O que existe nesta etapa

- Visual aprovado: Playground claro; branco/off-white; paleta verde e azul.
- Catálogo e busca SSR com vídeos do SQLite e uma história demonstrativa.
- Detalhes públicos com player para os vídeos enviados.
- Detalhes com capa original SVG, prévia textual e duas escolhas demonstrativas.
- Cadastro e login do starter, com SQLite e validação.
- Envio autenticado de MP4, salvo no disco e com metadados no SQLite.
- Confirmação privada com player para o autor conferir o vídeo enviado.
- BO com listagens paginadas de usuários e vídeos, restritas a administradores.
- Duas escolhas textuais opcionais no envio, com resultados exibidos na página pública.
- Repositório Git local criado pelo inicializador.

A história de exemplo ainda não tem MP4; seus textos e capa não são vídeo gerado.
MP4 enviados aparecem no catálogo público e possuem uma página para assistir.
Escolhas ainda não salvam progresso. Produção por IA e perfil ficam para as próximas etapas.
As seis telas da parcial estão implementadas; faltam a revisão da demonstração,
a gravação e a preparação da entrega no GitHub. Para liberar uma conta no BO,
consulte o [guia da área administrativa](ETAPA-3-BO.md).

## Exercício para entender SSR

1. Abra o catálogo no navegador.
2. Mude o título em `story_catalog.ts` e salve.
3. Recarregue: o título mudou porque o servidor enviou outro HTML.
4. Use “Exibir código-fonte”: o título já está presente na resposta.
5. Busque uma palavra inexistente para conferir o estado vazio.

## Verificações

```powershell
.\iniciar.ps1 -Tarefa typecheck
.\iniciar.ps1 -Tarefa build
```

## Próximas telas da disciplina

Cadastro, envio, busca, detalhes e as duas listagens do BO estão implementados.
Perfil, edição do perfil, remoção de vídeo e funcionalidades extras vêm na entrega final.
Criar tag de entrega somente quando os requisitos dessa etapa estiverem prontos.
