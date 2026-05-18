import { ref, onMounted, computed } from 'vue';

export function useDetailPage(pageId, categoryFilter, categoryLabel) {
  const content = ref('');
  const heroConfig = ref(null);

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: categoryLabel, filter: categoryFilter },
    { label: '', path: null } // Will be filled from heroConfig
  ];

  const copyCommand = (text) => {
    navigator.clipboard.writeText(text);
  };

  const openConverter = () => {
    const base = import.meta.env.BASE_URL || '/';
    const target = `${base.replace(/\/$/, '')}/css-converter/`;
    window.open(target, '_blank');
  };

  const heroButtons = computed(() => {
    if (!heroConfig.value) return [];

    return heroConfig.value.buttons.map(btn => {
      // Handle special actions
      if (btn.action?.startsWith('copy:')) {
        return {
          ...btn,
          callback: () => copyCommand(btn.action.replace('copy:', ''))
        };
      }
      if (btn.action === 'redirect:css-converter') {
        return {
          ...btn,
          callback: () => openConverter()
        };
      }
      return btn;
    });
  });

  onMounted(async () => {
    try {
      const base = import.meta.env.BASE_URL || '/';
      const [docsRes, heroesRes] = await Promise.all([
        fetch(`${base}docs/${pageId}.json`),
        fetch(`${base}heroes.json`)
      ]);

      const docsData = await docsRes.json();
      const heroesData = await heroesRes.json();

      let markdownContent = docsData.content;
      let extractedDescription = '';

      // Extract first paragraph after H1 for hero description
      const firstParaMatch = markdownContent.match(/^#[^\n]+\n+([^\n#][^\n]+(?:\n(?![#\n-])[^\n]+)*)/);

      if (firstParaMatch) {
        extractedDescription = firstParaMatch[1]
          .replace(/\*\*/g, '')  // Remove bold
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // Remove links, keep text
          .trim();

        // Remove that paragraph from markdown
        markdownContent = markdownContent.replace(firstParaMatch[0], firstParaMatch[0].split('\n')[0] + '\n\n');
      }

      content.value = markdownContent;
      heroConfig.value = heroesData.heroes[pageId.replace(/-README$/, '')];

      // Override hero description with extracted one
      if (heroConfig.value && extractedDescription) {
        heroConfig.value.description = extractedDescription;
        console.log('Extracted description:', extractedDescription);
      }

      // Update breadcrumb with title from hero
      if (heroConfig.value) {
        breadcrumbs[2].label = heroConfig.value.title;
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  });

  return {
    content,
    heroConfig,
    heroButtons,
    breadcrumbs
  };
}
