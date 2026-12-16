<script setup>
import { ref } from 'vue'
import { ATTRIBUTES, EXPERTISE_LEVELS, createEmptyExpertise } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const editingExpertiseId = ref(null)
const newExpertise = ref({ ...createEmptyExpertise() })

function addExpertise() {
  if (!newExpertise.value.name.trim()) return
  if (!props.character.expertise) props.character.expertise = []
  props.character.expertise.push({ ...newExpertise.value, id: crypto.randomUUID() })
  newExpertise.value = { ...createEmptyExpertise() }
  emit('change')
}

function removeExpertise(index) {
  props.character.expertise.splice(index, 1)
  emit('change')
}

function startEditExpertise(index) {
  editingExpertiseId.value = props.character.expertise[index].id
}

function cancelEditExpertise() {
  editingExpertiseId.value = null
}

function saveExpertise(index) {
  editingExpertiseId.value = null
  emit('change')
}

function getAttributeLabel(key) {
  const attr = ATTRIBUTES.find(a => a.key === key)
  return attr ? `${attr.short} - ${attr.label}` : key
}
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Perícias</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="addExpertise" :disabled="!newExpertise.name.trim()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar
        </button>
      </div>
    </div>

    <!-- New Expertise Form -->
    <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Nova Perícia</h3>
      <div class="field-grid field-grid-4">
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Nome</label>
          <input v-model="newExpertise.name" class="input-field" placeholder="Ex: Acrobacia, Luta, Investigação..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Nível</label>
          <select v-model="newExpertise.trainedLevel" class="input-field" @change="$emit('change')">
            <option v-for="l in EXPERTISE_LEVELS" :key="l.value" :value="l.value">{{ l.label }}</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Atributo Principal</label>
          <select v-model="newExpertise.principalAttribute" class="input-field" @change="$emit('change')">
            <option v-for="a in ATTRIBUTES" :key="a.key" :value="a.key">{{ a.short }} - {{ a.label }}</option>
          </select>
        </div>
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Outros / Observações</label>
          <input v-model="newExpertise.others" class="input-field" placeholder="Notas adicionais..." @input="$emit('change')" />
        </div>
        <div class="checkbox-group" style="grid-column: span 1">
          <input type="checkbox" v-model="newExpertise.weightPenalty" id="new-weight" @change="$emit('change')" />
          <label for="new-weight">Pen. Peso</label>
        </div>
        <div class="checkbox-group" style="grid-column: span 1">
          <input type="checkbox" v-model="newExpertise.onlyWithExpertise" id="new-only" @change="$emit('change')" />
          <label for="new-only">Só com Perícia</label>
        </div>
        <div class="checkbox-group" style="grid-column: span 1">
          <input type="checkbox" v-model="newExpertise.special" id="new-special" @change="$emit('change')" />
          <label for="new-special">Especial</label>
        </div>
        <div class="checkbox-group" style="grid-column: span 1">
          <input type="checkbox" v-model="newExpertise.kit" id="new-kit" @change="$emit('change')" />
          <label for="new-kit">Kit</label>
        </div>
      </div>
    </div>

    <!-- Expertise List -->
    <div v-if="character.expertise && character.expertise.length > 0" class="expertise-list">
      <div
        v-for="(exp, index) in character.expertise"
        :key="exp.id"
        class="expertise-card card"
        :class="{ editing: editingExpertiseId === exp.id }"
      >
        <div class="expertise-header">
          <div class="expertise-main">
            <div class="expertise-title-row">
              <h4 class="expertise-name">{{ exp.name }}</h4>
              <span class="expertise-level" :data-level="exp.trainedLevel">{{ getLevelLabel(exp.trainedLevel) }}</span>
            </div>
            <div class="expertise-details">
              <span class="detail-badge"><strong>Atributo:</strong> {{ getAttributeLabel(exp.principalAttribute) }}</span>
              <span v-if="exp.others" class="detail-badge">{{ exp.others }}</span>
              <div class="expertise-flags">
                <span v-if="exp.weightPenalty" class="flag flag-warning">Pen. Peso</span>
                <span v-if="exp.onlyWithExpertise" class="flag flag-info">Só com Perícia</span>
                <span v-if="exp.special" class="flag flag-primary">Especial</span>
                <span v-if="exp.kit" class="flag flag-secondary">Kit</span>
              </div>
            </div>
          </div>
          <div class="expertise-actions">
            <button
              v-if="editingExpertiseId !== exp.id"
              class="btn btn-ghost btn-icon btn-sm"
              @click="startEditExpertise(index)"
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
              @click="saveExpertise(index)"
              aria-label="Salvar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              </svg>
            </button>
            <button
              v-if="editingExpertiseId !== exp.id"
              class="btn btn-ghost btn-icon btn-sm btn-danger"
              @click="removeExpertise(index)"
              aria-label="Remover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="editingExpertiseId === exp.id" class="expertise-edit-form">
          <div class="field-grid field-grid-4">
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Nome</label>
              <input v-model="exp.name" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Nível</label>
              <select v-model="exp.trainedLevel" class="input-field" @change="$emit('change')">
                <option v-for="l in EXPERTISE_LEVELS" :key="l.value" :value="l.value">{{ l.label }}</option>
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Atributo Principal</label>
              <select v-model="exp.principalAttribute" class="input-field" @change="$emit('change')">
                <option v-for="a in ATTRIBUTES" :key="a.key" :value="a.key">{{ a.short }} - {{ a.label }}</option>
              </select>
            </div>
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Outros / Observações</label>
              <input v-model="exp.others" class="input-field" @input="$emit('change')" />
            </div>
            <div class="checkbox-group" style="grid-column: span 1">
              <input type="checkbox" v-model="exp.weightPenalty" :id="`weight-${exp.id}`" @change="$emit('change')" />
              <label :for="`weight-${exp.id}`">Pen. Peso</label>
            </div>
            <div class="checkbox-group" style="grid-column: span 1">
              <input type="checkbox" v-model="exp.onlyWithExpertise" :id="`only-${exp.id}`" @change="$emit('change')" />
              <label :for="`only-${exp.id}`">Só com Perícia</label>
            </div>
            <div class="checkbox-group" style="grid-column: span 1">
              <input type="checkbox" v-model="exp.special" :id="`special-${exp.id}`" @change="$emit('change')" />
              <label :for="`special-${exp.id}`">Especial</label>
            </div>
            <div class="checkbox-group" style="grid-column: span 1">
              <input type="checkbox" v-model="exp.kit" :id="`kit-${exp.id}`" @change="$emit('change')" />
              <label :for="`kit-${exp.id}`">Kit</label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
      <p>Nenhuma perícia adicionada</p>
      <p class="text-sm">Preencha o formulário acima para criar sua primeira perícia</p>
    </div>
  </div>
</template>

<script>
function getLevelLabel(value) {
  const levels = {
    'none': 'Nenhum',
    'Treinado': 'Treinado',
    'Veterano': 'Veterano',
    'Expert': 'Expert'
  }
  return levels[value] || value
}
</script>

<style scoped>
.expertise-card {
  margin-bottom: var(--space-md);
}

.expertise-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.expertise-main {
  flex: 1;
  min-width: 0;
}

.expertise-title-row {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-xs);
}

.expertise-name {
  font-size: 1rem;
  font-weight: 600;
}

.expertise-level {
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.expertise-level[data-level="none"] { background: var(--bg-tertiary); color: var(--text-muted); }
.expertise-level[data-level="Treinado"] { background: rgba(33, 150, 243, 0.15); color: #2196F3; }
.expertise-level[data-level="Veterano"] { background: rgba(255, 152, 0, 0.15); color: #FF9800; }
.expertise-level[data-level="Expert"] { background: rgba(76, 175, 80, 0.15); color: #4CAF50; }

.expertise-details {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  align-items: center;
}

.detail-badge {
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.expertise-flags {
  display: flex;
  gap: var(--space-xs);
  flex-wrap: wrap;
}

.flag {
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.flag-warning { background: rgba(255, 152, 0, 0.15); color: #FF9800; }
.flag-info { background: rgba(33, 150, 243, 0.15); color: #2196F3; }
.flag-primary { background: rgba(163, 71, 255, 0.15); color: var(--color-primary); }
.flag-secondary { background: rgba(255, 215, 0, 0.15); color: var(--color-secondary-dark); }

.expertise-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.expertise-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 640px) {
  .expertise-header {
    flex-direction: column;
  }

  .expertise-actions {
    align-self: flex-end;
  }
}
</style>