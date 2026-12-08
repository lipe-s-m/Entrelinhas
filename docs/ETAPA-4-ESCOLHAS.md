# Escolhas textuais nos vídeos enviados

O formulário **Enviar vídeo** tem uma seção opcional chamada **Escolhas da história**.
O autor pode preencher:

1. Texto da escolha 1 e resultado da escolha 1.
2. Texto da escolha 2 e resultado da escolha 2.

Os textos dos botões aceitam de 2 a 120 caracteres; os resultados, de 2 a 2.000.
Para publicar sem escolhas, deixe os quatro campos vazios. Se começar a preencher
um deles, é necessário completar os outros. JavaScript orienta o preenchimento no
navegador, e o Vine valida as mesmas condições no servidor.

## Como experimentar

1. Entre em sua conta e abra `/videos/enviar`.
2. Preencha título, gênero, sinopse e selecione o MP4.
3. Escreva as duas escolhas e seus resultados e envie o formulário.
4. Na confirmação, clique em **Ver página do vídeo**.
5. Clique em uma escolha: apenas o resultado daquele caminho aparece.
6. Use **Experimentar outro caminho** para voltar e escolher a outra opção.

## Como funciona no Adonis

A migration adiciona quatro colunas opcionais à tabela `videos`, sem alterar os
envios antigos. `VideosController.store` salva os textos validados junto com o vídeo
em um único registro Lucid. O getter `Video.choices` apresenta os campos como duas
opções para a view.

Na página pública, os botões usam um formulário GET. A primeira escolha abre
`/videos/assistir/:id?caminho=1`; a segunda usa `caminho=2`. O controller encontra
a alternativa e o Edge renderiza seu resultado. A interação funciona sem JavaScript.
Uma alternativa inválida é ignorada e não mostra resultado.

As escolhas não alteram o banco ao assistir. Cada navegador segue o endereço que
escolheu, sem modificar o caminho dos outros espectadores. Reabrir o endereço sem
`caminho` começa sem seleção. Os resultados são escapados pelo Edge e exibidos como
texto, preservando as quebras de linha.

## Limites desta etapa

> Atualização: a [etapa 6](ETAPA-6-HISTORIA-RAMIFICADA.md) ligou as escolhas a outras
> cenas em vídeo. As escolhas em texto continuam funcionando como "Final em texto".

- Os caminhos terminam em textos; ainda não há ligação entre vídeos ou partes.
- Os botões ficam disponíveis na página, sem exigir que o player termine.
- O formulário GET recarrega a página; o player pode voltar ao início.
- Não há edição de vídeos nesta etapa. Envios antigos continuam sem escolhas;
  para criar uma história com escolhas, use um novo envio.
- Não há progresso persistente por usuário. O endereço identifica a escolha atual.

## Verificações

São 20 testes funcionais: os 16 anteriores e quatro novos para persistência dos
caminhos, resultados independentes, validação dos campos, textos escapados, limites
de tamanho e envio sem escolhas. Os testes usam banco e arquivos isolados.
