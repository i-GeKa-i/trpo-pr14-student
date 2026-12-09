import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import cases from '../dataset/performance_cases.json' with { type: 'json' }

const project = process.argv[2] ?? '.'
const { useItems } = await import(pathToFileURL(resolve(project, 'src/composables/useItems.js')).href)
const { items: size } = cases.find(({ case: name }) => name === 'filter_1000')
const { switches } = cases.find(({ case: name }) => name === 'rapid_filter_switch')
const filters = ['new', 'doing']
const records = Array.from({ length: size }, (_, index) => ({
  id: index + 1,
  title: 'Задача ' + (index + 1),
  active: index % filters.length === 1,
}))
const url = 'data:application/json,' + encodeURIComponent(JSON.stringify(records))

for (const [name, steps] of [['filter_1000', 1], ['rapid_filter_switch', switches]]) {
  const durations = []
  const warmup = 10
  const samples = 51

  for (let sample = 0; sample < warmup + samples; sample += 1) {
    const list = useItems(url)
    await list.loadItems()
    assert.equal(list.visibleCount.value, size)

    let shown = 0
    const start = performance.now()

    for (let step = 0; step < steps; step += 1) {
      list.changeFilter(filters[step % filters.length])
      shown += list.visibleCount.value
    }

    const duration = performance.now() - start
    const expected = Math.ceil(steps / 2) * Math.ceil(size / 2) +
      Math.floor(steps / 2) * Math.floor(size / 2)
    assert.equal(shown, expected)
    if (sample >= warmup) durations.push(duration)
  }

  durations.sort((a, b) => a - b)
  const median = durations[Math.floor(durations.length / 2)]
  console.log(name + ' | ' + size + ' записей | ' + steps + ' переключений | ' + median.toFixed(3) + ' мс')
}
