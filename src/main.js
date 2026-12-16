import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import CharacterSheet from './views/CharacterSheet.vue'
import CharacterList from './views/CharacterList.vue'
import Inventory from './views/Inventory.vue'
import Settings from './views/Settings.vue'
import './styles/main.css'

const pinia = createPinia()

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: CharacterList },
    { path: '/character/:id?', component: CharacterSheet, props: true },
    { path: '/inventory/:characterId', component: Inventory, props: true },
    { path: '/settings', component: Settings }
  ]
})

const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')