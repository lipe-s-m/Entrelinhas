/**
 * Regras da história ramificada, sem depender do banco: cada cena é um nó e cada
 * escolha que leva a outra cena é uma aresta. Caminhos diferentes podem chegar à
 * mesma cena (reencontro), mas não pode haver ciclos nem mais de três partes.
 */
export const maxStoryParts = 3

export type StoryLink = { from: number; to: number }

export type StoryGraph = {
  rootId: number
  sceneIds: number[]
  links: StoryLink[]
}

const nextScenes = (links: StoryLink[], id: number) =>
  links.filter((link) => link.from === id).map((link) => link.to)

/** Existe um caminho de `from` até `to`? */
export function reaches(links: StoryLink[], from: number, to: number) {
  const pending = [from]
  const seen = new Set<number>()
  while (pending.length) {
    const current = pending.pop()!
    if (current === to) return true
    if (seen.has(current)) continue
    seen.add(current)
    pending.push(...nextScenes(links, current))
  }
  return false
}

/** Quantas cenas tem o caminho mais longo que começa em `start`. */
export function longestPath(
  links: StoryLink[],
  start: number,
  visiting = new Set<number>()
): number {
  if (visiting.has(start)) return Number.POSITIVE_INFINITY
  visiting.add(start)
  const longest = Math.max(
    0,
    ...nextScenes(links, start).map((to) => longestPath(links, to, visiting))
  )
  visiting.delete(start)
  return longest + 1
}

/**
 * Em que parte da história cada cena aparece (1 = cena inicial). Quando dois caminhos
 * chegam à mesma cena em alturas diferentes, vale a mais distante. Cenas que nenhuma
 * escolha alcança ficam de fora do mapa.
 */
export function scenePart({ rootId, links }: Pick<StoryGraph, 'rootId' | 'links'>) {
  const parts = new Map<number, number>()
  const visit = (id: number, part: number) => {
    if ((parts.get(id) ?? 0) >= part || part > maxStoryParts + 1) return
    parts.set(id, part)
    for (const to of nextScenes(links, id)) visit(to, part + 1)
  }
  visit(rootId, 1)
  return parts
}

export type LinkProblem = 'outside' | 'self' | 'opening' | 'cycle' | 'tooDeep'

export const linkProblemMessages: Record<LinkProblem, string> = {
  outside: 'Escolha uma cena desta história.',
  self: 'Uma cena não pode levar a ela mesma.',
  opening: 'Um caminho não pode voltar para a cena inicial.',
  cycle: 'Esta ligação criaria um ciclo: a cena escolhida já leva de volta a esta.',
  tooDeep: `A história teria mais de ${maxStoryParts} partes por este caminho.`,
}

/**
 * Confere se a cena `from` pode levar a `to`. `graph.links` não deve incluir as
 * ligações atuais de `from`, porque elas serão substituídas.
 */
export function linkProblem(graph: StoryGraph, from: number, to: number): LinkProblem | null {
  if (!graph.sceneIds.includes(to)) return 'outside'
  if (to === from) return 'self'
  if (to === graph.rootId) return 'opening'
  if (reaches(graph.links, to, from)) return 'cycle'
  if (longestPath([...graph.links, { from, to }], graph.rootId) > maxStoryParts) return 'tooDeep'
  return null
}

export type ChoiceInput = {
  label?: string | null
  target?: string | null
  result?: string | null
}

export type PlannedChoice = {
  position: 1 | 2
  label: string
  targetVideoId: number | null
  result: string | null
}

type ChoiceError = { field: string; message: string; rule: string }

const fieldNames = {
  1: { label: 'choiceOneLabel', target: 'choiceOneTarget', result: 'choiceOneResult' },
  2: { label: 'choiceTwoLabel', target: 'choiceTwoTarget', result: 'choiceTwoResult' },
} as const

/**
 * Transforma o formulário de escolhas de uma cena nas linhas a gravar.
 * Sem nenhuma escolha, a cena é um final. Com escolhas, são sempre duas; cada uma
 * leva a outra cena ou termina em um texto.
 */
export function planSceneChoices(
  graph: StoryGraph,
  sceneId: number,
  inputs: [ChoiceInput, ChoiceInput]
): { choices: PlannedChoice[]; errors: ChoiceError[] } {
  const errors: ChoiceError[] = []
  const filled = inputs.map((input) => !!input.label?.trim())
  if (!filled[0] && !filled[1]) return { choices: [], errors }

  const choices: PlannedChoice[] = []
  for (const position of [1, 2] as const) {
    const input = inputs[position - 1]
    const fields = fieldNames[position]
    if (!filled[position - 1]) {
      errors.push({
        field: fields.label,
        message: 'Preencha as duas escolhas, ou deixe as duas vazias para esta cena ser um final.',
        rule: 'required',
      })
      continue
    }

    const label = input.label!.trim()
    const target = input.target?.trim()
    if (!target) {
      errors.push({
        field: fields.target,
        message: 'Escolha para onde este caminho leva.',
        rule: 'required',
      })
    } else if (target === 'texto') {
      const result = input.result?.trim()
      if (!result) {
        errors.push({
          field: fields.result,
          message: 'Escreva como a história termina por este caminho.',
          rule: 'required',
        })
      } else {
        choices.push({ position, label, targetVideoId: null, result })
      }
    } else {
      const to = Number(target)
      const problem = Number.isSafeInteger(to) ? linkProblem(graph, sceneId, to) : 'outside'
      if (problem) {
        errors.push({ field: fields.target, message: linkProblemMessages[problem], rule: problem })
      } else {
        choices.push({ position, label, targetVideoId: to, result: null })
      }
    }
  }

  const [one, two] = choices
  if (one && two && one.targetVideoId !== null && one.targetVideoId === two.targetVideoId) {
    errors.push({
      field: fieldNames[2].target,
      message: 'As duas escolhas levam à mesma cena. Escolha destinos diferentes.',
      rule: 'distinct',
    })
  }

  return { choices: errors.length ? [] : choices, errors }
}
