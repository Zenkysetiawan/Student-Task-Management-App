import axios from "axios";

// Membuat instance Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Mengubah error teknis menjadi pesan yang mudah dipahami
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
