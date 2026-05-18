<template>
  <table class="table-block">
    <thead>
      <tr>
        <th v-for="header in value.headers" :key="header">{{ header }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, index) in value.rows" :key="index">
        <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
defineProps({
  value: {
    type: Object,
    required: true
    // Expected: { headers: [], rows: [[]] }
  }
});
</script>

<style scoped>
.table-block {
  width: 100%;
  border-collapse: collapse;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  overflow: hidden;
  margin: var(--dt-space-400) 0;
}

.table-block th {
  background: rgba(255, 255, 255, 0.1);
  padding: var(--dt-space-400);
  text-align: left;
  font-weight: var(--dt-font-weight-semi-bold);
  color: var(--dt-color-neutral-white);
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  font-size: var(--dt-typography-label-md-font-size);
}

.table-block td {
  padding: var(--dt-space-400);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-typography-body-md-font-size);
}

.table-block tr:last-child td {
  border-bottom: none;
}

.table-block tr:hover {
  background: rgba(255, 255, 255, 0.02);
}
</style>
