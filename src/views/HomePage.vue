<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Tugas Kuliah</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Tarik layar ke bawah untuk memuat ulang -->
      <ion-refresher slot="fixed" @ionRefresh="segarkan($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Kartu ringkasan -->
      <ion-card>
        <ion-card-header>
          <ion-card-subtitle> Ringkasan (data dari server) </ion-card-subtitle>
          <ion-card-title>
            {{ jumlahBelum }} tugas belum selesai
          </ion-card-title>
        </ion-card-header>

        <ion-card-content> Total tugas: {{ tugas.length }} </ion-card-content>
      </ion-card>

      <!-- Form tambah tugas -->
      <ion-item>
        <ion-input
          v-model="judulBaru"
          label="Tugas baru"
          label-placement="floating"
          placeholder="Contoh: Laporan Praktikum"
          @keyup.enter="tambahTugas"
        ></ion-input>

        <ion-button slot="end" :disabled="menyimpan" @click="tambahTugas">
          Tambah
        </ion-button>
      </ion-item>

      <!-- Filter tampilan -->
      <ion-segment v-model="filter" class="ion-margin-top">
        <ion-segment-button value="semua">
          <ion-label>Semua</ion-label>
        </ion-segment-button>

        <ion-segment-button value="belum">
          <ion-label>Belum</ion-label>
        </ion-segment-button>

        <ion-segment-button value="selesai">
          <ion-label>Selesai</ion-label>
        </ion-segment-button>
      </ion-segment>

      <!-- Status sedang memuat -->
      <div v-if="loading" class="tengah">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Memuat data dari server...</p>
      </div>

      <!-- Status gagal memuat -->
      <div v-else-if="errorMuat" class="tengah">
        <p>{{ errorMuat }}</p>
        <ion-button fill="outline" @click="muatData()"> Coba Lagi </ion-button>
      </div>

      <!-- Daftar tugas -->
      <ion-list v-else>
        <ion-item-sliding v-for="t in tugasTampil" :key="t.id">
          <ion-item>
            <ion-button slot="start" fill="clear" @click="toggleSelesai(t)">
              <ion-icon
                slot="icon-only"
                :icon="t.selesai ? checkmarkCircle : ellipseOutline"
              ></ion-icon>
            </ion-button>

            <ion-label :class="{ selesai: t.selesai }">
              {{ t.judul }}
            </ion-label>
          </ion-item>

          <ion-item-options side="end">
            <ion-item-option color="danger" @click="hapusTugas(t)">
              <ion-icon slot="icon-only" :icon="trash"></ion-icon>
            </ion-item-option>
          </ion-item-options>
        </ion-item-sliding>
      </ion-list>

      <!-- Kondisi daftar kosong -->
      <p
        v-if="!loading && !errorMuat && tugasTampil.length === 0"
        class="kosong"
      >
        Belum ada tugas di sini.
      </p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonIcon,
  IonSpinner,
  alertController,
  onIonViewWillEnter,
} from "@ionic/vue";

import type { RefresherCustomEvent } from "@ionic/vue";

import { trash, checkmarkCircle, ellipseOutline } from "ionicons/icons";

import * as tugasApi from "../services/tugasService";
import { pesanError } from "../services/api";
import { tampilkanToast } from "../utils/toast";
import type { Tugas } from "../types/tugas";

// 1. STATE
const tugas = ref<Tugas[]>([]);
const judulBaru = ref("");
const filter = ref("semua");

const loading = ref(false);
const menyimpan = ref(false);
const errorMuat = ref("");

// 2. DATA TURUNAN
const jumlahBelum = computed(
  () => tugas.value.filter((t) => !t.selesai).length,
);

const tugasTampil = computed(() => {
  if (filter.value === "belum") {
    return tugas.value.filter((t) => !t.selesai);
  }

  if (filter.value === "selesai") {
    return tugas.value.filter((t) => t.selesai);
  }

  return tugas.value;
});

// 3. GET: MENGAMBIL DATA DARI SERVER
async function muatData(tampilkanLoading = true) {
  if (tampilkanLoading) loading.value = true;

  errorMuat.value = "";

  try {
    tugas.value = await tugasApi.ambilSemua();
  } catch (err) {
    errorMuat.value = pesanError(err);
  } finally {
    loading.value = false;
  }
}

// Dipanggil setiap kali halaman akan tampil
onIonViewWillEnter(() => {
  muatData();
});

// Refresh dengan menarik layar ke bawah
async function segarkan(ev: RefresherCustomEvent) {
  await muatData(false);
  ev.target.complete();
}

// 4. POST: MENAMBAHKAN TUGAS
async function tambahTugas() {
  const judul = judulBaru.value.trim();

  if (judul === "") {
    await tampilkanToast("Judul tugas tidak boleh kosong.", "warning");
    return;
  }

  menyimpan.value = true;

  try {
    const baru = await tugasApi.tambah({
      judul,
      selesai: false,
    });

    tugas.value.unshift(baru);
    judulBaru.value = "";

    await tampilkanToast("Tugas berhasil ditambahkan.", "success");
  } catch (err) {
    await tampilkanToast(pesanError(err), "danger");
  } finally {
    menyimpan.value = false;
  }
}

// 5. PUT: MENGUBAH STATUS SELESAI
async function toggleSelesai(t: Tugas) {
  try {
    const hasil = await tugasApi.ubah({
      ...t,
      selesai: !t.selesai,
    });

    const i = tugas.value.findIndex((x) => x.id === t.id);

    if (i !== -1) {
      tugas.value[i] = hasil;
    }
  } catch (err) {
    await tampilkanToast(pesanError(err), "danger");
  }
}

// 6. DELETE: MENGHAPUS TUGAS
async function hapusTugas(t: Tugas) {
  const alert = await alertController.create({
    header: "Hapus tugas?",
    message: `"${t.judul}" akan dihapus dari server.`,
    buttons: [
      {
        text: "Batal",
        role: "cancel",
      },
      {
        text: "Hapus",
        role: "destructive",
      },
    ],
  });

  await alert.present();

  const { role } = await alert.onDidDismiss();

  if (role !== "destructive") return;

  try {
    await tugasApi.hapus(t.id);

    tugas.value = tugas.value.filter((x) => x.id !== t.id);

    await tampilkanToast("Tugas dihapus.", "medium");
  } catch (err) {
    await tampilkanToast(pesanError(err), "danger");
  }
}
</script>

<style scoped>
.selesai {
  text-decoration: line-through;
  color: var(--ion-color-medium);
}

.kosong,
.tengah {
  text-align: center;
  color: var(--ion-color-medium);
  margin-top: 24px;
}
</style>
