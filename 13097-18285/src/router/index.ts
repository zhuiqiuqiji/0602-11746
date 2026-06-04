import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import LibraryPage from '@/pages/LibraryPage.vue'
import EditorPage from '@/pages/EditorPage.vue'
import DailyPage from '@/pages/DailyPage.vue'
import CommunityPage from '@/pages/CommunityPage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: { showNav: true },
  },
  {
    path: '/library',
    name: 'library',
    component: LibraryPage,
    meta: { showNav: true },
  },
  {
    path: '/editor',
    name: 'editor',
    component: EditorPage,
    meta: { showNav: true },
  },
  {
    path: '/daily',
    name: 'daily',
    component: DailyPage,
    meta: { showNav: true },
  },
  {
    path: '/community',
    name: 'community',
    component: CommunityPage,
    meta: { showNav: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
