<template>
  <ion-page>
    <!-- HEADER -->
    <ion-header class="main-header">
      <ion-toolbar>
        <ion-title>
          <div class="brand">
            <div class="brand-icon">
              <ion-icon :icon="checkmarkCircle"></ion-icon>
            </div>
            <span>Task<span class="brand-accent">Flow</span></span>
          </div>
        </ion-title>

        <ion-buttons slot="end">
          <ion-button class="logout-button" @click="keluar">
            <ion-icon slot="icon-only" :icon="logOutOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="main-content">
      <div class="page-container">
        <!-- GREETING -->
        <div class="welcome-section">
          <div>
            <p class="eyebrow">PERSONAL WORKSPACE</p>
            <h1>Halo, {{ namaUser }} 👋</h1>
            <p class="welcome-subtitle">Yuk, selesaikan tugasmu hari ini.</p>
          </div>
        </div>

        <!-- STATUS KONEKSI -->
        <div class="connection-status" :class="isOnline ? 'online' : 'offline'">
          <span class="status-dot"></span>
          <span>
            {{ isOnline ? "Terhubung ke internet" : "Kamu sedang offline" }}
          </span>
        </div>

        <!-- BANNER CACHE -->
        <div v-if="!isOnline || dariCache" class="offline-banner">
          <ion-icon :icon="cloudOfflineOutline"></ion-icon>
          <span v-if="!isOnline">
            Mode offline aktif. Menampilkan data tersimpan.
          </span>
          <span v-else> Server tidak terjangkau. Menampilkan data cache. </span>
        </div>

        <!-- SUMMARY CARD -->
        <div class="summary-card">
          <div class="summary-top">
            <div>
              <p class="summary-label">TOTAL TUGAS</p>
              <h2>{{ tugas.length }}</h2>
              <p class="summary-caption">Tugas dalam daftar kamu</p>
            </div>

            <div class="summary-icon">
              <ion-icon :icon="checkmarkCircle"></ion-icon>
            </div>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-bottom">
            <div>
              <span class="summary-number">{{ jumlahBelum }}</span>
              <span class="summary-detail">Belum selesai</span>
            </div>

            <div>
              <span class="summary-number">
                {{ tugas.length - jumlahBelum }}
              </span>
              <span class="summary-detail">Selesai</span>
            </div>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{
                width: tugas.length
                  ? ((tugas.length - jumlahBelum) / tugas.length) * 100 + '%'
                  : '0%',
              }"
            ></div>
          </div>
        </div>

        <!-- FORM TAMBAH -->
        <div class="section-heading">
          <div>
            <h3>Daftar tugas</h3>
            <p>Kelola semua pekerjaanmu di sini.</p>
          </div>
        </div>

        <div class="add-task-card">
          <ion-input
            v-model="judulBaru"
            placeholder="Apa yang ingin kamu kerjakan?"
            :disabled="!bisaUbah"
            @keyup.enter="tambahTugas"
          ></ion-input>

          <ion-button
            class="add-button"
            :disabled="menyimpan || !bisaUbah"
            @click="tambahTugas"
          >
            <ion-icon slot="start" :icon="checkmarkCircle"></ion-icon>
            Tambah
          </ion-button>
        </div>

        <!-- FILTER -->
        <div class="filter-container">
          <ion-segment v-model="filter" class="task-filter">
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
        </div>

        <!-- LOADING -->
        <div v-if="loading" class="state-container">
          <ion-spinner name="crescent"></ion-spinner>
          <p>Sedang memuat tugas...</p>
        </div>

        <!-- ERROR -->
        <div v-else-if="errorMuat" class="state-container">
          <ion-icon :icon="cloudOfflineOutline" class="state-icon"></ion-icon>
          <h3>Gagal memuat data</h3>
          <p>{{ errorMuat }}</p>

          <ion-button fill="outline" @click="muatData()">
            Coba lagi
          </ion-button>
        </div>

        <!-- TASK LIST -->
        <ion-list v-else class="task-list">
          <ion-item-sliding v-for="(t, index) in tugasTampil" :key="t.id">
            <ion-item class="task-item" lines="none">
              <ion-button
                slot="start"
                fill="clear"
                class="check-button"
                :disabled="!bisaUbah"
                @click="toggleSelesai(t)"
              >
                <ion-icon
                  slot="icon-only"
                  :icon="t.selesai ? checkmarkCircle : ellipseOutline"
                  :class="t.selesai ? 'checked-icon' : 'unchecked-icon'"
                ></ion-icon>
              </ion-button>

              <ion-label :class="{ selesai: t.selesai }">
                <p class="task-number">
                  TASK {{ String(index + 1).padStart(2, "0") }}
                </p>
                <h3>{{ t.judul }}</h3>
                <p class="task-status">
                  {{ t.selesai ? "Sudah diselesaikan" : "Sedang dikerjakan" }}
                </p>
              </ion-label>
              <!-- Indikator jika tugas memiliki foto -->
              <ion-icon
                v-if="t.foto"
                :icon="imageOutline"
                color="medium"
              ></ion-icon>

              <!-- Tombol menuju detail tugas -->
              <ion-button
                slot="end"
                fill="clear"
                :router-link="`/tugas/${t.id}`"
              >
                <ion-icon slot="icon-only" :icon="chevronForward"></ion-icon>
              </ion-button>
            </ion-item>

            <ion-item-options side="end">
              <ion-item-option
                color="danger"
                :disabled="!bisaUbah"
                @click="hapusTugas(t)"
              >
                <ion-icon slot="icon-only" :icon="trash"></ion-icon>
              </ion-item-option>
            </ion-item-options>
          </ion-item-sliding>
        </ion-list>

        <!-- EMPTY STATE -->
        <div
          v-if="!loading && !errorMuat && tugasTampil.length === 0"
          class="empty-state"
        >
          <div class="empty-icon">
            <ion-icon :icon="checkmarkCircle"></ion-icon>
          </div>

          <h3>Belum ada tugas</h3>
          <p>
            {{
              filter === "semua"
                ? "Tambahkan tugas pertamamu dan mulai produktif."
                : "Tidak ada tugas dalam kategori ini."
            }}
          </p>
        </div>

        <!-- FOOTER -->
        <div class="page-footer">
          <p>TaskFlow · Your productivity companion</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
// 1. IMPORT VUE
import { ref, computed, watch, onMounted, onUnmounted } from "vue";

// 2. IMPORT IONIC
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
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
  useIonRouter,
} from "@ionic/vue";

import type { RefresherCustomEvent } from "@ionic/vue";

// 3. IMPORT ICON
import {
  trash,
  checkmarkCircle,
  ellipseOutline,
  logOutOutline,
  cloudOfflineOutline,
  chevronForward,
  imageOutline,
} from "ionicons/icons";

// 4. IMPORT CAPACITOR
import { Capacitor } from "@capacitor/core";
import { Network } from "@capacitor/network";

import type { PluginListenerHandle } from "@capacitor/core";

// 5. IMPORT SERVICE
import * as tugasApi from "../services/tugasService";
import { pesanError } from "../services/api";
import { ambilSesi } from "../services/sesi";
import { logout } from "../services/authService";

import { tampilkanToast } from "../utils/toast";
import type { Tugas } from "../types/tugas";

// ========================================
// 1. STATE
// ========================================

const tugas = ref<Tugas[]>([]);
const judulBaru = ref("");
const filter = ref("semua");

const loading = ref(false);
const menyimpan = ref(false);
const errorMuat = ref("");

const namaUser = ref("");
const isOnline = ref(true);
const dariCache = ref(false);

const platform = Capacitor.getPlatform();

const ionRouter = useIonRouter();

// Menyimpan listener jaringan
let networkListener: PluginListenerHandle | null = null;

// ========================================
// 2. DATA TURUNAN
// ========================================

// Menghitung tugas yang belum selesai
const jumlahBelum = computed(
  () => tugas.value.filter((t) => !t.selesai).length,
);

// Memfilter daftar tugas
const tugasTampil = computed(() => {
  if (filter.value === "belum") {
    return tugas.value.filter((t) => !t.selesai);
  }

  if (filter.value === "selesai") {
    return tugas.value.filter((t) => t.selesai);
  }

  return tugas.value;
});

// Mengatur izin CRUD
const bisaUbah = computed(() => isOnline.value && !dariCache.value);

// ========================================
// 3. CACHE OTOMATIS
// ========================================

// Setiap perubahan data tugas akan disimpan ke Preferences
watch(
  tugas,
  (nilai) => {
    tugasApi.simpanCache(nilai);
  },
  { deep: true },
);

// ========================================
// 4. GET: MENGAMBIL DATA
// ========================================

async function muatData(tampilkanLoading = true) {
  if (tampilkanLoading) {
    loading.value = true;
  }

  errorMuat.value = "";

  try {
    const hasil = await tugasApi.ambilSemua();

    tugas.value = hasil.data;
    dariCache.value = hasil.dariCache;
  } catch (err) {
    errorMuat.value = pesanError(err);
  } finally {
    loading.value = false;
  }
}

// ========================================
// 5. MENGAMBIL IDENTITAS PENGGUNA
// ========================================

onIonViewWillEnter(async () => {
  const sesi = await ambilSesi();

  namaUser.value = sesi?.user.nama ?? "";

  await muatData();
});

// ========================================
// 6. REFRESH DATA
// ========================================

async function segarkan(ev: RefresherCustomEvent) {
  await muatData(false);

  ev.target.complete();
}

// ========================================
// 7. MEMANTAU JARINGAN
// ========================================

onMounted(async () => {
  // Memeriksa status jaringan saat ini
  const status = await Network.getStatus();

  isOnline.value = status.connected;

  // Memantau perubahan jaringan
  networkListener = await Network.addListener(
    "networkStatusChange",
    (status) => {
      isOnline.value = status.connected;

      if (status.connected) {
        tampilkanToast("Kembali online. Menyinkronkan data...", "success");

        // Mengambil data terbaru dari server
        muatData(false);
      } else {
        tampilkanToast("Koneksi terputus. Beralih ke mode offline.", "warning");
      }
    },
  );
});

// Membersihkan listener
onUnmounted(() => {
  networkListener?.remove();
});

// ========================================
// 8. POST: TAMBAH TUGAS
// ========================================

async function tambahTugas() {
  const judul = judulBaru.value.trim();

  if (judul === "") {
    await tampilkanToast("Judul tugas tidak boleh kosong.", "warning");

    return;
  }

  if (!bisaUbah.value) return;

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

// ========================================
// 9. PUT: UBAH STATUS TUGAS
// ========================================

async function toggleSelesai(t: Tugas) {
  if (!bisaUbah.value) return;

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

// ========================================
// 10. DELETE: HAPUS TUGAS
// ========================================

async function hapusTugas(t: Tugas) {
  if (!bisaUbah.value) return;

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

// ========================================
// 11. LOGOUT
// ========================================

async function keluar() {
  const alert = await alertController.create({
    header: "Keluar?",
    message: "Sesi login dan data tersimpan di perangkat akan dihapus.",
    buttons: [
      {
        text: "Batal",
        role: "cancel",
      },
      {
        text: "Keluar",
        role: "confirm",
      },
    ],
  });

  await alert.present();

  const { role } = await alert.onDidDismiss();

  if (role !== "confirm") return;

  await logout();

  ionRouter.navigate("/login", "root", "replace");
}
</script>

<style scoped>
/* ==================================
   GLOBAL PAGE
================================== */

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

.main-content {
  --background: #f5f8fa;
}

.page-container {
  max-width: 680px;
  margin: 0 auto;
  padding: 20px 16px 30px;
}

/* ==================================
   BRAND
================================== */

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.7px;
}

.brand-icon {
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 21px;
}

.brand-accent {
  color: #15966b;
}

.logout-button {
  --color: #64748b;
  --background: #f1f5f9;
  --border-radius: 12px;
  width: 40px;
  height: 40px;
}

/* ==================================
   WELCOME SECTION
================================== */

.welcome-section {
  margin: 12px 0 22px;
}

.eyebrow {
  margin: 0 0 9px;
  color: #15966b;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.7px;
}

.welcome-section h1 {
  margin: 0;
  color: #172b3a;
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.8px;
}

.welcome-subtitle {
  margin: 8px 0 0;
  color: #84919d;
  font-size: 13px;
}

/* ==================================
   CONNECTION STATUS
================================== */

.connection-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  margin-bottom: 15px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
}

.connection-status.online {
  color: #12845e;
  background: #e5f7ef;
}

.connection-status.offline {
  color: #b45309;
  background: #fff3df;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

/* ==================================
   OFFLINE BANNER
================================== */

.offline-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px;
  margin-bottom: 16px;
  border: 1px solid #f3d9a9;
  border-radius: 13px;
  background: #fff8e9;
  color: #9a5b13;
  font-size: 12px;
  line-height: 1.5;
}

.offline-banner ion-icon {
  flex-shrink: 0;
  font-size: 20px;
}

/* ==================================
   SUMMARY CARD
================================== */

.summary-card {
  padding: 21px;
  border-radius: 20px;
  background: linear-gradient(135deg, #173b38, #145b4c);
  color: #ffffff;
  box-shadow: 0 10px 25px rgba(20, 91, 76, 0.12);
}

.summary-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.summary-label {
  margin: 0 0 8px;
  color: #b7d8cb;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.summary-top h2 {
  margin: 0;
  color: #ffffff;
  font-size: 38px;
  font-weight: 800;
}

.summary-caption {
  margin: 5px 0 0;
  color: #c1d9d0;
  font-size: 12px;
}

.summary-icon {
  width: 48px;
  height: 48px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.13);
  color: #a8e7ce;
  font-size: 27px;
}

.summary-divider {
  height: 1px;
  margin: 19px 0;
  background: rgba(255, 255, 255, 0.17);
}

.summary-bottom {
  display: flex;
  gap: 35px;
}

.summary-bottom > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-number {
  color: #ffffff;
  font-size: 21px;
  font-weight: 800;
}

.summary-detail {
  color: #c1d9d0;
  font-size: 11px;
}

.progress-track {
  height: 6px;
  margin-top: 18px;
  overflow: hidden;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.18);
}

.progress-fill {
  height: 100%;
  border-radius: 20px;
  background: #8de0b9;
  transition: width 0.3s ease;
}

/* ==================================
   SECTION HEADING
================================== */

.section-heading {
  margin: 27px 0 14px;
}

.section-heading h3 {
  margin: 0;
  color: #172b3a;
  font-size: 18px;
  font-weight: 800;
}

.section-heading p {
  margin: 5px 0 0;
  color: #8996a3;
  font-size: 12px;
}

/* ==================================
   ADD TASK FORM
================================== */

.add-task-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px;
  border: 1px solid #e8edf1;
  border-radius: 15px;
  background: #ffffff;
  box-shadow: 0 4px 15px rgba(23, 43, 58, 0.035);
}

.add-task-card ion-input {
  --padding-start: 10px;
  --padding-end: 5px;
  --color: #253849;
  --placeholder-color: #a0abb5;
  font-size: 12px;
}

.add-button {
  --background: #15966b;
  --background-activated: #107a57;
  --border-radius: 11px;
  --box-shadow: none;
  --color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  margin: 0;
}

/* ==================================
   FILTER
================================== */

.filter-container {
  margin: 20px 0 14px;
}

.task-filter {
  padding: 4px;
  border-radius: 13px;
  background: #eaf0f3;
}

.task-filter ion-segment-button {
  --indicator-color: #ffffff;
  --color: #82909d;
  --color-checked: #15966b;
  --border-radius: 10px;
  min-height: 37px;
  font-size: 11px;
  font-weight: 700;
  text-transform: none;
}

/* ==================================
   TASK LIST
================================== */

.task-list {
  padding: 0;
  background: transparent;
}

.task-item {
  --background: #ffffff;
  --border-radius: 14px;
  --padding-start: 9px;
  --inner-padding-end: 12px;
  --min-height: 76px;
  margin-bottom: 9px;
  border: 1px solid #eaf0f3;
  border-radius: 14px;
  box-shadow: 0 3px 12px rgba(23, 43, 58, 0.025);
}

.check-button {
  --color: #a8b5bd;
  margin-right: 5px;
  font-size: 23px;
}

.checked-icon {
  color: #15966b;
}

.unchecked-icon {
  color: #b6c2ca;
}

.task-item ion-label {
  margin: 12px 0;
}

.task-number {
  margin: 0 0 5px;
  color: #9aa7b1;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1px;
}

.task-item h3 {
  margin: 0;
  color: #263b4a;
  font-size: 13px;
  font-weight: 700;
}

.task-status {
  margin: 5px 0 0;
  color: #9aa7b1;
  font-size: 10px;
}

.selesai h3 {
  color: #a0abb5;
  text-decoration: line-through;
}

/* ==================================
   EMPTY & LOADING STATE
================================== */

.empty-state,
.state-container {
  padding: 35px 18px;
  text-align: center;
}

.empty-icon {
  width: 62px;
  height: 62px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 15px;
  border-radius: 20px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 31px;
}

.empty-state h3,
.state-container h3 {
  margin: 0;
  color: #263b4a;
  font-size: 15px;
  font-weight: 800;
}

.empty-state p,
.state-container p {
  max-width: 260px;
  margin: 8px auto 0;
  color: #8996a3;
  font-size: 12px;
  line-height: 1.6;
}

.state-container ion-spinner {
  color: #15966b;
  transform: scale(1.2);
}

.state-icon {
  margin-bottom: 12px;
  color: #d39a45;
  font-size: 32px;
}

/* ==================================
   FOOTER
================================== */

.page-footer {
  padding: 22px 0 8px;
  text-align: center;
}

.page-footer p {
  margin: 0;
  color: #a1adb6;
  font-size: 10px;
  letter-spacing: 0.3px;
}

/* ==================================
   RESPONSIVE
================================== */

@media (min-width: 600px) {
  .page-container {
    padding: 28px 25px 40px;
  }

  .welcome-section h1 {
    font-size: 29px;
  }

  .summary-card {
    padding: 25px;
  }
}
</style>
