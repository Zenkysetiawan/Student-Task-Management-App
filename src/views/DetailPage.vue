<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button default-href="/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Detail Tugas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="loading" class="tengah">
        <ion-spinner name="crescent"></ion-spinner>
      </div>

      <template v-else-if="tugas">
        <h2 class="judul">{{ tugas.judul }}</h2>

        <ion-badge :color="tugas.selesai ? 'success' : 'warning'">
          {{ tugas.selesai ? "Selesai" : "Belum selesai" }}
        </ion-badge>

        <!-- FOTO -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>Foto Bukti / Catatan</ion-card-subtitle>
          </ion-card-header>

          <img
            v-if="tugas.foto"
            :src="tugas.foto"
            alt="Foto tugas"
            class="foto"
          />

          <ion-card-content>
            <p v-if="!tugas.foto">
              Belum ada foto. Ambil foto papan tulis, catatan, atau bukti tugas.
            </p>

            <ion-button
              expand="block"
              :disabled="menyimpan"
              @click="ambilDariKamera"
            >
              <ion-icon slot="start" :icon="camera"></ion-icon>
              Ambil Foto
            </ion-button>

            <ion-button
              expand="block"
              fill="outline"
              :disabled="menyimpan"
              @click="ambilDariGaleri"
            >
              <ion-icon slot="start" :icon="images"></ion-icon>
              Pilih dari Galeri
            </ion-button>

            <ion-button
              v-if="tugas.foto"
              expand="block"
              fill="clear"
              color="danger"
              :disabled="menyimpan"
              @click="hapusFoto"
            >
              Hapus Foto
            </ion-button>
          </ion-card-content>
        </ion-card>
      </template>

      <p v-else class="tengah">Tugas tidak ditemukan.</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRoute } from "vue-router";

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonSpinner,
  IonBadge,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon,
  onIonViewWillEnter,
} from "@ionic/vue";

import { camera, images } from "ionicons/icons";
import { Capacitor } from "@capacitor/core";
import { Camera, MediaTypeSelection } from "@capacitor/camera";

import * as tugasApi from "../services/tugasService";
import { pesanError } from "../services/api";
import { tampilkanToast } from "../utils/toast";
import { kompresGambar } from "../utils/gambar";

import type { Tugas } from "../types/tugas";

const route = useRoute();

const tugas = ref<Tugas | null>(null);
const loading = ref(true);
const menyimpan = ref(false);

// Mengambil detail tugas berdasarkan ID dari URL
async function muat() {
  loading.value = true;

  try {
    const id = Number(route.params.id);
    tugas.value = await tugasApi.ambilSatu(id);
  } catch (err) {
    tugas.value = null;
    await tampilkanToast(pesanError(err), "danger");
  } finally {
    loading.value = false;
  }
}

// Memuat ulang detail setiap halaman dibuka
onIonViewWillEnter(muat);

// Menyimpan perubahan tugas ke server
async function simpan(perubahan: Partial<Tugas>, pesanSukses: string) {
  if (!tugas.value) return;

  menyimpan.value = true;

  try {
    const dataBaru = {
      ...tugas.value,
      ...perubahan,
    };

    tugas.value = await tugasApi.ubah(dataBaru);

    await tampilkanToast(pesanSukses, "success");
  } catch (err) {
    await tampilkanToast(pesanError(err), "danger");
  } finally {
    menyimpan.value = false;
  }
}

// Memeriksa dan meminta izin kamera
async function izinKamera(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return true;

  let status = await Camera.checkPermissions();

  if (status.camera !== "granted") {
    status = await Camera.requestPermissions({
      permissions: ["camera"],
    });
  }

  if (status.camera === "granted") return true;

  await tampilkanToast(
    "Izin kamera ditolak. Aktifkan lewat Pengaturan > Aplikasi > Tugas Kuliah > Izin.",
    "warning",
  );

  return false;
}

// Mengompres dan menyimpan foto
async function prosesFoto(webPath?: string) {
  if (!webPath) return;

  const foto = await kompresGambar(webPath);

  await simpan({ foto }, "Foto tersimpan.");
}

// Memeriksa apakah pengguna membatalkan pemilihan foto
function dibatalkan(err: unknown): boolean {
  return err instanceof Error && err.message.toLowerCase().includes("cancel");
}

// Mengambil foto dari kamera
async function ambilDariKamera() {
  const diizinkan = await izinKamera();

  if (!diizinkan) return;

  try {
    const hasil = await Camera.takePhoto({
      quality: 80,
      correctOrientation: true,
    });

    await prosesFoto(hasil.webPath);
  } catch (err) {
    if (!dibatalkan(err)) {
      await tampilkanToast(pesanError(err), "danger");
    }
  }
}

// Memilih foto dari galeri
async function ambilDariGaleri() {
  try {
    const hasil = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.Photo,
      allowMultipleSelection: false,
      quality: 80,
    });

    await prosesFoto(hasil.results[0]?.webPath);
  } catch (err) {
    if (!dibatalkan(err)) {
      await tampilkanToast(pesanError(err), "danger");
    }
  }
}

// Menghapus foto dari tugas
async function hapusFoto() {
  await simpan({ foto: undefined }, "Foto dihapus.");
}
</script>

<style scoped>
.judul {
  margin-bottom: 10px;
}

.foto {
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  display: block;
}

.tengah {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px;
}
</style>
