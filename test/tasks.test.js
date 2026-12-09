import assert from 'node:assert/strict'
import test from 'node:test'
import items from '../dataset/items.json' with { type: 'json' }
import brokenItems from '../dataset/broken_items.json' with { type: 'json' }
import edgeCases from '../dataset/edge_cases.json' with { type: 'json' }
import { useItems } from '../src/composables/useItems.js'
import { fetchTasks } from '../src/data/tasks.js'

function dataUrl(tasks) {
  return 'data:application/json,' + encodeURIComponent(JSON.stringify(tasks))
}

test('переносит поле active в статус задачи и сохраняет формат работы № 12', async () => {
  const tasks = await fetchTasks(dataUrl(items))
  assert.deepEqual(tasks, items.map(({ id, title, active }) => ({
    id,
    title,
    status: active ? 'doing' : 'new',
    priority: 2,
  })))

  const original = { id: 21, title: 'Готовая задача', status: 'done', priority: 3 }
  assert.deepEqual(await fetchTasks(dataUrl([original])), [original])
})

test('загружает пустой массив из edge_cases.json', async () => {
  const { items } = edgeCases.find(({ case: name }) => name === 'empty_list')
  const list = useItems(dataUrl(items))
  await list.loadItems()
  assert.equal(list.visibleCount.value, 0)
  assert.equal(list.error.value, '')
})

test('подставляет значения по умолчанию для missing_optional из edge_cases.json', async () => {
  const { items } = edgeCases.find(({ case: name }) => name === 'missing_optional')
  const tasks = await fetchTasks(dataUrl(items))
  assert.deepEqual(tasks, items.map(({ id, title }) => ({ id, title, status: 'new', priority: 2 })))
})

test('отклоняет повторяющийся id и задачи с некорректными полями', async () => {
  const task = items[0]

  for (const input of [
    {},
    [null],
    [task, task],
    [{ ...task, title: '  ' }],
    [{ ...task, active: 'false' }],
    [{ ...task, status: ['doing'] }],
    [{ ...task, status: null }],
    [{ ...task, priority: 4 }],
  ]) {
    await assert.rejects(fetchTasks(dataUrl(input)), /некорректные данные/)
  }
})

test('обновляет отфильтрованный список и счётчик при добавлении и удалении', async () => {
  const list = useItems(dataUrl(items))
  const anotherList = useItems(dataUrl([]))
  assert.equal(list.loading.value, true)
  await list.loadItems()
  assert.equal(list.loading.value, false)
  assert.equal(list.visibleCount.value, items.length)
  assert.equal(anotherList.visibleCount.value, 0)

  list.changeFilter('doing')
  assert.deepEqual(list.visibleItems.value.map(({ id }) => id), items.filter(({ active }) => active).map(({ id }) => id))

  list.addTask({ title: 'Проверить сборку', status: 'done', priority: 1 })
  assert.equal(list.currentFilter.value, 'done')
  const added = list.visibleItems.value[0]
  assert.equal(added.title, 'Проверить сборку')
  list.removeTask(added.id)
  assert.equal(list.visibleItems.value.length, 0)
  list.resetFilter()
  assert.equal(list.visibleCount.value, items.length)
})

test('B04 сохраняет записи из broken_items.json при пропущенном или null названии', async () => {
  const list = useItems(dataUrl(brokenItems))
  await list.loadItems()

  assert.equal(list.error.value, '')
  assert.equal(list.visibleCount.value, 3)
  assert.deepEqual(list.items.value, [
    { id: 1, title: 'OK', status: 'doing', priority: 2 },
    { id: 2, title: 'Без названия', status: 'new', priority: 2 },
    { id: 3, title: 'Без названия', status: 'doing', priority: 2 },
  ])
})

test('значение по умолчанию для названия не скрывает остальные ошибки данных', async () => {
  const task = brokenItems[1]

  for (const input of [
    [{ ...task, title: 37 }],
    [{ ...task, id: -1 }],
    [task, task],
    [{ ...task, status: 'unknown' }],
  ]) {
    await assert.rejects(fetchTasks(dataUrl(input)), /некорректные данные/)
  }
})

test('повторно использует выборку статуса и пересчитывает её при изменении задач', async () => {
  const list = useItems(dataUrl(items))
  await list.loadItems()
  list.changeFilter('new')
  const first = list.visibleItems.value
  list.changeFilter('doing')
  assert.notStrictEqual(list.visibleItems.value, first)
  list.changeFilter('new')
  assert.strictEqual(list.visibleItems.value, first)

  list.addTask({ title: 'Проверить кэш', status: 'new', priority: 1 })
  const updated = list.visibleItems.value
  const created = updated[0]
  assert.notStrictEqual(updated, first)
  assert.equal(created.title, 'Проверить кэш')
  list.removeTask(created.id)
  assert.deepEqual(list.visibleItems.value, first)
})
