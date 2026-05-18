<template>
  <div class="landing-content">
    <DtCollapsible
      v-for="(section, index) in sections"
      :key="section.title"
      :id="slugify(section.title)"
      v-model:open="openStates[index]"
      class="d-mb600"
    >
      <template #anchor="{ attrs }">
        <h2
          v-bind="attrs"
          @click="toggleSection(index)"
          class="d-headline--xl d-fc-neutral-white collapsible-heading"
        >
          <span class="collapse-indicator">{{ openStates[index] ? '▼' : '▶' }}</span>
          {{ section.title }}
        </h2>
      </template>
      <template #content>
        <div class="section-content d-pt500">
          <component
            v-for="(block, blockIndex) in section.blocks"
            :key="blockIndex"
            :is="blockComponents[block.type]"
            :value="block.value"
            class="d-mb500"
          />
        </div>
      </template>
    </DtCollapsible>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { DtCollapsible } from '@dialpad/dialtone/vue3';
import TextBlock from './blocks/TextBlock.vue';
import ListBlock from './blocks/ListBlock.vue';
import CodeBlock from './blocks/CodeBlock.vue';
import TableBlock from './blocks/TableBlock.vue';
import ItemListBlock from './blocks/ItemListBlock.vue';
import FeatureBlock from './blocks/FeatureBlock.vue';

const props = defineProps({
  sections: {
    type: Array,
    required: true
    // Expected: [{ title: "...", blocks: [{ type: "...", value: ... }] }]
  }
});

const blockComponents = {
  'text': TextBlock,
  'list': ListBlock,
  'code': CodeBlock,
  'table': TableBlock,
  'item-list': ItemListBlock,
  'feature': FeatureBlock
};

// Track open state for each section
const openStates = ref(props.sections.map(() => true));

const toggleSection = (index) => {
  openStates.value[index] = !openStates.value[index];
};

const slugify = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
};
</script>

<style scoped>
.landing-content {
  width: 100%;
}

.collapsible-heading {
  margin: 0;
  margin-bottom: var(--dt-space-500);
  padding: 0;
  cursor: pointer;
  transition: color 0.2s ease;
  display: flex;
  align-items: center;
  gap: var(--dt-space-400);
}

.collapsible-heading:hover {
  color: var(--dt-color-purple-500);
}

.collapse-indicator {
  font-size: var(--dt-font-size-200);
  color: var(--dt-color-foreground-secondary);
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.section-content {
  padding-bottom: var(--dt-space-700);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: var(--dt-space-700);
}
</style>
