<template>
  <div v-html="renderedHtml" class="markdown-content"></div>
</template>

<script setup>
import { computed } from 'vue';
import MarkdownIt from 'markdown-it';
import DOMPurify from 'dompurify';

const props = defineProps({
  content: {
    type: String,
    required: true
  }
});

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true
});

const renderedHtml = computed(() => {
  const html = md.render(props.content);
  return DOMPurify.sanitize(html);
});
</script>

