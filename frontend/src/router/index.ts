import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/extract' },
    { path: '/extract', component: () => import('../views/ExtractView.vue') },
    { path: '/metadata', component: () => import('../views/MetadataView.vue') },
    { path: '/generate', component: () => import('../views/GenerateView.vue') },
    { path: '/gallery', component: () => import('../views/GalleryView.vue') },
  ],
})

export default router
