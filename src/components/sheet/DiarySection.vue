<script setup>
import { ref } from 'vue'
import { createEmptyPersonality, createEmptyObjective, createEmptyPage } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])

const activeDiaryTab = ref('personality')
const newPersonality = ref({ ...createEmptyPersonality() })
const newObjective = ref({ ...createEmptyObjective() })
const newPage = ref({ ...createEmptyPage() })
const editingPersonalityId = ref(null)
const editingObjectiveId = ref(null)
const editingPageId = ref(null)

function addPersonality() {
  if (!newPersonality.value.personality.trim()) return
  if (!props.character.diary.personality) props.character.diary.personality = []
  props.character.diary.personality.push({ ...newPersonality.value, id: crypto.randomUUID() })
  newPersonality.value = { ...createEmptyPersonality() }
  emit('change')
}

function removePersonality(index) {
  props.character.diary.personality.splice(index, 1)
  emit('change')
}

function addObjective() {
  if (!newObjective.value.title.trim()) return
  if (!props.character.diary.objectives) props.character.diary.objectives = []
  props.character.diary.objectives.push({ ...newObjective.value, id: crypto.randomUUID() })
  newObjective.value = { ...createEmptyObjective() }
  emit('change')
}

function removeObjective(index) {
  props.character.diary.objectives.splice(index, 1)
  emit('change')
}

function addPage() {
  if (!newPage.value.title.trim()) return
  if (!props.character.diary.pages) props.character.diary.pages = []
  props.character.diary.pages.push({ ...newPage.value, id: crypto.randomUUID() })
  newPage.value = { ...createEmptyPage() }
  emit('change')
}

function removePage(index) {
  props.character.diary.pages.splice(index, 1)
  emit('change')
}

function addNoteToPage(pageIndex) {
  if (!props.character.diary.pages[pageIndex].notes) {
    props.character.diary.pages[pageIndex].notes = []
  }
  props.character.diary.pages[pageIndex].notes.push({ id: crypto.randomUUID(), title: '', info: '' })
  emit('change')
}

function removeNoteFromPage(pageIndex, noteIndex) {
  props.character.diary.pages[pageIndex].notes.splice(noteIndex, 1)
  emit('change')
}
</script>

<template>
  <div class="sheet-section">
    <!-- Diary Tabs -->
    <div class="diary-tabs" role="tablist">
      <button
        v-for="tab in diaryTabs"
        :key="tab.id"
        class="diary-tab"
        :class="{ active: activeDiaryTab === tab.id }"
        @click="activeDiaryTab = tab.id"
        role="tab"
      >
        {{ tab.icon }} {{ tab.label }}
      </button>
    </div>

    <!-- Personality -->
    <div v-show="activeDiaryTab === 'personality'" class="diary-panel" role="tabpanel">
      <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
        <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Nova Característica de Personalidade</h3>
        <div class="input-group">
          <label class="input-label">Descrição</label>
          <input v-model="newPersonality.personality" class="input-field" placeholder="Ex: Corajoso, Impulsivo, Leal..." @input="$emit('change')" />
        </div>
        <button class="btn btn-primary btn-sm mt-sm" @click="addPersonality" :disabled="!newPersonality.personality.trim()">
          Adicionar
        </button>
      </div>

      <div class="list-items">
        <div v-for="(p, index) in character.diary.personality" :key="p.id" class="list-item-inline">
          <input
            v-model="character.diary.personality[index].personality"
            class="input-field flex-1"
            @input="$emit('change')"
          />
          <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removePersonality(index)" aria-label="Remover">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div v-if="character.diary.personality.length === 0" class="empty-state-inline">
          Nenhuma característica adicionada
        </div>
      </div>
    </div>

    <!-- History -->
    <div v-show="activeDiaryTab === 'history'" class="diary-panel" role="tabpanel">
      <div class="card">
        <div class="section-header">
          <h3 class="section-title" style="font-size: 1rem;">Histórico do Personagem</h3>
        </div>
        <textarea
          v-model="character.diary.history"
          class="input-field"
          rows="15"
          placeholder="Escreva a história, background e eventos importantes do seu personagem..."
          @input="$emit('change')"
        ></textarea>
      </div>
    </div>

    <!-- Objectives -->
    <div v-show="activeDiaryTab === 'objectives'" class="diary-panel" role="tabpanel">
      <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
        <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Novo Objetivo</h3>
        <div class="field-grid field-grid-2">
          <div class="input-group">
            <label class="input-label">Título</label>
            <input v-model="newObjective.title" class="input-field" placeholder="Ex: Encontrar o artefato perdido" @input="$emit('change')" />
          </div>
          <div class="input-group">
            <label class="input-label">Rotação da Imagem (graus)</label>
            <input type="number" v-model.number="newObjective.rotation" class="input-field" min="0" max="360" @input="$emit('change')" />
          </div>
          <div class="input-group" style="grid-column: span 2">
            <label class="input-label">Informações</label>
            <textarea v-model="newObjective.info" class="input-field" rows="3" placeholder="Detalhes sobre o objetivo..." @input="$emit('change')"></textarea>
          </div>
        </div>
        <button class="btn btn-primary btn-sm mt-sm" @click="addObjective" :disabled="!newObjective.title.trim()">
          Adicionar
        </button>
      </div>

      <div class="objectives-list">
        <div v-for="(obj, index) in character.diary.objectives" :key="obj.id" class="objective-card card">
          <div class="objective-header">
            <h4 class="objective-title">{{ obj.title }}</h4>
            <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removeObjective(index)" aria-label="Remover">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <p v-if="obj.info" class="objective-info">{{ obj.info }}</p>
          <div v-if="obj.image" class="objective-image">
            <img :src="obj.image" :style="{ transform: `rotate(${obj.rotation}deg)` }" alt="" />
          </div>
        </div>
        <div v-if="character.diary.objectives.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <p>Nenhum objetivo definido</p>
        </div>
      </div>
    </div>

    <!-- Pages / Notes -->
    <div v-show="activeDiaryTab === 'pages'" class="diary-panel" role="tabpanel">
      <div class="card" style="margin-bottom: var(--space-lg); padding: var(--space-md)">
        <h3 style="margin-bottom: var(--space-md); font-size: 1rem;">Nova Página / Anotação</h3>
        <div class="input-group">
          <label class="input-label">Título</label>
          <input v-model="newPage.title" class="input-field" placeholder="Ex: Sessão 1, Investigação, Contatos..." @input="$emit('change')" />
        </div>
        <button class="btn btn-primary btn-sm mt-sm" @click="addPage" :disabled="!newPage.title.trim()">
          Criar Página
        </button>
      </div>

      <div class="pages-list">
        <div v-for="(page, pIndex) in character.diary.pages" :key="page.id" class="page-card card">
          <div class="page-header">
            <h4 class="page-title">{{ page.title }}</h4>
            <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removePage(pIndex)" aria-label="Remover página">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="notes-list">
            <div v-for="(note, nIndex) in page.notes" :key="note.id" class="note-item">
              <div class="field-grid field-grid-2">
                <div class="input-group">
                  <label class="input-label">Título da Nota</label>
                  <input v-model="page.notes[nIndex].title" class="input-field" @input="$emit('change')" />
                </div>
                <div class="input-group">
                  <label class="input-label">Conteúdo</label>
                  <textarea v-model="page.notes[nIndex].info" class="input-field" rows="2" @input="$emit('change')"></textarea>
                </div>
              </div>
              <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="removeNoteFromPage(pIndex, nIndex)" aria-label="Remover nota" style="align-self: flex-end">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <button class="btn btn-secondary btn-sm" @click="addNoteToPage(pIndex)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Adicionar Nota
            </button>
          </div>
        </div>

        <div v-if="character.diary.pages.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <p>Nenhuma página criada</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const diaryTabs = [
  { id: 'personality', label: 'Personalidade', icon: '🎭' },
  { id: 'history', label: 'Histórico', icon: '📜' },
  { id: 'objectives', label: 'Objetivos', icon: '🎯' },
  { id: 'pages', label: 'Anotações', icon: '📄' }
]
</script>

<style scoped>
.diary-tabs {
  display: flex;
  gap: var(--space-xs);
  margin-bottom: var(--space-lg);
  border-bottom: 1px solid var(--border-color);
  padding-bottom: var(--space-sm);
}

.diary-tab {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: transparent;
  border: none;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.diary-tab:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.diary-tab.active {
  background: var(--color-primary);
  color: var(--text-on-primary);
}

.diary-panel {
  animation: fadeIn var(--transition-fast);
}

.diary-panel[hidden] {
  display: none;
}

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

.objectives-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.objective-card {
  padding: var(--space-md);
}

.objective-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-sm);
}

.objective-title {
  font-size: 1rem;
  font-weight: 600;
}

.objective-info {
  color: var(--text-secondary);
  margin: 0;
}

.objective-image {
  margin-top: var(--space-md);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.objective-image img {
  max-width: 100%;
  height: auto;
  display: block;
}

.pages-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.page-card {
  padding: var(--space-md);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-md);
  padding-bottom: var(--space-sm);
  border-bottom: 1px solid var(--border-color);
}

.page-title {
  font-size: 1rem;
  font-weight: 600;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.note-item {
  padding: var(--space-md);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

@media (max-width: 640px) {
  .diary-tabs {
    overflow-x: auto;
    padding-bottom: var(--space-sm);
  }

  .diary-tab {
    white-space: nowrap;
  }
}
</style>