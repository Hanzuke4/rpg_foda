<script setup>
import { useCharacterStore } from '@/stores/character'
import { useToast } from '@/composables/useToast'
import { onMounted } from 'vue'

const store = useCharacterStore()
const { success, error } = useToast()

const showExportAllDialog = ref(false)
const exportFormat = ref('rpgpedia')

function handleExportAll() {
  if (store.characters.length === 0) {
    error('Nenhuma ficha para exportar')
    return
  }

  if (exportFormat.value === 'rpgpedia') {
    const data = store.exportAllCharacters('rpgpedia')
    downloadJSON(data, `cris-rpgpedia-export-${new Date().toISOString().split('T')[0]}.json`)
    success(`${store.characters.length} ficha(s) exportada(s) para RPGpedia`)
  } else {
    store.downloadAllCharactersFile()
    success('Backup completo baixado')
  }
  closeExportDialog()
}

function closeExportDialog() {
  showExportAllDialog.value = false
  exportFormat.value = 'rpgpedia'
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

function handleImportFile(event) {
  const file = event.target.files[0]
  if (!file) return

  store.importFromFile(file).then(() => {
    success('Ficha importada com sucesso!')
    event.target.value = ''
  }).catch(() => {
    error('Erro ao importar. Verifique se o arquivo é um JSON válido.')
    event.target.value = ''
  })
}

onMounted(() => {
  // Check for import from URL
  if (window.location.hash.startsWith('#import=')) {
    const imported = store.importFromShareLink(window.location.hash)
    if (imported) {
      success('Ficha importada do link compartilhado!')
    }
    window.history.replaceState({}, document.title, window.location.pathname)
  }
})
</script>

<template>
  <div class="character-list-view">
    <div class="page-header">
      <div>
        <h1>Fichas de Personagem</h1>
        <p class="text-muted">Gerencie suas fichas de Ordem Paranormal</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="showExportAllDialog = true" :disabled="store.characters.length === 0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Exportar Todas
        </button>
        <router-link to="/character/new" class="btn btn-primary">
          <span class="btn-icon">+</span>
          Nova Ficha
        </router-link>
      </div>
    </div>

    <div class="stats-grid grid grid-4">
      <div class="card stat-card">
        <div class="stat-icon" style="color: var(--color-primary)">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        </div>
        <div class="stat-info">
          <p class="stat-value">{{ store.characters.length }}</p>
          <p class="stat-label">Fichas Totais</p>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-icon" style="color: #F44336">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
          </svg>
        </div>
        <div class="stat-info">
          <p class="stat-value">{{ store.characters.filter(c => c.class === 'Combatente').length }}</p>
          <p class="stat-label">Combatentes</p>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-icon" style="color: #2196F3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
          </svg>
        </div>
        <div class="stat-info">
          <p class="stat-value">{{ store.characters.filter(c => c.class === 'Especialista').length }}</p>
          <p class="stat-label">Especialistas</p>
        </div>
      </div>

      <div class="card stat-card">
        <div class="stat-icon" style="color: var(--color-primary)">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="22"></line>
          </svg>
        </div>
        <div class="stat-info">
          <p class="stat-value">{{ store.characters.filter(c => c.class === 'Ocultista').length }}</p>
          <p class="stat-label">Ocultistas</p>
        </div>
      </div>
    </div>

    <div class="characters-grid grid grid-auto">
      <div v-for="character in store.sortedCharacters" :key="character.id" class="character-card card">
        <div class="character-card-header">
          <div class="character-avatar-large" :style="{ backgroundImage: character.avatar ? `url(${character.avatar})` : '' }">
            <span v-if="!character.avatar" class="avatar-placeholder">{{ character.name?.charAt(0)?.toUpperCase() || '?' }}</span>
          </div>
          <div class="character-card-info">
            <h3 class="character-card-name">{{ character.name || 'Sem nome' }}</h3>
            <div class="character-card-meta">
              <span class="character-class" :data-class="character.class">{{ getClassLabel(character.class) }}</span>
              <span class="character-origin">{{ character.origin }}</span>
            </div>
          </div>
        </div>

        <div class="character-card-stats">
          <div class="stat-mini">
            <span class="stat-mini-label">NEX</span>
            <span class="stat-mini-value">{{ character.nex }}</span>
          </div>
          <div class="stat-mini">
            <span class="stat-mini-label">PV</span>
            <span class="stat-mini-value">{{ character.health.actualHealth }}/{{ character.health.maxHealth }}</span>
          </div>
          <div class="stat-mini">
            <span class="stat-mini-label">PE</span>
            <span class="stat-mini-value">{{ character.pePoints.actualPE }}/{{ character.pePoints.maxPE }}</span>
          </div>
          <div class="stat-mini">
            <span class="stat-mini-label">Sanidade</span>
            <span class="stat-mini-value">{{ character.sanity.actualSanity }}/{{ character.sanity.maxSanity }}</span>
          </div>
        </div>

        <div class="character-card-actions">
          <router-link :to="`/character/${character.id}`" class="btn btn-primary btn-sm" style="flex: 1">
            Editar
          </router-link>
          <button class="btn btn-ghost btn-icon btn-sm" @click="duplicateCharacter(character.id)" aria-label="Duplicar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
          <button class="btn btn-ghost btn-icon btn-sm" @click="store.downloadCharacterFile(character.id)" aria-label="Exportar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
          </button>
          <button class="btn btn-ghost btn-icon btn-sm btn-danger" @click="confirmDelete(character.id)" aria-label="Excluir">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Add new card -->
      <router-link to="/character/new" class="character-card card character-card-add">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <h3>Nova Ficha</h3>
        <p class="text-muted">Criar novo personagem</p>
      </router-link>
    </div>

    <!-- Export All Dialog -->
    <div v-if="showExportAllDialog" class="dialog-overlay" @click.self="closeExportDialog">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="export-dialog-title">
        <div class="dialog-content">
          <h3 id="export-dialog-title">Exportar Todas as Fichas</h3>
          <p class="text-muted">Escolha o formato de exportação</p>

          <div class="input-group">
            <label class="input-label">Formato</label>
            <select v-model="exportFormat" class="input-field">
              <option value="rpgpedia">RPGpedia (JSON otimizado)</option>
              <option value="full">Backup Completo (JSON com todos os dados)</option>
            </select>
          </div>

          <p class="text-muted text-sm mt-sm">
            <strong>RPGpedia:</strong> Formato otimizado para importação no RPGpedia, contém apenas dados essenciais da ficha.
          </p>
          <p class="text-muted text-sm">
            <strong>Backup Completo:</strong> Inclui todos os metadados, IDs internos e histórico para restauração total.
          </p>

          <div class="dialog-actions">
            <button class="btn btn-secondary" @click="closeExportDialog">Cancelar</button>
            <button class="btn btn-primary" @click="handleExportAll">Exportar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Import File Input (hidden) -->
    <input type="file" id="import-file" accept=".json" @change="handleImportFile" class="sr-only" />
  </div>
</template>

<script>
function getClassLabel(value) {
  const classes = {
    'none': 'Sem Classe',
    'Combatente': 'Combatente',
    'Especialista': 'Especialista',
    'Ocultista': 'Ocultista'
  }
  return classes[value] || value
}

function confirmDelete(id) {
  if (confirm('Tem certeza que deseja excluir esta ficha?')) {
    store.deleteCharacter(id)
  }
}
</script>

<style scoped>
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

.header-actions {
  display: flex;
  gap: var(--space-sm);
}

.stats-grid {
  margin-bottom: var(--space-xl);
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.stat-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(163, 71, 255, 0.1);
  border-radius: var(--radius-md);
}

.stat-icon[style*="#F44336"] { background: rgba(244, 67, 54, 0.1); }
.stat-icon[style*="#2196F3"] { background: rgba(33, 150, 243, 0.1); }

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  font-family: var(--font-serif);
  line-height: 1;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.character-card {
  display: flex;
  flex-direction: column;
  transition: all var(--transition-normal);
}

.character-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-primary);
}

.character-card-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.character-avatar-large {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  background: var(--bg-tertiary);
  background-size: cover;
  background-position: center;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.character-card-info {
  flex: 1;
  min-width: 0;
}

.character-card-name {
  font-size: 1rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.character-card-meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-top: var(--space-xs);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.character-card-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-sm);
  padding: var(--space-md);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-md);
}

.stat-mini {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.stat-mini-label {
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.stat-mini-value {
  font-size: 0.875rem;
  font-weight: 600;
  font-family: var(--font-mono);
  color: var(--text-primary);
}

.character-card-actions {
  display: flex;
  gap: var(--space-sm);
}

.character-card-add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-xl);
  border: 2px dashed var(--border-color);
  color: var(--text-muted);
  text-decoration: none;
  transition: all var(--transition-normal);
}

.character-card-add:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
  background: rgba(163, 71, 255, 0.05);
}

.character-card-add svg {
  margin-bottom: var(--space-md);
  opacity: 0.5;
}

.character-card-add h3 {
  margin-bottom: var(--space-xs);
  color: var(--text-primary);
}

/* Responsive */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .character-card-stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .character-card-actions {
    flex-wrap: wrap;
  }

  .character-card-actions .btn-primary {
    flex: 1 1 100%;
  }
}
</style>