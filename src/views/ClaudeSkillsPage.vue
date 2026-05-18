<template>
  <DetailPageLayout :breadcrumbs="breadcrumbs">
    <template #hero>
      <HeroSection
        v-if="heroData"
        :badge="heroData.badge"
        :title="heroData.title"
        :description="heroData.description"
        :buttons="heroData.buttons"
      />
    </template>

    <LandingContent v-if="landingData" :sections="landingData.sections" />
    <div v-else class="d-p64 d-ta-center d-fc-secondary">
      <p>Loading...</p>
    </div>

    <template #sidebar>
      <LandingSidebar v-if="landingData" :sections="landingData.sections" />
    </template>
  </DetailPageLayout>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import DetailPageLayout from '@/components/DetailPageLayout.vue';
import HeroSection from '@/components/HeroSection.vue';
import LandingContent from '@/components/LandingContent.vue';
import LandingSidebar from '@/components/LandingSidebar.vue';

const landingData = ref(null);
const heroConfig = ref(null);

const breadcrumbs = [
  { label: 'Home', path: '/' },
  { label: 'Resources', filter: 'resource' },
  { label: 'Claude Skills', path: null }
];

const heroData = computed(() => {
  if (!heroConfig.value || !landingData.value) return null;

  return {
    ...heroConfig.value,
    description: landingData.value.hero?.description || heroConfig.value.description
  };
});

onMounted(async () => {
  try {
    const base = import.meta.env.BASE_URL || '/';
    const [landingRes, heroesRes] = await Promise.all([
      fetch(`${base}landing-content/claude-skills.json`),
      fetch(`${base}heroes.json`)
    ]);

    landingData.value = await landingRes.json();
    const heroesData = await heroesRes.json();
    heroConfig.value = heroesData.heroes['claude-skills'];
  } catch (error) {
    console.error('Failed to load landing content:', error);
  }
});
</script>

