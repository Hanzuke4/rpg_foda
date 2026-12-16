<script setup>
import { ref, computed } from 'vue'
import { CREDIT_LIMITS, createEmptyItem } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const newItem = ref({ ...createEmptyItem() })
const editingItemId = ref(null)

function addItem() {
  if (!newItem.value.item.trim()) return
  if (!props.character.inventory.items) props.character.inventory.items = []
  props.character.inventory.items.push({ ...newItem.value, id: crypto.randomUUID() })
  newItem.value = { ...createEmptyItem() }
  emit('change')
}

function removeItem(index) {
  props.character.inventory.items.splice(index, 1)
  emit('change')
}

function startEditItem(index) {
  editingItemId.value = props.character.inventory.items[index].id
}

function saveItem(index) {
  editingItemId.value = null
  emit('change')
}

const totalSpaces = computed(() => {
  return props.character.inventory.items.reduce((sum, item) => sum + (parseInt(item.spaces) || 0), 0)
})

const maxLoadout = computed(() => parseInt(props.character.inventory.loadout.maxLoadout) || 0)

const loadoutPercentage = computed(() => {
  if (maxLoadout.value === 0) return 0
  return Math.min(100, (totalSpaces.value / maxLoadout.value) * 100)
})
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Inventário</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="$emit('go-to-inventory')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Gerenciar Inventário Completo
        </button>
      </div>
    </div>

    <!-- Inventory Info -->
    <div class="card" style="margin-bottom: var(--space-lg)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Informações do Inventário</h3>
      <div class="field-grid field-grid-4">
        <div class="input-group">
          <label class="input-label">Prestígio</label>
          <input type="number" v-model.number="character.inventory.prestige" class="input-field" min="0" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Patente</label>
          <input v-model="character.inventory.patent" class="input-field" placeholder="Ex: Agente, Veterano..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Limite de Crédito</label>
          <select v-model="character.inventory.creditLimit" class="input-field" @change="$emit('change')">
            <option v-for="c in CREDIT_LIMITS" :key="c.value" :value="c.value">{{ c.label }}</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Carga Máxima</label>
          <input type="number" v-model.number="character.inventory.loadout.maxLoadout" class="input-field" min="0" @input="$emit('change')" />
        </div>
        <div class="input-group" style="grid-column: span 4">
          <label class="input-label">Limites de Itens por Categoria</label>
          <div class="field-grid field-grid-4" style="margin-top: var(--space-sm)">
            <div class="input-group">
              <label class="input-label">Leves (1 espaço)</label>
              <input v-model="character.inventory.itemsLimit[0]" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Médios (2 espaços)</label>
              <input v-model="character.inventory.itemsLimit[1]" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Pesados (3 espaços)</label>
              <input v-model="character.inventory.itemsLimit[2]" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Especiais (4+ espaços)</label>
              <input v-model="character.inventory.itemsLimit[3]" class="input-field" @input="$emit('change')" />
            </div>
          </div>
        </div>
      </div>

      <!-- Loadout Bar -->
      <div style="margin-top: var(--space-lg)">
        <div style="display: flex; justify-content: space-between; margin-bottom: var(--space-xs)">
          <span class="text-sm"><strong>Carga Atual:</strong> {{ totalSpaces }} / {{ maxLoadout }} espaços</span>
          <span class="text-sm" :class="loadoutPercentage > 100 ? 'text-error' : ''">{{ loadoutPercentage.toFixed(0) }}%</span>
        </div>
        <div class="attribute-bar" style="height: 10px">
          <div
            class="attribute-fill"
            :style="{ width: `${loadoutPercentage}%`, background: loadoutPercentage > 100 ? 'var(--color-error)' : '' }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Items List -->
    <div class="section-header" style="margin-top: var(--space-lg)">
      <h3 class="section-title" style="font-size: 1rem;">Itens</h3>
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
          <input v-model="newItem.item" class="input-field" placeholder="Ex: Pistola, Kit Médico, Munição..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Categoria</label>
          <input v-model="newItem.category" class="input-field" placeholder="Ex: Arma, Consumível, Equipamento..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Espaços</label>
          <input type="number" v-model.number="newItem.spaces" class="input-field" min="0" max="10" @input="$emit('change')" />
        </div>
      </div>
    </div>

    <div v-if="character.inventory.items && character.inventory.items.length > 0" class="items-list">
      <div
        v-for="(item, index) in character.inventory.items"
        :key="item.id"
        class="item-card card"
        :class="{ editing: editingItemId === item.id }"
      >
        <div class="item-header">
          <div class="item-main">
            <div class="item-title-row">
              <h4 class="item-name">{{ item.item }}</h4>
              <span class="item-category">{{ item.category }}</span>
              <span class="item-spaces">{{ item.spaces }} espaço{{ item.spaces !== '1' ? 's' : '' }}</span>
            </div>
          </div>
          <div class="item-actions">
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
              <input v-model="item.item" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Categoria</label>
              <input v-model="item.category" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Espaços</label>
              <input type="number" v-model.number="item.spaces" class="input-field" min="0" max="10" @input="$emit('change')" />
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
.item-card {
  margin-bottom: var(--space-md);
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

.item-main {
  flex: 1;
  min-width: 0;
}

.item-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.item-name {
  font-size: 1rem;
  font-weight: 600;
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

.item-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.item-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 640px) {
  .item-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .item-actions {
    align-self: flex-end;
  }
}
</style>