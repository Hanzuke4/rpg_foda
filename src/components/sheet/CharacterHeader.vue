<script setup>
import { ref } from 'vue'

const props = defineProps({
  character: Object,
  isNew: Boolean
})

defineEmits(['save', 'duplicate', 'delete', 'share', 'export', 'import', 'go-to-inventory'])

const showAvatarInput = ref(false)
const avatarUrl = ref('')

function triggerAvatarUpload() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        avatarUrl.value = event.target.result
        emit('update:character', { ...props.character, avatar: event.target.result })
        emit('save')
      }
      reader.readAsDataURL(file)
    }
  }
  input.click()
}

function removeAvatar() {
  avatarUrl.value = ''
  emit('update:character', { ...props.character, avatar: '' })
  emit('save')
}
</script>

<template>
  <header class="sheet-header card">
    <div class="header-main">
      <!-- Avatar -->
      <div class="avatar-section">
        <div
          class="avatar-large"
          :style="{ backgroundImage: character.avatar ? `url(${character.avatar})` : '' }"
          @click="triggerAvatarUpload"
          role="button"
          tabindex="0"
          @keydown.enter="triggerAvatarUpload"
          @keydown.space.prevent="triggerAvatarUpload"
          :aria-label="character.avatar ? 'Alterar avatar' : 'Adicionar avatar'"
        >
          <span v-if="!character.avatar" class="avatar-placeholder">{{ character.name?.charAt(0)?.toUpperCase() || '?' }}</span>
          <div class="avatar-overlay">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>
            </svg>
          </div>
        </div>
        <div class="avatar-actions">
          <button class="btn btn-ghost btn-sm" @click="triggerAvatarUpload">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
            {{ character.avatar ? 'Alterar' : 'Adicionar' }}
          </button>
          <button v-if="character.avatar" class="btn btn-ghost btn-sm btn-danger" @click="removeAvatar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Remover
          </button>
        </div>
      </div>

      <!-- Basic Info -->
      <div class="basic-info">
        <div class="input-group">
          <label class="input-label">Nome</label>
          <input
            type="text"
            v-model="character.name"
            class="input-field input-lg"
            placeholder="Nome do personagem"
            @input="$emit('change')"
          />
        </div>

        <div class="basic-row field-grid-4">
          <div class="input-group">
            <label class="input-label">Idade</label>
            <input type="number" v-model.number="character.age" class="input-field" min="0" @input="$emit('change')" />
          </div>
          <div class="input-group">
            <label class="input-label">Origem</label>
            <select v-model="character.origin" class="input-field" @change="$emit('change')">
              <option value="">Selecione...</option>
              <option v-for="o in ORIGINS" :key="o" :value="o">{{ o }}</option>
            </select>
          </div>
          <div class="input-group">
            <label class="input-label">Classe</label>
            <select v-model="character.class" class="input-field" @change="$emit('change')">
              <option v-for="c in CLASSES" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
          </div>
          <div class="input-group">
            <label class="input-label">NEX</label>
            <input type="number" v-model.number="character.nex" class="input-field" min="0" @input="$emit('change')" />
          </div>
        </div>

        <div class="basic-row field-grid-3">
          <div class="input-group">
            <label class="input-label">PE por Rodada</label>
            <input type="number" v-model.number="character.pePerRound" class="input-field" min="0" @input="$emit('change')" />
          </div>
          <div class="input-group">
            <label class="input-label">Deslocamento (m)</label>
            <input type="number" v-model.number="character.movementInMeters" class="input-field" min="0" @input="$emit('change')" />
          </div>
          <div class="input-group">
            <label class="input-label">&nbsp;</label>
            <div class="input-field" style="display: flex; align-items: center; justify-content: center; color: var(--text-muted);">—</div>
          </div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="quick-stats">
        <div class="stat-box">
          <span class="stat-label">PV</span>
          <div class="stat-value">
            <input type="number" v-model.number="character.health.actualHealth" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
            <span>/</span>
            <input type="number" v-model.number="character.health.maxHealth" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
          </div>
        </div>
        <div class="stat-box">
          <span class="stat-label">PE</span>
          <div class="stat-value">
            <input type="number" v-model.number="character.pePoints.actualPE" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
            <span>/</span>
            <input type="number" v-model.number="character.pePoints.maxPE" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
          </div>
        </div>
        <div class="stat-box">
          <span class="stat-label">Sanidade</span>
          <div class="stat-value">
            <input type="number" v-model.number="character.sanity.actualSanity" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
            <span>/</span>
            <input type="number" v-model.number="character.sanity.maxSanity" class="input-field stat-input" min="0" @input="$emit('change')" style="width: 60px" />
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="header-actions">
        <button class="btn btn-secondary" @click="$emit('go-to-inventory')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Inventário
        </button>
        <button class="btn btn-ghost" @click="$emit('duplicate')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          Duplicar
        </button>
        <button class="btn btn-ghost" @click="$emit('share')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          Compartilhar
        </button>
        <button class="btn btn-ghost" @click="$emit('export')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Exportar
        </button>
        <button class="btn btn-ghost" @click="$emit('import')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 8 12 3 17 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Importar
        </button>
        <button class="btn btn-danger" @click="$emit('delete')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
          Excluir
        </button>
        <button class="btn btn-primary" @click="$emit('save')">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
            <polyline points="17 21 17 13 7 13 7 21"></polyline>
            <polyline points="7 3 7 8 15 8"></polyline>
          </svg>
          Salvar
        </button>
      </div>
    </div>
  </header>
</template>

<script>
const ORIGINS = [
  'Academic', 'Agent', 'Artist', 'Athlete', 'Celebrity', 'Criminal',
  'Doctor', 'Engineer', 'Journalist', 'Lawyer', 'Military', 'Occultist',
  'Police', 'Scientist', 'Student', 'Other'
]

const CLASSES = [
  { value: 'none', label: 'Sem Classe' },
  { value: 'Combatente', label: 'Combatente' },
  { value: 'Especialista', label: 'Especialista' },
  { value: 'Ocultista', label: 'Ocultista' }
]
</script>

<style scoped>
.sheet-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  margin-bottom: var(--space-lg);
}

.header-main {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: var(--space-xl);
  align-items: start;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

.avatar-large {
  width: 120px;
  height: 120px;
  border-radius: var(--radius-lg);
  background: var(--bg-tertiary);
  background-size: cover;
  background-position: center;
  position: relative;
  cursor: pointer;
  transition: all var(--transition-normal);
  border: 3px solid var(--border-color);
}

.avatar-large:hover {
  border-color: var(--color-primary);
  transform: scale(1.02);
}

.avatar-large:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.avatar-placeholder {
  font-size: 3rem;
  font-weight: 700;
  color: var(--color-primary);
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity var(--transition-fast);
  border-radius: calc(var(--radius-lg) - 3px);
}

.avatar-large:hover .avatar-overlay {
  opacity: 1;
}

.avatar-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  width: 100%;
}

.avatar-actions .btn {
  width: 100%;
}

.basic-info {
  min-width: 0;
}

.input-lg {
  font-size: 1.125rem;
  padding: var(--space-md);
}

.basic-row {
  margin-bottom: var(--space-md);
}

.quick-stats {
  display: flex;
  gap: var(--space-md);
  padding: var(--space-md);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  margin-top: var(--space-md);
}

.stat-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.stat-label {
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.stat-value {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.stat-input {
  text-align: center;
  padding: var(--space-xs) var(--space-sm);
  font-size: 1rem;
  font-weight: 600;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .header-main {
    grid-template-columns: 1fr;
    gap: var(--space-lg);
  }

  .avatar-section {
    flex-direction: row;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .avatar-large {
    width: 80px;
    height: 80px;
  }

  .avatar-actions {
    flex-direction: row;
    flex: 1;
    min-width: 200px;
  }

  .quick-stats {
    flex-wrap: wrap;
  }

  .header-actions {
    justify-content: center;
  }
}
</style>