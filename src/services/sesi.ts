import { simpanJSON, ambilJSON, hapusData } from "./storage";

// Informasi pengguna
export interface User {
  id: number;
  username: string;
  nama: string;
}

// Informasi sesi login
export interface Sesi {
  token: string;
  user: User;
}

// Key penyimpanan sesi
const KUNCI_SESI = "sesi-login";

// Menyimpan sesi pengguna
export function simpanSesi(sesi: Sesi) {
  return simpanJSON(KUNCI_SESI, sesi);
}

// Mengambil sesi pengguna
export function ambilSesi() {
  return ambilJSON<Sesi>(KUNCI_SESI);
}

// Menghapus sesi pengguna
export function hapusSesi() {
  return hapusData(KUNCI_SESI);
}
