// Bentuk data satu tugas
export interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
  foto?: string;
}

// Bentuk data tugas baru
// Tidak perlu id karena id dibuat otomatis oleh server
export type TugasBaru = Omit<Tugas, "id">;
