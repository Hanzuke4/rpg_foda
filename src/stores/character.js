import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { createEmptyCharacter, exportToRPGpedia, importFromRPGpedia } from '@/models/character'

const STORAGE_KEY = 'cris_characters'
const SETTINGS_KEY = 'cris_settings'

export const useCharacterStore = defineStore('character', () => {
  const characters = ref([])
  const currentCharacterId = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  // Settings
  const settings = ref({
    autoSave: true,
    theme: 'dark',
    language: 'pt-BR',
    firebaseEnabled: false,
    firebaseConfig: null
  })

  // Computed
  const currentCharacter = computed(() => {
    if (!currentCharacterId.value) return null
    return characters.value.find(c => c.id === currentCharacterId.value) || null
  })

  const sortedCharacters = computed(() => {
    return [...characters.value].sort((a, b) =>
      new Date(b.updatedAt) - new Date(a.updatedAt)
    )
  })

  // Load from localStorage
  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const storedSettings = localStorage.getItem(SETTINGS_KEY)

      if (stored) {
        characters.value = JSON.parse(stored)
      }
      if (storedSettings) {
        settings.value = { ...settings.value, ...JSON.parse(storedSettings) }
      }

      // Set current character to most recent
      if (characters.value.length > 0 && !currentCharacterId.value) {
        currentCharacterId.value = characters.value[0].id
      }
    } catch (e) {
      console.error('Failed to load from storage:', e)
      error.value = 'Erro ao carregar dados salvos'
    }
  }

  // Save to localStorage
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(characters.value))
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings.value))
    } catch (e) {
      console.error('Failed to save to storage:', e)
      error.value = 'Erro ao salvar dados'
    }
  }

  // Character CRUD
  function createCharacter() {
    const character = createEmptyCharacter()
    characters.value.unshift(character)
    currentCharacterId.value = character.id
    saveToStorage()
    return character
  }

  function duplicateCharacter(id) {
    const source = characters.value.find(c => c.id === id)
    if (!source) return null

    const copy = {
      ...source,
      id: crypto.randomUUID(),
      name: `${source.name} (Cópia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    characters.value.unshift(copy)
    currentCharacterId.value = copy.id
    saveToStorage()
    return copy
  }

  function updateCharacter(id, updates) {
    const index = characters.value.findIndex(c => c.id === id)
    if (index !== -1) {
      characters.value[index] = {
        ...characters.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      }
      if (settings.value.autoSave) {
        saveToStorage()
      }
      return characters.value[index]
    }
    return null
  }

  function deleteCharacter(id) {
    const index = characters.value.findIndex(c => c.id === id)
    if (index !== -1) {
      characters.value.splice(index, 1)
      if (currentCharacterId.value === id) {
        currentCharacterId.value = characters.value[0]?.id || null
      }
      saveToStorage()
      return true
    }
    return false
  }

  function setCurrentCharacter(id) {
    currentCharacterId.value = id
  }

  // Export/Import
  function exportCharacter(id, format = 'rpgpedia') {
    const character = characters.value.find(c => c.id === id)
    if (!character) return null

    if (format === 'rpgpedia') {
      return exportToRPGpedia(character)
    }

    // Full backup format
    return {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      character
    }
  }

  function exportAllCharacters(format = 'rpgpedia') {
    if (format === 'rpgpedia') {
      return characters.value.map(c => exportToRPGpedia(c))
    }
    return {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      characters: characters.value
    }
  }

  function importCharacter(data, format = 'rpgpedia') {
    let character

    if (format === 'rpgpedia') {
      character = importFromRPGpedia(data)
    } else if (data.character) {
      // Full backup format
      character = { ...data.character, id: crypto.randomUUID(), updatedAt: new Date().toISOString() }
    } else {
      // Assume it's a character object
      character = { ...data, id: crypto.randomUUID(), updatedAt: new Date().toISOString() }
    }

    characters.value.unshift(character)
    currentCharacterId.value = character.id
    saveToStorage()
    return character
  }

  function importMultipleCharacters(data, format = 'rpgpedia') {
    let imported = []

    if (format === 'rpgpedia' && Array.isArray(data)) {
      imported = data.map(d => importFromRPGpedia(d))
    } else if (data.characters && Array.isArray(data.characters)) {
      imported = data.characters.map(c => ({
        ...c,
        id: crypto.randomUUID(),
        updatedAt: new Date().toISOString()
      }))
    }

    characters.value.unshift(...imported)
    if (imported.length > 0) {
      currentCharacterId.value = imported[0].id
    }
    saveToStorage()
    return imported
  }

  // Generate shareable link (compressed JSON in URL)
  function generateShareLink(id) {
    const data = exportCharacter(id, 'rpgpedia')
    if (!data) return null

    // Compress to base64
    const json = JSON.stringify(data)
    const compressed = btoa(json)
    return `${window.location.origin}${window.location.pathname}#import=${compressed}`
  }

  function importFromShareLink(hash) {
    try {
      const compressed = hash.replace('#import=', '')
      const json = atob(compressed)
      const data = JSON.parse(json)
      return importCharacter(data, 'rpgpedia')
    } catch (e) {
      console.error('Failed to import from share link:', e)
      error.value = 'Link de compartilhamento inválido'
      return null
    }
  }

  // File export/import
  function downloadCharacterFile(id, filename) {
    const data = exportCharacter(id, 'full')
    if (!data) return

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename || `${characters.value.find(c => c.id === id)?.name || 'ficha'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function downloadAllCharactersFile(filename) {
    const data = exportAllCharacters('full')
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename || `cris-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          const character = importCharacter(data)
          resolve(character)
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = reject
      reader.readAsText(file)
    })
  }

  // Settings
  function updateSettings(newSettings) {
    settings.value = { ...settings.value, ...newSettings }
    saveToStorage()
  }

  // Initialize
  loadFromStorage()

  // Handle share link on load
  if (window.location.hash.startsWith('#import=')) {
    importFromShareLink(window.location.hash)
    window.history.replaceState({}, document.title, window.location.pathname)
  }

  return {
    // State
    characters,
    currentCharacterId,
    currentCharacter,
    sortedCharacters,
    isLoading,
    error,
    settings,

    // Actions
    loadFromStorage,
    saveToStorage,
    createCharacter,
    duplicateCharacter,
    updateCharacter,
    deleteCharacter,
    setCurrentCharacter,
    exportCharacter,
    exportAllCharacters,
    importCharacter,
    importMultipleCharacters,
    generateShareLink,
    importFromShareLink,
    downloadCharacterFile,
    downloadAllCharactersFile,
    importFromFile,
    updateSettings
  }
})