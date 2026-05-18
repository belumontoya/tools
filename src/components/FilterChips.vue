<template>
  <div class="filter-chips">
    <button
      v-for="filter in filters"
      :key="filter.value"
      :class="['filter-chip', { 'filter-chip--active': modelValue === filter.value }]"
      @click="$emit('update:modelValue', filter.value)"
    >
      {{ filter.label }}
      <span v-if="filter.count !== undefined" class="filter-chip__count">{{ filter.count }}</span>
    </button>
  </div>
</template>

<script setup>
defineProps({
  filters: {
    type: Array,
    required: true,
    // Expected format: [{ label: 'All', value: 'all', count: 9 }, ...]
  },
  modelValue: {
    type: String,
    default: 'all'
  }
});

defineEmits(['update:modelValue']);
</script>

<style scoped>
.filter-chips {
  display: flex;
  gap: var(--dt-space-300);
  flex-wrap: wrap;
  margin-bottom: var(--dt-space-550);
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--dt-space-300);
  padding: var(--dt-space-300) var(--dt-space-400);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--dt-size-radius-400);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-font-size-100);
  font-weight: var(--dt-font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.filter-chip:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
  color: var(--dt-color-foreground-primary);
}

.filter-chip--active {
  background: rgba(142, 73, 232, 0.2);
  border-color: var(--dt-color-purple-500);
  color: var(--dt-color-purple-500);
}

.filter-chip--active:hover {
  background: rgba(142, 73, 232, 0.25);
  border-color: var(--dt-color-purple-600);
  color: var(--dt-color-purple-600);
}

.filter-chip__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 var(--dt-space-200);
  border-radius: var(--dt-size-radius-pill);
  background: rgba(255, 255, 255, 0.1);
  font-size: var(--dt-font-size-75);
  font-weight: var(--dt-font-weight-bold);
}

.filter-chip--active .filter-chip__count {
  background: rgba(255, 255, 255, 0.15);
}
</style>
