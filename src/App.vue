<script setup>
import { onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCharacterStore } from '@/stores/character'
import Header from '@/components/Header.vue'
import Sidebar from '@/components/Sidebar.vue'
import Toast from '@/components/Toast.vue'

const router = useRouter()
const route = useRoute()
const store = useCharacterStore()

// Theme management
onMounted(() => {
  document.documentElement.setAttribute('data-theme', store.settings.theme)
})

watch(() => store.settings.theme, (newTheme) => {
  document.documentElement.setAttribute('data-theme', newTheme)
})

// Handle import from URL hash
watch(() => route.hash, (hash) => {
  if (hash.startsWith('#import=')) {
    store.importFromShareLink(hash)
    router.replace({ path: route.path, query: route.query })
  }
}, { immediate: true })
</script>

<template>
  <div class="app">
    <Header />
    <div class="app-main">
      <Sidebar />
      <main class="app-content" role="main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
    <Toast />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.app-content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-lg);
  min-width: 0;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-normal);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .app-content {
    padding: var(--space-md);
  }
}
</style>