<script setup>
import ItemCard from './ItemCard.vue'

defineProps({
  items: { type: Array, required: true },
})

const emit = defineEmits(['remove-task'])
</script>

<template>
  <ul class="task-list">
    <ItemCard
      v-for="item in items"
      :key="item.id"
      :item="item"
      @remove-task="emit('remove-task', $event)"
    />
  </ul>
</template>
