# C.R.I.S. Ordem Paranormal v2.0

Fichas digitais para Ordem Paranormal RPG com exportação/importação para RPGpedia.

## Funcionalidades

- ✅ **Editor completo de fichas**: Atributos, Perícias, Rituais, Combate, Habilidades, Inventário, Diário
- ✅ **Exportação para RPGpedia**: Formato JSON otimizado compatível com RPGpedia
- ✅ **Importação de arquivos JSON**: Restaura fichas de backups ou exportações RPGpedia
- ✅ **Compartilhamento via link**: Gera links com dados comprimidos para compartilhar fichas
- ✅ **Backup completo**: Exporta/importa todos os dados com metadados internos
- ✅ **Armazenamento local**: IndexedDB + localStorage (funciona offline)
- ✅ **Tema escuro/claro**: Interface adaptável
- ✅ **Design responsivo**: Funciona em desktop e mobile
- ✅ **Firebase opcional**: Preparado para sincronização em nuvem

## Estrutura do Projeto

```
src/
├── main.js                 # Entry point
├── App.vue                 # App principal com layout
├── models/
│   └── character.js        # Modelos de dados + export/import RPGpedia
├── stores/
│   └── character.js        # Pinia store (estado global)
├── components/
│   ├── Header.vue          # Cabeçalho com navegação
│   ├── Sidebar.vue         # Lista de fichas lateral
│   ├── Toast.vue           # Notificações
│   └── sheet/              # Componentes da ficha
│       ├── CharacterHeader.vue
│       ├── BasicsSection.vue
│       ├── AttributesSection.vue
│       ├── CombatSection.vue
│       ├── ExpertiseSection.vue
│       ├── SkillsSection.vue
│       ├── RitualsSection.vue
│       ├── InventorySection.vue
│       ├── DiarySection.vue
│       └── ExportImportModal.vue
└── views/
    ├── CharacterList.vue   # Lista de fichas
    ├── CharacterSheet.vue  # Editor de ficha
    ├── Inventory.vue       # Gerenciamento de inventário
    └── Settings.vue        # Configurações
```

## Como Executar

### Pré-requisitos
- Node.js 18+
- npm 9+

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Acesse em `http://localhost:3000`

### Build de Produção

```bash
npm run build
```

Os arquivos serão gerados em `dist/`

### Preview da Build

```bash
npm run preview
```

## Formato de Exportação RPGpedia

A exportação gera um JSON com a seguinte estrutura:

```json
{
  "version": "2.0",
  "exportedAt": "2024-01-15T10:30:00.000Z",
  "source": "C.R.I.S. Ordem Paranormal",
  "name": "Nome do Personagem",
  "age": "25",
  "origin": "Academic",
  "class": "Ocultista",
  "nex": "5",
  "attributes": {
    "agility": "2",
    "strength": "1",
    "vigor": "3",
    "presence": "2",
    "intellect": "4"
  },
  "movement": "9",
  "pePerRound": "4",
  "health": { "current": 15, "max": 20 },
  "pe": { "current": 12, "max": 15 },
  "sanity": { "current": 18, "max": 20 },
  "defense": "12",
  "dodge": "10",
  "blockReduction": "2",
  "protections": ["Fogo", "Veneno"],
  "resistances": ["Dano Psíquico"],
  "expertise": [...],
  "attacks": [...],
  "skills": [...],
  "rituals": [...],
  "inventory": {...},
  "diary": {...}
}
```

## Compartilhamento de Fichas

1. Abra uma ficha no editor
2. Clique no botão **Compartilhar** (ícone de link)
3. O link é copiado para a área de transferência
4. Quem abrir o link terá a ficha importada automaticamente

## Tecnologias

- **Vue 3** - Framework reativo
- **Pinia** - Gerenciamento de estado
- **Vue Router** - Roteamento SPA
- **Vite** - Build tool
- **Firebase** - Backend opcional (Auth, Firestore)
- **IndexedDB** - Armazenamento local robusto
- **CSS Custom Properties** - Design system

## Licença

MIT - Uso livre para mesas de RPG