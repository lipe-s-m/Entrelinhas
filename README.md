# Entrelinhas

Histórias curtas com escolhas. Projeto acadêmico em AdonisJS 7 + Edge (SSR).

Para entender a estrutura e acompanhar o código, leia o
[Guia do projeto e do AdonisJS](docs/GUIA-DO-PROJETO-E-ADONIS.md).

Para gravar a demonstração, use o
[roteiro do vídeo da entrega parcial](docs/ROTEIRO-VIDEO-ENTREGA-PARCIAL.md), com sequência de telas e legendas para apresentação sem fala.

## Começar

```powershell
.\iniciar.ps1
```

Abra `http://localhost:3333`. O script usa Node 24 local da pasta irmã `.tools`,
quando disponível. Para instalação em outra máquina e uma explicação dos arquivos,
leia [Primeiros passos](docs/PRIMEIROS-PASSOS.md).

## Estado atual

O catálogo consulta os vídeos enviados no SQLite e oferece busca por título,
gênero e sinopse. Cada envio tem uma página pública com player, sem exigir login.
A história demonstrativa continua com suas duas escolhas textuais.
O autor também pode cadastrar duas escolhas e seus resultados no envio de um MP4.
Veja o [guia das escolhas](docs/ETAPA-4-ESCOLHAS.md).
Cadastro e login usam a base oficial do AdonisJS. O envio de MP4 tem validação,
prévia local e confirmação privada para o autor. Veja o
[guia da etapa de envio](docs/ETAPA-1-ENVIO.md).

Consulte também o [guia do catálogo](docs/ETAPA-2-CATALOGO.md) e o
[guia do BO](docs/ETAPA-3-BO.md). A área administrativa lista usuários e vídeos
com paginação e acesso restrito a administradores.

As seis telas da parcial estão implementadas. Faltam a revisão da demonstração,
a gravação, a publicação no GitHub e a tag da entrega. O repositório Git ainda é local.

## Visual

Playground amigável: fundo off-white, cartões brancos, paleta verde e azul,
fonte Nunito, cantos arredondados e botões com sombra inferior.
Os tokens estão em `resources/css/stories.css`.

## Verificar

```powershell
.\iniciar.ps1 -Tarefa typecheck
.\iniciar.ps1 -Tarefa build
.\iniciar.ps1 -Tarefa test
```
