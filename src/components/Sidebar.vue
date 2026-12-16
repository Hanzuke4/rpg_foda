<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useCharacterStore } from '@/stores/character'
import { ref, computed } from 'vue'

const router = useRouter()
const route = useRoute()
const store = useCharacterStore()
const isSidebarOpen = ref(true)
const searchQuery = ref('')
const showCreateDialog = ref(false)
const newCharacterName = ref('')

const filteredCharacters = computed(() => {
  if (!searchQuery.value) return store.sortedCharacters
  const query = searchQuery.value.toLowerCase()
  return store.sortedCharacters.filter(c =>
    c.name.toLowerCase().includes(query) ||
    c.origin.toLowerCase().includes(query) ||
    c.class.toLowerCase().includes(query)
  )
})

function createCharacter() {
  if (!newCharacterName.value.trim()) return
  const character = store.createCharacter()
  store.updateCharacter(character.id, { name: newCharacterName.value.trim() })
  router.push(`/character/${character.id}`)
  closeCreateDialog()
}

function closeCreateDialog() {
  showCreateDialog.value = false
  newCharacterName.value = ''
}

function navigateToCharacter(id) {
  router.push(`/character/${id}`)
}

function deleteCharacter(id, event) {
  event.stopPropagation()
  if (confirm('Tem certeza que deseja excluir esta ficha?')) {
    store.deleteCharacter(id)
  }
}

function duplicateCharacter(id, event) {
  event.stopPropagation()
  const copy = store.duplicateCharacter(id)
  if (copy) {
    router.push(`/character/${copy.id}`)
  }
}

function exportCharacter(id, event) {
  event.stopPropagation()
  store.downloadCharacterFile(id)
}

function openExportModal(id) {
  // TODO: Implement export modal with options
  store.downloadCharacterFile(id)
}

function handleFileImport(event) {
  const file = event.target.files[0]
  if (file) {
    store.importFromFile(file).then(() => {
      event.target.value = ''
    }).catch(() => {
      alert('Erro ao importar ficha. Verifique o formato do arquivo.')
      event.target.value = ''
    })
  }
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed: !isSidebarOpen }" role="complementary" aria-label="Lista de fichas">
    <div class="sidebar-header">
      <h2 class="sidebar-title">Minhas Fichas</h2>
      <div class="sidebar-actions">
        <button
          class="btn btn-ghost btn-icon"
          @click="isSidebarOpen = !isSidebarOpen"
          :aria-label="isSidebarOpen ? 'Recolher sidebar' : 'Expandir sidebar'"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline :points="isSidebarOpen ? '15 18 9 12 15 6' : '9 18 15 12 9 6'"></polyline>
          </svg>
        </button>
      </div>
    </div>

    <div class="sidebar-search">
      <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
      <input
        type="search"
        v-model="searchQuery"
        class="input-field"
        placeholder="Buscar fichas..."
        aria-label="Buscar fichas"
      />
    </div>

    <div class="sidebar-list" role="list" aria-label="Fichas de personagens">
      <div v-if="filteredCharacters.length === 0" class="sidebar-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        <p v-if="searchQuery">Nenhuma ficha encontrada</p>
        <p v-else>Nenhuma ficha criada ainda</p>
        <button class="btn btn-primary" @click="showCreateDialog = true">
          <span class="btn-icon">+</span>
          Criar Primeira Ficha
        </button>
      </div>

      <ul v-else class="character-list" role="list">
        <li v-for="character in filteredCharacters" :key="character.id" class="character-item" :class="{ active: store.currentCharacterId === character.id }">
          <button
            class="character-link"
            @click="navigateToCharacter(character.id)"
            :aria-current="store.currentCharacterId === character.id ? 'page' : undefined"
          >
            <div class="character-avatar" :style="{ backgroundImage: character.avatar ? `url(${character.avatar})` : '' }">
              <span v-if="!character.avatar" class="avatar-placeholder">{{ character.name?.charAt(0)?.toUpperCase() || '?' }}</span>
            </div>
            <div class="character-info">
              <h3 class="character-name">{{ character.name || 'Sem nome' }}</h3>
              <div class="character-meta">
                <span class="character-class" :data-class="character.class">{{ getClassLabel(character.class) }}</span>
                <span class="character-origin">{{ character.origin }}</span>
              </div>
            </div>
          </button>
          <div class="character-actions">
            <button class="btn btn-ghost btn-icon" @click="duplicateCharacter(character.id, $event)" aria-label="Duplicar ficha">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
            <button class="btn btn-ghost btn-icon" @click="exportCharacter(character.id, $event)" aria-label="Exportar ficha">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </button>
            <button class="btn btn-ghost btn-icon btn-danger" @click="deleteCharacter(character.id, $event)" aria-label="Excluir ficha">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </li>
      </ul>
    </div>

    <div class="sidebar-footer">
      <div class="sidebar-stats">
        <span>{{ store.characters.length }} ficha{{ store.characters.length !== 1 ? 's' : '' }}</span>
      </div>
      <div class="sidebar-actions-bottom">
        <label class="btn btn-secondary" style="cursor: pointer;">
          Importar
          <input type="file" accept=".json" @change="handleFileImport" class="sr-only" />
        </label>
        <button class="btn btn-primary" @click="showCreateDialog = true">
          <span class="btn-icon">+</span>
          Nova Ficha
        </button>
      </div>
    </div>

    <!-- Create Character Dialog -->
    <div v-if="showCreateDialog" class="dialog-overlay" @click.self="closeCreateDialog">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="create-dialog-title">
        <div class="dialog-content">
          <h3 id="create-dialog-title">Nova Ficha de Personagem</h3>
          <p class="text-muted">Digite o nome do personagem para começar</p>
          <div class="input-group">
            <label class="input-label">Nome</label>
            <input
              type="text"
              v-model="newCharacterName"
              class="input-field"
              placeholder="Nome do personagem"
              autofocus
              @keyup.enter="createCharacter"
            />
          </div>
          <div class="dialog-actions">
            <button class="btn btn-secondary" @click="closeCreateDialog">Cancelar</button>
            <button class="btn btn-primary" @click="createCharacter" :disabled="!newCharacterName.trim()">Criar</button>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script>
function getClassLabel(value) {
  const classes = {
    'none': 'Sem Classe',
    'Combatente': 'Combatente',
    'Especialista': 'Especialista',
    'Ocultista': 'Ocultista'
  }
  return classes[value] || value
}
</script>

<style scoped>
.sidebar {
  width: 320px;
  min-width: 320px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-normal), min-width var(--transition-normal);
  overflow: hidden;
}

.sidebar.collapsed {
  width: 64px;
  min-width: 64px;
}

.sidebar.collapsed .sidebar-header h2,
.sidebar.collapsed .sidebar-search,
.sidebar.collapsed .character-info,
.sidebar.collapsed .character-actions,
.sidebar.collapsed .sidebar-stats,
.sidebar.collapsed .sidebar-actions-bottom .btn span:not(.btn-icon) {
  display: none;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md);
  border-bottom: 1px solid var(--border-color);
}

.sidebar-title {
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
}

.sidebar-search {
  padding: var(--space-md);
  position: relative;
}

.search-icon {
  position: absolute;
  left: var(--space-md);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.sidebar-search .input-field {
  padding-left: 40px;
}

.sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-sm);
}

.sidebar-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-2xl) var(--space-md);
  text-align: center;
  color: var(--text-muted);
}

.sidebar-empty svg {
  margin-bottom: var(--space-md);
  opacity: 0.5;
}

.sidebar-empty p {
  margin-bottom: var(--space-sm);
}

.sidebar-empty .btn {
  margin-top: var(--space-md);
}

.character-list {
  list-style: none;
}

.character-item {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-sm);
  transition: all var(--transition-fast);
}

.character-item:hover {
  border-color: var(--border-light);
}

.character-item.active {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-glow);
}

.character-link {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  width: 100%;
  padding: var(--space-md);
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  color: var(--text-primary);
}

.character-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--bg-tertiary);
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-placeholder {
  font-weight: 600;
  font-size: 1.125rem;
  color: var(--color-primary);
}

.character-info {
  flex: 1;
  min-width: 0;
}

.character-name {
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.character-meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-xs);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.character-class {
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  background: rgba(163, 71, 255, 0.1);
  color: var(--color-primary);
  font-weight: 500;
  text-transform: capitalize;
}

.character-class[data-class="Combatente"] { background: rgba(244, 67, 54, 0.1); color: #F44336; }
.character-class[data-class="Especialista"] { background: rgba(33, 150, 243, 0.1); color: #2196F3; }
.character-class[data-class="Ocultista"] { background: rgba(163, 71, 255, 0.1); color: var(--color-primary); }

.character-actions {
  display: flex;
  gap: var(--space-xs);
  padding: var(--space-sm);
  border-left: 1px solid var(--border-color);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.character-item:hover .character-actions,
.character-item.active .character-actions {
  opacity: 1;
}

.sidebar-footer {
  padding: var(--space-md);
  border-top: 1px solid var(--border-color);
}

.sidebar-stats {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: var(--space-md);
}

.sidebar-actions-bottom {
  display: flex;
  gap: var(--space-sm);
}

.sidebar-actions-bottom .btn {
  flex: 1;
}

/* Dialog */
.dialog {
  border: none;
  border-radius: var(--radius-lg);
  background: var(--bg-card);
  box-shadow: var(--shadow-lg);
  padding: 0;
  max-width: 400px;
  width: 90vw;
}

.dialog::backdrop {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.dialog-content {
  padding: var(--space-xl);
}

.dialog-content h3 {
  margin-bottom: var(--space-xs);
}

.dialog-content p {
  margin-bottom: var(--space-lg);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
}

/* Mobile */
@media (max-width: 1024px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 64px;
    bottom: 0;
    z-index: var(--z-dropdown);
    transform: translateX(-100%);
    box-shadow: var(--shadow-lg);
  }

  .sidebar:not(.collapsed) {
    transform: translateX(0);
  }

  .sidebar.collapsed {
    transform: translateX(-100%);
    width: 320px;
    min-width: 320px;
  }

  .sidebar.collapsed .sidebar-header h2,
  .sidebar.collapsed .sidebar-search,
  .sidebar.collapsed .character-info,
  .sidebar.collapsed .character-actions,
  .sidebar.collapsed .sidebar-stats,
  .sidebar.collapsed .sidebar-actions-bottom .btn span:not(.btn-icon) {
    display: block;
  }
}
</style>