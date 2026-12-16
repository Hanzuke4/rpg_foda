<script setup>
import { ref, computed } from 'vue'
import { useCharacterStore } from '@/stores/character'
import { useToast } from '@/composables/useToast'

const store = useCharacterStore()
const { success, error } = useToast()

const settings = computed(() => store.settings)

const newTheme = ref(settings.value.theme)
const newAutoSave = ref(settings.value.autoSave)
const newLanguage = ref(settings.value.language)

function saveSettings() {
  store.updateSettings({
    theme: newTheme.value,
    autoSave: newAutoSave.value,
    language: newLanguage.value
  })
  document.documentElement.setAttribute('data-theme', newTheme.value)
  success('Configurações salvas!')
}

function exportAllData() {
  store.downloadAllCharactersFile()
  success('Backup completo baixado!')
}

async function importData(event) {
  const file = event.target.files[0]
  if (!file) return

  try {
    await store.importFromFile(file)
    success('Dados importados com sucesso!')
  } catch (e) {
    error('Erro ao importar. Verifique o arquivo.')
  }
  event.target.value = ''
}

function clearAllData() {
  if (confirm('ATENÇÃO: Isso apagará TODAS as fichas permanentemente. Tem certeza?')) {
    if (confirm('Esta ação NÃO pode ser desfeita. Confirma?')) {
      localStorage.clear()
      store.loadFromStorage()
      success('Todos os dados foram limpos')
    }
  }
}
</script>

<template>
  <div class="settings-view">
    <div class="page-header">
      <h1>Configurações</h1>
      <p class="text-muted">Gerencie suas preferências e dados</p>
    </div>

    <div class="settings-grid grid grid-2">
      <!-- Appearance -->
      <div class="card settings-card">
        <h2 class="card-title">Aparência</h2>

        <div class="input-group">
          <label class="input-label">Tema</label>
          <select v-model="newTheme" class="input-field" @change="saveSettings">
            <option value="dark">Escuro (Padrão)</option>
            <option value="light">Claro</option>
          </select>
        </div>

        <div class="input-group">
          <label class="input-label">Idioma</label>
          <select v-model="newLanguage" class="input-field" @change="saveSettings">
            <option value="pt-BR">Português (Brasil)</option>
            <option value="en-US">English</option>
          </select>
        </div>
      </div>

      <!-- Behavior -->
      <div class="card settings-card">
        <h2 class="card-title">Comportamento</h2>

        <div class="checkbox-group" style="margin-bottom: var(--space-md)">
          <input type="checkbox" v-model="newAutoSave" id="auto-save" @change="saveSettings" />
          <label for="auto-save">Salvamento Automático</label>
        </div>
        <p class="text-sm text-muted">Salva alterações automaticamente ao editar fichas</p>
      </div>

      <!-- Data Management -->
      <div class="card settings-card" style="grid-column: span 2">
        <h2 class="card-title">Gerenciamento de Dados</h2>

        <div class="data-actions">
          <div class="data-action">
            <div class="data-action-info">
              <h3>Exportar Backup Completo</h3>
              <p class="text-muted">Baixa um arquivo JSON com todas as fichas, IDs e metadados para restauração total</p>
            </div>
            <button class="btn btn-primary" @click="exportAllData">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              Baixar Backup
            </button>
          </div>

          <div class="data-action">
            <div class="data-action-info">
              <h3>Importar Backup</h3>
              <p class="text-muted">Restaura fichas a partir de um arquivo de backup JSON exportado anteriormente</p>
            </div>
            <label class="btn btn-secondary" style="cursor: pointer;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 8 12 3 17 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              Selecionar Arquivo
              <input type="file" accept=".json" @change="importData" class="sr-only" />
            </label>
          </div>

          <div class="data-action danger">
            <div class="data-action-info">
              <h3>Limpar Todos os Dados</h3>
              <p class="text-muted text-error"><strong>PERIGOSO:</strong> Apaga permanentemente todas as fichas e configurações. Não pode ser desfeito.</p>
            </div>
            <button class="btn btn-danger" @click="clearAllData">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              Limpar Tudo
            </button>
          </div>
        </div>
      </div>

      <!-- About -->
      <div class="card settings-card" style="grid-column: span 2">
        <h2 class="card-title">Sobre</h2>

        <div class="about-info">
          <div class="about-item">
            <strong>C.R.I.S. Ordem Paranormal v2.0</strong>
            <p>Fichas digitais para Ordem Paranormal RPG com exportação para RPGpedia</p>
          </div>

          <div class="about-item">
            <strong>Funcionalidades:</strong>
            <ul class="feature-list">
              <li>Editor completo de fichas (Atributos, Perícias, Rituais, Combate, Inventário, Diário)</li>
              <li>Exportação para formato RPGpedia (JSON otimizado)</li>
              <li>Importação de arquivos JSON e links compartilhados</li>
              <li>Backup e restauração completos</li>
              <li>Armazenamento local (IndexedDB + localStorage)</li>
              <li>Tema escuro/claro</li>
              <li>Compartilhamento via link</li>
            </ul>
          </div>

          <div class="about-item">
            <strong>Tecnologias:</strong>
            <p>Vue 3, Pinia, Vite, Firebase (opcional), IndexedDB</p>
          </div>

          <div class="about-item">
            <strong>Baseado em:</strong>
            <p>Sistema Ordem Paranormal (Jambô Editora) - Fichas comunitárias C.R.I.S.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-view {
  max-width: 900px;
  margin: 0 auto;
}

.settings-card {
  padding: var(--space-lg);
}

.card-title {
  margin-bottom: var(--space-lg);
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--border-color);
}

.data-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.data-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-md);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  flex-wrap: wrap;
}

.data-action.danger {
  border: 1px solid var(--color-error);
  background: rgba(244, 67, 54, 0.05);
}

.data-action-info h3 {
  margin-bottom: var(--space-xs);
  font-size: 1rem;
}

.data-action-info p {
  margin: 0;
  font-size: 0.875rem;
}

.about-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.about-item p {
  margin: var(--space-xs) 0 0;
}

.feature-list {
  margin: var(--space-sm) 0 0;
  padding-left: var(--space-lg);
}

.feature-list li {
  margin-bottom: var(--space-xs);
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }

  .data-action {
    flex-direction: column;
    align-items: flex-start;
  }

  .data-action .btn {
    width: 100%;
  }
}
</style>