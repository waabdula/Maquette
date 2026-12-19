import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useAuth } from '@/composables/useAuth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { section: 'home' } },
    {
      path: '/explore',
      name: 'explore',
      component: () => import('@/views/ExploreView.vue'),
      meta: { section: 'explore', title: 'Explore' },
    },
    {
      path: '/post/:id',
      name: 'post',
      component: () => import('@/views/PostView.vue'),
      meta: { section: 'explore', title: 'Post' },
    },
    {
      path: '/collabs',
      name: 'collabs',
      component: () => import('@/views/CollabsView.vue'),
      meta: { section: 'collabs', title: 'Collabs' },
    },
    {
      path: '/artist/:name',
      name: 'portfolio',
      component: () => import('@/views/PortfolioView.vue'),
      meta: { section: 'explore', title: 'Portfolio' },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true, title: 'Profile' },
    },
    {
      path: '/collabs/mine',
      name: 'my-collabs',
      component: () => import('@/views/MyCollabsView.vue'),
      meta: { section: 'collabs', requiresAuth: true, title: 'My collabs' },
    },
    {
      path: '/collabs/new',
      name: 'new-collab',
      component: () => import('@/views/NewCollabView.vue'),
      meta: { section: 'collabs', requiresAuth: true, title: 'Start a collab' },
    },
    {
      path: '/collabs/:id/room',
      name: 'collab-room',
      component: () => import('@/views/CollabRoomView.vue'),
      meta: { section: 'collabs', requiresAuth: true, title: 'Collab chat' },
    },
    {
      path: '/upload',
      name: 'upload',
      component: () => import('@/views/UploadView.vue'),
      meta: { requiresAuth: true, title: 'Upload' },
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@/views/SignupView.vue'),
      meta: { bare: true, title: 'Sign Up' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { bare: true, title: 'Log In' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Not found' },
    },
  ],
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
})

router.beforeEach((to) => {
  const { user } = useAuth()
  if (to.meta.requiresAuth && !user.value) return { name: 'login', query: { redirect: to.fullPath } }
  if (['login', 'signup'].includes(to.name) && user.value) return { name: 'profile' }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} | Maquette` : 'Maquette'
})

export default router
