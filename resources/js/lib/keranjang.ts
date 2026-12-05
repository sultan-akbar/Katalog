import { useSyncExternalStore } from 'react';

export type ItemKeranjang = {
    varian_id: number;
    jumlah: number;
    pilih: boolean;
};

const KUNCI = 'sw_keranjang_v1';
const MAKS = 99;
const KOSONG: ItemKeranjang[] = [];

let snapshot: ItemKeranjang[] | null = null;
const pendengar = new Set<() => void>();

function baca(): ItemKeranjang[] {
    try {
        const mentah: unknown = JSON.parse(
            window.localStorage.getItem(KUNCI) ?? '[]',
        );
        if (!Array.isArray(mentah)) return KOSONG;
        const peta = new Map<number, ItemKeranjang>();
        for (const x of mentah as Partial<ItemKeranjang>[]) {
            const id = Number(x?.varian_id);
            const n = Number(x?.jumlah);
            if (
                Number.isInteger(id) &&
                id > 0 &&
                Number.isInteger(n) &&
                n > 0
            ) {
                peta.set(id, {
                    varian_id: id,
                    jumlah: Math.min(n, MAKS),
                    pilih: x?.pilih !== false,
                });
            }
        }
        return Array.from(peta.values()).slice(0, 50);
    } catch {
        return KOSONG;
    }
}

const ambil = () => (snapshot ??= baca());

function tulis(items: ItemKeranjang[]) {
    snapshot = items;
    try {
        window.localStorage.setItem(KUNCI, JSON.stringify(items));
    } catch {
        /* penyimpanan penuh / diblokir: keranjang tetap jalan di memori */
    }
    pendengar.forEach((fn) => fn());
}

function langganan(fn: () => void) {
    pendengar.add(fn);
    const onStorage = (e: StorageEvent) => {
        if (e.key === KUNCI || e.key === null) {
            snapshot = baca();
            fn();
        }
    };
    window.addEventListener('storage', onStorage);
    return () => {
        pendengar.delete(fn);
        window.removeEventListener('storage', onStorage);
    };
}

export function useKeranjang() {
    const items = useSyncExternalStore(langganan, ambil, () => KOSONG);
    return { items, total: items.reduce((a, i) => a + i.jumlah, 0) };
}

/** Barang yang dipilih untuk checkout (dipakai halaman checkout). */
export const ambilDipilih = () => ambil().filter((i) => i.pilih);

export function tambahKeranjang(
    id: number,
    jumlah = 1,
    maks = MAKS,
): { jumlah: number; dibatasi: boolean } {
    const batas = Math.max(1, Math.min(maks, MAKS));
    const items = [...ambil()];
    const i = items.findIndex((x) => x.varian_id === id);
    const diminta = (i >= 0 ? items[i].jumlah : 0) + Math.max(1, jumlah);
    const akhir = Math.min(diminta, batas);

    if (i >= 0) items[i] = { varian_id: id, jumlah: akhir, pilih: true };
    else items.push({ varian_id: id, jumlah: akhir, pilih: true });
    tulis(items.slice(0, 50));

    return { jumlah: akhir, dibatasi: diminta > batas };
}

/** "Beli sekarang": jumlah persis seperti diminta, hanya barang ini yang terpilih. */
export function beliLangsung(id: number, jumlah: number, maks = MAKS) {
    const n = Math.max(1, Math.min(Math.floor(jumlah), maks, MAKS));
    const lain = ambil()
        .filter((x) => x.varian_id !== id)
        .map((x) => ({ ...x, pilih: false }));
    tulis([{ varian_id: id, jumlah: n, pilih: true }, ...lain].slice(0, 50));
}

export function ubahJumlah(id: number, jumlah: number) {
    const n = Math.max(1, Math.min(Math.floor(jumlah), MAKS));
    tulis(ambil().map((x) => (x.varian_id === id ? { ...x, jumlah: n } : x)));
}

export function setPilihBanyak(ids: number[], pilih: boolean) {
    const set = new Set(ids);
    tulis(ambil().map((x) => (set.has(x.varian_id) ? { ...x, pilih } : x)));
}

export const setPilih = (id: number, pilih: boolean) =>
    setPilihBanyak([id], pilih);

export function hapusItems(ids: number[]) {
    const set = new Set(ids);
    tulis(ambil().filter((x) => !set.has(x.varian_id)));
}

export const hapusItem = (id: number) => hapusItems([id]);

export function kosongkanKeranjang() {
    tulis([]);
}
