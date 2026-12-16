<script setup>
import { ref } from 'vue'
import { RITUAL_TYPES, RITUAL_LEVELS, createEmptyRitual } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const editingRitualId = ref(null)
const newRitual = ref({ ...createEmptyRitual() })

function addRitual() {
  if (!newRitual.value.name.trim()) return
  if (!props.character.rituals) props.character.rituals = []
  props.character.rituals.push({ ...newRitual.value, id: crypto.randomUUID() })
  newRitual.value = { ...createEmptyRitual() }
  emit('change')
}

function removeRitual(index) {
  props.character.rituals.splice(index, 1)
  emit('change')
}

function startEditRitual(index) {
  editingRitualId.value = props.character.rituals[index].id
}

function saveRitual(index) {
  editingRitualId.value = null
  emit('change')
}

function getRitualTypeLabel(value) {
  const types = {
    'none': 'Nenhum',
    'death': 'Morte',
    'knowledge': 'Conhecimento',
    'blood': 'Sangue',
    'energy': 'Energia',
    'fear': 'Medo'
  }
  return types[value] || value
}
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Rituais</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="addRitual" :disabled="!newRitual.name.trim()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar
        </button>
      </div>
    </div>

    <!-- New Ritual Form -->
    <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Novo Ritual</h3>
      <div class="field-grid field-grid-4">
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Nome</label>
          <input v-model="newRitual.name" class="input-field" placeholder="Ex: Invocação Sombria, Cura Mística..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Tipo</label>
          <select v-model="newRitual.type" class="input-field" @change="$emit('change')">
            <option v-for="t in RITUAL_TYPES" :key="t.value" :value="t.value">{{ t.label }}</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Círculo</label>
          <select v-model="newRitual.level" class="input-field" @change="$emit('change')">
            <option v-for="l in RITUAL_LEVELS" :key="l" :value="l">{{ l }}º Círculo</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Execução</label>
          <input v-model="newRitual.execution" class="input-field" placeholder="Ex: 1 ação, 1 minuto..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Alcance</label>
          <input v-model="newRitual.range" class="input-field" placeholder="Ex: Toque, 30m..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Alvo</label>
          <input v-model="newRitual.target" class="input-field" placeholder="Ex: 1 criatura, Área 5m..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Duração</label>
          <input v-model="newRitual.duration" class="input-field" placeholder="Ex: Instantânea, 1 hora..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Resistência</label>
          <input v-model="newRitual.resistance" class="input-field" placeholder="Ex: Vigor CD 15..." @input="$emit('change')" />
        </div>
        <div class="input-group" style="grid-column: span 4">
          <label class="input-label">Descrição Principal</label>
          <textarea v-model="newRitual.description.principal" class="input-field" rows="3" placeholder="Descreva o efeito principal do ritual..." @input="$emit('change')"></textarea>
        </div>
      </div>

      <!-- Studied & Truly -->
      <div class="field-grid field-grid-2" style="margin-top: var(--space-lg); padding-top: var(--space-lg); border-top: 1px solid var(--border-color)">
        <fieldset class="ritual-option">
          <legend class="option-legend">
            <label class="checkbox-group">
              <input type="checkbox" v-model="newRitual.studied.isActive" @change="$emit('change')" />
              <span>Estudado</span>
            </label>
          </legend>
          <div class="input-group" v-show="newRitual.studied.isActive">
            <label class="input-label">Custo Adicional</label>
            <input v-model="newRitual.studied.additionalCost" class="input-field" placeholder="Ex: +2 PE" @input="$emit('change')" />
          </div>
          <div class="input-group" v-show="newRitual.studied.isActive">
            <label class="input-label">Efeito Adicional</label>
            <input v-model="newRitual.studied.additionalEffect" class="input-field" placeholder="Descreva o efeito..." @input="$emit('change')" />
          </div>
        </fieldset>

        <fieldset class="ritual-option">
          <legend class="option-legend">
            <label class="checkbox-group">
              <input type="checkbox" v-model="newRitual.truly.isActive" @change="$emit('change')" />
              <span>Verdadeiramente</span>
            </label>
          </legend>
          <div class="input-group" v-show="newRitual.truly.isActive">
            <label class="input-label">Custo Adicional</label>
            <input v-model="newRitual.truly.additionalCost" class="input-field" placeholder="Ex: +4 PE, 1 PV" @input="$emit('change')" />
          </div>
          <div class="input-group" v-show="newRitual.truly.isActive">
            <label class="input-label">Efeito Adicional</label>
            <input v-model="newRitual.truly.additionalEffect" class="input-field" placeholder="Descreva o efeito..." @input="$emit('change')" />
          </div>
        </fieldset>
      </div>
    </div>

    <!-- Rituals List -->
    <div v-if="character.rituals && character.rituals.length > 0" class="rituals-list">
      <div
        v-for="(ritual, index) in character.rituals"
        :key="ritual.id"
        class="ritual-card card"
        :class="{ editing: editingRitualId === ritual.id }"
      >
        <div class="ritual-header">
          <div class="ritual-main">
            <div class="ritual-title-row">
              <h4 class="ritual-name">{{ ritual.name }}</h4>
              <span class="ritual-type" :data-type="ritual.type">{{ getRitualTypeLabel(ritual.type) }}</span>
              <span class="ritual-level">{{ ritual.level }}º Círculo</span>
            </div>
            <div class="ritual-details">
              <span class="detail-badge"><strong>Execução:</strong> {{ ritual.execution }}</span>
              <span class="detail-badge"><strong>Alcance:</strong> {{ ritual.range }}</span>
              <span class="detail-badge"><strong>Alvo:</strong> {{ ritual.target }}</span>
              <span class="detail-badge"><strong>Duração:</strong> {{ ritual.duration }}</span>
              <span class="detail-badge"><strong>Resistência:</strong> {{ ritual.resistance }}</span>
            </div>
            <p v-if="ritual.description.principal" class="ritual-description">{{ ritual.description.principal }}</p>
            <div v-if="ritual.studied.isActive" class="ritual-option-badge">
              <strong>Estudado:</strong> {{ ritual.studied.additionalEffect }} ({{ ritual.studied.additionalCost }})
            </div>
            <div v-if="ritual.truly.isActive" class="ritual-option-badge">
              <strong>Verdadeiramente:</strong> {{ ritual.truly.additionalEffect }} ({{ ritual.truly.additionalCost }})
            </div>
          </div>
          <div class="ritual-actions">
            <button
              v-if="editingRitualId !== ritual.id"
              class="btn btn-ghost btn-icon btn-sm"
              @click="startEditRitual(index)"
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
              @click="saveRitual(index)"
              aria-label="Salvar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              </svg>
            </button>
            <button
              v-if="editingRitualId !== ritual.id"
              class="btn btn-ghost btn-icon btn-sm btn-danger"
              @click="removeRitual(index)"
              aria-label="Remover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="editingRitualId === ritual.id" class="ritual-edit-form">
          <div class="field-grid field-grid-4">
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Nome</label>
              <input v-model="ritual.name" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Tipo</label>
              <select v-model="ritual.type" class="input-field" @change="$emit('change')">
                <option v-for="t in RITUAL_TYPES" :key="t.value" :value="t.value">{{ t.label }}</option>
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Círculo</label>
              <select v-model="ritual.level" class="input-field" @change="$emit('change')">
                <option v-for="l in RITUAL_LEVELS" :key="l" :value="l">{{ l }}º Círculo</option>
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Execução</label>
              <input v-model="ritual.execution" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Alcance</label>
              <input v-model="ritual.range" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Alvo</label>
              <input v-model="ritual.target" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Duração</label>
              <input v-model="ritual.duration" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Resistência</label>
              <input v-model="ritual.resistance" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group" style="grid-column: span 4">
              <label class="input-label">Descrição Principal</label>
              <textarea v-model="ritual.description.principal" class="input-field" rows="3" @input="$emit('change')"></textarea>
            </div>
          </div>

          <!-- Studied & Truly in edit mode -->
          <div class="field-grid field-grid-2" style="margin-top: var(--space-lg); padding-top: var(--space-lg); border-top: 1px solid var(--border-color)">
            <fieldset class="ritual-option">
              <legend class="option-legend">
                <label class="checkbox-group">
                  <input type="checkbox" v-model="ritual.studied.isActive" @change="$emit('change')" />
                  <span>Estudado</span>
                </label>
              </legend>
              <div class="input-group" v-show="ritual.studied.isActive">
                <label class="input-label">Custo Adicional</label>
                <input v-model="ritual.studied.additionalCost" class="input-field" @input="$emit('change')" />
              </div>
              <div class="input-group" v-show="ritual.studied.isActive">
                <label class="input-label">Efeito Adicional</label>
                <input v-model="ritual.studied.additionalEffect" class="input-field" @input="$emit('change')" />
              </div>
            </fieldset>

            <fieldset class="ritual-option">
              <legend class="option-legend">
                <label class="checkbox-group">
                  <input type="checkbox" v-model="ritual.truly.isActive" @change="$emit('change')" />
                  <span>Verdadeiramente</span>
                </label>
              </legend>
              <div class="input-group" v-show="ritual.truly.isActive">
                <label class="input-label">Custo Adicional</label>
                <input v-model="ritual.truly.additionalCost" class="input-field" @input="$emit('change')" />
              </div>
              <div class="input-group" v-show="ritual.truly.isActive">
                <label class="input-label">Efeito Adicional</label>
                <input v-model="ritual.truly.additionalEffect" class="input-field" @input="$emit('change')" />
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 6v6l4 2"></path>
      </svg>
      <p>Nenhum ritual adicionado</p>
      <p class="text-sm">Preencha o formulário acima para criar seu primeiro ritual</p>
    </div>
  </div>
</template>

<style scoped>
.ritual-card {
  margin-bottom: var(--space-md);
}

.ritual-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.ritual-main {
  flex: 1;
  min-width: 0;
}

.ritual-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
  margin-bottom: var(--space-xs);
}

.ritual-name {
  font-size: 1rem;
  font-weight: 600;
}

.ritual-type {
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: rgba(163, 71, 255, 0.15);
  color: var(--color-primary);
}

.ritual-type[data-type="death"] { background: rgba(244, 67, 54, 0.15); color: #F44336; }
.ritual-type[data-type="knowledge"] { background: rgba(33, 150, 243, 0.15); color: #2196F3; }
.ritual-type[data-type="blood"] { background: rgba(255, 87, 34, 0.15); color: #FF5722; }
.ritual-type[data-type="energy"] { background: rgba(255, 215, 0, 0.15); color: var(--color-secondary-dark); }
.ritual-type[data-type="fear"] { background: rgba(156, 39, 176, 0.15); color: #9C27B0; }

.ritual-level {
  font-size: 0.625rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.ritual-details {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.detail-badge {
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.ritual-description {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: var(--space-sm) 0;
  line-height: 1.6;
}

.ritual-option-badge {
  font-size: 0.8125rem;
  color: var(--color-primary);
  background: rgba(163, 71, 255, 0.1);
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-sm);
  margin-top: var(--space-xs);
}

.ritual-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.ritual-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

.ritual-option {
  border: none;
  padding: 0;
  margin: 0;
}

.option-legend {
  margin-bottom: var(--space-sm);
}

.option-legend label {
  cursor: pointer;
}

@media (max-width: 640px) {
  .ritual-header {
    flex-direction: column;
  }

  .ritual-actions {
    align-self: flex-end;
  }
}
</style>