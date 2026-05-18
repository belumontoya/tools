# Routing Guide

Vue Router implementation with hash-based routing, lazy loading patterns, and route guards in the Beacon application.

---

## Vue Router Overview

**Beacon uses Vue Router** with hash-based routing:

- Hash routing for GitHub Pages compatibility
- Lazy loading for code splitting
- Type-safe routing with TypeScript
- Route guards for authentication
- Meta fields for titles and permissions

---

## Route Configuration

### Basic Route Structure

```typescript
// router/index.ts
import { createRouter, createWebHashHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: {
      title: 'Home',
      requiresAuth: false,
    },
  },
  {
    path: '/inbox',
    name: 'inbox',
    component: () => import('@/views/InboxView.vue'),
    meta: {
      title: 'Inbox',
      requiresAuth: true,
    },
  },
  {
    path: '/conversation/:conversationId',
    name: 'conversation',
    component: () => import('@/views/ConversationView.vue'),
    meta: {
      title: 'Conversation',
    },
  },
];

export const router = createRouter({
  history: createWebHashHistory('/beacon-app/'),
  routes,
});
```

**Key Points:**

- Use `createWebHashHistory` for hash routing
- Lazy load views with `() => import()`
- Meta fields for route metadata
- Name routes for easier navigation

---

## Lazy Loading Routes

### Basic Lazy Loading

```typescript
{
  path: '/settings',
  name: 'settings',
  component: () => import('@/views/SettingsView.vue')
}
```

### With Webpack Chunks

```typescript
{
  path: '/workbench/:section?',
  name: 'workbench',
  component: () => import(
    /* webpackChunkName: "workbench" */
    '@/views/WorkbenchView.vue'
  )
}
```

### Why Lazy Load?

- Code splitting - smaller initial bundle
- Faster initial page load
- Load route code only when navigated to
- Each route gets its own chunk file

---

## Dynamic Routes

### Single Parameter

```typescript
// Route definition
{
  path: '/user/:userId',
  name: 'user-profile',
  component: () => import('@/views/UserProfileView.vue')
}

// In component
<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
const userId = computed(() => route.params.userId as string);
</script>
```

### Multiple Parameters

```typescript
// Route definition
{
  path: '/conversation/:conversationId/message/:messageId',
  name: 'message-detail',
  component: () => import('@/views/MessageDetailView.vue')
}

// In component
const route = useRoute();
const conversationId = computed(() => route.params.conversationId);
const messageId = computed(() => route.params.messageId);
```

### Optional Parameters

```typescript
{
  path: '/workbench/:section?/:subsection?',
  name: 'workbench',
  component: () => import('@/views/WorkbenchView.vue')
}
```

---

## Nested Routes

### Layout with Nested Views

```typescript
{
  path: '/dashboard',
  component: () => import('@/layouts/DashboardLayout.vue'),
  children: [
    {
      path: '',
      name: 'dashboard-home',
      component: () => import('@/views/dashboard/HomeView.vue')
    },
    {
      path: 'analytics',
      name: 'dashboard-analytics',
      component: () => import('@/views/dashboard/AnalyticsView.vue')
    },
    {
      path: 'reports',
      name: 'dashboard-reports',
      component: () => import('@/views/dashboard/ReportsView.vue')
    }
  ]
}
```

**Layout Component:**

```vue
<!-- DashboardLayout.vue -->
<template>
  <div class="dashboard-layout">
    <DashboardSidebar />
    <div class="dashboard-content">
      <router-view />
      <!-- Child routes render here -->
    </div>
  </div>
</template>
```

---

## Navigation

### Declarative Navigation (router-link)

```vue
<template>
  <!-- Basic navigation -->
  <router-link to="/inbox">Inbox</router-link>

  <!-- With params -->
  <router-link :to="{ name: 'conversation', params: { conversationId: '123' } }"> View Conversation </router-link>

  <!-- With query -->
  <router-link :to="{ path: '/search', query: { q: searchTerm } }"> Search </router-link>

  <!-- Active class styling -->
  <router-link to="/settings" active-class="beacon-active-link" exact-active-class="beacon-exact-active">
    Settings
  </router-link>
</template>
```

### Programmatic Navigation

```typescript
import { useRouter, useRoute } from 'vue-router';

export default defineComponent({
  setup() {
    const router = useRouter();
    const route = useRoute();

    // Navigate to path
    const goToInbox = () => {
      router.push('/inbox');
    };

    // Navigate with name and params
    const viewConversation = (id: string) => {
      router.push({
        name: 'conversation',
        params: { conversationId: id },
      });
    };

    // Navigate with query
    const search = (term: string) => {
      router.push({
        path: '/search',
        query: { q: term, page: 1 },
      });
    };

    // Replace current route (no history entry)
    const replaceRoute = () => {
      router.replace('/settings');
    };

    // Go back/forward
    const navigateHistory = () => {
      router.back();
      router.forward();
      router.go(-2); // Go back 2 entries
    };

    return {
      goToInbox,
      viewConversation,
      search,
    };
  },
});
```

---

## Route Guards

### Global Navigation Guards

```typescript
// router/index.ts
import { useAuthStore } from '@store/auth-store';

// Before each route
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();

  // Check authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
    return;
  }

  // Update document title
  if (to.meta.title) {
    document.title = `${to.meta.title} - Beacon`;
  }

  next();
});

// After each route
router.afterEach((to, from) => {
  // Analytics tracking
  trackPageView(to.path);

  // Scroll to top
  window.scrollTo(0, 0);
});
```

### Per-Route Guards

```typescript
{
  path: '/admin',
  component: () => import('@/views/AdminView.vue'),
  beforeEnter: (to, from, next) => {
    const authStore = useAuthStore();
    if (authStore.hasRole('admin')) {
      next();
    } else {
      next('/403');
    }
  }
}
```

### Component Guards

```vue
<script setup lang="ts">
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';

// Before leaving component
onBeforeRouteLeave((to, from) => {
  const answer = window.confirm('Do you really want to leave? You have unsaved changes!');
  if (!answer) return false;
});

// Before updating route (same component, different params)
onBeforeRouteUpdate(async (to, from) => {
  // React to route changes...
  await loadData(to.params.id);
});
</script>
```

---

## Route Meta Fields

### Defining Meta Fields

```typescript
interface RouteMeta {
  title?: string;
  requiresAuth?: boolean;
  permissions?: string[];
  layout?: 'default' | 'full' | 'minimal';
  keepAlive?: boolean;
}

const routes: RouteRecordRaw[] = [
  {
    path: '/protected',
    component: () => import('@/views/ProtectedView.vue'),
    meta: {
      title: 'Protected Page',
      requiresAuth: true,
      permissions: ['view_protected'],
      layout: 'default',
      keepAlive: true,
    } as RouteMeta,
  },
];
```

### Using Meta Fields

```typescript
// In navigation guard
router.beforeEach((to, from, next) => {
  const meta = to.meta as RouteMeta;

  if (meta.requiresAuth) {
    // Check authentication
  }

  if (meta.permissions) {
    // Check permissions
  }

  if (meta.layout) {
    // Apply layout
  }

  next();
});
```

---

## Query Parameters

### Reading Query Params

```vue
<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// Reactive query params
const searchQuery = computed(() => (route.query.q as string) || '');
const currentPage = computed(() => Number(route.query.page) || 1);

// Watch query changes
watch(
  () => route.query,
  newQuery => {
    console.log('Query changed:', newQuery);
    performSearch();
  }
);
</script>
```

### Updating Query Params

```typescript
// Preserve existing query
const updatePage = (page: number) => {
  router.push({
    query: {
      ...route.query,
      page: page.toString(),
    },
  });
};

// Replace all query params
const setFilters = (filters: Record<string, string>) => {
  router.push({
    query: filters,
  });
};
```

---

## Complete Route Example

```vue
<!-- views/ConversationView.vue -->
<template>
  <div class="beacon-conversation-view">
    <Suspense>
      <template #default>
        <ConversationFeed :conversation-id="conversationId" @message-sent="handleMessageSent" />
      </template>
      <template #fallback>
        <DtSkeleton />
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DtSkeleton } from '@dialpad/dialtone/vue3';
import ConversationFeed from '@/features/conversation/ConversationFeed.vue';
import { useConversationContent } from '@composables/data/useConversationContent';

const route = useRoute();
const router = useRouter();

// Get conversation ID from route
const conversationId = computed(() => route.params.conversationId as string);

// Load data when route changes
watch(conversationId, newId => {
  if (newId) {
    loadConversation(newId);
  }
});

const loadConversation = async (id: string) => {
  const { getConversationFeed } = useConversationContent();
  const feed = await getConversationFeed(id);
  // Process feed...
};

const handleMessageSent = () => {
  // Refresh conversation
  loadConversation(conversationId.value);
};

// Initial load
onMounted(() => {
  if (conversationId.value) {
    loadConversation(conversationId.value);
  }
});

// Navigation guard
onBeforeRouteLeave((to, from) => {
  // Clean up resources if needed
  return true;
});
</script>
```

---

## Route Transitions

### Basic Transitions

```vue
<!-- App.vue -->
<template>
  <router-view v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>
</template>

<style lang="less">
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
```

### Keep-Alive for Caching

```vue
<template>
  <router-view v-slot="{ Component }">
    <keep-alive :include="cachedViews">
      <component :is="Component" />
    </keep-alive>
  </router-view>
</template>

<script setup lang="ts">
const cachedViews = ['InboxView', 'ConversationView'];
</script>
```

---

## Beacon-Specific Routing

### Hash Routing for GitHub Pages

```typescript
// Required for GitHub Pages deployment
export const router = createRouter({
  history: createWebHashHistory('/beacon-app/'),
  routes,
});

// Results in URLs like:
// https://yourusername.github.io/beacon-app/#/inbox
// https://yourusername.github.io/beacon-app/#/conversation/123
```

### Workbench Routes

```typescript
// Dev tools routing
{
  path: '/workbench/:dataSource?',
  name: 'workbench',
  component: () => import('@/views/WorkbenchView.vue'),
  children: [
    {
      path: 'overview',
      component: () => import('@/components/workbench/OverviewPanel.vue')
    },
    {
      path: 'data/:table?',
      component: () => import('@/components/workbench/DataPanel.vue')
    }
  ]
}
```

---

## Summary

**Routing Checklist:**

- ✅ Hash-based routing with `createWebHashHistory`
- ✅ Lazy load views with `() => import()`
- ✅ Use route names for navigation
- ✅ Add meta fields for titles and auth
- ✅ Implement navigation guards
- ✅ Use `useRoute()` for params/query
- ✅ Use `useRouter()` for navigation
- ✅ Handle route transitions
- ✅ Keep-alive for caching views

**See Also:**

- [component-patterns.md](component-patterns.md) - Component structure
- [loading-and-error-states.md](loading-and-error-states.md) - Suspense usage
- [complete-examples.md](complete-examples.md) - Full route examples
