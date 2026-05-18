<template>
  <nav class="toc" v-if="headings.length > 0">
    <div class="toc__header">
      <h3 class="toc__title">On this page</h3>
    </div>
    <ul class="toc__list">
      <li
        v-for="heading in headings"
        :key="heading.id"
        :class="['toc__item', `toc__item--level-${heading.level}`, { 'toc__item--active': activeId === heading.id }]"
      >
        <a
          :href="`#${heading.id}`"
          class="toc__link"
          @click.prevent="scrollToHeading(heading.id)"
        >
          {{ heading.text }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  content: {
    type: String,
    required: true
  }
});

const headings = ref([]);
const activeId = ref('');

// Extract headings from markdown content
const extractHeadings = (markdown) => {
  const lines = markdown.split('\n');
  const extracted = [];

  lines.forEach(line => {
    const match = line.match(/^(#{2,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2];
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');

      extracted.push({ level, text, id });
    }
  });

  return extracted;
};

// Scroll to heading smoothly
const scrollToHeading = (id) => {
  const element = document.getElementById(id);
  if (element) {
    const offset = 80; // Account for fixed header
    const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
};

// Track active heading on scroll
const updateActiveHeading = () => {
  const headingElements = headings.value
    .map(h => document.getElementById(h.id))
    .filter(Boolean);

  const scrollPosition = window.scrollY + 100;

  for (let i = headingElements.length - 1; i >= 0; i--) {
    const element = headingElements[i];
    if (element.offsetTop <= scrollPosition) {
      activeId.value = element.id;
      return;
    }
  }

  if (headingElements.length > 0) {
    activeId.value = headingElements[0].id;
  }
};

// Watch for content changes
watch(() => props.content, (newContent) => {
  headings.value = extractHeadings(newContent);
}, { immediate: true });

onMounted(() => {
  window.addEventListener('scroll', updateActiveHeading);
  updateActiveHeading();
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveHeading);
});
</script>

<style scoped>
.toc {
  padding: var(--dt-space-500);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--dt-size-radius-400);
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.toc__header {
  margin-bottom: var(--dt-space-400);
  padding-bottom: var(--dt-space-400);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.toc__title {
  margin: 0;
  font-size: var(--dt-font-size-200);
  font-weight: var(--dt-font-weight-semi-bold);
  color: var(--dt-color-foreground-primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.toc__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.toc__item {
  margin-bottom: var(--dt-space-300);
}

.toc__item--level-2 {
  padding-left: 0;
}

.toc__item--level-3 {
  padding-left: var(--dt-space-500);
}

.toc__item--level-4 {
  padding-left: var(--dt-space-600);
}

.toc__link {
  display: block;
  padding: var(--dt-space-300) var(--dt-space-400);
  border-radius: var(--dt-size-radius-300);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-font-size-100);
  line-height: 1.4;
  text-decoration: none;
  transition: all 0.2s ease;
}

.toc__link:hover {
  color: var(--dt-color-foreground-primary);
  background: rgba(255, 255, 255, 0.05);
}

.toc__item--active .toc__link {
  color: var(--dt-color-purple-500);
  background: rgba(142, 73, 232, 0.1);
  border-left: 2px solid var(--dt-color-purple-500);
  padding-left: calc(var(--dt-space-400) - 2px);
}

/* Custom scrollbar */
.toc::-webkit-scrollbar {
  width: 4px;
}

.toc::-webkit-scrollbar-track {
  background: transparent;
}

.toc::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.toc::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>
