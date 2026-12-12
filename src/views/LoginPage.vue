<template>
  <ion-page>
    <ion-header class="main-header">
      <ion-toolbar>
        <ion-title>Masuk</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="login-content">
      <div class="login-container">
        <!-- BRAND -->
        <div class="logo">
          <div class="logo-icon">
            <ion-icon :icon="school"></ion-icon>
          </div>
          <h2>Task<span>Flow</span></h2>
          <p>Kelola tugasmu, tingkatkan produktivitasmu.</p>
        </div>

        <!-- FORM LOGIN -->
        <div class="login-card">
          <div class="form-heading">
            <h3>Selamat datang!</h3>
            <p>Masuk untuk melanjutkan aktivitasmu.</p>
          </div>

          <div class="form-fields">
            <ion-item class="form-item" lines="none">
              <ion-input
                v-model="username"
                label="Username"
                label-placement="floating"
                autocomplete="username"
                placeholder="Masukkan username"
              ></ion-input>
            </ion-item>

            <ion-item class="form-item" lines="none">
              <ion-input
                v-model="password"
                type="password"
                label="Password"
                label-placement="floating"
                autocomplete="current-password"
                placeholder="Masukkan password"
                @keyup.enter="masuk"
              >
                <ion-input-password-toggle
                  slot="end"
                ></ion-input-password-toggle>
              </ion-input>
            </ion-item>
          </div>

          <ion-button
            expand="block"
            class="login-button"
            :disabled="loading"
            @click="masuk"
          >
            <ion-spinner v-if="loading" name="crescent"></ion-spinner>
            <span v-else>Masuk ke Akun</span>
          </ion-button>
        </div>

        <!-- DEMO ACCOUNT -->
        <div class="petunjuk">
          <p>Akun untuk pengujian</p>
          <div class="demo-account">
            <span>Username: <b>zenkyst</b></span>
            <span>Password: <b>12345678</b></span>
          </div>
        </div>

        <div class="login-footer">
          <p>TaskFlow · Your productivity companion</p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from "vue";

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonInput,
  IonInputPasswordToggle,
  IonButton,
  IonSpinner,
  IonIcon,
  useIonRouter,
} from "@ionic/vue";

import { school } from "ionicons/icons";

import { login } from "../services/authService";
import { pesanError } from "../services/api";
import { tampilkanToast } from "../utils/toast";

// State input pengguna
const username = ref("");
const password = ref("");
const loading = ref(false);

const ionRouter = useIonRouter();

// Proses login
async function masuk() {
  if (!username.value.trim() || !password.value) {
    await tampilkanToast("Username dan password wajib diisi.", "warning");
    return;
  }

  loading.value = true;

  try {
    const user = await login(username.value.trim(), password.value);

    password.value = "";

    await tampilkanToast(`Selamat datang, ${user.nama}!`, "success");

    ionRouter.navigate("/home", "root", "replace");
  } catch (err) {
    await tampilkanToast(pesanError(err), "danger");
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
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

.login-content {
  --background: #f5f8fa;
}

.login-container {
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  padding: 35px 20px 25px;
}

/* BRAND */
.logo {
  text-align: center;
  margin-bottom: 30px;
}

.logo-icon {
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  border-radius: 24px;
  background: #e6f5ef;
  color: #15966b;
  font-size: 42px;
}

.logo h2 {
  margin: 0;
  color: #172b3a;
  font-size: 27px;
  font-weight: 800;
  letter-spacing: -1px;
}

.logo h2 span {
  color: #15966b;
}

.logo p {
  margin: 9px 0 0;
  color: #84919d;
  font-size: 13px;
}

/* LOGIN CARD */
.login-card {
  padding: 23px 18px;
  border: 1px solid #eaf0f3;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 8px 25px rgba(23, 43, 58, 0.045);
}

.form-heading {
  margin-bottom: 22px;
}

.form-heading h3 {
  margin: 0;
  color: #172b3a;
  font-size: 20px;
  font-weight: 800;
}

.form-heading p {
  margin: 7px 0 0;
  color: #8996a3;
  font-size: 12px;
}

.form-fields {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.form-item {
  --background: #f7f9fa;
  --border-radius: 12px;
  --padding-start: 13px;
  --inner-padding-end: 12px;
  --min-height: 65px;
  border: 1px solid #eaf0f3;
  border-radius: 12px;
}

.form-item ion-input {
  --color: #263b4a;
  --placeholder-color: #a0abb5;
  font-size: 13px;
}

/* LOGIN BUTTON */
.login-button {
  --background: #15966b;
  --background-activated: #107a57;
  --border-radius: 12px;
  --box-shadow: none;
  --color: #ffffff;
  height: 48px;
  margin: 23px 0 0;
  font-size: 13px;
  font-weight: 700;
}

/* DEMO ACCOUNT */
.petunjuk {
  margin-top: 22px;
  text-align: center;
}

.petunjuk > p {
  margin: 0 0 10px;
  color: #8996a3;
  font-size: 11px;
}

.demo-account {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 18px;
  padding: 13px;
  border: 1px dashed #cbded5;
  border-radius: 12px;
  background: #eef8f3;
  color: #527365;
  font-size: 11px;
}

.demo-account b {
  color: #12845e;
}

/* FOOTER */
.login-footer {
  margin-top: 35px;
  text-align: center;
}

.login-footer p {
  margin: 0;
  color: #a1adb6;
  font-size: 10px;
}
</style>
