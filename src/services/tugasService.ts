import api from "./api";
import { simpanJSON, ambilJSON, hapusData } from "./storage";

import type { Tugas, TugasBaru } from "../types/tugas";

// Key untuk menyimpan cache tugas
const KUNCI_CACHE = "cache-tugas";

// Bentuk hasil pengambilan data
export interface HasilTugas {
  data: Tugas[];
  dariCache: boolean;
}

// GET: mengambil tugas dengan fallback cache
export async function ambilSemua(): Promise<HasilTugas> {
  try {
    const res = await api.get<Tugas[]>("/tugas", {
      params: {
        _sort: "id",
        _order: "desc",
      },
    });

    // Simpan data terbaru ke penyimpanan lokal
    await simpanCache(res.data);

    return {
      data: res.data,
      dariCache: false,
    };
  } catch (err) {
    // Jika server gagal, ambil data dari cache
    const cache = await ambilJSON<Tugas[]>(KUNCI_CACHE);

    if (cache) {
      return {
        data: cache,
        dariCache: true,
      };
    }

    // Jika cache belum tersedia, teruskan error
    throw err;
  }
}

// Menyimpan cache tugas
export function simpanCache(data: Tugas[]) {
  return simpanJSON(KUNCI_CACHE, data);
}

// Menghapus cache tugas
export function hapusCache() {
  return hapusData(KUNCI_CACHE);
}

// GET: mengambil satu tugas
export async function ambilSatu(id: number): Promise<Tugas> {
  const res = await api.get<Tugas>(`/tugas/${id}`);

  return res.data;
}

// POST: menambahkan tugas
export async function tambah(data: TugasBaru): Promise<Tugas> {
  const res = await api.post<Tugas>("/tugas", data);

  return res.data;
}

// PUT: mengubah tugas
export async function ubah(tugas: Tugas): Promise<Tugas> {
  const res = await api.put<Tugas>(`/tugas/${tugas.id}`, tugas);

  return res.data;
}

// DELETE: menghapus tugas
export async function hapus(id: number): Promise<void> {
  await api.delete(`/tugas/${id}`);
}
