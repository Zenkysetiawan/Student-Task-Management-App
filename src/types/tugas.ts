// P14: koordinat GPS tempat tugas dikerjakan
export interface Lokasi {
  lat: number;
  lng: number;
  akurasi: number;
}

// Bentuk data satu tugas
export interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
  foto?: string;
  lokasi?: Lokasi;
  deadline?: string;
}

// Data tugas baru belum punya id
export type TugasBaru = Omit<Tugas, "id">;
