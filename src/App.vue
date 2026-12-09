<script setup>
import { onMounted } from 'vue'
import FilterPanel from './components/FilterPanel.vue'
import ItemList from './components/ItemList.vue'
import TaskForm from './components/TaskForm.vue'
import { useItems } from './composables/useItems.js'
import itemsUrl from '../dataset/items.json?url&no-inline'
import brokenItemsUrl from '../dataset/broken_items.json?url&no-inline'
import { filters, findScenario } from './data/tasks.js'

const params = new URLSearchParams(window.location.search)
const sourceUrl = params.get('dataset') === 'broken' ? brokenItemsUrl : itemsUrl

const {
  items,
  currentFilter,
  loading,
  error,
  visibleItems,
  visibleCount,
  filterIsActive,
  loadItems,
  changeFilter,
  resetFilter,
  addTask,
  removeTask,
} = useItems(sourceUrl)

onMounted(() => {
  loadItems(findScenario(params.get('state')))
})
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
