# Etapa 1: enviar vídeo

## Fluxo para demonstrar

1. Inicie o site com `./iniciar.ps1` e crie uma conta ou entre.
2. No menu, abra **Enviar vídeo** (`/videos/enviar`).
3. Preencha título, gênero e sinopse; escolha um MP4 de até 80 MB.
4. Confira a prévia local e clique em **Enviar vídeo**.
5. A confirmação mostra os dados salvos e permite reproduzir o arquivo.
6. Recarregar a confirmação preserva o envio: os dados estão no SQLite.

## As peças do Adonis

- **Migration**: `database/migrations/1794622431988_create_videos_table.ts`
  descreve a tabela. Rodar `node ace migration:run` aplica essa estrutura ao banco.
- **Model**: `app/models/video.ts` é a classe Lucid usada por `Video.create()`.
- **Validator**: `app/validators/video.ts` valida texto, gênero, tamanho e tipo do arquivo.
- **Controller**: `app/controllers/videos_controller.ts` coordena o envio e a gravação.
- **View Edge**: `resources/views/pages/videos/create.edge` monta o formulário no servidor.
- **JavaScript**: `resources/js/video_upload.js` adiciona prévia antes do envio e evita clique duplicado.

O formulário usa POST e `multipart/form-data`, necessário para enviar um arquivo
junto com os campos de texto. O componente `@form` adiciona proteção CSRF.
Depois do POST, o controller redireciona para uma página GET de confirmação;
assim, recarregar essa página não reenvia o arquivo.

O SQLite guarda os metadados; `storage/videos` guarda os MP4 com nomes aleatórios.
O nome original aparece na confirmação, mas não é usado como caminho de armazenamento.
Arquivos e banco locais não entram no Git. Os testes usam banco e pasta separados.

## Verificação realizada

Quatro testes funcionais cobrem: exigência de login; rejeição de arquivo falso;
preservação segura dos textos em erros; gravação de MP4 real, leitura por trechos
e bloqueio de acesso por outro usuário. Execute com `./iniciar.ps1 -Tarefa test`.
O arquivo `tests/fixtures/video-teste.mp4` é um clipe técnico de um segundo,
usado apenas para verificar o envio e a reprodução.

## Limite desta etapa

Envios exigem login e a confirmação com os dados originais do arquivo é privada.
Na etapa 2, os vídeos salvos passaram a aparecer no catálogo, na busca e em uma
página pública com player. Não é preciso reenviar arquivos antigos.
As duas listagens BO continuam pendentes. Veja `ETAPA-2-CATALOGO.md`.

## Em outra máquina

Após instalar as dependências e configurar `.env`, rode:

```powershell
node ace migration:run
```

Isso cria a tabela de vídeos sem apagar usuários existentes.
