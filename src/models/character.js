// Ordem Paranormal Character Sheet Data Models
// Based on C.R.I.S. and community implementations

export const ORIGINS = [
  'Academic',
  'Agent',
  'Artist',
  'Athlete',
  'Celebrity',
  'Criminal',
  'Doctor',
  'Engineer',
  'Journalist',
  'Lawyer',
  'Military',
  'Occultist',
  'Police',
  'Scientist',
  'Student',
  'Other'
]

export const CLASSES = [
  { value: 'none', label: 'Sem Classe' },
  { value: 'Combatente', label: 'Combatente' },
  { value: 'Especialista', label: 'Especialista' },
  { value: 'Ocultista', label: 'Ocultista' }
]

export const EXPERTISE_LEVELS = [
  { value: 'none', label: 'Nenhum' },
  { value: 'Treinado', label: 'Treinado' },
  { value: 'Veterano', label: 'Veterano' },
  { value: 'Expert', label: 'Expert' }
]

export const ATTRIBUTES = [
  { key: 'agility', label: 'Agilidade', short: 'AGI' },
  { key: 'strength', label: 'Força', short: 'FOR' },
  { key: 'vigor', label: 'Vigor', short: 'VIG' },
  { key: 'presence', label: 'Presença', short: 'PRE' },
  { key: 'intellect', label: 'Intelecto', short: 'INT' }
]

export const RITUAL_TYPES = [
  { value: 'none', label: 'Nenhum' },
  { value: 'death', label: 'Morte' },
  { value: 'knowledge', label: 'Conhecimento' },
  { value: 'blood', label: 'Sangue' },
  { value: 'energy', label: 'Energia' },
  { value: 'fear', label: 'Medo' }
]

export const RITUAL_LEVELS = ['1', '2', '3', '4']

export const CREDIT_LIMITS = [
  { value: 'none', label: 'Nenhum' },
  { value: 'low', label: 'Baixo' },
  { value: 'medium', label: 'Médio' },
  { value: 'high', label: 'Alto' },
  { value: 'unlimited', label: 'Ilimitado' }
]

export const DICE_TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20']

export const MULTIPLIERS = ['1', '2', '3', '4']

export function createDefaultAttributes() {
  return {
    agility: '0',
    strength: '0',
    vigor: '0',
    presence: '0',
    intellect: '0'
  }
}

export function createDefaultHealth() {
  return { maxHealth: '0', actualHealth: '0' }
}

export function createDefaultPE() {
  return { maxPE: '0', actualPE: '0' }
}

export function createDefaultSanity() {
  return { maxSanity: '0', actualSanity: '0' }
}

export function createDefaultInventory() {
  return {
    prestige: '0',
    itemsLimit: ['0', '0', '0', '0'],
    creditLimit: 'none',
    patent: '',
    loadout: {
      maxLoadout: '0',
      actualLoadout: '0'
    },
    items: []
  }
}

export function createDefaultDiary() {
  return {
    personality: [],
    history: '',
    objectives: [],
    pages: []
  }
}

export function createEmptyCharacter() {
  return {
    version: '2.0',
    id: crypto.randomUUID(),
    avatar: '',
    name: '',
    age: '',
    origin: '',
    class: 'none',
    attributes: createDefaultAttributes(),
    nex: '0',
    pePerRound: '0',
    movementInMeters: '0',
    health: createDefaultHealth(),
    pePoints: createDefaultPE(),
    sanity: createDefaultSanity(),
    defense: '0',
    dodge: '0',
    blockReductionDamage: '0',
    protections: [],
    resistances: [],
    expertise: [],
    attacks: [],
    skills: [],
    rituals: [],
    inventory: createDefaultInventory(),
    diary: createDefaultDiary(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
}

export function createEmptyExpertise() {
  return {
    id: crypto.randomUUID(),
    name: '',
    trainedLevel: 'none',
    others: '',
    principalAttribute: 'INT',
    weightPenalty: false,
    onlyWithExpertise: false,
    special: false,
    kit: false
  }
}

export function createEmptyAttack() {
  return {
    id: crypto.randomUUID(),
    name: '',
    rollTest: { dice: '', modifier: '' },
    damage: { dice: '', modifier: '' },
    dicesOrTotal: 'dice',
    multiplier: '2',
    critical: '',
    range: '',
    especial: ''
  }
}

export function createEmptySkill() {
  return {
    id: crypto.randomUUID(),
    name: '',
    page: '',
    description: '',
    cost: ''
  }
}

export function createEmptyRitual() {
  return {
    id: crypto.randomUUID(),
    name: '',
    type: 'none',
    level: '1',
    execution: '',
    range: '',
    target: '',
    duration: '',
    resistance: '',
    description: {
      principal: '',
      subDescriptions: []
    },
    studied: {
      isActive: false,
      additionalCost: '',
      additionalEffect: ''
    },
    truly: {
      isActive: false,
      additionalCost: '',
      additionalEffect: ''
    },
    multipleRolls: []
  }
}

export function createEmptyItem() {
  return {
    id: crypto.randomUUID(),
    item: '',
    category: '',
    spaces: '0'
  }
}

export function createEmptyObjective() {
  return {
    id: crypto.randomUUID(),
    title: '',
    info: '',
    image: '',
    isImage: false,
    rotation: '0'
  }
}

export function createEmptyPage() {
  return {
    id: crypto.randomUUID(),
    title: '',
    notes: []
  }
}

export function createEmptyPersonality() {
  return {
    id: crypto.randomUUID(),
    personality: ''
  }
}

// RPGpedia Export Format
export function exportToRPGpedia(character) {
  return {
    // Metadados
    version: '2.0',
    exportedAt: new Date().toISOString(),
    source: 'C.R.I.S. Ordem Paranormal',

    // Dados básicos
    name: character.name,
    age: character.age,
    origin: character.origin,
    class: character.class,
    nex: character.nex,

    // Atributos
    attributes: {
      agility: character.attributes.agility,
      strength: character.attributes.strength,
      vigor: character.attributes.vigor,
      presence: character.attributes.presence,
      intellect: character.attributes.intellect
    },

    // Derivados
    movement: character.movementInMeters,
    pePerRound: character.pePerRound,

    // Recursos
    health: {
      current: character.health.actualHealth,
      max: character.health.maxHealth
    },
    pe: {
      current: character.pePoints.actualPE,
      max: character.pePoints.maxPE
    },
    sanity: {
      current: character.sanity.actualSanity,
      max: character.sanity.maxSanity
    },

    // Combate
    defense: character.defense,
    dodge: character.dodge,
    blockReduction: character.blockReductionDamage,
    protections: character.protections,
    resistances: character.resistances,

    // Perícias
    expertise: character.expertise.map(e => ({
      name: e.name,
      level: e.trainedLevel,
      attribute: e.principalAttribute,
      special: e.special,
      kit: e.kit,
      weightPenalty: e.weightPenalty,
      onlyWithExpertise: e.onlyWithExpertise,
      notes: e.others
    })),

    // Ataques
    attacks: character.attacks.map(a => ({
      name: a.name,
      test: a.rollTest,
      damage: a.damage,
      type: a.dicesOrTotal,
      multiplier: a.multiplier,
      critical: a.critical,
      range: a.range,
      special: a.especial
    })),

    // Habilidades/Outras
    skills: character.skills.map(s => ({
      name: s.name,
      page: s.page,
      description: s.description,
      cost: s.cost
    })),

    // Rituais
    rituals: character.rituals.map(r => ({
      name: r.name,
      type: r.type,
      level: r.level,
      execution: r.execution,
      range: r.range,
      target: r.target,
      duration: r.duration,
      resistance: r.resistance,
      description: r.description.principal,
      subDescriptions: r.description.subDescriptions,
      studied: r.studied,
      truly: r.truly,
      multipleRolls: r.multipleRolls
    })),

    // Inventário
    inventory: {
      prestige: character.inventory.prestige,
      patent: character.inventory.patent,
      creditLimit: character.inventory.creditLimit,
      loadout: {
        max: character.inventory.loadout.maxLoadout,
        current: character.inventory.loadout.actualLoadout
      },
      items: character.inventory.items.map(i => ({
        name: i.item,
        category: i.category,
        spaces: i.spaces
      }))
    },

    // Diário
    diary: {
      personality: character.diary.personality.map(p => p.personality),
      history: character.diary.history,
      objectives: character.diary.objectives.map(o => ({
        title: o.title,
        info: o.info
      })),
      pages: character.diary.pages.map(p => ({
        title: p.title,
        notes: p.notes
      }))
    }
  }
}

// Import from RPGpedia/JSON
export function importFromRPGpedia(data) {
  const character = createEmptyCharacter()

  if (!data) return character

  // Basic info
  character.name = data.name || ''
  character.age = data.age || ''
  character.origin = data.origin || ''
  character.class = data.class || 'none'
  character.nex = data.nex || '0'

  // Attributes
  if (data.attributes) {
    character.attributes = {
      agility: data.attributes.agility || '0',
      strength: data.attributes.strength || '0',
      vigor: data.attributes.vigor || '0',
      presence: data.attributes.presence || '0',
      intellect: data.attributes.intellect || '0'
    }
  }

  // Derived
  character.movementInMeters = data.movement || '0'
  character.pePerRound = data.pePerRound || '0'

  // Resources
  if (data.health) {
    character.health = {
      maxHealth: data.health.max || '0',
      actualHealth: data.health.current || '0'
    }
  }
  if (data.pe) {
    character.pePoints = {
      maxPE: data.pe.max || '0',
      actualPE: data.pe.current || '0'
    }
  }
  if (data.sanity) {
    character.sanity = {
      maxSanity: data.sanity.max || '0',
      actualSanity: data.sanity.current || '0'
    }
  }

  // Combat
  character.defense = data.defense || '0'
  character.dodge = data.dodge || '0'
  character.blockReductionDamage = data.blockReduction || '0'
  character.protections = data.protections || []
  character.resistances = data.resistances || []

  // Expertise
  if (data.expertise) {
    character.expertise = data.expertise.map(e => ({
      id: crypto.randomUUID(),
      name: e.name || '',
      trainedLevel: e.level || 'none',
      others: e.notes || '',
      principalAttribute: e.attribute || 'INT',
      weightPenalty: e.weightPenalty || false,
      onlyWithExpertise: e.onlyWithExpertise || false,
      special: e.special || false,
      kit: e.kit || false
    }))
  }

  // Attacks
  if (data.attacks) {
    character.attacks = data.attacks.map(a => ({
      id: crypto.randomUUID(),
      name: a.name || '',
      rollTest: a.test || { dice: '', modifier: '' },
      damage: a.damage || { dice: '', modifier: '' },
      dicesOrTotal: a.type || 'dice',
      multiplier: a.multiplier || '2',
      critical: a.critical || '',
      range: a.range || '',
      especial: a.special || ''
    }))
  }

  // Skills
  if (data.skills) {
    character.skills = data.skills.map(s => ({
      id: crypto.randomUUID(),
      name: s.name || '',
      page: s.page || '',
      description: s.description || '',
      cost: s.cost || ''
    }))
  }

  // Rituals
  if (data.rituals) {
    character.rituals = data.rituals.map(r => ({
      id: crypto.randomUUID(),
      name: r.name || '',
      type: r.type || 'none',
      level: r.level || '1',
      execution: r.execution || '',
      range: r.range || '',
      target: r.target || '',
      duration: r.duration || '',
      resistance: r.resistance || '',
      description: {
        principal: r.description || '',
        subDescriptions: r.subDescriptions || []
      },
      studied: r.studied || { isActive: false, additionalCost: '', additionalEffect: '' },
      truly: r.truly || { isActive: false, additionalCost: '', additionalEffect: '' },
      multipleRolls: r.multipleRolls || []
    }))
  }

  // Inventory
  if (data.inventory) {
    character.inventory = {
      prestige: data.inventory.prestige || '0',
      itemsLimit: ['0', '0', '0', '0'],
      creditLimit: data.inventory.creditLimit || 'none',
      patent: data.inventory.patent || '',
      loadout: {
        maxLoadout: data.inventory.loadout?.max || '0',
        actualLoadout: data.inventory.loadout?.current || '0'
      },
      items: (data.inventory.items || []).map(i => ({
        id: crypto.randomUUID(),
        item: i.name || '',
        category: i.category || '',
        spaces: i.spaces || '0'
      }))
    }
  }

  // Diary
  if (data.diary) {
    character.diary = {
      personality: (data.diary.personality || []).map(p => ({
        id: crypto.randomUUID(),
        personality: p
      })),
      history: data.diary.history || '',
      objectives: (data.diary.objectives || []).map(o => ({
        id: crypto.randomUUID(),
        title: o.title || '',
        info: o.info || '',
        image: '',
        isImage: false,
        rotation: '0'
      })),
      pages: (data.diary.pages || []).map(p => ({
        id: crypto.randomUUID(),
        title: p.title || '',
        notes: p.notes || []
      }))
    }
  }

  character.id = crypto.randomUUID()
  character.createdAt = new Date().toISOString()
  character.updatedAt = new Date().toISOString()

  return character
}