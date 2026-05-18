<template>
  <nav class="landing-sidebar">
    <div class="landing-sidebar__header">
      <h3 class="landing-sidebar__title">On this page</h3>
    </div>
    <ul class="landing-sidebar__list">
      <li
        v-for="(section, index) in sections"
        :key="section.title"
        :class="['landing-sidebar__item', { 'landing-sidebar__item--active': activeSection === index }]"
      >
        <a
          :href="`#${slugify(section.title)}`"
          class="landing-sidebar__link"
          @click.prevent="scrollToSection(slugify(section.title))"
        >
          {{ section.title }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  sections: {
    type: Array,
    required: true
    // Expected: [{ title: "Section Title", blocks: [...] }]
  }
});

const activeSection = ref(0);

const slugify = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
};

const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (element) {
    const offset = 80;
    const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
};

const updateActiveSection = () => {
  const scrollPosition = window.scrollY + 100;

  for (let i = props.sections.length - 1; i >= 0; i--) {
    const id = slugify(props.sections[i].title);
    const element = document.getElementById(id);
    if (element && element.offsetTop <= scrollPosition) {
      activeSection.value = i;
      return;
    }
  }

  activeSection.value = 0;
};

onMounted(() => {
  window.addEventListener('scroll', updateActiveSection);
  updateActiveSection();
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateActiveSection);
});
</script>

<style scoped>
.landing-sidebar {
  padding: var(--dt-space-500);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--dt-size-radius-400);
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.landing-sidebar__header {
  margin-bottom: var(--dt-space-400);
  padding-bottom: var(--dt-space-400);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.landing-sidebar__title {
  margin: 0;
  font-size: var(--dt-font-size-200);
  font-weight: var(--dt-font-weight-semi-bold);
  color: var(--dt-color-foreground-primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.landing-sidebar__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.landing-sidebar__item {
  margin-bottom: var(--dt-space-300);
}

.landing-sidebar__link {
  display: block;
  padding: var(--dt-space-300) var(--dt-space-400);
  border-radius: var(--dt-size-radius-300);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-font-size-200);
  line-height: 1.4;
  text-decoration: none;
  transition: all 0.2s ease;
}

.landing-sidebar__link:hover {
  color: var(--dt-color-foreground-primary);
  background: rgba(255, 255, 255, 0.05);
}

.landing-sidebar__item--active .landing-sidebar__link {
  color: var(--dt-color-purple-500);
  background: rgba(142, 73, 232, 0.1);
  border-left: 2px solid var(--dt-color-purple-500);
  padding-left: calc(var(--dt-space-400) - 2px);
}
</style>
