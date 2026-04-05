<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-layout">
    <nav class="sidebar">
      <h1 class="logo">SD Iroiro</h1>
      <ul class="nav-list">
        <li><RouterLink to="/extract" class="nav-link">Extract</RouterLink></li>
        <li><RouterLink to="/metadata" class="nav-link">Metadata</RouterLink></li>
        <li><RouterLink to="/generate" class="nav-link">Generate</RouterLink></li>
        <li><RouterLink to="/gallery" class="nav-link">Gallery</RouterLink></li>
      </ul>
    </nav>
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 200px;
  background: #1a1a2e;
  color: #fff;
  padding: 20px;
  flex-shrink: 0;
}

.logo {
  font-size: 1.2rem;
  margin-bottom: 30px;
  color: #e94560;
}

.nav-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-list li {
  margin-bottom: 8px;
}

.nav-link {
  display: block;
  padding: 10px 14px;
  color: #ccc;
  text-decoration: none;
  border-radius: 6px;
  transition: background 0.2s;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  background: #e94560;
  color: #fff;
}

.content {
  flex: 1;
  padding: 24px;
  background: #16213e;
  color: #eee;
  overflow-y: auto;
}
</style>
