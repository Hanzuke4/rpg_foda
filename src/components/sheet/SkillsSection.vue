<script setup>
import { ref } from 'vue'
import { createEmptySkill } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const editingSkillId = ref(null)
const newSkill = ref({ ...createEmptySkill() })

function addSkill() {
  if (!newSkill.value.name.trim()) return
  if (!props.character.skills) props.character.skills = []
  props.character.skills.push({ ...newSkill.value, id: crypto.randomUUID() })
  newSkill.value = { ...createEmptySkill() }
  emit('change')
}

function removeSkill(index) {
  props.character.skills.splice(index, 1)
  emit('change')
}

function startEditSkill(index) {
  editingSkillId.value = props.character.skills[index].id
}

function saveSkill(index) {
  editingSkillId.value = null
  emit('change')
}
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Habilidades Especiais</h2>
      <div class="section-actions">
        <button class="btn btn-primary btn-sm" @click="addSkill" :disabled="!newSkill.name.trim()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Adicionar
        </button>
      </div>
    </div>

    <!-- New Skill Form -->
    <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
      <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Nova Habilidade</h3>
      <div class="field-grid field-grid-2">
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Nome</label>
          <input v-model="newSkill.name" class="input-field" placeholder="Ex: Visão Noturna, Resistência a Venenos..." @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Página</label>
          <input v-model="newSkill.page" class="input-field" placeholder="Ex: Livro Básico p. 45" @input="$emit('change')" />
        </div>
        <div class="input-group">
          <label class="input-label">Custo</label>
          <input v-model="newSkill.cost" class="input-field" placeholder="Ex: 2 PE, 1 Ação" @input="$emit('change')" />
        </div>
        <div class="input-group" style="grid-column: span 2">
          <label class="input-label">Descrição</label>
          <textarea v-model="newSkill.description" class="input-field" rows="3" placeholder="Descreva o efeito da habilidade..." @input="$emit('change')"></textarea>
        </div>
      </div>
    </div>

    <!-- Skills List -->
    <div v-if="character.skills && character.skills.length > 0" class="skills-list">
      <div
        v-for="(skill, index) in character.skills"
        :key="skill.id"
        class="skill-card card"
        :class="{ editing: editingSkillId === skill.id }"
      >
        <div class="skill-header">
          <div class="skill-main">
            <h4 class="skill-name">{{ skill.name }}</h4>
            <div class="skill-meta">
              <span v-if="skill.page" class="detail-badge"><strong>Página:</strong> {{ skill.page }}</span>
              <span v-if="skill.cost" class="detail-badge"><strong>Custo:</strong> {{ skill.cost }}</span>
            </div>
            <p v-if="skill.description" class="skill-description">{{ skill.description }}</p>
          </div>
          <div class="skill-actions">
            <button
              v-if="editingSkillId !== skill.id"
              class="btn btn-ghost btn-icon btn-sm"
              @click="startEditSkill(index)"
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
              @click="saveSkill(index)"
              aria-label="Salvar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              </svg>
            </button>
            <button
              v-if="editingSkillId !== skill.id"
              class="btn btn-ghost btn-icon btn-sm btn-danger"
              @click="removeSkill(index)"
              aria-label="Remover"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="editingSkillId === skill.id" class="skill-edit-form">
          <div class="field-grid field-grid-2">
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Nome</label>
              <input v-model="skill.name" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Página</label>
              <input v-model="skill.page" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group">
              <label class="input-label">Custo</label>
              <input v-model="skill.cost" class="input-field" @input="$emit('change')" />
            </div>
            <div class="input-group" style="grid-column: span 2">
              <label class="input-label">Descrição</label>
              <textarea v-model="skill.description" class="input-field" rows="3" @input="$emit('change')"></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
      </svg>
      <p>Nenhuma habilidade adicionada</p>
      <p class="text-sm">Preencha o formulário acima para criar sua primeira habilidade</p>
    </div>
  </div>
</template>

<style scoped>
.skill-card {
  margin-bottom: var(--space-md);
}

.skill-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.skill-main {
  flex: 1;
  min-width: 0;
}

.skill-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: var(--space-xs);
}

.skill-meta {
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

.skill-description {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.6;
}

.skill-actions {
  display: flex;
  gap: var(--space-xs);
  flex-shrink: 0;
}

.skill-edit-form {
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 640px) {
  .skill-header {
    flex-direction: column;
  }

  .skill-actions {
    align-self: flex-end;
  }
}
</style>