<template>
  <div class="hero-content">
    <DtBadge :text="badge" kind="label" type="default" class="d-mb16" />
    <DtBadge
      v-if="secondaryBadge"
      :text="secondaryBadge.text"
      kind="label"
      :type="secondaryBadge.type"
      class="d-mb16 d-ml8"
    />
    <h1 class="d-headline--xxl d-fc-neutral-white d-mb16">{{ title }}</h1>
    <p class="d-body--lg d-fc-secondary d-mb32">{{ description }}</p>
    <div class="d-d-flex d-g16">
      <DtButton
        v-for="(button, index) in buttons"
        :key="index"
        kind="muted"
        :importance="button.importance || (index === 0 ? 'outlined' : 'clear')"
        :disabled="button.disabled"
        @click="handleButtonClick(button)"
      >
        {{ button.label }}
      </DtButton>
    </div>
  </div>
</template>

<script setup>
import { DtBadge, DtButton } from '@dialpad/dialtone/vue3';

defineProps({
  badge: {
    type: String,
    required: true
  },
  secondaryBadge: {
    type: Object,
    default: null
    // Format: { text: 'Coming Soon', type: 'warning' }
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  buttons: {
    type: Array,
    required: true
    // Format: [{ label: 'Primary Action', action: 'url' }, { label: 'Secondary', action: 'url', importance: 'outlined' }]
  }
});

const handleButtonClick = (button) => {
  if (button.action) {
    if (button.action.startsWith('http')) {
      window.open(button.action, '_blank');
    } else if (button.callback) {
      button.callback();
    }
  }
};
</script>

<style scoped>
.hero-content {
  padding: var(--dt-space-700) 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: var(--dt-space-700);
}
</style>
