<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCharacterStore } from '@/stores/character'
import { useToast } from '@/composables/useToast'
import { createEmptyItem } from '@/models/character'

const route = useRoute()
const router = useRouter()
const store = useCharacterStore()
const { success, error } = useToast()

const character = ref(null)
const newItem = ref({ ...createEmptyItem() })
const editingItemId = ref(null)
const showExportModal = ref(false)
const showImportModal = ref(false)

onMounted(() => {
  loadCharacter()
})

function loadCharacter() {
  const id = route.params.characterId
  const found = store.characters.find(c => c.id === id)
  if (found) {
    character.value = found
  } else {
    error('Personagem não encontrado')
    router.push('/')
  }
}

const inventory = computed(() => character.value?.inventory || { items: [] })
const items = computed(() => inventory.value.items || [])

const totalSpaces = computed(() => {
  return items.value.reduce((sum, item) => sum + (parseInt(item.spaces) || 0), 0)
})

const maxLoadout = computed(() => parseInt(inventory.value.loadout?.maxLoadout) || 0)

const loadoutPercentage = computed(() => {
  if (maxLoadout.value === 0) return 0
  return Math.min(100, (totalSpaces.value / maxLoadout.value) * 100)
})

function addItem() {
  if (!newItem.value.item.trim()) return
  if (!character.value.inventory.items) character.value.inventory.items = []
  character.value.inventory.items.push({ ...newItem.value, id: crypto.randomUUID() })
  newItem.value = { ...createEmptyItem() }
  saveCharacter()
}

function removeItem(index) {
  character.value.inventory.items.splice(index, 1)
  saveCharacter()
}

function startEditItem(index) {
  editingItemId.value = character.value.inventory.items[index].id
}

function saveItem(index) {
  editingItemId.value = null
  saveCharacter()
}

function saveCharacter() {
  if (character.value) {
    store.updateCharacter(character.value.id, character.value)
  }
}

function navigateBack() {
  router.push(`/character/${character.value.id}`)
}

function downloadInventory() {
  if (!character.value) return
  const data = {
    version: '2.0',
    exportedAt: new Date().toISOString(),
    characterName: character.value.name,
    inventory: character.value.inventory
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${character.value.name}-inventario.json`
  a.click()
  URL.revokeObjectURL(url)
  success('Inventário exportado!')
}

function handleImportFile(event) {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      if (data.inventory) {
        character.value.inventory = { ...character.value.inventory, ...data.inventory }
        saveCharacter()
        success('Inventário importado!')
      } else {
        error('Formato inválido')
      }
    } catch (err) {
      error('Erro ao importar')
    }
    event.target.value = ''
  }
  reader.readAsText(file)
}
</script>

<template>
  <div class="inventory-view">
    <div class="page-header">
      <button class="btn btn-ghost btn-icon" @click="navigateBack" aria-label="Voltar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>
      <div>
        <h1>Inventário de {{ character?.name || 'Personagem' }}</h1>
        <p class="text-muted">{{ character?.class || '' }} • NEX {{ character?.nex || 0 }}</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="downloadInventory">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Exportar
        </button>
        <label class="btn btn-secondary" style="cursor: pointer;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 8 12 3 17 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Importar
          <input type="file" accept=".json" @change="handleImportFile" class="sr-only" />
        </label>
      </div>
    </div>

    <!-- Loadout Bar -->
    <div class="card loadout-card">
      <div class="loadout-header">
        <div class="loadout-info">
          <h2>Carga</h2>
          <p>{{ totalSpaces }} / {{ maxLoadout }} espaços ({{ loadoutPercentage.toFixed(0) }}%)</p>
        </div>
        <div class="loadout-bar-container">
          <div class="loadout-bar">
            <div
              class="loadout-fill"
              :style="{ width: `${loadoutPercentage}%`, background: loadoutPercentage > 100 ? 'var(--color-error)' : '' }"
            ></div>
          </div>
          <span class="loadout-percentage" :class="loadoutPercentage > 100 ? 'text-error' : ''">
            {{ loadoutPercentage.toFixed(0) }}%
          </span>
        </div>
      </div>

      <div class="loadout-details grid grid-4">
        <div class="loadout-stat">
          <span class="stat-value">{{ inventory.prestige || 0 }}</span>
          <span class="stat-label">Prestígio</span>
        </div>
        <div class="loadout-stat">
          <span class="stat-value">{{ inventory.patent || '—' }}</span>
          <span class="stat-label">Patente</span>
        </div>
        <div class="loadout-stat">
          <span class="stat-value">{{ inventory.creditLimit || 'none' }}</span>
          <span class="stat-label">Limite Crédito</span>
        </div>
        <div class="loadout-stat">
          <span class="stat-value">{{ items.length }}</span>
          <span class="stat-label">Itens</span>
        </div>
      </div>
    </div>

    <!-- Inventory Info Editor -->
    <div class="card" style="margin-bottom: var(--space-lg)">
      <h2 class="card-title">Configurações do Inventário</h2>
      <div class="field-grid field-grid-4">
        <div class="input-group">
          <label class="input-label">Prestígio</label>
          <input type="number" v-model.number="inventory.prestige" class="input-field" min="0" @input="saveCharacter" />
        </div>
        <div class="input-group">
          <label class="input-label">Patente</label>
          <input v-model="inventory.patent" class="input-field" @input="saveCharacter" />
        </div>
        <div class="input-group">
          <label class="input-label">Limite de Crédito</label>
          <select v-model="inventory.creditLimit" class="input-field" @change="saveCharacter">
            <option value="none">Nenhum</option>
            <option value="low">Baixo</option>
            <option value="medium">Médio</option>
            <option value="high">Alto</option>
            <option value="unlimited">Ilimitado</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Carga Máxima</label>
          <input type="number" v-model.number="inventory.loadout.maxLoadout" class="input-field" min="0" @input="saveCharacter" />
        </div>
        <div class="input-group" style="grid-column: span 4">
          <label class="input-label">Limites por Categoria</label>
          <div class="field-grid field-grid-4" style="margin-top: var(--space-sm)">
            <div class="input-group">
              <label class="input-label">Leves (1 espaço)</label>
              <input v-model="inventory.itemsLimit[0]" class="input-field" @input="saveCharacter" />
            </div>
            <div class="input-group">
              <label class="input-label">Médios (2 espaços)</label>
              <input v-model="inventory.itemsLimit[1]" class="input-field" @input="saveCharacter" />
            </div>
            <div class="input-group">
              <label class="input-label">Pesados (3 espaços)</label>
              <input v-model="inventory.itemsLimit[2]" class="input-field" @input="saveCharacter" />
            </div>
            <div class="input-group">
              <label class="input-label">Especiais (4+)</label>
              <input v-model="inventory.itemsLimit[3]" class="input-field" @input="saveCharacter" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Items List -->
    <div class="section-header">
      <h2 class="section-title">Itens ({{ items.length }})</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="addItem" :disabled="!newItem.item.trim()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar Item
        </button>
      </div>
    </div>

    <!-- New Item Form -->
    <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Novo Item</h3>
      <div class="field-grid field-grid-4">
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Nome do Item</label>
          <input v-model="newItem.item" class="input-field" placeholder="Ex: Pistola 9mm, Kit Médico, Munição 9mm (20)..." @input="saveCharacter" />
        </div>
        <div class="input-group">
          <label class="input-label">Categoria</label>
          <input v-model="newItem.category" class="input-field" placeholder="Ex: Arma, Consumível, Equipamento..." @input="saveCharacter" />
        </div>
        <div class="input-group">
          <label class="input-label">Espaços</label>
          <input type="number" v-model.number="newItem.spaces" class="input-field" min="0" max="10" @input="saveCharacter" />
        </div>
      </div>
    </div>

    <!-- Items Grid -->
    <div v-if="items.length > 0" class="items-grid grid grid-auto">
      <div
        v-for="(item, index) in items"
        :key="item.id"
        class="item-card card"
        :class="{ editing: editingItemId === item.id }"
      >
        <div class="item-card-header">
          <div class="item-card-main">
            <h4 class="item-card-name">{{ item.item }}</h4>
            <div class="item-card-meta">
              <span class="item-category">{{ item.category }}</span>
              <span class="item-spaces">{{ item.spaces }} espaço{{ item.spaces !== '1' ? 's' : '' }}</span>
            </div>
          </div>
          <div class="item-card-actions">
            <button
              v-if="editingItemId !== item.id"
              class="btn btn-ghost btn-icon btn-sm"
              @click="startEditItem(index)"
              aria-label="Editar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button
              v-else
              class="btn btn-primary btn-icon btn-sm"
              @click="saveItem(index)"
              aria-label="Salvar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              </svg>
            </button>
            <button
              v-if="editingItemId !== item.id"
              class="btn btn-ghost btn-icon btn-sm btn-danger"
              @click="removeItem(index)"
              aria-label="Remover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="editingItemId === item.id" class="item-edit-form">
          <div class="field-grid field-grid-4">
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Nome</label>
              <input v-model="item.item" class="input-field" @input="saveCharacter" />
            </div>
            <div class="input-group">
              <label class="input-label">Categoria</label>
              <input v-model="item.category" class="input-field" @input="saveCharacter" />
            </div>
            <div class="input-group">
              <label class="input-label">Espaços</label>
              <input type="number" v-model.number="item.spaces" class="input-field" min="0" max="10" @input="saveCharacter" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="17 8 12 3 7 8"></polyline>
        <line x1="12" y1="3" x2="12" y2="15"></line>
      </svg>
      <p>Nenhum item no inventário</p>
      <p class="text-sm">Preencha o formulário acima para adicionar itens</p>
    </div>
  </div>
</template>

<style scoped>
.inventory-view {
  max-width: 1000px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-xl);
  flex-wrap: wrap;
  gap: var(--space-md);
}

.page-header h1 {
  margin-bottom: var(--space-xs);
}

.loadout-card {
  margin-bottom: var(--space-lg);
}

.loadout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-lg);
}

.loadout-info h2 {
  margin-bottom: var(--space-xs);
}

.loadout-info p {
  margin: 0;
  color: var(--text-secondary);
}

.loadout-bar-container {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.loadout-bar {
  flex: 1;
  max-width: 300px;
  height: 12px;
  background: var(--bg-tertiary);
  border-radius: 6px;
  overflow: hidden;
}

.loadout-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary-light));
  border-radius: 6px;
  transition: width var(--transition-normal), background var(--transition-fast);
}

.loadout-percentage {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 1.125rem;
  min-width: 60px;
  text-align: right;
}

.loadout-details {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
}

.loadout-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.loadout-stat .stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  font-family: var(--font-mono);
  color: var(--text-primary);
}

.loadout-stat .stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: var(--space-md);
}

.item-card {
  transition: all var(--transition-normal);
}

.item-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-primary);
}

.item-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.item-card-main {
  flex: 1;
  min-width: 0;
}

.item-card-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.item-card-meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.item-category {
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.item-spaces {
  font-size: 0.75rem;
  font-weight: 600;
  font-family: var(--font-mono);
  color: var(--color-primary);
  background: rgba(163, 71, 255, 0.1);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.item-card-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.item-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .loadout-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-md);
  }

  .loadout-bar-container {
    width: 100%;
  }

  .loadout-details {
    grid-template-columns: repeat(2, 1fr);
  }

  .items-grid {
    grid-template-columns: 1fr;
  }

  .item-card-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .item-card-actions {
    align-self: flex-end;
  }
}
</style>