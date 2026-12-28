import { createRouter, createWebHistory } from 'vue-router'
import { session } from './api'

export function createAppRouter(history = createWebHistory()) {
  const router = createRouter({
    history,
    scrollBehavior: () => ({ top: 0 }),
    routes: [
      { path: '/bienvenue', component: () => import('./views/WelcomeView.vue') },
      { path: '/moi/:token', component: () => import('./views/RecoverView.vue') },
      { path: '/', component: () => import('./views/HomeView.vue') },
      { path: '/quetes', component: () => import('./views/QuestsView.vue') },
      { path: '/quetes/nouvelle', component: () => import('./views/NewQuestView.vue') },
      { path: '/quetes/:id', component: () => import('./views/QuestView.vue') },
      { path: '/coffres', component: () => import('./views/RewardsView.vue') },
      { path: '/duo', component: () => import('./views/DuoView.vue') },
      { path: '/semaine', component: () => import('./views/WeekView.vue') },
      { path: '/bilan/:month', component: () => import('./views/SummaryView.vue') },
      { path: '/trophees', component: () => import('./views/TrophiesView.vue') },
      { path: '/perso', component: () => import('./views/HeroView.vue') },
      { path: '/malle', component: () => import('./views/ChestView.vue') },
      { path: '/garde-robe', component: () => import('./views/WardrobeView.vue') },
      { path: '/reglages', component: () => import('./views/SettingsView.vue') },
      { path: '/:rest(.*)', redirect: '/' },
    ],
  })
  router.beforeEach((to) => {
    if (to.path === '/bienvenue' || to.path.startsWith('/moi/')) return true
    if (session.token) return true
    return { path: '/bienvenue', query: to.query }
  })
  return router
}
