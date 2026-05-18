<template>
  <p class="d-body--md d-fc-secondary d-mb16 d-lh12">
    {{ value }}
  </p>
</template>

<script setup>
defineProps({
  value: {
    type: String,
    required: true
  }
});
</script>
