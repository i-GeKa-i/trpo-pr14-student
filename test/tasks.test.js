import assert from 'node:assert/strict'
import test from 'node:test'
import items from '../src/data/items.json' with { type: 'json' }
import { useItems } from '../src/composables/useItems.js'
import { fetchTasks } from '../src/data/tasks.js'

function dataUrl(tasks) {
  return 'data:application/json,' + encodeURIComponent(JSON.stringify(tasks))
}

test('загружает исходные задачи без изменений и принимает пустой массив', async () => {
  assert.deepEqual(await fetchTasks(dataUrl(items)), items)
  assert.deepEqual(await fetchTasks(dataUrl([])), [])
})

test('отклоняет повторяющийся id и задачи с некорректными полями', async () => {
  const task = items[0]

  for (const input of [
    [task, task],
    [{ ...task, title: '  ' }],
    [{ ...task, status: ['doing'] }],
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
  assert.deepEqual(list.visibleItems.value, items.filter(({ status }) => status === 'doing'))

  list.addTask({ title: 'Проверить сборку', status: 'done', priority: 1 })
  assert.equal(list.currentFilter.value, 'done')
  const added = list.visibleItems.value[0]
  assert.equal(added.title, 'Проверить сборку')
  list.removeTask(added.id)
  assert.equal(list.visibleItems.value.some(({ id }) => id === added.id), false)
  list.resetFilter()
  assert.equal(list.visibleCount.value, items.length)
})
