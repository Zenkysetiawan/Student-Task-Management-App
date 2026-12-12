import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.zenky.taskflow",
  appName: "TaskFlow",
  webDir: "dist",

  server: {
    cleartext: true,
  },

  android: {
    allowMixedContent: true,
  },

  plugins: {
    SystemBars: {
      insetsHandling: "css",
      style: "LIGHT",
      hidden: false,
    },
  },
};

export default config;
