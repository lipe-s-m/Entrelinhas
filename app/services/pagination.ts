/** Listagens paginadas (BO e perfil) mostram dez registros por página. */
export const perPage = 10

/** Converte ?page= em um número válido; valores inválidos voltam para a primeira página. */
export function pageNumber(value: unknown) {
  const page = typeof value === 'string' ? Number(value) : Number.NaN
  return Number.isSafeInteger(page) && page > 0 && page <= 1000000 ? page : 1
}
