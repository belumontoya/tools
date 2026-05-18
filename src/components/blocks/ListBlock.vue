<template>
  <ul class="d-m0 d-p0">
    <DtListItem
      v-for="(item, index) in value"
      :key="index"
    >
      <template #left>
        <DtIconChevronRight size="300" class="d-fc-neutral-white" />
      </template>
      <span class="d-body--md d-fc-secondary">{{ item }}</span>
    </DtListItem>
  </ul>
</template>

<script setup>
import { DtListItem } from '@dialpad/dialtone/vue3';
import { DtIconChevronRight } from '@dialpad/dialtone-icons/vue3';

defineProps({
  value: {
    type: Array,
    required: true
  }
});
</script>
