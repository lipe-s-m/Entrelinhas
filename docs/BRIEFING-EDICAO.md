# Briefing de edição — vídeo da entrega final do Entrelinhas

## Contexto

O **Entrelinhas** é o trabalho final da disciplina de Desenvolvimento Web da UFRRJ,
feito por Bruno Lima e Felipe Serejo. É um site de **histórias curtas em vídeo com
escolhas**. Quem assiste decide o caminho, e caminhos diferentes podem levar ao mesmo
final. O site foi feito com AdonisJS e tem uma IA que sugere os textos das histórias.

O vídeo vai para o **professor** e serve para **comprovar que cada funcionalidade
existe e funciona**. É uma demonstração, não um vídeo de marketing: o importante é ver
claramente cada ação e o resultado dela.

## Formato

- **Sem narração.** As explicações entram como **legendas curtas** na tela.
- **Duração:** entre 8 e 12 minutos.
- **Resolução:** 1080p, 16:9.
- **Música:** opcional, baixa e neutra.
- **Legendas:** uma por vez, no topo ou no rodapé, **sem cobrir botões, mensagens ou
  resultados**. Fonte limpa, fundo semitransparente.
- **Tempo de tela:** depois de cada resultado (mensagem verde, página nova, erro),
  deixe uns **3 segundos** para dar tempo de ler.
- **Abertura (3 a 4 s):** "Entrelinhas — Entrega final · Desenvolvimento Web · UFRRJ
  2026 · Bruno Lima e Felipe Serejo"
- **Encerramento (3 a 4 s):** "AdonisJS + Edge + Lucid ORM + SQLite · IA: DeepSeek"

## O que cortar ou acelerar

- **Pode cortar:**
  - a espera da IA (10 a 15 segundos com "Gerando…");
  - o tempo de envio de vídeo;
  - o carregamento de páginas;
  - hesitações e cliques errados.
- **Pode acelerar (2x):** a digitação longa e o preenchimento de formulários.
- **Não corte:** o clique que faz a ação **nem** o resultado que aparece logo depois.
  As duas coisas precisam estar no vídeo.

## Cuidados obrigatórios

- Se aparecer **senha, o arquivo `.env` ou uma chave de API** (algo começando com
  `sk-`), **borre ou corte**.
- Os campos de senha aparecem com bolinhas. Isso pode ficar.

## Ordem das cenas e legendas

Os trechos foram gravados separados. Monte nesta ordem:

| # | O que aparece | Legenda |
| --- | --- | --- |
| 1 | Página inicial (catálogo) e busca por "misterio" | Catálogo e busca por título, gênero ou sinopse (ignora acentos) |
| 2 | Criar conta → abre "Meu perfil" | Cadastro e Meu perfil |
| 3 | Editar perfil: erro no navegador, erro de senha atual e aviso verde | Editar perfil com validação no navegador e no servidor |
| 4 | Sair e Entrar de novo | Login |
| 5 | "Gerar com IA" → formulário preenchido → escolher MP4 → enviar | Enviar vídeo: a IA sugere o texto e a pessoa revisa |
| 6 | Editor da história: adicionar cenas e "Editar escolhas" | História ramificada: cada escolha leva a outra cena |
| 7 | Mensagem de erro ao tentar criar um ciclo | O sistema impede ciclos e histórias com mais de 3 partes |
| 8 | Editar cena (mudar título) | Editar cena sem perder as ligações |
| 9 | Assistindo: escolhas aparecem no fim → "Fim da história" → recomeçar pelo outro caminho → mesmo final | Caminhos diferentes, mesmo final |
| 10 | Conta comum abrindo /bo/videos → página 403 | Autorização: só administradores acessam o BO |
| 11 | Conta admin: BO Usuários (clique em "Próxima") e BO Vídeos | Área administrativa com paginação |
| 12 | Remover vídeo: confirmação, cancelar e depois confirmar | Remover vídeo (autor ou administrador) |
| 13 | Endereço inexistente → página 404 | Página de erro personalizada |
| 14 | Modo celular no navegador | Versão mobile |
| 15 | Terminal com `npm test` → "104 passed" | 104 testes automatizados |

**Se algum trecho estiver faltando:** pule a cena e mantenha a ordem das outras. Não
invente legenda para algo que não aparece no vídeo.

## Checklist antes de exportar

- [ ] As 15 cenas estão na ordem e cada uma tem a sua legenda.
- [ ] Todo clique importante aparece junto do resultado.
- [ ] As cenas 7 (erro de ciclo), 9 (dois caminhos até o mesmo final) e 10 (página 403)
      estão visíveis.
- [ ] Nenhuma senha, `.env` ou chave aparece.
- [ ] Dá para ler os textos da tela (em 1080p).
- [ ] O vídeo termina no encerramento e abre do início ao fim sem travar.
