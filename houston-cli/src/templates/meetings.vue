<!-- example: src/templates/prototypes/meetings.vue -->
<template>
  <MeetingsApp
      :leftSidebar="leftSidebar"
      :hasTabs="true"
      :lockSidebar="false"
  />
</template>

<script setup>
import { ref } from 'vue'
import MeetingsApp from "@/environments/MeetingsApp/MeetingsApp.vue"
__IMPORTS__

const leftSidebar = ref([
  {
    type: "tab",
    id: "1",
    panelId: "2",
    tabs: [
      { label: "tab 1", id: "1", panelId: "2" },
      { label: "tab 2", id: "3", panelId: "4" }
    ],
    content: [
      {
        panelContent: [
          { type: "banner", title: "title", body: "body" }
        ],
        id: "1",
        panelId: "2"
      },
      {
        panelContent: [
          { type: "banner", title: "title", body: "body" },
          {
            type: "collapsible",
            closeButton: true,
            anchorText: "anchor text",
            content: "content"
          },
          {
            type: "button",
            importance: "clear",
            kind: "default",
            size: "sm",
            text: "button"
          }
        ],
        id: "3",
        panelId: "4"
      }
    ]
  }
])

__LIFECYCLE__
</script>

<style scoped>
/* Add your styles here */
</style>
