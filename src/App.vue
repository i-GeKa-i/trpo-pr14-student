<script setup>
import { computed, onMounted, ref } from 'vue'
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'
import TaskForm from './components/TaskForm.vue'
import itemsUrl from './data/items.json?url&no-inline'
import { allFilter, fetchTasks, filters, findScenario } from './data/tasks.js'

const items = ref([])
const currentFilter = ref(allFilter)
const loading = ref(true)
const error = ref('')
let nextId = 1

const visibleItems = computed(() => {
  if (currentFilter.value === allFilter) return items.value

  return items.value.filter(({ status }) => status === currentFilter.value)
})

const visibleCount = computed(() => visibleItems.value.length)
const filterIsActive = computed(() => currentFilter.value !== allFilter)

onMounted(() => {
  const name = new URLSearchParams(window.location.search).get('state')
  loadItems(findScenario(name))
})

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
</script>

<template>
  <main class="page">
    <header class="page-header">
      <h1>Менеджер задач</h1>
    </header>

    <div class="dashboard">
      <TaskForm v-if="!loading && !error" @add-task="addTask" />

      <section class="panel task-panel" aria-labelledby="tasks-heading">
        <header class="panel-header">
          <h2 id="tasks-heading">Список задач</h2>
          <p v-if="!loading && !error" class="task-count" aria-live="polite">
            {{ visibleCount }} из {{ items.length }}
          </p>
        </header>

        <FilterPanel
          v-if="!loading && !error"
          :filters="filters"
          :current-filter="currentFilter"
          @change-filter="changeFilter"
        />

        <div v-if="loading" class="state" role="status">
          <p>Загружаем задачи…</p>
        </div>
        <div v-else-if="error" class="state state-error">
          <div role="alert">
            <p>Не удалось загрузить задачи</p>
            <p>{{ error }}</p>
          </div>
          <button type="button" class="secondary-button" @click="loadItems()">
            Повторить загрузку
          </button>
        </div>
        <div v-else-if="!visibleCount" class="state" role="status">
          <p>{{ filterIsActive ? 'Нет задач с таким статусом' : 'Задач пока нет' }}</p>
          <button v-if="filterIsActive" type="button" class="secondary-button" @click="resetFilter">
            Показать все задачи
          </button>
        </div>
        <ItemList v-else :items="visibleItems" @remove-task="removeTask" />
      </section>
    </div>
  </main>
</template>
