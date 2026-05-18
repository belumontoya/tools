# Complete Examples

Full working examples combining all modern patterns: Vue 3 Composition API, lazy loading, Suspense, IndexedDB, Dialtone components, routing, and error handling.

---

## Example 1: Complete Modern Component

Combines: Vue 3 Composition API, IndexedDB cache-first, reactive state, Dialtone components, error handling

```vue
<!-- UserProfile.vue -->
<template>
  <DtCard class="beacon-user-profile">
    <template #content>
      <!-- Header -->
      <DtStack direction="row" gap="400" class="beacon-user-profile__header">
        <ContactAvatar :user="user" size="large" />
        <DtStack gap="100">
          <h2 class="d-fc-primary">{{ fullName }}</h2>
          <span class="d-fc-secondary">{{ user?.email }}</span>
        </DtStack>
      </DtStack>

      <!-- Content -->
      <DtStack gap="300" class="beacon-user-profile__content">
        <div v-if="!isEditing">
          <p>Username: {{ user?.username }}</p>
          <p>Roles: {{ userRoles }}</p>
          <p>Member since: {{ formattedDate }}</p>
        </div>

        <form v-else @submit.prevent="handleSave">
          <DtStack gap="300">
            <DtInput v-model="editForm.firstName" label="First Name" :error="errors.firstName" />
            <DtInput v-model="editForm.lastName" label="Last Name" :error="errors.lastName" />
            <DtInput v-model="editForm.email" label="Email" type="email" :error="errors.email" />
          </DtStack>
        </form>
      </DtStack>

      <!-- Actions -->
      <DtStack direction="row" gap="200" class="beacon-user-profile__actions">
        <template v-if="!isEditing">
          <DtButton variant="primary" @click="handleEdit"> Edit Profile </DtButton>
        </template>

        <template v-else>
          <DtButton variant="primary" :loading="isUpdating" @click="handleSave"> Save </DtButton>
          <DtButton importance="outlined" @click="handleCancel"> Cancel </DtButton>
        </template>
      </DtStack>
    </template>
  </DtCard>
</template>

<script setup lang="ts">
/**
 * User profile display component
 * Demonstrates modern patterns with IndexedDB and reactive state
 */
import { ref, computed, reactive, onMounted } from 'vue';
import { DtCard, DtButton, DtStack, DtInput } from '@dialpad/dialtone/vue3';
import { useUserData } from '../composables/useUserData';
import { useNotification } from '@composables/ui/useNotification';
import { useNameFormat } from '@composables/formatting/useNameFormat';
import { useTimestampFormat } from '@composables/formatting/useTimestampFormat';
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';
import { z } from 'zod';
import type { User } from '../types';

// Props & Emits
interface Props {
  userId: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  update: [user: User];
}>();

// Composables
const { getUser, refreshUser } = useUserData();
const { showSuccess, showError } = useNotification();
const { formatFullName } = useNameFormat();
const { formatDate } = useTimestampFormat();

// State
const user = ref<User | null>(null);
const isEditing = ref(false);
const isUpdating = ref(false);
const isLoading = ref(false);

// Edit form with validation
const editForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
});

const errors = reactive({
  firstName: '',
  lastName: '',
  email: '',
});

// Validation schema
const userSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
});

// Computed values
const fullName = computed(() => {
  if (!user.value) return '';
  return formatFullName(user.value.firstName, user.value.lastName);
});

const userRoles = computed(() => {
  return user.value?.roles?.join(', ') || 'No roles';
});

const formattedDate = computed(() => {
  if (!user.value?.createdAt) return '';
  return formatDate(user.value.createdAt);
});

// Methods
const loadUser = async () => {
  isLoading.value = true;
  try {
    user.value = await getUser(props.userId);
  } catch (error) {
    showError('Failed to load user profile');
    console.error('Load error:', error);
  } finally {
    isLoading.value = false;
  }
};

const handleEdit = () => {
  if (!user.value) return;

  // Populate form with current values
  editForm.firstName = user.value.firstName;
  editForm.lastName = user.value.lastName;
  editForm.email = user.value.email;

  // Clear errors
  errors.firstName = '';
  errors.lastName = '';
  errors.email = '';

  isEditing.value = true;
};

const handleSave = async () => {
  // Validate
  try {
    userSchema.parse(editForm);
  } catch (error) {
    if (error instanceof z.ZodError) {
      error.errors.forEach(err => {
        const field = err.path[0] as keyof typeof errors;
        errors[field] = err.message;
      });
      return;
    }
  }

  isUpdating.value = true;
  try {
    // Update in IndexedDB
    await dataSyncAdapter.updateUser(props.userId, {
      firstName: editForm.firstName,
      lastName: editForm.lastName,
      email: editForm.email,
    });

    // Refresh local data
    user.value = await refreshUser(props.userId);

    showSuccess('Profile updated successfully');
    isEditing.value = false;
    emit('update', user.value);
  } catch (error) {
    showError('Failed to update profile');
    console.error('Update error:', error);
  } finally {
    isUpdating.value = false;
  }
};

const handleCancel = () => {
  isEditing.value = false;
  // Reset form
  errors.firstName = '';
  errors.lastName = '';
  errors.email = '';
};

// Lifecycle
onMounted(() => {
  loadUser();
});
</script>

<style lang="less" scoped>
.beacon-user-profile {
  max-width: 600px;
  margin: 0 auto;
  padding: var(--dt-space-500);

  &__header {
    margin-bottom: var(--dt-space-400);
    padding-bottom: var(--dt-space-400);
    border-bottom: 1px solid var(--dt-color-border-subtle);
  }

  &__content {
    margin-bottom: var(--dt-space-400);
  }

  &__actions {
    padding-top: var(--dt-space-400);
    border-top: 1px solid var(--dt-color-border-subtle);
  }
}
</style>
```

**Usage:**

```vue
<template>
  <Suspense>
    <template #default>
      <UserProfile :user-id="userId" @update="handleUserUpdate" />
    </template>
    <template #fallback>
      <DtSkeleton />
    </template>
  </Suspense>
</template>
```

---

## Example 2: Complete Feature Structure

Real example based on Beacon's feature organization:

```
features/
  users/
    components/
      UserProfile.vue           # Main profile component (from Example 1)
      UserList.vue              # List component
      UserCard.vue              # Card component
      UserEditModal.vue         # Edit modal
    composables/
      useUserData.ts            # Data fetching composable
      useUserMutations.ts       # Mutation composable
      useUserPermissions.ts     # Permissions logic
    utils/
      userHelpers.ts            # Utility functions
      validation.ts             # Validation schemas
    types/
      index.ts                  # TypeScript interfaces
    index.ts                    # Public API exports
```

### Data Composable (useUserData.ts)

```typescript
import { ref } from 'vue';
import { cache } from '@/services/cacheService';
import { useDataStore } from '@store/data-store';
import { useDebugLogger } from '@utils/debugLogger';
import type { User } from '../types';

export function useUserData() {
  const dataStore = useDataStore();
  const debug = useDebugLogger('UserData');

  const getUser = async (userId: string): Promise<User> => {
    debug.log('Loading user', { userId });

    // Check cache first
    const cached = dataStore.users[userId];
    if (cached && Date.now() - cached.loadedAt < 5 * 60 * 1000) {
      debug.log('Cache hit');
      return cached.data;
    }

    // Load from IndexedDB
    const user = await cache.users.get(userId);
    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    // Update cache
    dataStore.users[userId] = {
      data: user,
      loadedAt: Date.now(),
    };

    return user;
  };

  const getUsers = async (): Promise<User[]> => {
    debug.time('load-users');

    const users = await cache.users.toArray();

    debug.timeEnd('load-users');
    return users;
  };

  const refreshUser = async (userId: string): Promise<User> => {
    // Force reload from DB
    delete dataStore.users[userId];
    return getUser(userId);
  };

  return {
    getUser,
    getUsers,
    refreshUser,
  };
}
```

### Mutations Composable (useUserMutations.ts)

```typescript
import { useDataStore } from '@store/data-store';
import { dataSyncAdapter } from '@adapters/dataSyncAdapter';
import { useNotification } from '@composables/ui/useNotification';
import type { CreateUserPayload, UpdateUserPayload } from '../types';

export function useUserMutations() {
  const dataStore = useDataStore();
  const { showSuccess, showError } = useNotification();

  const createUser = async (payload: CreateUserPayload) => {
    try {
      const user = await dataSyncAdapter.createUser(payload);
      dataStore.addUserToState(user);
      showSuccess('User created successfully');
      return user;
    } catch (error) {
      showError('Failed to create user');
      throw error;
    }
  };

  const updateUser = async (userId: string, payload: UpdateUserPayload) => {
    try {
      await dataSyncAdapter.updateUser(userId, payload);
      dataStore.updateUserInState(userId, payload);
      showSuccess('User updated');
    } catch (error) {
      showError('Failed to update user');
      throw error;
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await dataSyncAdapter.deleteUser(userId);
      dataStore.removeUserFromState(userId);
      showSuccess('User deleted');
    } catch (error) {
      showError('Failed to delete user');
      throw error;
    }
  };

  return {
    createUser,
    updateUser,
    deleteUser,
  };
}
```

### Types (types/index.ts)

```typescript
export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  roles: string[];
  settings: UserSettings;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  theme: string;
  notifications: boolean;
  fontSize: number;
}

export interface CreateUserPayload {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export type UpdateUserPayload = Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>;
```

### Public Exports (index.ts)

```typescript
// Export components
export { default as UserProfile } from './components/UserProfile.vue';
export { default as UserList } from './components/UserList.vue';
export { default as UserCard } from './components/UserCard.vue';

// Export composables
export { useUserData } from './composables/useUserData';
export { useUserMutations } from './composables/useUserMutations';
export { useUserPermissions } from './composables/useUserPermissions';

// Export types
export type { User, CreateUserPayload, UpdateUserPayload } from './types';
```

---

## Example 3: Complete Route with Lazy Loading

```vue
<!-- views/UserProfileView.vue -->
<template>
  <div class="beacon-user-view">
    <Suspense>
      <template #default>
        <component :is="UserProfile" :user-id="userId" @update="handleUserUpdate" />
      </template>
      <template #fallback>
        <div class="beacon-loading">
          <DtSkeleton />
          <DtSkeleton type="text" :lines="3" />
        </div>
      </template>
    </Suspense>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { DtSkeleton } from '@dialpad/dialtone/vue3';

// Lazy load the UserProfile component
const UserProfile = defineAsyncComponent(() => import('@/features/users/components/UserProfile.vue'));

const route = useRoute();
const router = useRouter();

const userId = computed(() => route.params.userId as string);

const handleUserUpdate = () => {
  console.log('User profile updated');
  // Could navigate or refresh data
};
</script>
```

**Router Configuration:**

```typescript
// router/index.ts
import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  {
    path: '/users/:userId',
    name: 'user-profile',
    component: () => import('@/views/UserProfileView.vue'),
    meta: {
      title: 'User Profile',
    },
  },
];

export const router = createRouter({
  history: createWebHashHistory('/beacon-app/'),
  routes,
});
```

---

## Example 4: List with Search and Filtering

```vue
<!-- UserList.vue -->
<template>
  <div class="beacon-user-list">
    <!-- Search Input -->
    <DtInput v-model="searchTerm" placeholder="Search users..." type="search" class="beacon-user-list__search">
      <template #icon-left>
        <DtIconSearch />
      </template>
    </DtInput>

    <!-- Loading State -->
    <template v-if="isLoading">
      <DtSkeleton v-for="i in 5" :key="i" />
    </template>

    <!-- User List -->
    <template v-else-if="filteredUsers.length > 0">
      <DtScroller
        v-if="filteredUsers.length > 100"
        :items="filteredUsers"
        :item-height="64"
        :height="400"
        v-slot="{ item }"
      >
        <UserListItem :user="item" @click="handleUserClick(item)" />
      </DtScroller>

      <template v-else>
        <UserListItem v-for="user in filteredUsers" :key="user.id" :user="user" @click="handleUserClick(user)" />
      </template>
    </template>

    <!-- Empty State -->
    <EmptyState
      v-else
      icon="users"
      title="No users found"
      :description="searchTerm ? 'Try adjusting your search' : 'No users in the system'"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { DtInput, DtScroller, DtSkeleton } from '@dialpad/dialtone/vue3';
import { DtIconSearch } from '@dialpad/dialtone-icons/vue3';
import { useDebounce } from '@composables/utils/useDebounce';
import { useUserData } from '../composables/useUserData';
import { useRouter } from 'vue-router';
import type { User } from '../types';

const router = useRouter();
const { getUsers } = useUserData();

// State
const users = ref<User[]>([]);
const searchTerm = ref('');
const isLoading = ref(false);

// Debounced search
const debouncedSearch = useDebounce(searchTerm, 300);

// Filtered users
const filteredUsers = computed(() => {
  if (!debouncedSearch.value) return users.value;

  const search = debouncedSearch.value.toLowerCase();
  return users.value.filter(
    user =>
      user.firstName.toLowerCase().includes(search) ||
      user.lastName.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.username.toLowerCase().includes(search)
  );
});

// Methods
const loadUsers = async () => {
  isLoading.value = true;
  try {
    users.value = await getUsers();
  } finally {
    isLoading.value = false;
  }
};

const handleUserClick = (user: User) => {
  router.push(`/users/${user.id}`);
};

// Lifecycle
onMounted(() => {
  loadUsers();
});
</script>

<style lang="less" scoped>
.beacon-user-list {
  padding: var(--dt-space-400);

  &__search {
    margin-bottom: var(--dt-space-400);
  }
}
</style>
```

---

## Example 5: Form with Validation

```vue
<!-- CreateUserForm.vue -->
<template>
  <form @submit.prevent="handleSubmit" class="beacon-user-form">
    <DtStack gap="400">
      <DtStack direction="row" gap="300">
        <DtInput
          v-model="formData.firstName"
          label="First Name"
          required
          :error="!!errors.firstName"
          :description="errors.firstName"
          @blur="validateField('firstName')"
        />
        <DtInput
          v-model="formData.lastName"
          label="Last Name"
          required
          :error="!!errors.lastName"
          :description="errors.lastName"
          @blur="validateField('lastName')"
        />
      </DtStack>

      <DtInput
        v-model="formData.email"
        label="Email"
        type="email"
        required
        :error="!!errors.email"
        :description="errors.email"
        @blur="validateField('email')"
      />

      <DtInput
        v-model="formData.username"
        label="Username"
        required
        :error="!!errors.username"
        :description="errors.username"
        @blur="validateField('username')"
      />

      <DtInput
        v-model="formData.password"
        label="Password"
        type="password"
        required
        :error="!!errors.password"
        :description="errors.password"
        @blur="validateField('password')"
      />

      <DtStack direction="row" gap="200">
        <DtButton type="submit" variant="primary" :loading="isSubmitting" :disabled="!isValid"> Create User </DtButton>
        <DtButton importance="outlined" @click="handleReset"> Reset </DtButton>
      </DtStack>
    </DtStack>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { DtInput, DtButton, DtStack } from '@dialpad/dialtone/vue3';
import { useUserMutations } from '../composables/useUserMutations';
import { useRouter } from 'vue-router';
import { z } from 'zod';

// Validation schema
const userSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must be less than 50 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number'),
});

type FormData = z.infer<typeof userSchema>;

const router = useRouter();
const { createUser } = useUserMutations();

// State
const formData = reactive<FormData>({
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  password: '',
});

const errors = reactive<Partial<Record<keyof FormData, string>>>({});
const isSubmitting = ref(false);

// Computed
const isValid = computed(() => {
  try {
    userSchema.parse(formData);
    return true;
  } catch {
    return false;
  }
});

// Methods
const validateField = (field: keyof FormData) => {
  try {
    userSchema.shape[field].parse(formData[field]);
    errors[field] = '';
  } catch (error) {
    if (error instanceof z.ZodError) {
      errors[field] = error.errors[0]?.message;
    }
  }
};

const validateAll = (): boolean => {
  try {
    userSchema.parse(formData);
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) {
      error.errors.forEach(err => {
        if (err.path[0]) {
          errors[err.path[0] as keyof FormData] = err.message;
        }
      });
    }
    return false;
  }
};

const handleSubmit = async () => {
  if (!validateAll()) return;

  isSubmitting.value = true;
  try {
    const user = await createUser(formData);
    router.push(`/users/${user.id}`);
  } finally {
    isSubmitting.value = false;
  }
};

const handleReset = () => {
  Object.assign(formData, {
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
  });
  Object.keys(errors).forEach(key => {
    errors[key as keyof FormData] = '';
  });
};
</script>

<style lang="less" scoped>
.beacon-user-form {
  max-width: 600px;
  padding: var(--dt-space-500);
  background: var(--dt-color-surface-primary);
  border-radius: var(--dt-size-radius-400);
}
</style>
```

---

## Summary

These complete examples demonstrate:

- ✅ Vue 3 Composition API with TypeScript
- ✅ IndexedDB cache-first data strategy
- ✅ Dialtone component integration
- ✅ Reactive state management with Pinia
- ✅ Form validation with Zod
- ✅ Lazy loading with defineAsyncComponent
- ✅ Virtual scrolling for performance
- ✅ Proper error handling and loading states
- ✅ Cross-tab synchronization patterns
- ✅ LESS styling with Dialtone variables

**See Also:**

- [component-patterns.md](component-patterns.md) - Component structure patterns
- [data-management.md](data-management.md) - IndexedDB architecture
- [common-patterns.md](common-patterns.md) - Common implementation patterns
