<template>
  <div class="feature-block">
    <div v-for="(feature, index) in value" :key="index" class="feature-item d-mb24">
      <DtBadge
        v-if="feature.label"
        :text="feature.label"
        kind="label"
        type="default"
        class="d-mb8"
      />
      <h4 class="d-headline--md d-fc-neutral-white d-mb8 d-fw-bold">
        {{ feature.title }}
      </h4>
      <p class="d-body--md d-fc-secondary d-lh12">
        {{ feature.description }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { DtBadge } from '@dialpad/dialtone/vue3';

defineProps({
  value: {
    type: Array,
    required: true
    // Expected: [{ label, title, description }]
  }
});
</script>

<style scoped>
.feature-block {
  display: flex;
  flex-direction: column;
  gap: var(--dt-space-400);
}

.feature-item:last-child {
  margin-bottom: 0;
}
</style>
