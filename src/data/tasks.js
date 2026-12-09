import filters from './filters.json' with { type: 'json' }
import uiStates from './ui_states.json' with { type: 'json' }

export const allFilter = 'all'
export const statusTitles = Object.fromEntries(
  filters.filter((filter) => filter.id !== allFilter).map(({ id, title }) => [id, title]),
)

export const priorityTitles = {
  1: 'Высокий',
  2: 'Средний',
  3: 'Низкий',
}

export { filters }

const invalidDataMessage = 'Файл задач содержит некорректные данные.'

export function findScenario(name) {
  return uiStates.find(({ state }) => state === name)
}

export async function fetchTasks(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Сервер вернул HTTP ' + response.status + '.')
  }

  const records = await response.json()

  if (!Array.isArray(records)) {
    throw new Error(invalidDataMessage)
  }

  const ids = new Set()

  return records.map((record) => {
    const { id, title: providedTitle, active, status = active ? 'doing' : 'new', priority = 2 } = record ?? {}
    const title = providedTitle ?? 'Без названия'

    if (
      !Number.isSafeInteger(id) ||
      id < 1 ||
      ids.has(id) ||
      typeof title !== 'string' ||
      !title.trim() ||
      (active !== undefined && typeof active !== 'boolean') ||
      typeof status !== 'string' ||
      !Object.hasOwn(statusTitles, status) ||
      !Number.isInteger(priority) ||
      !Object.hasOwn(priorityTitles, priority)
    ) {
      throw new Error(invalidDataMessage)
    }

    ids.add(id)
    return { id, title, status, priority }
  })
}
