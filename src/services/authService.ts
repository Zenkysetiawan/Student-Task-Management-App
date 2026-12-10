import api from "./api";
import { simpanSesi, hapusSesi } from "./sesi";
import type { User } from "./sesi";
import { hapusCache } from "./tugasService";

// Bentuk data user di db.json
interface UserDb extends User {
  password: string;
}

// Fungsi login
export async function login(username: string, password: string): Promise<User> {
  // Memeriksa username dan password ke server
  const res = await api.get<UserDb[]>("/users", {
    params: {
      username,
      password,
    },
  });

  // Jika data pengguna tidak ditemukan
  if (res.data.length === 0) {
    throw new Error("Username atau password salah.");
  }

  const u = res.data[0];

  // Mengambil data pengguna tanpa password
  const user: User = {
    id: u.id,
    username: u.username,
    nama: u.nama,
  };

  // Membuat token simulasi
  const token = btoa(`${user.id}:${Date.now()}`);

  // Menyimpan sesi login ke Preferences
  await simpanSesi({
    token,
    user,
  });

  return user;
}

// Fungsi logout
export async function logout(): Promise<void> {
  await hapusSesi();
  await hapusCache();
}
