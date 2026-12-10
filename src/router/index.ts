import { createRouter, createWebHistory } from "@ionic/vue-router";

import type { RouteRecordRaw } from "vue-router";

import HomePage from "../views/HomePage.vue";
import { ambilSesi } from "../services/sesi";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    redirect: "/home",
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/LoginPage.vue"),
  },
  {
    path: "/home",
    name: "Home",
    component: HomePage,
    meta: {
      butuhLogin: true,
    },
  },

  {
    path: "/tugas/:id",
    name: "Detail",
    component: () => import("../views/DetailPage.vue"),
    meta: { butuhLogin: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Navigation Guard
router.beforeEach(async (to) => {
  const sesi = await ambilSesi();

  // Belum login, tetapi ingin membuka halaman yang dilindungi
  if (to.meta.butuhLogin && !sesi) {
    return "/login";
  }

  // Sudah login, tetapi mencoba membuka halaman login
  if (to.path === "/login" && sesi) {
    return "/home";
  }

  // Pengguna diperbolehkan melanjutkan navigasi
  return true;
});

export default router;
