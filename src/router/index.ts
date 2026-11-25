import { createRouter, createWebHistory } from "@ionic/vue-router";

import TabsPage from "@/views/TabsPage.vue";
import HomePage from "@/views/HomePage.vue";
import DeadlinePage from "@/views/DeadlinePage.vue";
import ProfilePage from "@/views/ProfilePage.vue";

const routes = [
  {
    path: "/",
    redirect: "/tabs/tugas",
  },
  {
    path: "/tabs",
    component: TabsPage,
    children: [
      {
        path: "tugas",
        component: HomePage,
      },
      {
        path: "deadline",
        component: DeadlinePage,
      },
      {
        path: "profil",
        component: ProfilePage,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
