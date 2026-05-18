<template>
  <pre class="code-block"><code>{{ value.code }}</code></pre>
</template>

<script setup>
defineProps({
  value: {
    type: Object,
    required: true
    // Expected: { code: string, language: string }
  }
});
</script>

<style scoped>
.code-block {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: var(--dt-space-500);
  overflow-x: auto;
  margin: var(--dt-space-400) 0;
}

.code-block code {
  color: var(--dt-color-neutral-white);
  font-family: var(--dt-font-family-mono);
  font-size: var(--dt-typography-code-md-font-size);
  line-height: 1.5;
}
</style>
