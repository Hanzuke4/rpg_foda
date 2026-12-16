<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCharacterStore } from '@/stores/character'
import { useToast } from '@/composables/useToast'
import {
  ORIGINS, CLASSES, ATTRIBUTES, EXPERTISE_LEVELS,
  RITUAL_TYPES, RITUAL_LEVELS, CREDIT_LIMITS,
  createEmptyExpertise, createEmptyAttack, createEmptySkill,
  createEmptyRitual, createEmptyItem, createEmptyObjective,
  createEmptyPage, createEmptyPersonality,
  exportToRPGpedia, importFromRPGpedia
} from '@/models/character'
import CharacterHeader from '@/components/sheet/CharacterHeader.vue'
import AttributesSection from '@/components/sheet/AttributesSection.vue'
import CombatSection from '@/components/sheet/CombatSection.vue'
import ExpertiseSection from '@/components/sheet/ExpertiseSection.vue'
import SkillsSection from '@/components/sheet/SkillsSection.vue'
import RitualsSection from '@/components/sheet/RitualsSection.vue'
import InventorySection from '@/components/sheet/InventorySection.vue'
import DiarySection from '@/components/sheet/DiarySection.vue'
import ExportImportModal from '@/components/sheet/ExportImportModal.vue'

const route = useRoute()
const router = useRouter()
const store = useCharacterStore()
const { success, error } = useToast()

const character = ref(null)
const isNew = ref(false)
const activeTab = ref('basics')
const showExportModal = ref(false)
const showImportModal = ref(false)
const unsavedChanges = ref(false)

// Tabs configuration
const tabs = [
  { id: 'basics', label: 'Básicos', icon: '👤' },
  { id: 'attributes', label: 'Atributos', icon: '📊' },
  { id: 'combat', label: 'Combate', icon: '⚔️' },
  { id: 'expertise', label: 'Perícias', icon: '🎯' },
  { id: 'skills', label: 'Habilidades', icon: '✨' },
  { id: 'rituals', label: 'Rituais', icon: '🔮' },
  { id: 'inventory', label: 'Inventário', icon: '🎒' },
  { id: 'diary', label: 'Diário', icon: '📖' }
]

async function loadCharacter() {
  const id = route.params.id
  if (id === 'new') {
    isNew.value = true
    character.value = store.createCharacter()
    return
  }

  const found = store.characters.find(c => c.id === id)
  if (found) {
    character.value = { ...found }
    store.setCurrentCharacter(id)
  } else {
    error('Ficha não encontrada')
    router.push('/')
  }
}

function saveCharacter() {
  if (!character.value) return

  character.value.updatedAt = new Date().toISOString()
  store.updateCharacter(character.value.id, character.value)
  unsavedChanges.value = false
  success('Ficha salva automaticamente')
}

function handleInputChange() {
  unsavedChanges.value = true
}

// Auto-save
watch(() => character.value, () => {
  if (store.settings.autoSave && character.value && !isNew.value) {
    saveCharacter()
  }
}, { deep: true })

function navigateToInventory() {
  if (character.value) {
    router.push(`/inventory/${character.value.id}`)
  }
}

function duplicateCharacter() {
  if (!character.value) return
  const copy = store.duplicateCharacter(character.value.id)
  if (copy) {
    router.push(`/character/${copy.id}`)
  }
}

function deleteCharacter() {
  if (!character.value) return
  if (confirm('Tem certeza que deseja excluir esta ficha?')) {
    store.deleteCharacter(character.value.id)
    router.push('/')
  }
}

function generateShareLink() {
  if (!character.value) return
  const link = store.generateShareLink(character.value.id)
  if (link) {
    navigator.clipboard.writeText(link)
    success('Link copiado para a área de transferência!')
  }
}

onMounted(() => {
  loadCharacter()

  // Warn on unload if unsaved changes
  window.addEventListener('beforeunload', (e) => {
    if (unsavedChanges.value) {
      e.preventDefault()
      e.returnValue = ''
    }
  })
})

// Provide character to child components
import { provide } from 'vue'
provide('character', character)
provide('handleInputChange', handleInputChange)
</script>

<template>
  <div v-if="character" class="character-sheet">
    <!-- Sheet Header -->
    <CharacterHeader
      :character="character"
      :is-new="isNew"
      @save="saveCharacter"
      @duplicate="duplicateCharacter"
      @delete="deleteCharacter"
      @share="generateShareLink"
      @export="showExportModal = true"
      @import="showImportModal = true"
      @go-to-inventory="navigateToInventory"
    />

    <!-- Tab Navigation -->
    <nav class="sheet-tabs" role="tablist" aria-label="Seções da ficha">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="sheet-tab"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
        role="tab"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
      >
        <span class="tab-icon" aria-hidden="true">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
      </button>
    </nav>

    <!-- Tab Panels -->
    <div class="sheet-content">
      <div
        v-for="tab in tabs"
        :key="tab.id"
        :id="`panel-${tab.id}`"
        role="tabpanel"
        :aria-labelledby="`tab-${tab.id}`"
        :hidden="activeTab !== tab.id"
        class="tab-panel"
      >
        <component
          :is="getTabComponent(tab.id)"
          :character="character"
          @change="handleInputChange"
        />
      </div>
    </div>

    <!-- Export/Import Modal -->
    <ExportImportModal
      v-model:show-export="showExportModal"
      v-model:show-import="showImportModal"
      :character="character"
      @export="handleExport"
      @import="handleImport"
    />
  </div>

  <div v-else class="loading-sheet">
    <div class="spinner"></div>
    <p>Carregando ficha...</p>
  </div>
</template>

<script>
function getTabComponent(tabId) {
  const components = {
    basics: () => import('@/components/sheet/BasicsSection.vue'),
    attributes: () => import('@/components/sheet/AttributesSection.vue'),
    combat: () => import('@/components/sheet/CombatSection.vue'),
    expertise: () => import('@/components/sheet/ExpertiseSection.vue'),
    skills: () => import('@/components/sheet/SkillsSection.vue'),
    rituals: () => import('@/components/sheet/RitualsSection.vue'),
    inventory: () => import('@/components/sheet/InventorySection.vue'),
    diary: () => import('@/components/sheet/DiarySection.vue')
  }
  return components[tabId] || (() => import('@/components/sheet/BasicsSection.vue'))
}

function handleExport(format) {
  if (!character.value) return

  if (format === 'rpgpedia') {
    const data = exportToRPGpedia(character.value)
    downloadJSON(data, `${character.value.name || 'ficha'}-rpgpedia.json`)
  } else {
    const data = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      character: character.value
    }
    downloadJSON(data, `${character.value.name || 'ficha'}-backup.json`)
  }
}

function handleImport(data, format) {
  if (!character.value) return

  let imported
  if (format === 'rpgpedia') {
    imported = importFromRPGpedia(data)
  } else if (data.character) {
    imported = { ...data.character, id: character.value.id, updatedAt: new Date().toISOString() }
  } else {
    imported = { ...data, id: character.value.id, updatedAt: new Date().toISOString() }
  }

  Object.assign(character.value, imported)
  handleInputChange()
  success('Ficha importada com sucesso!')
}

function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.character-sheet {
  max-width: 1000px;
  margin: 0 auto;
}

.loading-sheet {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: var(--space-md);
  color: var(--text-muted);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Tabs */
.sheet-tabs {
  display: flex;
  gap: var(--space-xs);
  padding: var(--space-sm);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-lg);
  overflow-x: auto;
  flex-wrap: nowrap;
}

.sheet-tab {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.sheet-tab:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.sheet-tab.active {
  background: var(--color-primary);
  color: var(--text-on-primary);
}

.tab-icon {
  font-size: 1rem;
}

.tab-label {
  display: none;
}

@media (min-width: 640px) {
  .tab-label {
    display: inline;
  }
}

/* Tab Panels */
.tab-panel {
  animation: fadeIn var(--transition-fast);
}

.tab-panel[hidden] {
  display: none;
}

/* Content sections */
.sheet-section {
  margin-bottom: var(--space-xl);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-md);
}

.section-title {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 700;
}

.section-actions {
  display: flex;
  gap: var(--space-sm);
}

/* Grid layouts */
.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-md);
}

.field-grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.field-grid-3 {
  grid-template-columns: repeat(3, 1fr);
}

.field-grid-4 {
  grid-template-columns: repeat(4, 1fr);
}

.field-grid-5 {
  grid-template-columns: repeat(5, 1fr);
}

@media (max-width: 768px) {
  .field-grid,
  .field-grid-2,
  .field-grid-3,
  .field-grid-4,
  .field-grid-5 {
    grid-template-columns: 1fr;
  }
}

/* List items */
.list-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-md);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-sm);
}

.list-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: var(--space-md);
}

.list-item-title {
  font-weight: 600;
  flex: 1;
}

.list-item-actions {
  display: flex;
  gap: var(--space-xs);
}

.list-item-content {
  width: 100%;
}

/* Empty state */
.empty-state {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--text-muted);
}

.empty-state svg {
  width: 48px;
  height: 48px;
  margin-bottom: var(--space-md);
  opacity: 0.5;
}

/* Responsive */
@media (max-width: 768px) {
  .sheet-tabs {
    padding: var(--space-xs);
  }

  .sheet-tab {
    padding: var(--space-sm);
  }

  .tab-label {
    display: none;
  }
}
</style>