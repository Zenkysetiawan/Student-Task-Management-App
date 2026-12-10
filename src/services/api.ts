import axios from "axios";
import { ambilSesi } from "./sesi";

// 1. Membuat instance Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Interceptor: memasang token secara otomatis
api.interceptors.request.use(async (config) => {
  const sesi = await ambilSesi();

  if (sesi) {
    config.headers.Authorization = `Bearer ${sesi.token}`;
  }

  return config;
});

// 3. Mengubah error menjadi pesan yang mudah dipahami
export function pesanError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.code === "ECONNABORTED") {
      return "Server terlalu lama merespons (timeout).";
    }

    if (!err.response) {
      return "Tidak dapat terhubung ke server. Pastikan server API menyala.";
    }

    if (err.response.status === 404) {
      return "Data tidak ditemukan (404).";
    }

    return `Terjadi kesalahan di server (kode ${err.response.status}).`;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "Terjadi kesalahan yang tidak diketahui.";
}

export default api;
