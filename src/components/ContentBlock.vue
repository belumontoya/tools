<template>
  <div class="content-block">
    <!-- Text Block -->
    <p v-if="block.type === 'text'" class="d-body--md d-fc-secondary">
      {{ block.value }}
    </p>

    <!-- List Block -->
    <ul v-else-if="block.type === 'list'" class="content-block__list d-body--md">
      <li v-for="(item, index) in block.value" :key="index">
        {{ item }}
      </li>
    </ul>

    <!-- Code Block -->
    <pre v-else-if="block.type === 'code'" class="content-block__code"><code>{{ block.value.code }}</code></pre>

    <!-- Table Block -->
    <table v-else-if="block.type === 'table'" class="content-block__table">
      <thead>
        <tr>
          <th v-for="header in block.value.headers" :key="header">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in block.value.rows" :key="index">
          <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Item List Block (for functions, skills, etc.) -->
    <div v-else-if="block.type === 'item-list'" class="content-block__items">
      <div v-for="item in block.value" :key="item.name" class="content-block__item">
        <h4 class="d-headline--md d-fc-neutral-white d-mb8">{{ item.name }}</h4>
        <p v-if="item.stack" class="d-label--md d-fc-secondary d-mb8">
          <strong>Stack:</strong> {{ item.stack }}
        </p>
        <p v-if="item.purpose" class="d-body--md d-fc-secondary d-mb8">
          {{ item.purpose }}
        </p>
        <p v-if="item.whenToUse" class="d-body--sm d-fc-secondary d-mb8">
          <strong>When to use:</strong> {{ item.whenToUse }}
        </p>
        <p v-if="item.endpoint" class="d-code--sm d-fc-purple-500 d-mb8">
          <strong>Endpoint:</strong> {{ item.endpoint }}
        </p>
        <pre v-if="item.test" class="content-block__code d-mt16"><code>{{ item.test }}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  block: {
    type: Object,
    required: true
    // Expected: { type: 'text|code|list|table|item-list', value: ... }
  }
});
</script>

<style scoped>
.content-block {
  margin-bottom: var(--dt-space-500);
}

.content-block__list {
  padding-left: var(--dt-space-600);
  color: var(--dt-color-foreground-secondary);
}

.content-block__list li {
  margin-bottom: var(--dt-space-300);
}

.content-block__list li::marker {
  color: var(--dt-color-purple-500);
}

.content-block__code {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: var(--dt-space-500);
  overflow-x: auto;
}

.content-block__code code {
  color: var(--dt-color-neutral-white);
  font-family: var(--dt-font-family-mono);
  font-size: var(--dt-typography-code-md-font-size);
  line-height: 1.5;
}

.content-block__table {
  width: 100%;
  border-collapse: collapse;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  overflow: hidden;
}

.content-block__table th {
  background: rgba(255, 255, 255, 0.1);
  padding: var(--dt-space-400);
  text-align: left;
  font-weight: var(--dt-font-weight-semi-bold);
  color: var(--dt-color-neutral-white);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  font-size: var(--dt-typography-label-md-font-size);
}

.content-block__table td {
  padding: var(--dt-space-400);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-typography-body-md-font-size);
}

.content-block__table tr:last-child td {
  border-bottom: none;
}

.content-block__table tr:hover {
  background: rgba(255, 255, 255, 0.02);
}

.content-block__items {
  display: flex;
  flex-direction: column;
  gap: var(--dt-space-600);
}

.content-block__item {
  padding: var(--dt-space-500);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--dt-size-radius-400);
  background: rgba(255, 255, 255, 0.03);
}
</style>
