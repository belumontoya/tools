<template>
  <div class="d-w100p">
    <!-- Interactive Gradient Background -->
    <div class="gradient-bg">
      <svg
        viewBox="0 0 100vw 100vw"
        xmlns='http://www.w3.org/2000/svg'
        class="noiseBg"
      >
        <filter id='noiseFilterBg'>
          <feTurbulence
            type='fractalNoise'
            baseFrequency='0.6'
            stitchTiles='stitch' />
        </filter>
        <rect
          width='100%'
          height='100%'
          preserveAspectRatio="xMidYMid meet"
          filter='url(#noiseFilterBg)' />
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

    <!-- Content -->
    <div class="d-p64 d-wmx1024 d-m-auto d-d-flex d-fd-column d-jc-space-between" style="position: relative; z-index: 10; min-height: 100vh;">
      <!-- Filter Chips -->
      <FilterChips v-model="activeFilter" :filters="filterOptions" />

      <!-- Bento Grid -->
      <div class="d-d-grid d-g24 d-g-cols3 d-mb64">
        <div
          v-for="toolConfig in toolsDisplay"
          :key="toolConfig.id"
          :class="[toolConfig.gridClass]"
          @click="navigateToTool(toolConfig.id)"
        >
          <div class="liquidGlass-wrapper">
            <div class="liquidGlass-text">
              <DtStack :gap="toolConfig.stackGap" class="dock">
                <div class="d-d-flex d-ai-center d-g16">
                  <component :is="toolConfig.icon" :size="toolConfig.iconSize" :class="toolConfig.iconColor" />
                  <DtBadge :text="toolConfig.badge" kind="label" :type="toolConfig.badgeType" />
                </div>
                <div>
                  <component :is="toolConfig.titleTag" class="d-mb8" :class="toolConfig.titleClass">
                    {{ toolConfig.name }}
                  </component>
                  <p :class="toolConfig.descClass" class="d-mb12">{{ toolConfig.tagline }}</p>
                  <p :class="toolConfig.statsClass" class="d-fc-secondary">{{ toolConfig.stats }}</p>
                </div>
                <div class="d-d-flex d-jc-space-between d-ai-center d-w100p d-mt32">
                  <DtButton
                    v-for="button in toolConfig.buttons"
                    :key="button.label"
                    size="sm"
                    kind="muted"
                    :importance="button.importance"
                    @click.stop="button.action"
                  >
                    {{ button.label }}
                  </DtButton>
                  <DtLink
                    v-if="toolConfig.githubLink"
                    :href="toolConfig.githubLink"
                    target="_blank"
                    kind="muted"
                    class="d-body--sm"
                    @click.stop
                  >
                    GitHub →
                  </DtLink>
                </div>
              </DtStack>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Card -->
      <div class="d-w100p">
        <div class="liquidGlass-wrapper">
          <div class="liquidGlass-text">
            <div class="d-d-flex d-ai-center d-jc-space-between d-g16">
              <div class="d-d-flex d-ai-center d-g16">
                <DtIconPhone size="500" class="d-fc-neutral-white" />
                <p class="d-body--sm d-fc-neutral-white">By Belu Montoya</p>
              </div>
              <DtLink href="#" kind="muted" class="d-body--sm">
                Contact us →
              </DtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { DtCard, DtButton, DtStack, DtLink, DtBadge } from '@dialpad/dialtone/vue3';
import { DtIconRocket, DtIconSparkle } from '@dialpad/dialtone-icons/vue3';
import FilterChips from '@/components/FilterChips.vue';

const router = useRouter();
const route = useRoute();
const tools = ref([]);
const activeFilter = ref('all');

// Initialize filter from URL param
onMounted(() => {
  const filterParam = route.query.filter;
  if (filterParam && ['all', 'tool', 'sandbox', 'ai-agent', 'resource'].includes(filterParam)) {
    activeFilter.value = filterParam;
  }
});

// Update URL when filter changes
watch(activeFilter, (newFilter) => {
  const query = newFilter === 'all' ? {} : { filter: newFilter };
  router.replace({ query });
});

onMounted(async () => {
  try {
    const base = import.meta.env.BASE_URL || '/';
    const response = await fetch(`${base}tools.json`);
    const data = await response.json();
    tools.value = data.tools;
  } catch (error) {
    console.error('Failed to load tools:', error);
  }
});

const filterOptions = computed(() => {
  const typeCount = {};
  tools.value.forEach(tool => {
    typeCount[tool.type] = (typeCount[tool.type] || 0) + 1;
  });

  return [
    { label: 'All', value: 'all', count: tools.value.length },
    { label: 'Tools', value: 'tool', count: typeCount.tool || 0 },
    { label: 'Sandboxes', value: 'sandbox', count: typeCount.sandbox || 0 },
    { label: 'AI Agents', value: 'ai-agent', count: typeCount['ai-agent'] || 0 },
    { label: 'Resources', value: 'resource', count: typeCount.resource || 0 }
  ];
});

// Icon mapping
const iconMap = {
  'houston-cli': DtIconRocket,
  'claude-skills': DtIconSparkle
};

// Badge mapping from type
const badgeMap = {
  'tool': 'Tool',
  'sandbox': 'Sandbox',
  'ai-agent': 'AI Agent',
  'resource': 'Resource'
};

const toolsDisplay = computed(() => {
  // Calculate which indices get d-gc2 (span 2 columns): 0, +3, +1, +3, +1, +3...
  const twoColIndices = new Set();
  let counter = 0;
  let step = 3;
  while (counter < 20) { // Support up to 20 tools
    twoColIndices.add(counter);
    counter += step;
    step = step === 3 ? 1 : 3; // Alternate between +3 and +1
  }

  const filtered = tools.value
    .filter(tool => activeFilter.value === 'all' || tool.type === activeFilter.value)
    .map((tool, index) => ({
      ...tool,
      // Visual styling
      icon: iconMap[tool.id] || DtIconSparkle,
      iconSize: '500',
      iconColor: 'd-fc-neutral-white',
      badge: badgeMap[tool.type] || tool.type,
      badgeType: '',
      tagline: tool.description,
      stats: tool.stats || '',
      gridClass: twoColIndices.has(index) ? 'd-gc2' : '',
      titleTag: 'h3',
      titleClass: 'd-headline--sm d-fc-neutral-white',
      descClass: 'd-body--sm d-fc-neutral-white',
      statsClass: 'd-body--sm d-fc-neutral-white',
      stackGap: '400',
      buttons: [
        {
          label: 'Documentation',
          importance: 'outlined',
          action: () => navigateToTool(tool.id)
        }
      ],
      githubLink: tool.githubPath
    }));

  console.log('Filtered tools:', filtered.length, filtered.map(t => t.id));

  return filtered;
});

const navigateToTool = (toolId) => {
  router.push(`/${toolId}`);
};

// Interactive gradient mouse movement
onMounted(() => {
  const interBubble = document.querySelector('.interactive');
  if (!interBubble) return;

  let curX = 0;
  let curY = 0;
  let tgX = 0;
  let tgY = 0;

  const move = () => {
    curX += (tgX - curX) / 20;
    curY += (tgY - curY) / 20;
    interBubble.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
    requestAnimationFrame(move);
  };

  window.addEventListener('mousemove', (event) => {
    tgX = event.clientX;
    tgY = event.clientY;
  });

  move();
});
</script>