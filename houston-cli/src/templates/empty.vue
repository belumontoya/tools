<!-- example: src/templates/prototypes/empty.vue -->
<template>
  <div>
    <!-- __FILE_NAME__ -->
    __ADD_TAGS__
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
__IMPORTS__
__ADD_IMPORTS__

// Add your reactive data here
// const count = ref(0)
// const state = reactive({ name: '' })

// Add your methods here
// const handleClick = () => {
//   count.value++
// }

__LIFECYCLE__
</script>

<style scoped>
/* Add your styles here */
</style>