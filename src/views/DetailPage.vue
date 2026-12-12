<template>
  <ion-page>
    <ion-header class="main-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Detail Tugas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="detail-content">
      <div class="detail-container">
        <!-- LOADING -->
        <div v-if="loading" class="tengah">
          <ion-spinner name="crescent"></ion-spinner>
          <p>Memuat detail tugas...</p>
        </div>

        <template v-else-if="tugas">
          <!-- INFORMASI TUGAS -->
          <div class="task-info">
            <p class="eyebrow">DETAIL PEKERJAAN</p>
            <h2 class="judul">{{ tugas.judul }}</h2>

            <ion-badge
              class="status-badge"
              :color="tugas.selesai ? 'success' : 'warning'"
            >
              <ion-icon
                :icon="tugas.selesai ? checkmarkCircle : timeOutline"
              ></ion-icon>
              {{ tugas.selesai ? "Selesai" : "Belum selesai" }}
            </ion-badge>

            <div class="completion-section">
              <ion-button
                expand="block"
                class="completion-button"
                :class="{ 'is-completed': tugas.selesai }"
                :disabled="menyimpan"
                @click="ubahStatusTugas"
              >
                <ion-icon
                  slot="start"
                  :icon="tugas.selesai ? timeOutline : checkmarkCircle"
                ></ion-icon>

                {{
                  tugas.selesai ? "Batalkan Status Selesai" : "Selesaikan Tugas"
                }}

                <ion-spinner
                  v-if="menyimpan"
                  slot="end"
                  name="crescent"
                ></ion-spinner>
              </ion-button>

              <p v-if="!tugas.selesai" class="completion-hint">
                <ion-icon :icon="informationCircleOutline"></ion-icon>
                Pastikan foto dokumentasi dan lokasi pengerjaan sudah tersedia.
              </p>

              <p v-else class="completion-success">
                <ion-icon :icon="checkmarkCircle"></ion-icon>
                Tugas ini sudah berhasil diselesaikan.
              </p>
            </div>
          </div>

          <!-- FOTO CARD -->
          <div class="photo-card">
            <div class="photo-heading">
              <div>
                <h3>Dokumentasi Tugas</h3>
                <p>Foto bukti atau catatan pekerjaanmu.</p>
              </div>

              <div class="photo-heading-icon">
                <ion-icon :icon="images"></ion-icon>
              </div>
            </div>

            <!-- PREVIEW FOTO -->
            <div v-if="tugas.foto" class="photo-preview">
              <img :src="tugas.foto" alt="Foto tugas" class="foto" />
            </div>

            <!-- EMPTY FOTO -->
            <div v-else class="empty-photo">
              <div class="empty-photo-icon">
                <ion-icon :icon="camera"></ion-icon>
              </div>
              <h4>Belum ada foto</h4>
              <p>
                Ambil foto papan tulis, catatan, atau bukti tugas untuk disimpan
                di sini.
              </p>
            </div>

            <!-- ACTION BUTTONS -->
            <div class="photo-actions">
              <ion-button
                expand="block"
                class="camera-button"
                :disabled="menyimpan"
                @click="ambilDariKamera"
              >
                <ion-icon slot="start" :icon="camera"></ion-icon>
                Ambil Foto
              </ion-button>

              <ion-button
                expand="block"
                class="gallery-button"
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
                class="delete-button"
                :disabled="menyimpan"
                @click="hapusFoto"
              >
                <ion-icon slot="start" :icon="trash"></ion-icon>
                Hapus Foto
              </ion-button>
            </div>

            <div v-if="menyimpan" class="saving-info">
              <ion-spinner name="crescent"></ion-spinner>
              <span>Menyimpan perubahan...</span>
            </div>
          </div>

          <!-- LOKASI PENGERJAAN (PERTEMUAN 14) -->
          <div class="feature-card">
            <div class="feature-heading">
              <div>
                <h3>Lokasi Pengerjaan</h3>
                <p>Tandai lokasi tempat kamu mengerjakan tugas.</p>
              </div>

              <div class="feature-icon">
                <ion-icon :icon="locate"></ion-icon>
              </div>
            </div>

            <!-- Tampilkan koordinat jika sudah tersedia -->
            <div v-if="tugas.lokasi" class="location-info">
              <p>Latitude: {{ tugas.lokasi.lat.toFixed(6) }}</p>
              <p>Longitude: {{ tugas.lokasi.lng.toFixed(6) }}</p>
              <p>Akurasi ± {{ Math.round(tugas.lokasi.akurasi) }} meter</p>

              <ion-button fill="clear" size="small" @click="bukaPeta">
                Buka di Google Maps
              </ion-button>
            </div>

            <div v-else class="feature-empty">
              <p>Lokasi belum ditandai.</p>
            </div>

            <ion-button
              expand="block"
              class="camera-button"
              :disabled="mencariLokasi || menyimpan"
              @click="tandaiLokasi"
            >
              <ion-icon slot="start" :icon="locate"></ion-icon>
              {{
                mencariLokasi ? "Mencari lokasi..." : "Tandai Lokasi Saat Ini"
              }}
            </ion-button>
          </div>

          <!-- DEADLINE & PENGINGAT (PERTEMUAN 14) -->
          <div class="feature-card">
            <div class="feature-heading">
              <div>
                <h3>Deadline & Pengingat</h3>
                <p>Atur batas waktu penyelesaian tugasmu.</p>
              </div>

              <div class="feature-icon">
                <ion-icon :icon="notifications"></ion-icon>
              </div>
            </div>

            <!-- Input deadline -->
            <div class="deadline-input">
              <label>Deadline Tugas</label>
              <input v-model="deadlineInput" type="datetime-local" />
            </div>

            <p v-if="tugas.deadline" class="location-info">
              Pengingat aktif untuk deadline
              {{ formatTanggal(tugas.deadline) }}
            </p>

            <div class="feature-actions">
              <ion-button
                expand="block"
                class="camera-button"
                :disabled="menyimpan"
                @click="aturPengingat"
              >
                <ion-icon slot="start" :icon="notifications"></ion-icon>
                Simpan & Ingatkan 1 Jam Sebelumnya
              </ion-button>

              <ion-button
                expand="block"
                fill="outline"
                class="gallery-button"
                @click="tesNotifikasi"
              >
                Tes Notifikasi (10 detik)
              </ion-button>

              <ion-button
                v-if="tugas.deadline"
                expand="block"
                fill="clear"
                color="danger"
                @click="batalPengingat"
              >
                Batalkan Pengingat
              </ion-button>
            </div>
          </div>

          <div class="detail-footer">
            <p>TaskFlow · Your productivity companion</p>
          </div>
        </template>

        <!-- DATA TIDAK DITEMUKAN -->
        <div v-else class="not-found">
          <ion-icon :icon="alertCircleOutline"></ion-icon>
          <h3>Tugas tidak ditemukan</h3>
          <p>Data tugas yang kamu cari tidak tersedia.</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Geolocation } from "@capacitor/geolocation";
import { LocalNotifications } from "@capacitor/local-notifications";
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

import {
  camera,
  images,
  checkmarkCircle,
  timeOutline,
  trash,
  alertCircleOutline,
  locate,
  notifications,
  informationCircleOutline,
} from "ionicons/icons";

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

// STATE GEOLOCATION
const mencariLokasi = ref(false);

// STATE DEADLINE
const deadlineInput = ref("");

// Mengambil detail tugas berdasarkan ID dari URL
async function muat() {
  loading.value = true;

  try {
    const id = Number(route.params.id);
    tugas.value = await tugasApi.ambilSatu(id);

    // Mengisi input deadline jika sebelumnya sudah tersimpan
    if (tugas.value.deadline) {
      const tanggal = new Date(tugas.value.deadline);
      const offset = tanggal.getTimezoneOffset();

      deadlineInput.value = new Date(tanggal.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 16);
    }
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

async function ubahStatusTugas() {
  if (!tugas.value) return;

  const statusBaru = !tugas.value.selesai;

  // Validasi sebelum menyelesaikan tugas
  if (statusBaru) {
    if (!tugas.value.foto && !tugas.value.lokasi) {
      await tampilkanToast(
        "Tambahkan foto dan tandai lokasi terlebih dahulu!",
        "warning",
      );
      return;
    }

    if (!tugas.value.foto) {
      await tampilkanToast(
        "Foto dokumentasi wajib diisi sebelum menyelesaikan tugas.",
        "warning",
      );
      return;
    }

    if (!tugas.value.lokasi) {
      await tampilkanToast(
        "Lokasi pengerjaan wajib ditandai sebelum menyelesaikan tugas.",
        "warning",
      );
      return;
    }
  }

  await simpan(
    { selesai: statusBaru },
    statusBaru ? "Tugas berhasil diselesaikan!" : "Status tugas dikembalikan.",
  );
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

// Memeriksa dan meminta izin lokasi
async function izinLokasi(): Promise<boolean> {
  let izin = await Geolocation.checkPermissions();

  if (izin.location !== "granted") {
    izin = await Geolocation.requestPermissions();
  }

  if (izin.location === "granted") return true;

  await tampilkanToast(
    "Izin lokasi ditolak. Aktifkan izin lokasi melalui Pengaturan HP.",
    "warning",
  );
  return false;
}

// Mengambil dan menyimpan lokasi GPS saat ini
async function tandaiLokasi() {
  if (!tugas.value) return;

  if (!(await izinLokasi())) return;

  mencariLokasi.value = true;

  try {
    const posisi = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });

    await simpan(
      {
        lokasi: {
          lat: posisi.coords.latitude,
          lng: posisi.coords.longitude,
          akurasi: posisi.coords.accuracy,
        },
      },
      "Lokasi berhasil disimpan.",
    );
  } catch (err) {
    await tampilkanToast(
      "Gagal membaca lokasi: " +
        pesanError(err) +
        " Pastikan GPS/Lokasi aktif.",
      "danger",
    );
  } finally {
    mencariLokasi.value = false;
  }
}

// Membuka koordinat lokasi di Google Maps
function bukaPeta() {
  if (!tugas.value?.lokasi) return;

  const { lat, lng } = tugas.value.lokasi;

  window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
}

// Mengubah format tanggal agar mudah dibaca
function formatTanggal(nilai: string) {
  return new Date(nilai).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// Memeriksa dan meminta izin notifikasi
async function izinNotifikasi(): Promise<boolean> {
  let izin = await LocalNotifications.checkPermissions();

  if (izin.display !== "granted") {
    izin = await LocalNotifications.requestPermissions();
  }

  if (izin.display !== "granted") {
    await tampilkanToast("Izin notifikasi ditolak.", "warning");
    return false;
  }

  return true;
}

// Fungsi umum untuk menjadwalkan notifikasi
async function jadwalkan(id: number, waktu: Date, judul: string, isi: string) {
  await LocalNotifications.schedule({
    notifications: [
      {
        id,
        title: judul,
        body: isi,
        schedule: {
          at: waktu,
          allowWhileIdle: true,
        },
        extra: {
          tugasId: tugas.value?.id,
        },
      },
    ],
  });
}

// Menyimpan deadline dan menjadwalkan pengingat
async function aturPengingat() {
  if (!tugas.value) return;

  if (!deadlineInput.value) {
    await tampilkanToast(
      "Isi tanggal dan jam deadline terlebih dahulu.",
      "warning",
    );
    return;
  }

  const deadline = new Date(deadlineInput.value);

  if (deadline.getTime() <= Date.now()) {
    await tampilkanToast("Deadline harus di masa depan.", "warning");
    return;
  }

  let waktuIngat = new Date(deadline.getTime() - 60 * 60 * 1000);

  // Jika deadline kurang dari 1 jam lagi,
  // notifikasi akan muncul 5 detik dari sekarang.
  if (waktuIngat.getTime() <= Date.now()) {
    waktuIngat = new Date(Date.now() + 5000);
  }

  if (!(await izinNotifikasi())) return;

  try {
    // Batalkan pengingat lama jika ada
    await LocalNotifications.cancel({
      notifications: [{ id: tugas.value.id }],
    });

    // Jadwalkan pengingat baru
    await jadwalkan(
      tugas.value.id,
      waktuIngat,
      "Deadline tugas sebentar lagi!",
      `"${tugas.value.judul}" deadline ${formatTanggal(deadlineInput.value)}`,
    );

    // Simpan deadline ke server
    await simpan(
      { deadline: deadlineInput.value },
      `Pengingat dijadwalkan: ${waktuIngat.toLocaleString("id-ID")}`,
    );
  } catch (err) {
    await tampilkanToast("Gagal menjadwalkan: " + pesanError(err), "danger");
  }
}

// Notifikasi percobaan yang muncul 10 detik kemudian
async function tesNotifikasi() {
  if (!tugas.value) return;

  if (!(await izinNotifikasi())) return;

  await jadwalkan(
    tugas.value.id + 100000,
    new Date(Date.now() + 10000),
    "Tes Notifikasi",
    `Ini notifikasi uji untuk "${tugas.value.judul}"`,
  );

  await tampilkanToast(
    "Notifikasi muncul 10 detik lagi. Coba keluar dari aplikasi.",
    "success",
  );
}

// Membatalkan pengingat deadline
async function batalPengingat() {
  if (!tugas.value) return;

  await LocalNotifications.cancel({
    notifications: [{ id: tugas.value.id }],
  });

  deadlineInput.value = "";

  await simpan({ deadline: undefined }, "Pengingat dibatalkan.");
}
</script>

<style scoped>
/* HEADER */
.main-header {
  background: #ffffff;
}

.main-header ion-toolbar {
  --background: #ffffff;
  --color: #172b3a;
  --border-color: transparent;
  --padding-top: 5px;
  --padding-bottom: 5px;
  --padding-start: 10px;
  --padding-end: 10px;
}

/* PAGE */
.detail-content {
  --background: #f5f8fa;
}

.detail-container {
  width: 100%;
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 16px 30px;
}

/* TASK INFORMATION */
.task-info {
  margin-bottom: 24px;
}

.eyebrow {
  margin: 0 0 9px;
  color: #15966b;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.6px;
}

.judul {
  margin: 0 0 13px;
  color: #172b3a;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.7px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

.status-badge ion-icon {
  font-size: 13px;
}

/* PHOTO CARD */
.photo-card {
  padding: 19px;
  border: 1px solid #eaf0f3;
  border-radius: 19px;
  background: #ffffff;
  box-shadow: 0 5px 20px rgba(23, 43, 58, 0.035);
}

.photo-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.photo-heading h3 {
  margin: 0;
  color: #172b3a;
  font-size: 17px;
  font-weight: 800;
}

.photo-heading p {
  margin: 6px 0 0;
  color: #8996a3;
  font-size: 11px;
  line-height: 1.5;
}

.photo-heading-icon {
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 13px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 23px;
}

/* PHOTO PREVIEW */
.photo-preview {
  overflow: hidden;
  margin-bottom: 17px;
  border-radius: 14px;
  background: #f1f5f3;
}

.foto {
  display: block;
  width: 100%;
  max-height: 380px;
  object-fit: contain;
}

/* EMPTY PHOTO */
.empty-photo {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px 17px;
  margin-bottom: 17px;
  border: 1px dashed #cbded5;
  border-radius: 14px;
  background: #f7fbf9;
  text-align: center;
}

.empty-photo-icon {
  width: 58px;
  height: 58px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 13px;
  border-radius: 18px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 29px;
}

.empty-photo h4 {
  margin: 0;
  color: #263b4a;
  font-size: 14px;
  font-weight: 800;
}

.empty-photo p {
  max-width: 260px;
  margin: 8px 0 0;
  color: #8996a3;
  font-size: 11px;
  line-height: 1.6;
}

/* BUTTONS */
.photo-actions {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.photo-actions ion-button {
  height: 45px;
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  --border-radius: 11px;
}

.camera-button {
  --background: #15966b;
  --background-activated: #107a57;
  --box-shadow: none;
  --color: #ffffff;
}

.gallery-button {
  --border-color: #15966b;
  --color: #15966b;
  --background-activated: #e6f5ef;
  --box-shadow: none;
}

.delete-button {
  --color: #dc5555;
}

/* FEATURE CARD: LOKASI & DEADLINE */
.feature-card {
  padding: 19px;
  margin-top: 17px;
  border: 1px solid #eaf0f3;
  border-radius: 19px;
  background: #ffffff;
  box-shadow: 0 5px 20px rgba(23, 43, 58, 0.035);
}

.feature-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.feature-heading h3 {
  margin: 0;
  color: #172b3a;
  font-size: 17px;
  font-weight: 800;
}

.feature-heading p {
  margin: 6px 0 0;
  color: #8996a3;
  font-size: 11px;
  line-height: 1.5;
}

.feature-icon {
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 13px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 23px;
}

.feature-empty {
  padding: 12px;
  margin-bottom: 15px;
  border-radius: 10px;
  background: #f7fbf9;
  color: #8996a3;
  font-size: 12px;
}

.feature-empty p {
  margin: 0;
}

.location-info {
  padding: 12px;
  margin-bottom: 15px;
  border-radius: 10px;
  background: #f7fbf9;
  color: #526575;
  font-size: 12px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.location-info p {
  margin: 3px 0;
}

.deadline-input {
  margin-bottom: 16px;
}

.deadline-input label {
  display: block;
  margin-bottom: 9px;
  color: #526575;
  font-size: 12px;
  font-weight: 700;
}

.deadline-input input {
  width: 100%;
  padding: 13px;
  border: 1px solid #dce7e2;
  border-radius: 10px;
  background: #f7fbf9;
  color: #172b3a;
  font-family: inherit;
  font-size: 13px;
  box-sizing: border-box;
}

.feature-actions {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

/* SAVING */
.saving-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 15px;
  color: #8996a3;
  font-size: 11px;
}

.saving-info ion-spinner {
  color: #15966b;
}

/* STATES */
.tengah,
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 55px 20px;
  text-align: center;
}

.tengah ion-spinner {
  color: #15966b;
}

.tengah p {
  color: #8996a3;
  font-size: 12px;
}

.not-found ion-icon {
  color: #d39a45;
  font-size: 42px;
}

.not-found h3 {
  margin: 14px 0 0;
  color: #263b4a;
  font-size: 16px;
  font-weight: 800;
}

.not-found p {
  color: #8996a3;
  font-size: 12px;
}

/* SECTION TOMBOL PENYELESAIAN */
.completion-section {
  margin: 24px 0;
}

/* TOMBOL UTAMA */
.completion-button {
  --background: #16a34a;
  --background-hover: #15803d;
  --background-activated: #166534;
  --color: #ffffff;
  --border-radius: 14px;
  --box-shadow: 0 5px 14px rgba(22, 163, 74, 0.2);

  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.2px;
  min-height: 52px;
  margin: 0;
}

/* KONDISI SUDAH SELESAI */
.completion-button.is-completed {
  --background: #e5e7eb;
  --background-hover: #d1d5db;
  --background-activated: #d1d5db;
  --color: #374151;
  --box-shadow: none;
}

/* KETERANGAN PERSYARATAN */
.completion-hint,
.completion-success {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12px;
  line-height: 1.5;
  margin: 10px 4px 0;
}

.completion-hint {
  color: var(--ion-color-medium);
}

.completion-success {
  color: #16a34a;
}

.completion-hint ion-icon,
.completion-success ion-icon {
  font-size: 16px;
  flex-shrink: 0;
  margin-top: 1px;
}

/* FOOTER */
.detail-footer {
  padding: 25px 0 5px;
  text-align: center;
}

.detail-footer p {
  margin: 0;
  color: #a1adb6;
  font-size: 10px;
}
</style>
