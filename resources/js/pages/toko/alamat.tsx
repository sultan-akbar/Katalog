import { Head, router, useForm } from '@inertiajs/react';
import { MapPin, Plus } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Modal } from '@/components/admin/ui';
import { Bidang, Masukan, TombolAuth } from '@/components/auth/bidang';
import FlashToko from '@/components/toko/flash';
import Kartu from '@/components/toko/kartu';
import PencarianLokasi from '@/components/toko/pencarian-lokasi';
import type { Lokasi } from '@/components/toko/pencarian-lokasi';
import StoreLayout from '@/layouts/store-layout';

type Row = {
    id: number;
    label: string | null;
    nama_penerima: string;
    telepon: string;
    provinsi: string;
    kota: string;
    kecamatan: string | null;
    kota_id_ro: number;
    kode_pos: string | null;
    alamat_lengkap: string;
    utama: boolean;
};
type Props = {
    alamat: Row[];
    kembali: string | null;
    buka_baru: boolean;
    maks: number;
    bawaan: { nama: string; telepon: string | null };
};

const LABEL = ['Rumah', 'Kantor', 'Proyek', 'Lainnya'];

export default function Alamat({
    alamat,
    kembali,
    buka_baru,
    maks,
    bawaan,
}: Props) {
    const [buka, setBuka] = useState(false);
    const kosong = () => ({
        id: null as number | null,
        label: 'Rumah',
        nama_penerima: bawaan.nama,
        telepon: bawaan.telepon ?? '',
        kota_id_ro: '',
        provinsi: '',
        kota: '',
        kecamatan: '',
        kode_pos: '',
        alamat_lengkap: '',
        utama: false,
        lokasi: '',
    });
    const f = useForm(kosong());

    const baru = () => {
        f.setData(kosong());
        f.clearErrors();
        setBuka(true);
    };
    useEffect(() => {
        if (buka_baru) baru();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const ubah = (a: Row) => {
        f.setData({
            id: a.id,
            label: a.label ?? 'Rumah',
            nama_penerima: a.nama_penerima,
            telepon: a.telepon,
            kota_id_ro: String(a.kota_id_ro),
            provinsi: a.provinsi,
            kota: a.kota,
            kecamatan: a.kecamatan ?? '',
            kode_pos: a.kode_pos ?? '',
            alamat_lengkap: a.alamat_lengkap,
            utama: a.utama,
            lokasi: [a.kecamatan, a.kota, a.provinsi]
                .filter(Boolean)
                .join(', '),
        });
        f.clearErrors();
        setBuka(true);
    };
    const tutup = () => {
        setBuka(false);
        f.clearErrors();
    };

    const pilihLokasi = (l: Lokasi) =>
        f.setData({
            ...f.data,
            kota_id_ro: String(l.id),
            provinsi: l.provinsi,
            kota: l.kota,
            kecamatan: [l.kelurahan, l.kecamatan]
                .filter(Boolean)
                .join(', ')
                .slice(0, 100),
            kode_pos: l.kode_pos,
            lokasi: l.label,
        });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        const opsi = {
            preserveScroll: true,
            onSuccess: () => {
                tutup();
                if (kembali) router.visit(kembali);
            },
        };
        if (f.data.id === null) f.post('/akun/alamat', opsi);
        else f.put(`/akun/alamat/${f.data.id}`, opsi);
    };

    return (
        <>
            <Head title="Alamat saya" />
            <div className="mx-auto max-w-xl space-y-3 p-4 md:py-8">
                <FlashToko />

                {alamat.length === 0 ? (
                    <Kartu className="py-12 text-center">
                        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-sw-biru/10 text-sw-biru">
                            <MapPin className="size-8" />
                        </span>
                        <div className="mt-3 font-bold">Belum ada alamat</div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Tambahkan alamat agar ongkir bisa dihitung saat
                            checkout.
                        </p>
                    </Kartu>
                ) : (
                    alamat.map((a) => (
                        <Kartu key={a.id}>
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-sw-biru/10 px-2.5 py-0.5 text-xs font-bold text-sw-biru">
                                    {a.label ?? 'Alamat'}
                                </span>
                                {a.utama && (
                                    <span className="rounded-full bg-sw-merah/10 px-2.5 py-0.5 text-xs font-bold text-sw-merah">
                                        Utama
                                    </span>
                                )}
                            </div>
                            <div className="mt-2 text-sm font-semibold">
                                {a.nama_penerima}{' '}
                                <span className="font-normal text-muted-foreground">
                                    · {a.telepon}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {[
                                    a.alamat_lengkap,
                                    a.kecamatan,
                                    a.kota,
                                    a.provinsi,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}{' '}
                                {a.kode_pos}
                            </p>
                            <div className="mt-3 flex gap-4 text-sm font-semibold">
                                <button
                                    onClick={() => ubah(a)}
                                    className="text-sw-biru"
                                >
                                    Ubah
                                </button>
                                {!a.utama && (
                                    <button
                                        onClick={() =>
                                            router.patch(
                                                `/akun/alamat/${a.id}/utama`,
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="text-sw-biru"
                                    >
                                        Jadikan utama
                                    </button>
                                )}
                                <button
                                    onClick={() =>
                                        window.confirm('Hapus alamat ini?') &&
                                        router.delete(`/akun/alamat/${a.id}`, {
                                            preserveScroll: true,
                                        })
                                    }
                                    className="text-sw-merah"
                                >
                                    Hapus
                                </button>
                            </div>
                        </Kartu>
                    ))
                )}

                {alamat.length < maks && (
                    <button
                        onClick={baru}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-sw-biru text-sm font-bold text-sw-biru transition hover:bg-sw-biru/5"
                    >
                        <Plus className="size-4" /> Tambah alamat baru
                    </button>
                )}
            </div>

            <Modal
                buka={buka}
                tutup={tutup}
                judul={f.data.id === null ? 'Alamat baru' : 'Ubah alamat'}
                lebar="max-w-lg"
            >
                <form onSubmit={kirim} className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {LABEL.map((l) => (
                            <button
                                key={l}
                                type="button"
                                onClick={() => f.setData('label', l)}
                                className={`rounded-full border px-4 py-1.5 text-sm font-medium ${f.data.label === l ? 'border-sw-biru bg-sw-biru/10 text-sw-biru' : 'bg-card'}`}
                            >
                                {l}
                            </button>
                        ))}
                    </div>

                    <Bidang
                        id="nama_penerima"
                        label="Nama penerima"
                        error={f.errors.nama_penerima}
                    >
                        <Masukan
                            id="nama_penerima"
                            autoComplete="name"
                            required
                            value={f.data.nama_penerima}
                            onChange={(e) =>
                                f.setData('nama_penerima', e.target.value)
                            }
                        />
                    </Bidang>
                    <Bidang
                        id="telepon"
                        label="Nomor telepon / WhatsApp"
                        error={f.errors.telepon}
                    >
                        <Masukan
                            id="telepon"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            required
                            placeholder="08123456789"
                            value={f.data.telepon}
                            onChange={(e) =>
                                f.setData('telepon', e.target.value)
                            }
                        />
                    </Bidang>

                    <Bidang
                        id="lokasi"
                        label="Kelurahan / kecamatan"
                        error={
                            f.errors.kota_id_ro ??
                            f.errors.provinsi ??
                            f.errors.kota
                        }
                    >
                        <PencarianLokasi onPilih={pilihLokasi} />
                        {f.data.lokasi && (
                            <div className="mt-2 flex items-start gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400">
                                <MapPin className="mt-0.5 size-4 shrink-0" />{' '}
                                <span>{f.data.lokasi}</span>
                            </div>
                        )}
                    </Bidang>

                    <Bidang
                        id="alamat_lengkap"
                        label="Alamat lengkap"
                        error={f.errors.alamat_lengkap}
                    >
                        <textarea
                            id="alamat_lengkap"
                            rows={3}
                            required
                            placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                            value={f.data.alamat_lengkap}
                            onChange={(e) =>
                                f.setData('alamat_lengkap', e.target.value)
                            }
                            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-[15px] transition outline-none focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15"
                        />
                    </Bidang>
                    <Bidang
                        id="kode_pos"
                        label="Kode pos"
                        error={f.errors.kode_pos}
                    >
                        <Masukan
                            id="kode_pos"
                            inputMode="numeric"
                            maxLength={10}
                            value={f.data.kode_pos}
                            onChange={(e) =>
                                f.setData('kode_pos', e.target.value)
                            }
                        />
                    </Bidang>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="size-4 accent-sw-merah"
                            checked={f.data.utama}
                            onChange={(e) =>
                                f.setData('utama', e.target.checked)
                            }
                        />{' '}
                        Jadikan alamat utama
                    </label>

                    <TombolAuth loading={f.processing}>
                        Simpan alamat
                    </TombolAuth>
                </form>
            </Modal>
        </>
    );
}

Alamat.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Alamat saya" kembali="/akun">
        {page}
    </StoreLayout>
);
