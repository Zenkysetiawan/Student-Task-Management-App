<template>
  <ion-tabs>
    <!-- Tempat halaman tab ditampilkan -->
    <ion-router-outlet></ion-router-outlet>

    <!-- Navigasi bawah -->
    <ion-tab-bar slot="bottom" color="light">
      <!-- Tab Tugas -->
      <ion-tab-button tab="tugas" href="/tabs/tugas">
        <ion-icon :icon="listOutline"></ion-icon>
        <ion-label>Tugas</ion-label>
      </ion-tab-button>

      <!-- Tab Deadline -->
      <ion-tab-button tab="deadline" href="/tabs/deadline">
        <ion-icon :icon="calendarOutline"></ion-icon>
        <ion-label>Deadline</ion-label>
      </ion-tab-button>

      <!-- Tab Profil -->
      <ion-tab-button tab="profil" href="/tabs/profil">
        <ion-icon :icon="personOutline"></ion-icon>
        <ion-label>Profil</ion-label>
      </ion-tab-button>
    </ion-tab-bar>
  </ion-tabs>
</template>

<script setup lang="ts">
import {
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
} from "@ionic/vue";

import { listOutline, calendarOutline, personOutline } from "ionicons/icons";
</script>
