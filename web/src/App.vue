<script setup>
import { ref } from 'vue';
import { RouterView } from 'vue-router';

const drawer = ref(false);
</script>

<template>
  <v-app>
    <v-app-bar color="primary" elevation="1">
      <v-app-bar-nav-icon
        class="d-md-none"
        aria-label="Deschide meniul de navigare"
        @click="drawer = !drawer"
      />
      <v-app-bar-title class="font-weight-bold">
        <v-icon icon="mdi-shield-check-outline" class="mr-2" />
        TurismClasificat
      </v-app-bar-title>
      <v-spacer />
      <div class="d-none d-md-flex align-center mr-2">
        <v-btn :to="{ name: 'home' }" variant="text" prepend-icon="mdi-home-outline">Acasă</v-btn>
      </div>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" temporary>
      <v-list nav>
        <v-list-item
          :to="{ name: 'home' }"
          prepend-icon="mdi-home-outline"
          title="Acasă"
          @click="drawer = false"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main class="bg-background">
      <RouterView />
    </v-main>

    <v-footer app border class="justify-center text-body-2 text-medium-emphasis py-3">
      TurismClasificat — Verificarea clasificării oficiale și a eligibilității pentru vouchere de vacanță
    </v-footer>
  </v-app>
</template>
