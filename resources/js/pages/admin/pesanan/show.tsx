import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, MapPin, Truck, User } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    Field,
    Modal,
    StatusBadge,
    inputCls,
    rupiah,
} from '@/components/admin/ui';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import { useIzin } from '@/hooks/use-izin';
import AdminLayout from '@/layouts/admin-layout';

type Pesanan = {
    id: number;
    nomor_pesanan: string;
    status: string;
    subtotal: string;
    ongkos_kirim: string;
    potongan_diskon: string;
    biaya_pembayaran: string;
    total_bayar: string;
    voucher: string | null;
    nama_penerima: string;
    telepon_penerima: string;
    alamat_tujuan: string;
    metode_kirim: string;
    ekspedisi_kode: string | null;
    layanan: string | null;
    nomor_resi: string | null;
    kurir_nama: string | null;
    kurir_telepon: string | null;
    total_berat_gram: number;
    status_kirim: string;
    lokasi_terakhir: string | null;
    foto_bukti_url: string | null;
    catatan_pembeli: string | null;
    catatan_admin: string | null;
    dibuat: string;
    dibayar_pada: string | null;
    pengguna: { name: string; email: string; telepon: string | null } | null;
    item: {
        id: number;
        nama_produk: string;
        nama_varian: string | null;
        sku: string;
        harga: string;
        jumlah: number;
        subtotal: string;
    }[];
    pembayaran: {
        id: number;
        nama_metode: string;
        jumlah: string;
        status: string;
        kode_bayar: string | null;
        referensi: string | null;
        dibayar_pada: string | null;
    }[];
    riwayat: {
        id: number;
        jenis: string;
        judul: string;
        keterangan: string | null;
        lokasi: string | null;
        sumber: string;
        waktu: string;
    }[];
};

const METODE: Record<string, string> = {
    ekspedisi: 'Ekspedisi',
    kurir_toko: 'Kurir toko',
    ambil_di_toko: 'Ambil di toko',
};
const SUMBER: Record<string, string> = {
    sistem: 'Sistem',
    admin: 'Admin',
    kurir_toko: 'Kurir toko',
    ekspedisi: 'Ekspedisi',
};
const STATUS_KIRIM: Record<string, string> = {
    menunggu: 'Menunggu',
    disiapkan: 'Disiapkan',
    dikirim: 'Dikirim',
    dalam_pengantaran: 'Dalam pengantaran',
    terkirim: 'Terkirim',
    gagal: 'Gagal kirim',
    dikembalikan: 'Dikembalikan',
};

function labelAksi(
    aksi: string,
    metode: string,
): { label: string; cls: string } {
    switch (aksi) {
        case 'diproses':
            return {
                label: 'Proses pesanan',
                cls: 'bg-blue-600 text-white hover:bg-blue-700',
            };
        case 'dikirim':
            return {
                label:
                    metode === 'ambil_di_toko'
                        ? 'Siap diambil'
                        : metode === 'kurir_toko'
                          ? 'Kirim dengan kurir toko'
                          : 'Kirim via ekspedisi',
                cls: 'bg-blue-600 text-white hover:bg-blue-700',
            };
        case 'selesai':
            return {
                label: 'Tandai selesai',
                cls: 'bg-emerald-600 text-white hover:bg-emerald-700',
            };
        case 'dibatalkan':
            return {
                label: 'Batalkan pesanan',
                cls: 'border border-red-500/40 text-red-600 hover:bg-red-500/10',
            };
        default:
            return {
                label: 'Tandai dikembalikan',
                cls: 'border border-orange-500/40 text-orange-600 hover:bg-orange-500/10',
            };
    }
}

function Baris({ k, v }: { k: string; v: ReactNode }) {
    return (
        <div className="flex justify-between gap-4 py-1.5 text-sm">
            <span className="text-muted-foreground">{k}</span>
            <span className="min-w-0 text-right font-medium break-words">
                {v}
            </span>
        </div>
    );
}

export default function Show({
    pesanan,
    aksi,
}: {
    pesanan: Pesanan;
    aksi: string[];
}) {
    const { can } = useIzin();
    const [aktif, setAktif] = useState<string | null>(null);

    const fs = useForm({
        status: '',
        nomor_resi: '',
        kurir_nama: '',
        kurir_telepon: '',
        catatan: '',
        foto_bukti: null as File | null,
    });
    const fl = useForm({
        judul: '',
        lokasi: '',
        keterangan: '',
        status_kirim: '',
    });
    const fc = useForm({ catatan_admin: pesanan.catatan_admin ?? '' });

    const buka = (a: string) => {
        fs.reset();
        fs.clearErrors();
        fs.setData('status', a);
        setAktif(a);
    };
    const tutup = () => {
        setAktif(null);
        fs.reset();
        fs.clearErrors();
    };
    const kirimStatus = (e: FormEvent) => {
        e.preventDefault();
        fs.post(`/admin/pesanan/${pesanan.id}/status`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: tutup,
        });
    };
    const kirimLacak = (e: FormEvent) => {
        e.preventDefault();
        fl.post(`/admin/pesanan/${pesanan.id}/lacak`, {
            preserveScroll: true,
            onSuccess: () => fl.reset(),
        });
    };
    const simpanCatatan = (e: FormEvent) => {
        e.preventDefault();
        fc.patch(`/admin/pesanan/${pesanan.id}/catatan`, {
            preserveScroll: true,
        });
    };

    const urut = [...pesanan.riwayat].reverse();
    const bisaLacak =
        can('pengiriman.kelola') &&
        (pesanan.status === 'diproses' || pesanan.status === 'dikirim');
    const judulModal = aktif
        ? labelAksi(aktif, pesanan.metode_kirim).label
        : '';

    const tombolAksi = (
        <div className="flex flex-col gap-2">
            {aksi.map((a) => {
                const { label, cls } = labelAksi(a, pesanan.metode_kirim);
                return (
                    <motion.button
                        key={a}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => buka(a)}
                        className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${cls}`}
                    >
                        {label}
                    </motion.button>
                );
            })}
        </div>
    );

    return (
        <>
            <Head title={`Pesanan ${pesanan.nomor_pesanan}`} />

            <Muncul y={12}>
                <Link
                    href="/admin/pesanan"
                    className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
                >
                    <ArrowLeft className="size-4" /> Kembali ke pesanan
                </Link>

                <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h1 className="text-xl font-bold tracking-tight break-all sm:text-2xl">
                        {pesanan.nomor_pesanan}
                    </h1>
                    <StatusBadge status={pesanan.status} />
                    <span className="w-full text-sm text-muted-foreground sm:w-auto">
                        Dibuat {pesanan.dibuat}
                    </span>
                </div>
            </Muncul>

            {/* HP & tablet: tindakan di paling atas agar mudah dijangkau */}
            {aksi.length > 0 && (
                <Muncul className="mb-5 lg:hidden">
                    <Card className="p-4">
                        <div className="mb-3 font-semibold">Tindakan</div>
                        {tombolAksi}
                    </Card>
                </Muncul>
            )}

            <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
                {/* Kolom kiri */}
                <div className="min-w-0 space-y-5 lg:col-span-2 lg:space-y-6">
                    <Muncul>
                        <Card className="overflow-hidden">
                            <div className="p-4 pb-3 font-semibold sm:p-5 sm:pb-3">
                                Item pesanan
                            </div>

                            {/* HP: kartu item */}
                            <ul className="divide-y border-t sm:hidden">
                                {pesanan.item.map((i) => (
                                    <li
                                        key={i.id}
                                        className="flex items-start justify-between gap-3 px-4 py-3"
                                    >
                                        <div className="min-w-0">
                                            <div className="leading-snug font-medium">
                                                {i.nama_produk}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {i.nama_varian ?? '-'} · {i.sku}
                                            </div>
                                            <div className="mt-1 text-xs text-muted-foreground">
                                                {rupiah(i.harga)} × {i.jumlah}
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-sm font-bold">
                                            {rupiah(i.subtotal)}
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {/* Tablet & desktop: tabel */}
                            <div className="hidden overflow-x-auto sm:block">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-5 py-2.5 font-medium">
                                                Produk
                                            </th>
                                            <th className="px-5 py-2.5 text-right font-medium">
                                                Harga
                                            </th>
                                            <th className="px-5 py-2.5 text-right font-medium">
                                                Jml
                                            </th>
                                            <th className="px-5 py-2.5 text-right font-medium">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pesanan.item.map((i) => (
                                            <tr key={i.id} className="border-t">
                                                <td className="px-5 py-3">
                                                    <div className="font-medium">
                                                        {i.nama_produk}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {i.nama_varian ?? '-'} ·{' '}
                                                        {i.sku}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    {rupiah(i.harga)}
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    {i.jumlah}
                                                </td>
                                                <td className="px-5 py-3 text-right font-medium">
                                                    {rupiah(i.subtotal)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t bg-muted/30 px-4 py-3 sm:px-5">
                                <Baris
                                    k="Subtotal"
                                    v={rupiah(pesanan.subtotal)}
                                />
                                <Baris
                                    k="Ongkos kirim"
                                    v={rupiah(pesanan.ongkos_kirim)}
                                />
                                {Number(pesanan.potongan_diskon) > 0 && (
                                    <Baris
                                        k={`Diskon${pesanan.voucher ? ` (${pesanan.voucher})` : ''}`}
                                        v={`- ${rupiah(pesanan.potongan_diskon)}`}
                                    />
                                )}
                                {Number(pesanan.biaya_pembayaran) > 0 && (
                                    <Baris
                                        k="Biaya pembayaran"
                                        v={rupiah(pesanan.biaya_pembayaran)}
                                    />
                                )}
                                <div className="mt-1 flex justify-between border-t pt-2 text-base font-bold">
                                    <span>Total</span>
                                    <span>{rupiah(pesanan.total_bayar)}</span>
                                </div>
                            </div>
                        </Card>
                    </Muncul>

                    {pesanan.pembayaran.length > 0 && (
                        <Muncul>
                            <Card className="p-4 sm:p-5">
                                <div className="mb-2 font-semibold">
                                    Pembayaran
                                </div>
                                {pesanan.pembayaran.map((b) => (
                                    <div
                                        key={b.id}
                                        className="border-t py-3 first:border-0"
                                    >
                                        <Baris k="Metode" v={b.nama_metode} />
                                        <Baris
                                            k="Jumlah"
                                            v={rupiah(b.jumlah)}
                                        />
                                        <Baris
                                            k="Status"
                                            v={b.status.replaceAll('_', ' ')}
                                        />
                                        {b.referensi && (
                                            <Baris
                                                k="Referensi Tripay"
                                                v={b.referensi}
                                            />
                                        )}
                                        {b.dibayar_pada && (
                                            <Baris
                                                k="Dibayar pada"
                                                v={b.dibayar_pada}
                                            />
                                        )}
                                    </div>
                                ))}
                            </Card>
                        </Muncul>
                    )}

                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <div className="mb-4 font-semibold">Timeline</div>
                            {urut.length === 0 ? (
                                <div className="py-6 text-center text-sm text-muted-foreground">
                                    Belum ada riwayat
                                </div>
                            ) : (
                                <Daftar
                                    className="relative ml-2 space-y-5 border-l pl-6"
                                    jeda={0.08}
                                >
                                    {urut.map((r, idx) => (
                                        <Butir key={r.id} className="relative">
                                            <span
                                                className={`absolute top-1 -left-[31px] size-3 rounded-full border-2 border-card ${idx === 0 ? 'bg-blue-600 ring-4 ring-blue-600/15' : 'bg-muted-foreground/40'}`}
                                            />
                                            <div className="text-sm font-medium">
                                                {r.judul}
                                            </div>
                                            {r.keterangan && (
                                                <div className="text-sm text-muted-foreground">
                                                    {r.keterangan}
                                                </div>
                                            )}
                                            <div className="mt-0.5 text-xs text-muted-foreground">
                                                {r.waktu} ·{' '}
                                                {SUMBER[r.sumber] ?? r.sumber}
                                                {r.lokasi
                                                    ? ` · ${r.lokasi}`
                                                    : ''}
                                            </div>
                                        </Butir>
                                    ))}
                                </Daftar>
                            )}
                        </Card>
                    </Muncul>
                </div>

                {/* Kolom kanan */}
                <div className="min-w-0 space-y-5 lg:space-y-6">
                    {aksi.length > 0 && (
                        <Muncul className="hidden lg:block">
                            <Card className="p-5">
                                <div className="mb-3 font-semibold">
                                    Tindakan
                                </div>
                                {tombolAksi}
                            </Card>
                        </Muncul>
                    )}

                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <div className="mb-2 flex items-center gap-2 font-semibold">
                                <User className="size-4" /> Pembeli
                            </div>
                            <div className="text-sm">
                                {pesanan.pengguna?.name ?? '-'}
                            </div>
                            <div className="text-xs break-all text-muted-foreground">
                                {pesanan.pengguna?.email}
                            </div>
                            {pesanan.catatan_pembeli && (
                                <div className="mt-3 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
                                    Catatan pembeli: {pesanan.catatan_pembeli}
                                </div>
                            )}
                        </Card>
                    </Muncul>

                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <div className="mb-2 flex items-center gap-2 font-semibold">
                                <MapPin className="size-4" /> Tujuan
                            </div>
                            <div className="text-sm font-medium">
                                {pesanan.nama_penerima}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {pesanan.telepon_penerima}
                            </div>
                            <div className="mt-2 text-sm whitespace-pre-line">
                                {pesanan.alamat_tujuan}
                            </div>
                        </Card>
                    </Muncul>

                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <div className="mb-2 flex items-center gap-2 font-semibold">
                                <Truck className="size-4" /> Pengiriman
                            </div>
                            <Baris
                                k="Metode"
                                v={
                                    METODE[pesanan.metode_kirim] ??
                                    pesanan.metode_kirim
                                }
                            />
                            <Baris
                                k="Status"
                                v={
                                    STATUS_KIRIM[pesanan.status_kirim] ??
                                    pesanan.status_kirim
                                }
                            />
                            {pesanan.ekspedisi_kode && (
                                <Baris
                                    k="Ekspedisi"
                                    v={`${pesanan.ekspedisi_kode.toUpperCase()}${pesanan.layanan ? ` ${pesanan.layanan}` : ''}`}
                                />
                            )}
                            {pesanan.nomor_resi && (
                                <Baris k="No. resi" v={pesanan.nomor_resi} />
                            )}
                            {pesanan.kurir_nama && (
                                <Baris k="Kurir" v={pesanan.kurir_nama} />
                            )}
                            <Baris
                                k="Berat"
                                v={`${(pesanan.total_berat_gram / 1000).toLocaleString('id-ID')} kg`}
                            />
                            {pesanan.lokasi_terakhir && (
                                <Baris
                                    k="Lokasi terakhir"
                                    v={pesanan.lokasi_terakhir}
                                />
                            )}
                            {pesanan.foto_bukti_url && (
                                <a
                                    href={`/storage/${pesanan.foto_bukti_url}`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <img
                                        src={`/storage/${pesanan.foto_bukti_url}`}
                                        alt="Bukti terima"
                                        className="mt-3 w-full rounded-xl border object-cover"
                                    />
                                </a>
                            )}
                        </Card>
                    </Muncul>

                    {bisaLacak && (
                        <Muncul>
                            <Card className="p-4 sm:p-5">
                                <div className="mb-3 font-semibold">
                                    Update pelacakan
                                </div>
                                <form
                                    onSubmit={kirimLacak}
                                    className="space-y-3"
                                >
                                    <Field
                                        label="Judul"
                                        error={fl.errors.judul}
                                    >
                                        <input
                                            className={inputCls}
                                            placeholder="Mis. Tiba di hub Jakarta"
                                            value={fl.data.judul}
                                            onChange={(e) =>
                                                fl.setData(
                                                    'judul',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Lokasi (opsional)"
                                        error={fl.errors.lokasi}
                                    >
                                        <input
                                            className={inputCls}
                                            value={fl.data.lokasi}
                                            onChange={(e) =>
                                                fl.setData(
                                                    'lokasi',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Keterangan (opsional)"
                                        error={fl.errors.keterangan}
                                    >
                                        <input
                                            className={inputCls}
                                            value={fl.data.keterangan}
                                            onChange={(e) =>
                                                fl.setData(
                                                    'keterangan',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Ubah status kirim (opsional)"
                                        error={fl.errors.status_kirim}
                                    >
                                        <select
                                            className={inputCls}
                                            value={fl.data.status_kirim}
                                            onChange={(e) =>
                                                fl.setData(
                                                    'status_kirim',
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            <option value="">
                                                - Tidak diubah -
                                            </option>
                                            <option value="disiapkan">
                                                Disiapkan
                                            </option>
                                            <option value="dikirim">
                                                Dikirim
                                            </option>
                                            <option value="dalam_pengantaran">
                                                Dalam pengantaran
                                            </option>
                                            <option value="gagal">
                                                Gagal kirim
                                            </option>
                                        </select>
                                    </Field>
                                    <button
                                        disabled={fl.processing}
                                        className="w-full rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95 disabled:opacity-50"
                                    >
                                        Tambah ke timeline
                                    </button>
                                </form>
                            </Card>
                        </Muncul>
                    )}

                    {can('pesanan.ubah_status') && (
                        <Muncul>
                            <Card className="p-4 sm:p-5">
                                <div className="mb-3 font-semibold">
                                    Catatan admin
                                </div>
                                <form
                                    onSubmit={simpanCatatan}
                                    className="space-y-3"
                                >
                                    <textarea
                                        rows={3}
                                        className={inputCls}
                                        value={fc.data.catatan_admin}
                                        onChange={(e) =>
                                            fc.setData(
                                                'catatan_admin',
                                                e.target.value,
                                            )
                                        }
                                    />
                                    {fc.errors.catatan_admin && (
                                        <div className="text-xs text-red-600">
                                            {fc.errors.catatan_admin}
                                        </div>
                                    )}
                                    <button
                                        disabled={fc.processing}
                                        className="w-full rounded-xl border px-4 py-2 text-sm font-medium transition hover:bg-muted active:scale-95 disabled:opacity-50"
                                    >
                                        Simpan catatan
                                    </button>
                                </form>
                            </Card>
                        </Muncul>
                    )}
                </div>
            </div>

            <Modal buka={aktif !== null} tutup={tutup} judul={judulModal}>
                <form onSubmit={kirimStatus} className="space-y-4">
                    {aktif === 'dikirim' &&
                        pesanan.metode_kirim === 'ekspedisi' && (
                            <Field
                                label="Nomor resi"
                                error={fs.errors.nomor_resi}
                            >
                                <input
                                    className={inputCls}
                                    value={fs.data.nomor_resi}
                                    onChange={(e) =>
                                        fs.setData('nomor_resi', e.target.value)
                                    }
                                    autoFocus
                                />
                            </Field>
                        )}
                    {aktif === 'dikirim' &&
                        pesanan.metode_kirim === 'kurir_toko' && (
                            <>
                                <Field
                                    label="Nama kurir"
                                    error={fs.errors.kurir_nama}
                                >
                                    <input
                                        className={inputCls}
                                        value={fs.data.kurir_nama}
                                        onChange={(e) =>
                                            fs.setData(
                                                'kurir_nama',
                                                e.target.value,
                                            )
                                        }
                                        autoFocus
                                    />
                                </Field>
                                <Field
                                    label="Telepon kurir (opsional)"
                                    error={fs.errors.kurir_telepon}
                                >
                                    <input
                                        className={inputCls}
                                        value={fs.data.kurir_telepon}
                                        onChange={(e) =>
                                            fs.setData(
                                                'kurir_telepon',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </>
                        )}
                    {aktif === 'selesai' && (
                        <Field
                            label="Foto bukti terima (opsional)"
                            error={fs.errors.foto_bukti}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    fs.setData(
                                        'foto_bukti',
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        </Field>
                    )}
                    {aktif === 'dibatalkan' && (
                        <div className="rounded-xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400">
                            Stok akan dikembalikan
                            {pesanan.status !== 'menunggu_pembayaran'
                                ? '. Refund dana ke pembeli dilakukan manual lewat dashboard Tripay'
                                : ''}
                            .
                        </div>
                    )}
                    {aktif === 'dikembalikan' && (
                        <div className="rounded-xl bg-orange-500/10 p-3 text-sm text-orange-700 dark:text-orange-400">
                            Stok tidak otomatis bertambah. Setelah barang dicek,
                            masukkan lewat menu Stok (jenis Retur).
                        </div>
                    )}
                    <Field
                        label={
                            aktif === 'dibatalkan'
                                ? 'Alasan (opsional)'
                                : 'Catatan (opsional)'
                        }
                        error={fs.errors.catatan}
                    >
                        <input
                            className={inputCls}
                            value={fs.data.catatan}
                            onChange={(e) =>
                                fs.setData('catatan', e.target.value)
                            }
                        />
                    </Field>
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={tutup}
                            className="rounded-xl border px-4 py-2 text-sm transition hover:bg-muted active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            disabled={fs.processing}
                            className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                        >
                            {fs.processing ? 'Menyimpan...' : 'Konfirmasi'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

Show.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
