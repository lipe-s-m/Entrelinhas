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

Abra `http://localhost:3333`. Antes de subir o site, o script faz um backup do banco
em `tmp/backups` e aplica as migrations pendentes. Outras tarefas:
`-Tarefa migrar` (só backup e migrations) e `-Tarefa seed` (dados de exemplo).

No Linux ou macOS: `node ace migration:run` e depois `npm run dev`.

O script usa Node 24 local da pasta irmã `.tools`, quando disponível. Para instalação em outra máquina e uma explicação dos arquivos,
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

As seis telas da parcial e as telas da entrega final (Meu perfil, Editar perfil,
Remover vídeo e Login) estão implementadas, com factories e seeds para a demonstração.
Veja o [guia da entrega final](docs/ETAPA-5-ENTREGA-FINAL.md).
As escolhas podem levar a outras cenas em vídeo, com caminhos que se reencontram:
veja a [história ramificada](docs/ETAPA-6-HISTORIA-RAMIFICADA.md).
Com uma chave da DeepSeek no `.env`, a IA sugere textos da história:
veja as [sugestões com IA](docs/ETAPA-7-IA-TEXTO.md).
Para gravar as funcionalidades, use o [roteiro do vídeo da entrega final](docs/ROTEIRO-VIDEO-ENTREGA-FINAL.md);
para gravar o código, o [roteiro do vídeo de código](docs/ROTEIRO-VIDEO-CODIGO.md);
para apresentar ao vivo, o [roteiro da apresentação final](docs/ROTEIRO-APRESENTACAO-FINAL.md).

## Visual

Playground amigável: fundo off-white, cartões brancos, paleta verde e azul,
fonte Nunito, cantos arredondados e botões com sombra inferior.
Os tokens estão em `resources/css/stories.css`.

## Popular o banco

```bash
node ace db:seed
```

## Verificar

```powershell
.\iniciar.ps1 -Tarefa typecheck
.\iniciar.ps1 -Tarefa build
.\iniciar.ps1 -Tarefa test
```
