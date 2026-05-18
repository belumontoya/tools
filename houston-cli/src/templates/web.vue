<!-- example: src/templates/prototypes/web.vue -->
<script setup>
import { ref, computed } from 'vue'
import Web from "@/environments/Web/Web.vue";
__IMPORTS__

const currentTab = ref("example")
const breadcrumbs = ref([
  { href: "#", label: "One" },
  { href: "#", label: "Two", selected: true },
])
const sidebar = ref([
  { currentTab: "one", label: "One" },
  { currentTab: "two", label: "Two" },
])

const currentTabComponent = computed(() => {
  switch (currentTab.value) {
    case "one":
      return YourComponent
    case "two":
      return YourComponent
    default:
      return YourComponent
  }
})

__LIFECYCLE__
</script>

<template>
  <Web :breadcrumbs="breadcrumbs" @updateTab="currentTab = $event" :sidebar="sidebar">
    <template v-slot:main-content>
      <component :is="currentTabComponent" />
    </template>
  </Web>
</template>

<style scoped>
/* Add your styles here */
</style>