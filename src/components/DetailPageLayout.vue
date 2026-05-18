<template>
  <div class="d-w100p">
    <!-- Gradient Background (same as homepage) -->
    <div class="gradient-bg">
      <svg viewBox="0 0 100vw 100vw" xmlns='http://www.w3.org/2000/svg' class="noiseBg">
        <filter id='noiseFilterBg'>
          <feTurbulence type='fractalNoise' baseFrequency='0.6' stitchTiles='stitch' />
        </filter>
        <rect width='100%' height='100%' preserveAspectRatio="xMidYMid meet" filter='url(#noiseFilterBg)' />
      </svg>
      <svg xmlns="http://www.w3.org/2000/svg" class="svgBlur">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>
      <div class="gradients-container">
        <div class="g1"></div>
        <div class="g2"></div>
        <div class="g3"></div>
        <div class="g4"></div>
        <div class="g5"></div>
        <div class="interactive"></div>
      </div>
    </div>

    <!-- Content Container -->
    <div class="detail-page" style="position: relative; z-index: 10;">
      <!-- Breadcrumbs (if provided) -->
      <div v-if="breadcrumbs" class="detail-page__breadcrumbs">
        <nav class="breadcrumb-nav">
          <a
            v-for="(crumb, index) in breadcrumbs"
            :key="index"
            :href="crumb.path || crumb.filter ? '#' : undefined"
            :class="['breadcrumb-item', { 'breadcrumb-item--active': index === breadcrumbs.length - 1 }]"
            @click.prevent="handleBreadcrumbClick(crumb)"
          >
            {{ crumb.label }}
            <span v-if="index < breadcrumbs.length - 1" class="breadcrumb-separator">/</span>
          </a>
        </nav>
      </div>

      <!-- Two-column layout: content on left, sidebar on right -->
      <div class="detail-page__container">
        <!-- Main content area first = left side -->
        <div class="detail-page__main">
          <!-- Hero section (optional slot) -->
          <div v-if="$slots.hero" class="detail-page__hero">
            <slot name="hero"></slot>
          </div>

          <slot></slot>
        </div>

        <!-- Sidebar second = right side -->
        <aside v-if="content || $slots.sidebar" class="detail-page__sidebar">
          <slot name="sidebar">
            <TableOfContents v-if="content" :content="content" />
          </slot>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import TableOfContents from './TableOfContents.vue';

const router = useRouter();

defineProps({
  breadcrumbs: {
    type: Array,
    default: null,
    // Expected format: [
    //   { label: 'Home', path: '/' },
    //   { label: 'Tools', filter: 'tool' },  // Category with filter
    //   { label: 'Houston CLI', path: null }  // Current page (not clickable)
    // ]
  },
  content: {
    type: String,
    default: ''
  }
});

const handleBreadcrumbClick = (crumb) => {
  if (crumb.path) {
    router.push(crumb.path);
  } else if (crumb.filter) {
    router.push({ path: '/', query: { filter: crumb.filter } });
  }
};
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  padding: var(--dt-space-600) var(--dt-space-600);
}

.detail-page__breadcrumbs {
  max-width: 1440px;
  margin: 0 auto var(--dt-space-550);
}

.breadcrumb-nav {
  display: flex;
  align-items: center;
  gap: var(--dt-space-400);
  flex-wrap: wrap;
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: var(--dt-space-400);
  padding: var(--dt-space-300) var(--dt-space-400);
  border-radius: var(--dt-size-radius-300);
  color: var(--dt-color-foreground-secondary);
  font-size: var(--dt-font-size-100);
  text-decoration: none;
  transition: all 0.2s ease;
}

.breadcrumb-item:hover:not(.breadcrumb-item--active) {
  color: var(--dt-color-foreground-primary);
  background: rgba(255, 255, 255, 0.05);
}

.breadcrumb-item--active {
  color: var(--dt-color-purple-500);
  font-weight: var(--dt-font-weight-medium);
  cursor: default;
}

.breadcrumb-separator {
  color: rgba(255, 255, 255, 0.3);
  margin: 0 var(--dt-space-200);
}

.detail-page__container {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: var(--dt-space-700);
  max-width: 1440px;
  margin: 0 auto;
  align-items: start;
}

.detail-page__main {
  min-width: 0;
}

.detail-page__hero {
  margin-bottom: var(--dt-space-700);
}

.detail-page__sidebar {
  position: sticky;
  top: var(--dt-space-600);
  align-self: start;
  height: fit-content;
}

@media (max-width: 1024px) {
  .detail-page__container {
    grid-template-columns: 1fr;
  }

  .detail-page__sidebar {
    display: none;
  }
}

@media (max-width: 768px) {
  .detail-page {
    padding: var(--dt-space-500) var(--dt-space-500);
  }

  .detail-page__breadcrumbs {
    margin-bottom: var(--dt-space-500);
  }
}
</style>
