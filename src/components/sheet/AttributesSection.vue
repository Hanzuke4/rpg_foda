<script setup>
import { ref, computed } from 'vue'
import { ATTRIBUTES } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const editingAttribute = ref(null)

function getAttributeModifier(value) {
  const num = parseInt(value) || 0
  if (num >= 10) return `+${Math.floor((num - 10) / 2)}`
  return Math.floor((num - 11) / 2)
}

function getTotalWithModifier(base, attr) {
  // This would calculate based on class bonuses, etc.
  return parseInt(base) || 0
}
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Atributos</h2>
    </div>

    <div class="attributes-grid">
      <div
        v-for="attr in ATTRIBUTES"
        :key="attr.key"
        class="attribute-card card"
        :class="{ editing: editingAttribute === attr.key }"
      >
        <div class="attribute-header">
          <div class="attribute-info">
            <span class="attribute-name">{{ attr.label }}</span>
            <span class="attribute-short">{{ attr.short }}</span>
          </div>
          <span class="attribute-modifier" :class="{ positive: getAttributeModifier(character.attributes[attr.key]) > 0, negative: getAttributeModifier(character.attributes[attr.key]) < 0 }">
            {{ getAttributeModifier(character.attributes[attr.key]) }}
          </span>
        </div>

        <div class="attribute-value">
          <input
            v-if="editingAttribute === attr.key"
            type="number"
            v-model.number="character.attributes[attr.key]"
            class="input-field attribute-input"
            min="0"
            max="30"
            @blur="editingAttribute = null"
            @keyup.enter="editingAttribute = null"
            @input="$emit('change')"
            autofocus
          />
          <div
            v-else
            class="attribute-display"
            @click="editingAttribute = attr.key"
            role="button"
            tabindex="0"
            @keydown.enter="editingAttribute = attr.key"
            @keydown.space.prevent="editingAttribute = attr.key"
          >
            {{ character.attributes[attr.key] || 0 }}
          </div>
        </div>

        <div class="attribute-bar">
          <div
            class="attribute-fill"
            :style="{ width: `${Math.min(100, (parseInt(character.attributes[attr.key]) || 0) / 30 * 100)}%` }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Resistances & Protections -->
    <div class="section-header" style="margin-top: var(--space-xl)">
      <h3 class="section-title" style="font-size: 1rem;">Proteções e Resistências</h3>
    </div>

    <div class="field-grid field-grid-2">
      <div class="input-group">
        <label class="input-label">Defesa</label>
        <input
          type="number"
          v-model.number="character.defense"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">Esquiva</label>
        <input
          type="number"
          v-model.number="character.dodge"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">Red. Dano (Bloqueio)</label>
        <input
          type="number"
          v-model.number="character.blockReductionDamage"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
    </div>

    <!-- Protections List -->
    <div class="section-header" style="margin-top: var(--space-lg)">
      <div class="section-actions">
        <button class="btn btn-secondary btn-sm" @click="addProtection">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar Proteção
        </button>
      </div>
    </div>

    <div class="list-items">
      <div v-for="(protection, index) in character.protections" :key="index" class="list-item-inline">
        <input
          type="text"
          v-model="character.protections[index]"
          class="input-field flex-1"
          placeholder="Ex: Fogo, Frio, Veneno..."
          @input="$emit('change')"
        />
        <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removeProtection(index)" aria-label="Remover">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div v-if="character.protections.length === 0" class="empty-state-inline">
        Nenhuma proteção adicionada
      </div>
    </div>

    <!-- Resistances List -->
    <div class="section-header" style="margin-top: var(--space-lg)">
      <div class="section-actions">
        <button class="btn btn-secondary btn-sm" @click="addResistance">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar Resistência
        </button>
      </div>
    </div>

    <div class="list-items">
      <div v-for="(resistance, index) in character.resistances" :key="index" class="list-item-inline">
        <input
          type="text"
          v-model="character.resistances[index]"
          class="input-field flex-1"
          placeholder="Ex: Dano Psíquico, Sangramento..."
          @input="$emit('change')"
        />
        <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removeResistance(index)" aria-label="Remover">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div v-if="character.resistances.length === 0" class="empty-state-inline">
        Nenhuma resistência adicionada
      </div>
    </div>
  </div>
</template>

<script>
function addProtection() {
  if (!props.character.protections) props.character.protections = []
  props.character.protections.push('')
  emit('change')
}

function removeProtection(index) {
  props.character.protections.splice(index, 1)
  emit('change')
}

function addResistance() {
  if (!props.character.resistances) props.character.resistances = []
  props.character.resistances.push('')
  emit('change')
}

function removeResistance(index) {
  props.character.resistances.splice(index, 1)
  emit('change')
}
</script>

<style scoped>
.attributes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.attribute-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: var(--space-md);
}

.attribute-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: var(--space-sm);
}

.attribute-info {
  display: flex;
  flex-direction: column;
}

.attribute-name {
  font-weight: 600;
  font-size: 0.875rem;
}

.attribute-short {
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.attribute-modifier {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 700;
}

.attribute-modifier.positive { color: var(--color-success); }
.attribute-modifier.negative { color: var(--color-error); }

.attribute-value {
  width: 100%;
  margin-bottom: var(--space-sm);
}

.attribute-input {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 700;
  font-family: var(--font-mono);
  padding: var(--space-sm);
}

.attribute-display {
  font-size: 2.5rem;
  font-weight: 700;
  font-family: var(--font-mono);
  color: var(--color-primary);
  cursor: pointer;
  padding: var(--space-sm);
  border-radius: var(--radius-md);
  transition: background var(--transition-fast);
}

.attribute-display:hover {
  background: var(--bg-hover);
}

.attribute-bar {
  width: 100%;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;
}

.attribute-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary-light));
  border-radius: 3px;
  transition: width var(--transition-normal);
}

/* List items inline */
.list-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.list-item-inline {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.empty-state-inline {
  padding: var(--space-md);
  text-align: center;
  color: var(--text-muted);
  font-size: 0.875rem;
}

@media (max-width: 640px) {
  .attributes-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .attribute-card {
    padding: var(--space-sm);
  }

  .attribute-display {
    font-size: 1.5rem;
  }
}
</style>