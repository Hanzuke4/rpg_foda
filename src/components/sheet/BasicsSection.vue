<script setup>
import { ref } from 'vue'
import { ORIGINS, CLASSES } from '@/models/character'

const props = defineProps({
  character: Object
})

defineEmits(['change'])
</script>

<template>
  <div class="sheet-section">
    <div class="section-header">
      <h2 class="section-title">Informações Básicas</h2>
    </div>

    <div class="field-grid field-grid-2">
      <div class="input-group">
        <label class="input-label">Nome Completo</label>
        <input
          type="text"
          v-model="character.name"
          class="input-field"
          placeholder="Nome do personagem"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">Idade</label>
        <input
          type="number"
          v-model.number="character.age"
          class="input-field"
          min="0"
          max="150"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">Origem</label>
        <select v-model="character.origin" class="input-field" @change="$emit('change')">
          <option value="">Selecione uma origem...</option>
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
        <input
          type="number"
          v-model.number="character.nex"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">PE por Rodada</label>
        <input
          type="number"
          v-model.number="character.pePerRound"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group">
        <label class="input-label">Deslocamento (m)</label>
        <input
          type="number"
          v-model.number="character.movementInMeters"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>

      <div class="input-group" style="grid-column: span 2">
        <label class="input-label">Avatar URL</label>
        <input
          type="url"
          v-model="character.avatar"
          class="input-field"
          placeholder="https://exemplo.com/avatar.png"
          @input="$emit('change')"
        />
      </div>
    </div>

    <div class="section-header" style="margin-top: var(--space-xl)">
      <h3 class="section-title" style="font-size: 1rem;">Recursos</h3>
    </div>

    <div class="field-grid field-grid-3">
      <div class="input-group">
        <label class="input-label">PV Máximo</label>
        <input
          type="number"
          v-model.number="character.health.maxHealth"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">PV Atual</label>
        <input
          type="number"
          v-model.number="character.health.actualHealth"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">&nbsp;</label>
        <div class="input-field" style="display: flex; align-items: center; justify-content: center; color: var(--text-muted);">
          {{ character.health.actualHealth }}/{{ character.health.maxHealth }}
        </div>
      </div>

      <div class="input-group">
        <label class="input-label">PE Máximo</label>
        <input
          type="number"
          v-model.number="character.pePoints.maxPE"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">PE Atual</label>
        <input
          type="number"
          v-model.number="character.pePoints.actualPE"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">&nbsp;</label>
        <div class="input-field" style="display: flex; align-items: center; justify-content: center; color: var(--text-muted);">
          {{ character.pePoints.actualPE }}/{{ character.pePoints.maxPE }}
        </div>
      </div>

      <div class="input-group">
        <label class="input-label">Sanidade Máxima</label>
        <input
          type="number"
          v-model.number="character.sanity.maxSanity"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">Sanidade Atual</label>
        <input
          type="number"
          v-model.number="character.sanity.actualSanity"
          class="input-field"
          min="0"
          @input="$emit('change')"
        />
      </div>
      <div class="input-group">
        <label class="input-label">&nbsp;</label>
        <div class="input-field" style="display: flex; align-items: center; justify-content: center; color: var(--text-muted);">
          {{ character.sanity.actualSanity }}/{{ character.sanity.maxSanity }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Uses global styles */
</style>