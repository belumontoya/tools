<template>
  <div class="item-list-block">
    <div v-for="item in value" :key="item.name" class="item-card">
      <h4 class="d-headline--md d-fc-neutral-white d-mb8">{{ item.name }}</h4>
      <p v-if="item.stack" class="d-label--md d-fc-secondary d-mb8">
        <strong class="d-fc-neutral-white">Stack:</strong> {{ item.stack }}
      </p>
      <p v-if="item.purpose" class="d-body--md d-fc-secondary d-mb16">
        {{ item.purpose }}
      </p>
      <p v-if="item.whenToUse" class="d-body--sm d-fc-secondary d-mb16">
        <strong class="d-fc-neutral-white">When to use:</strong> {{ item.whenToUse }}
      </p>
      <div v-if="item.endpoint" class="d-mb16">
        <p class="d-label--sm d-fc-neutral-white d-mb4">Endpoint:</p>
        <code class="d-code--sm d-fc-purple-500">{{ item.endpoint }}</code>
      </div>
      <div v-if="item.test">
        <p class="d-label--sm d-fc-neutral-white d-mb8">Test command:</p>
        <pre class="test-code"><code>{{ item.test }}</code></pre>
      </div>
      <div v-if="item.example">
        <p class="d-label--sm d-fc-neutral-white d-mb8">Example:</p>
        <code class="d-code--sm d-fc-purple-500">{{ item.example }}</code>
      </div>
      <div v-if="item.download || item.view" class="d-mt16">
        <a
          v-if="item.download"
          :href="item.download"
          class="download-link d-body--sm"
          download
        >
          Download →
        </a>
        <a
          v-if="item.view"
          :href="item.view"
          class="view-link d-body--sm"
          target="_blank"
          rel="noopener noreferrer"
        >
          View →
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  value: {
    type: Array,
    required: true
    // Expected: [{ name, stack, purpose, endpoint, whenToUse, test, example, download, view }]
  }
});
</script>

<style scoped>
.item-list-block {
  display: flex;
  flex-direction: column;
  gap: var(--dt-space-600);
  margin: var(--dt-space-400) 0;
}

.item-card {
  padding: var(--dt-space-500);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--dt-size-radius-400);
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
}

.test-code {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: var(--dt-space-400);
  overflow-x: auto;
}

.test-code code {
  color: var(--dt-color-neutral-white);
  font-family: var(--dt-font-family-mono);
  font-size: var(--dt-typography-code-sm-font-size);
  line-height: 1.4;
}

.download-link,
.view-link {
  display: inline-block;
  color: var(--dt-color-purple-400);
  text-decoration: none;
  font-weight: var(--dt-font-weight-medium);
  transition: color 0.2s ease;
}

.download-link:hover,
.view-link:hover {
  color: var(--dt-color-purple-300);
  text-decoration: underline;
}
</style>
