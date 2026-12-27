<script setup>
</script>

<template>
  <v-container class="py-12">
    <v-card class="pa-8 text-center mx-auto" max-width="520" rounded="lg" elevation="1">
      <v-icon icon="mdi-map-search-outline" size="56" color="accent" class="mb-3" />
      <h1 class="text-h5 font-weight-bold mb-2">Pagina nu a fost găsită</h1>
      <p class="text-body-2 text-medium-emphasis mb-6">
        Adresa accesată nu există în aplicația TurismClasificat.
      </p>
      <v-btn :to="{ name: 'home' }" color="primary" prepend-icon="mdi-home-outline">
        Înapoi la pagina principală
      </v-btn>
    </v-card>
  </v-container>
</template>
