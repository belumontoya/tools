import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/houston-cli',
    name: 'Houston CLI',
    component: () => import('../views/HoustonCliPage.vue')
  },
  {
    path: '/claude-skills',
    name: 'Claude Skills',
    component: () => import('../views/ClaudeSkillsPage.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
