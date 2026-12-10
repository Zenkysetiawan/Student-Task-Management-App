import { Preferences } from "@capacitor/preferences";

// Menyimpan data dalam bentuk JSON
export async function simpanJSON(kunci: string, nilai: unknown): Promise<void> {
  await Preferences.set({
    key: kunci,
    value: JSON.stringify(nilai),
  });
}

// Mengambil data JSON
export async function ambilJSON<T>(kunci: string): Promise<T | null> {
  const { value } = await Preferences.get({ key: kunci });

  return value ? (JSON.parse(value) as T) : null;
}

// Menghapus data berdasarkan key
export async function hapusData(kunci: string): Promise<void> {
  await Preferences.remove({ key: kunci });
}
