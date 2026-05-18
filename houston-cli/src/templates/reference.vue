<!-- example: src/templates/prototypes/reference.vue -->
<template>
  <div class="d-h100p d-w100p d-d-flex d-ai-center d-jc-center d-ps-relative d-bgc-bold">
    <div
        class="prototype__wrapper d-ba d-bc-default d-of-hidden d-d-inline-block d-bgc-secondary d-bs-sm d-ps-relative"
        ref="wrapper"
        :style="wrapperStyle"
    >
      <ReferenceApp />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ReferenceApp from "@/environments/ReferenceApp/ReferenceApp.vue"
__IMPORTS__

const wrapper = ref(null)
const wrapperStyle = ref({})

__LIFECYCLE__
</script>

<style scoped>
/* Add your styles here */
</style>
