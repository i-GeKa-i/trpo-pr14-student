import { computed, ref } from 'vue'
import { allFilter, fetchTasks, statusTitles } from '../data/tasks.js'

export function useItems(itemsUrl) {
  const items = ref([])
  const currentFilter = ref(allFilter)
  const loading = ref(true)
  const error = ref('')
  let nextId = 1

  const filterIsActive = computed(() => currentFilter.value !== allFilter)
  const itemsByStatus = new Map(Object.keys(statusTitles).map((status) => [
    status,
    computed(() => items.value.filter((item) => item.status === status)),
  ]))
  const visibleItems = computed(() => {
    if (!filterIsActive.value) return items.value

    return itemsByStatus.get(currentFilter.value)?.value ?? []
  })
  const visibleCount = computed(() => visibleItems.value.length)

  async function loadItems(scenario) {
    loading.value = true
    error.value = ''

    if (scenario?.state === 'loading') return

    try {
      if (scenario?.state === 'error') throw new Error(scenario.message)

      items.value = scenario?.state === 'empty' ? [] : await fetchTasks(itemsUrl)
    } catch (cause) {
      error.value = cause.message || 'Попробуйте загрузить данные ещё раз.'
    } finally {
      loading.value = false
    }
  }

  function changeFilter(filter) {
    currentFilter.value = filter
  }

  function resetFilter() {
    changeFilter(allFilter)
  }

  function addTask(task) {
    items.value.unshift({ ...task, id: 'added-' + nextId })
    nextId += 1

    if (filterIsActive.value && currentFilter.value !== task.status) {
      changeFilter(task.status)
    }
  }

  function removeTask(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return {
    items,
    currentFilter,
    loading,
    error,
    filterIsActive,
    visibleItems,
    visibleCount,
    loadItems,
    changeFilter,
    resetFilter,
    addTask,
    removeTask,
  }
}
