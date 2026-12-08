/**
 * Dados de exemplo para a primeira etapa, sem depender de um banco.
 * Depois, o controller poderá buscar estes mesmos campos com o Lucid ORM.
 */
export const storyCatalog = [
  {
    slug: 'a-porta-entre-as-arvores',
    title: 'A porta entre as árvores',
    genre: 'Fantasia',
    author: 'Marina',
    duration: '25 segundos',
    cover: '/images/porta-floresta.svg',
    synopsis:
      'Lia só queria encontrar o caminho de casa. Até descobrir uma porta que não deveria estar ali.',
    opening:
      'No meio da floresta, Lia encontrou uma porta. Sem paredes. Sem casa. Do outro lado, alguém bateu três vezes. Ela olhou para trás: a trilha ainda estava ali. Mas agora as árvores sussurravam seu nome.',
    choices: [
      {
        id: 'porta',
        label: 'Abrir a porta',
        consequence:
          'Lia girou a maçaneta. Do outro lado, a mesma floresta a esperava… só que as árvores flutuavam. Seu primeiro passo fez o chão se acender.',
      },
      {
        id: 'trilha',
        label: 'Seguir a trilha',
        consequence:
          'Lia se afastou da porta e seguiu a trilha. Na primeira curva, encontrou suas próprias pegadas vindo na direção contrária. Ela ainda não tinha passado por ali.',
      },
    ],
  },
]
