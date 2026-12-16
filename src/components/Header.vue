<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useCharacterStore } from '@/stores/character'

const router = useRouter()
const route = useRoute()
const store = useCharacterStore()

const isMobileMenuOpen = ref(false)

const navItems = [
  { path: '/', label: 'Fichas', icon: '📋' },
  { path: '/settings', label: 'Configurações', icon: '⚙️' }
]
</script>

<template>
  <header class="header" role="banner">
    <div class="header-content container">
      <!-- Mobile menu button -->
      <button
        class="btn btn-ghost btn-icon header-menu-btn"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
        aria-label="Menu"
        aria-expanded="false"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <!-- Logo -->
      <router-link to="/" class="header-logo" aria-label="C.R.I.S. - Página inicial">
        <svg class="logo-icon" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="16" cy="16" r="14" stroke="currentColor" stroke-width="2"/>
          <path d="M16 8V24M8 16H24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="logo-text">C.R.I.S.</span>
        <span class="logo-subtitle">Ordem Paranormal</span>
      </router-link>

      <!-- Navigation -->
      <nav class="header-nav" :class="{ open: isMobileMenuOpen }" role="navigation" aria-label="Navegação principal">
        <ul class="nav-list">
          <li v-for="item in navItems" :key="item.path">
            <router-link
              :to="item.path"
              class="nav-link"
              :class="{ active: route.path === item.path }"
            >
              <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
              <span class="nav-label">{{ item.label }}</span>
            </router-link>
          </li>
        </ul>

        <!-- Quick actions -->
        <div class="nav-actions">
          <router-link to="/character/new" class="btn btn-primary" @click.prevent="createNewCharacter">
            <span class="btn-icon" aria-hidden="true">+</span>
            Nova Ficha
          </router-link>
        </div>
      </nav>

      <!-- Desktop actions -->
      <div class="header-actions">
        <button
          class="btn btn-ghost btn-icon"
          @click="toggleTheme"
          :aria-label="store.settings.theme === 'dark' ? 'Tema claro' : 'Tema escuro'"
        >
          <svg v-if="store.settings.theme === 'dark'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        </button>

        <div class="user-menu">
          <button class="btn btn-ghost" @click="router.push('/settings')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile overlay -->
    <div
      v-if="isMobileMenuOpen"
      class="mobile-overlay"
      @click="isMobileMenuOpen = false"
      aria-hidden="true"
    ></div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-dropdown);
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  backdrop-filter: blur(8px);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  gap: var(--space-md);
}

.header-logo {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  text-decoration: none;
  color: var(--text-primary);
}

.logo-icon {
  width: 32px;
  height: 32px;
  color: var(--color-primary);
}

.logo-text {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

.logo-subtitle {
  font-size: 0.625rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--color-primary);
  background: rgba(163, 71, 255, 0.1);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.header-nav {
  display: none;
}

.nav-list {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  list-style: none;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  color: var(--text-secondary);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--text-primary);
  background: var(--bg-hover);
}

.nav-link.active {
  color: var(--color-primary);
  background: rgba(163, 71, 255, 0.1);
}

.nav-icon {
  font-size: 1.125rem;
}

.nav-label {
  font-weight: 500;
  font-size: 0.875rem;
}

.nav-actions {
  display: flex;
  gap: var(--space-sm);
  padding-top: var(--space-sm);
  border-top: 1px solid var(--border-color);
  margin-top: var(--space-sm);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.user-menu {
  display: flex;
  align-items: center;
}

.mobile-overlay {
  display: none;
}

/* Mobile styles */
@media (max-width: 768px) {
  .header-menu-btn {
    display: flex;
  }

  .header-nav {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 280px;
    max-width: 85vw;
    background: var(--bg-secondary);
    border-left: 1px solid var(--border-color);
    padding: var(--space-xl) var(--space-lg);
    transform: translateX(100%);
    transition: transform var(--transition-normal);
    z-index: var(--z-dropdown);
    overflow-y: auto;
  }

  .header-nav.open {
    transform: translateX(0);
  }

  .nav-list {
    flex-direction: column;
    align-items: stretch;
  }

  .nav-link {
    justify-content: flex-start;
    padding: var(--space-md);
  }

  .nav-actions {
    flex-direction: column;
  }

  .mobile-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: calc(var(--z-dropdown) - 1);
  }

  .header-actions .btn:not(.btn-icon) {
    display: none;
  }
}

@media (min-width: 769px) {
  .header-menu-btn {
    display: none;
  }

  .header-nav {
    display: block;
  }
}
</style>