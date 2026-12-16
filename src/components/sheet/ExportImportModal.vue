<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  character: Object,
  showExport: Boolean,
  showImport: Boolean
})

defineEmits(['update:showExport', 'update:showImport', 'export', 'import'])

const exportFormat = ref('rpgpedia')
const importFormat = ref('rpgpedia')
const importFile = ref(null)
importJSON = ref('')

const exportData = ref('')

watch(() => props.showExport, (val) => {
  if (val && props.character) {
    generateExport()
  }
})

watch(() => props.character, () => {
  if (props.showExport && props.character) {
    generateExport()
  }
}, { deep: true })

function generateExport() {
  if (!props.character) return

  if (exportFormat.value === 'rpgpedia') {
    // Simple RPGpedia export
    const data = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      source: 'C.R.I.S. Ordem Paranormal',
      name: props.character.name,
      age: props.character.age,
      origin: props.character.origin,
      class: props.character.class,
      nex: props.character.nex,
      attributes: props.character.attributes,
      movement: props.character.movementInMeters,
      pePerRound: props.character.pePerRound,
      health: props.character.health,
      pe: props.character.pePoints,
      sanity: props.character.sanity,
      defense: props.character.defense,
      dodge: props.character.dodge,
      blockReduction: props.character.blockReductionDamage,
      protections: props.character.protections,
      resistances: props.character.resistances,
      expertise: props.character.expertise.map(e => ({
        name: e.name,
        level: e.trainedLevel,
        attribute: e.principalAttribute,
        special: e.special,
        kit: e.kit,
        weightPenalty: e.weightPenalty,
        onlyWithExpertise: e.onlyWithExpertise,
        notes: e.others
      })),
      attacks: props.character.attacks.map(a => ({
        name: a.name,
        test: a.rollTest,
        damage: a.damage,
        type: a.dicesOrTotal,
        multiplier: a.multiplier,
        critical: a.critical,
        range: a.range,
        special: a.especial
      })),
      skills: props.character.skills.map(s => ({
        name: s.name,
        page: s.page,
        description: s.description,
        cost: s.cost
      })),
      rituals: props.character.rituals.map(r => ({
        name: r.name,
        type: r.type,
        level: r.level,
        execution: r.execution,
        range: r.range,
        target: r.target,
        duration: r.duration,
        resistance: r.resistance,
        description: r.description.principal,
        studied: r.studied,
        truly: r.truly
      })),
      inventory: {
        prestige: props.character.inventory.prestige,
        patent: props.character.inventory.patent,
        creditLimit: props.character.inventory.creditLimit,
        loadout: props.character.inventory.loadout,
        items: props.character.inventory.items.map(i => ({
          name: i.item,
          category: i.category,
          spaces: i.spaces
        }))
      },
      diary: {
        personality: props.character.diary.personality.map(p => p.personality),
        history: props.character.diary.history,
        objectives: props.character.diary.objectives.map(o => ({
          title: o.title,
          info: o.info
        })),
        pages: props.character.diary.pages.map(p => ({
          title: p.title,
          notes: p.notes
        }))
      }
    }
    exportData.value = JSON.stringify(data, null, 2)
  } else {
    // Full backup
    const data = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      character: props.character
    }
    exportData.value = JSON.stringify(data, null, 2)
  }
}

function downloadExport() {
  const filename = `${props.character?.name || 'ficha'}-${exportFormat.value === 'rpgpedia' ? 'rpgpedia' : 'backup'}.json`
  const blob = new Blob([exportData.value], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function copyExport() {
  navigator.clipboard.writeText(exportData.value)
  emit('export', exportFormat.value)
}

function handleImportFile(event) {
  const file = event.target.files[0]
  if (file) {
    importFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      importJSON.value = e.target.result
    }
    reader.readAsText(file)
  }
}

function doImport() {
  let data
  try {
    data = JSON.parse(importJSON.value || '')
  } catch (e) {
    alert('JSON inválido')
    return
  }

  emit('import', data, importFormat.value)
  closeImport()
}

function closeExport() {
  emit('update:showExport', false)
  exportData.value = ''
}

function closeImport() {
  emit('update:showImport', false)
  importFile.value = null
  importJSON.value = ''
  importFormat.value = 'rpgpedia'
}
</script>

<template>
  <!-- Export Modal -->
  <div v-if="props.showExport" class="dialog-overlay" @click.self="closeExport">
    <div class="dialog dialog-wide" role="dialog" aria-modal="true" aria-labelledby="export-dialog-title">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3 id="export-dialog-title">Exportar Ficha</h3>
          <button class="btn btn-ghost btn-icon" @click="closeExport" aria-label="Fechar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <p class="text-muted mb-md">Escolha o formato e baixe o arquivo JSON</p>

        <div class="input-group mb-md">
          <label class="input-label">Formato de Exportação</label>
          <select v-model="exportFormat" class="input-field" @change="generateExport">
            <option value="rpgpedia">RPGpedia (Otimizado para importação no RPGpedia)</option>
            <option value="full">Backup Completo (Todos os dados internos)</option>
          </select>
        </div>

        <div class="input-group mb-md">
          <label class="input-label">Pré-visualização (JSON)</label>
          <textarea
            class="input-field"
            :value="exportData"
            readonly
            rows="15"
            style="font-family: var(--font-mono); font-size: 0.75rem;"
          ></textarea>
        </div>

        <div class="dialog-actions">
          <button class="btn btn-secondary" @click="closeExport">Cancelar</button>
          <button class="btn btn-secondary" @click="copyExport">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            Copiar JSON
          </button>
          <button class="btn btn-primary" @click="downloadExport">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Baixar Arquivo
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Import Modal -->
  <div v-if="props.showImport" class="dialog-overlay" @click.self="closeImport">
    <div class="dialog dialog-wide" role="dialog" aria-modal="true" aria-labelledby="import-dialog-title">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3 id="import-dialog-title">Importar Ficha</h3>
          <button class="btn btn-ghost btn-icon" @click="closeImport" aria-label="Fechar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <p class="text-muted mb-md">Importe uma ficha de um arquivo JSON ou cole o JSON diretamente</p>

        <div class="input-group mb-md">
          <label class="input-label">Formato de Importação</label>
          <select v-model="importFormat" class="input-field">
            <option value="rpgpedia">RPGpedia / Formato Padrão</option>
            <option value="full">Backup Completo C.R.I.S.</option>
          </select>
        </div>

      <div class="input-group mb-md">
        <label class="input-label">Arquivo JSON</label>
        <label class="btn btn-secondary" style="cursor: pointer; width: 100%; justify-content: flex-start;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 8 12 3 17 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Selecionar Arquivo
          <input type="file" accept=".json" @change="handleImportFile" class="sr-only" />
        </label>
        <p class="text-sm text-muted mt-xs">Ou cole o JSON abaixo</p>
      </div>

      <div class="input-group mb-md">
        <label class="input-label">JSON para Importar</label>
        <textarea
          v-model="importJSON"
          class="input-field"
          rows="15"
          placeholder="Cole o JSON da ficha aqui..."
          style="font-family: var(--font-mono); font-size: 0.75rem;"
        ></textarea>
      </div>

      <div class="dialog-actions">
        <button class="btn btn-secondary" @click="closeImport">Cancelar</button>
        <button class="btn btn-primary" @click="doImport" :disabled="!importJSON.trim()">
          Importar Ficha
        </button>
      </div>
    </div>
  </div>
</div>
</template>

<style scoped>
.dialog-wide {
  max-width: 800px;
  width: 95vw;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-lg);
}

.dialog-content .mb-md {
  margin-bottom: var(--space-md);
}

.dialog-content .mt-xs {
  margin-top: var(--space-xs);
}

.text-sm {
  font-size: 0.8125rem;
}

/* Dialog Overlay */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-md);
  z-index: 1000;
  animation: fadeIn var(--transition-fast);
}

.dialog {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  max-width: 480px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp var(--transition-normal);
}

.dialog-wide {
  max-width: 800px;
  width: 95vw;
}

.dialog-content {
  padding: var(--space-xl);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-lg);
}

.dialog-content .mb-md {
  margin-bottom: var(--space-md);
}

.dialog-content .mt-xs {
  margin-top: var(--space-xs);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  padding-top: var(--space-md);
  border-top: 1px solid var(--border-color);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.text-sm {
  font-size: 0.8125rem;
}
</style>