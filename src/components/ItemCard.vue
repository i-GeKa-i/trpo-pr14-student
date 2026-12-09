<script setup>
import { computed } from 'vue'
import { priorityTitles, statusTitles } from '../data/tasks.js'

const props = defineProps({
  item: { type: Object, required: true },
})

const emit = defineEmits(['remove-task'])

const statusTitle = computed(() => statusTitles[props.item.status])
const priorityTitle = computed(() => priorityTitles[props.item.priority])
</script>

<template>
  <li class="task-card">
    <div class="task-card-main">
      <h3>{{ item.title }}</h3>
      <p class="priority">{{ priorityTitle }} приоритет</p>
    </div>
    <span class="status" :data-status="item.status">{{ statusTitle }}</span>
    <button
      type="button"
      class="remove-button"
      :aria-label="'Удалить задачу «' + item.title + '»'"
      @click="emit('remove-task', item.id)"
    >
      Удалить
    </button>
  </li>
</template>
