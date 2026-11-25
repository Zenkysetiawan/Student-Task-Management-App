import api from "./api";
import type { Tugas, TugasBaru } from "../types/tugas";

// GET: mengambil semua tugas
export async function ambilSemua(): Promise<Tugas[]> {
  const res = await api.get<Tugas[]>("/tugas", {
    params: {
      _sort: "id",
      _order: "desc",
    },
  });

  return res.data;
}

// GET: mengambil satu tugas berdasarkan ID
export async function ambilSatu(id: number): Promise<Tugas> {
  const res = await api.get<Tugas>(`/tugas/${id}`);

  return res.data;
}

// POST: menambahkan tugas baru
export async function tambah(data: TugasBaru): Promise<Tugas> {
  const res = await api.post<Tugas>("/tugas", data);

  return res.data;
}

// PUT: mengubah seluruh data tugas
export async function ubah(tugas: Tugas): Promise<Tugas> {
  const res = await api.put<Tugas>(`/tugas/${tugas.id}`, tugas);

  return res.data;
}

// DELETE: menghapus tugas
export async function hapus(id: number): Promise<void> {
  await api.delete(`/tugas/${id}`);
}
