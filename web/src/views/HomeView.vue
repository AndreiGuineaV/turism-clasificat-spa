<script setup>
import { onMounted, ref } from 'vue';

import { checkHealth } from '@/services/apiClient';

const apiStatus = ref('loading');

onMounted(async () => {
  try {
    const result = await checkHealth();
    apiStatus.value = result?.status === 'ok' ? 'online' : 'offline';
  } catch {
    apiStatus.value = 'offline';
  }
});
</script>

<template>
  <v-container class="py-8">
    <v-card class="pa-6 mb-6" rounded="lg" elevation="1">
      <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-3">
        <h1 class="text-h5 text-md-h4 font-weight-bold text-secondary">
          Verifică clasificarea oficială pentru vouchere de vacanță
        </h1>
        <v-chip v-if="apiStatus === 'loading'" color="info" variant="tonal" prepend-icon="mdi-sync">
          Se verifică conexiunea cu API-ul...
        </v-chip>
        <v-chip v-else-if="apiStatus === 'online'" color="success" variant="tonal" prepend-icon="mdi-check-circle-outline">
          API conectat
        </v-chip>
        <v-chip v-else color="error" variant="tonal" prepend-icon="mdi-alert-circle-outline">
          API indisponibil
        </v-chip>
      </div>
      <p class="text-body-1 text-medium-emphasis">
        TurismClasificat te ajută să verifici dacă o unitate de cazare din România deține certificat oficial activ pentru plata cu vouchere de vacanță (Edenred, Pluxee, Up România) și să compari avantajele și limitările clasificării.
      </p>
    </v-card>

    <v-row>
      <v-col cols="12" md="6">
        <v-card class="pa-5 fill-height" rounded="lg" variant="outlined">
          <div class="d-flex align-center ga-2 mb-2 text-success font-weight-bold">
            <v-icon icon="mdi-check-decagram-outline" />
            <span>Beneficiile clasificării oficiale</span>
          </div>
          <p class="text-body-2 text-medium-emphasis">
            Eligibilitate legală pentru vouchere și bonusuri de vacanță, factură fiscală deductibilă, standarde minime verificate de calitate și protecție ANPC/MEAT.
          </p>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card class="pa-5 fill-height" rounded="lg" variant="outlined">
          <div class="d-flex align-center ga-2 mb-2 text-warning font-weight-bold">
            <v-icon icon="mdi-scale-balance" />
            <span>Limitări și condiții frecvente</span>
          </div>
          <p class="text-body-2 text-medium-emphasis">
            Tarife mai ridicate prin fiscalizare, condiții precum sejur minim sau rezervare directă (fără intermediari) și riscul expirării certificatului de clasificare.
          </p>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
