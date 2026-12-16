<script setup>
import { ref } from 'vue'
import { createEmptyAttack } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const editingAttackId = ref(null)
const newAttack = ref({ ...createEmptyAttack() })

function addAttack() {
  if (!newAttack.value.name.trim()) return
  if (!props.character.attacks) props.character.attacks = []
  props.character.attacks.push({ ...newAttack.value, id: crypto.randomUUID() })
  newAttack.value = { ...createEmptyAttack() }
  emit('change')
}

function removeAttack(index) {
  props.character.attacks.splice(index, 1)
  emit('change')
}

function startEditAttack(index) {
  editingAttackId.value = props.character.attacks[index].id
}

function cancelEditAttack() {
  editingAttackId.value = null
}

function saveAttack(index) {
  editingAttackId.value = null
  emit('change')
}
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Ataques</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="addAttack" :disabled="!newAttack.name.trim()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar
        </button>
      </div>
    </div>

    <!-- New Attack Form -->
    <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Novo Ataque</h3>
      <div class="field-grid field-grid-2">
        <div class="input-group">
          <label class="input-label">Nome</label>
          <input v-model="newAttack.name" class="input-field" placeholder="Ex: Espada Longa" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Teste (Dados)</label>
          <input v-model="newAttack.rollTest.dice" class="input-field" placeholder="Ex: 2d6+3" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Dano (Dados)</label>
          <input v-model="newAttack.damage.dice" class="input-field" placeholder="Ex: 1d10+4" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Tipo</label>
          <select v-model="newAttack.dicesOrTotal" class="input-field" @change="$emit('change')">
            <option value="dice">Dados</option>
            <option value="total">Total</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Multiplicador Crítico</label>
          <select v-model="newAttack.multiplier" class="input-field" @change="$emit('change')">
            <option value="2">x2</option>
            <option value="3">x3</option>
            <option value="4">x4</option>
          </select>
        </div>
        <div class="input-group">
          <label class="input-label">Crítico</label>
          <input v-model="newAttack.critical" class="input-field" placeholder="Ex: 19-20" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Alcance</label>
          <input v-model="newAttack.range" class="input-field" placeholder="Ex: Corpo a corpo / 30m" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Especial</label>
          <input v-model="newAttack.especial" class="input-field" placeholder="Ex: Perfuração, Recarga..." @input="$emit('change')" />
        </div>
      </div>
    </div>

    <!-- Attacks List -->
    <div v-if="character.attacks && character.attacks.length > 0" class="attacks-list">
      <div
        v-for="(attack, index) in character.attacks"
        :key="attack.id"
        class="attack-card card"
        :class="{ editing: editingAttackId === attack.id }"
      >
        <div class="attack-header">
          <div class="attack-main">
            <h4 class="attack-name">{{ attack.name }}</h4>
            <div class="attack-stats">
              <span class="stat-badge"><strong>Teste:</strong> {{ attack.rollTest.dice || '-' }}</span>
              <span class="stat-badge"><strong>Dano:</strong> {{ attack.damage.dice || '-' }}</span>
              <span class="stat-badge"><strong>Crítico:</strong> x{{ attack.multiplier }} ({{ attack.critical || '-' }})</span>
              <span class="stat-badge"><strong>Alcance:</strong> {{ attack.range || '-' }}</span>
            </div>
          </div>
          <div class="attack-actions">
            <button
              v-if="editingAttackId !== attack.id"
              class="btn btn-ghost btn-icon btn-sm"
              @click="startEditAttack(index)"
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
              @click="saveAttack(index)"
              aria-label="Salvar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
            </button>
            <button
              v-if="editingAttackId !== attack.id"
              class="btn btn-ghost btn-icon btn-sm btn-danger"
              @click="removeAttack(index)"
              aria-label="Remover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="editingAttackId === attack.id" class="attack-edit-form">
          <div class="field-grid field-grid-2">
            <div class="input-group">
              <label class="input-label">Nome</label>
              <input v-model="attack.name" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Teste (Dados)</label>
              <input v-model="attack.rollTest.dice" class="input-field" placeholder="Ex: 2d6+3" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Dano (Dados)</label>
              <input v-model="attack.damage.dice" class="input-field" placeholder="Ex: 1d10+4" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Tipo</label>
              <select v-model="attack.dicesOrTotal" class="input-field" @change="$emit('change')">
                <option value="dice">Dados</option>
                <option value="total">Total</option>
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Multiplicador</label>
              <select v-model="attack.multiplier" class="input-field" @change="$emit('change')">
                <option value="2">x2</option>
                <option value="3">x3</option>
                <option value="4">x4</option>
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">Crítico</label>
              <input v-model="attack.critical" class="input-field" placeholder="Ex: 19-20" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Alcance</label>
              <input v-model="attack.range" class="input-field" placeholder="Ex: Corpo a corpo / 30m" @input="$emit('change')" />
            </div>
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Especial</label>
              <input v-model="attack.especial" class="input-field" placeholder="Ex: Perfuração, Recarga..." @input="$emit('change')" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <polyline points="23 4 23 10 17 10"></polyline>
        <path d="M14.7 17.3a10.5 10.5 0 0 1-7.6-7.6l10.4-10.4a10.5 10.5 0 0 1 7.6 7.6"></path>
        <line x1="12" y1="20" x2="12" y2="20.01"></line>
      </svg>
      <p>Nenhum ataque adicionado</p>
      <p class="text-sm">Preencha o formulário acima para criar seu primeiro ataque</p>
    </div>
  </div>
</template>

<style scoped>
.attack-card {
  margin-bottom: var(--space-md);
}

.attack-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.attack-main {
  flex: 1;
  min-width: 0;
}

.attack-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: var(--space-sm);
}

.attack-stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.stat-badge {
  font-size: 0.75rem;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

.attack-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.attack-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 640px) {
  .attack-header {
    flex-direction: column;
  }

  .attack-actions {
    align-self: flex-end;
  }
}
</style>