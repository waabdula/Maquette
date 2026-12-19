import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import '@fontsource/mali/500.css'
import '@fontsource/mali/700.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './assets/main.css'

createApp(App).use(router).mount('#app')
