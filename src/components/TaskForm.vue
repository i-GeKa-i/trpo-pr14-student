<script setup>
import { ref, useTemplateRef } from 'vue'
import { priorityTitles, statusTitles } from '../data/tasks.js'

const emit = defineEmits(['add-task'])
const titleInput = useTemplateRef('titleInput')
const title = ref('')
const status = ref('new')
const priority = ref(2)
const titleError = ref('')

function submitTask() {
  const cleanTitle = title.value.trim()

  if (!cleanTitle) {
    titleError.value = 'Введите название задачи.'
    titleInput.value.focus()
    return
  }

  emit('add-task', { title: cleanTitle, status: status.value, priority: priority.value })
  title.value = ''
  status.value = 'new'
  priority.value = 2
  clearTitleError()
  titleInput.value.focus()
}

function clearTitleError() {
  titleError.value = ''
}
</script>

<template>
  <section class="panel" aria-labelledby="form-heading">
    <h2 id="form-heading">Новая задача</h2>
    <form class="task-form" novalidate @submit.prevent="submitTask">
      <div class="form-field">
        <label for="task-title">Название</label>
        <input
          id="task-title"
          ref="titleInput"
          v-model="title"
          type="text"
          maxlength="100"
          placeholder="Например, подготовить отчёт"
          required
          :aria-invalid="Boolean(titleError)"
          :aria-describedby="titleError ? 'task-title-error' : undefined"
          @input="clearTitleError"
        >
        <p v-if="titleError" id="task-title-error" class="field-error" role="alert">
          {{ titleError }}
        </p>
      </div>

      <div class="form-field">
        <label for="task-status">Статус</label>
        <select id="task-status" v-model="status">
          <option v-for="(label, id) in statusTitles" :key="id" :value="id">{{ label }}</option>
        </select>
      </div>

      <div class="form-field">
        <label for="task-priority">Приоритет</label>
        <select id="task-priority" v-model="priority">
          <option v-for="(label, id) in priorityTitles" :key="id" :value="Number(id)">
            {{ label }}
          </option>
        </select>
      </div>

      <button type="submit" class="primary-button"><span aria-hidden="true">+</span> Добавить задачу</button>
    </form>
  </section>
</template>
