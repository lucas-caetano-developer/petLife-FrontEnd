import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import './assets/css/styleguide.css'

import './assets/css/typography.css'
import './assets/css/buttons.css'
import './assets/css/checkbox.css'
import './assets/css/dropdowns.css'
import './assets/css/icons.css'
import './assets/css/inputs.css'
import './assets/css/modals.css'
import './assets/css/radio-button.css'
import './assets/css/switch.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
