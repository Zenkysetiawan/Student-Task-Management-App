<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>Profil Pengguna</ion-card-title>
          <ion-card-subtitle> Aplikasi Tugas Kuliah </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <p>Selamat datang di aplikasi Tugas Kuliah.</p>
          <p>Aplikasi untuk membantu mengelola tugas perkuliahan.</p>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
} from "@ionic/vue";
</script>
