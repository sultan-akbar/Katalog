import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Card, Field, Modal, inputCls, rupiah } from '@/components/admin/ui';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import { useLenis } from '@/components/toko/smooth-scroll';
import AdminLayout from '@/layouts/admin-layout';
import { STATUS_REFUND } from './index';

type Props = {
    klaim: {
        id: number;
        nomor: string;
        status: string;
        alasan: string;
        deskripsi: string;
        tanggal: string;
        video: string;
        foto: string[];
        item: {
            item_id: number;
            nama: string;
            varian: string | null;
            jumlah: number;
            harga: number;
        }[];
        nominal_diajukan: number;
        solusi_diminta: string;
        solusi_final: string | null;
        nominal_disetujui: number | null;
        catatan_admin: string | null;
        referensi: string | null;
        rekening: { bank: string; nomor: string; nama: string } | null;
    };
    pesanan: {
        id: number;
        nomor: string;
        status: string;
        total: number;
        resi: string | null;
        dikirim: string | null;
        selesai: string | null;
    };
    pembeli: { name: string; email: string; telepon: string | null } | null;
    bisa_proses: boolean;
};

export default function Show({
    klaim: k,
    pesanan: p,
    pembeli,
    bisa_proses,
}: Props) {
    const lenis = useLenis();
    const [modal, setModal] = useState<'setujui' | 'tolak' | 'selesai' | null>(
        null,
    );
    const [lihat, setLihat] = useState<string | null>(null);
    const f = useForm({
        solusi: k.solusi_diminta,
        nominal: String(k.nominal_diajukan),
        catatan: '',
        referensi: '',
    });
    const [l, c] = STATUS_REFUND[k.status] ?? [k.status, 'bg-muted'];
    const tutup = () => {
        setModal(null);
        f.clearErrors();
    };
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        if (modal)
            f.post(`/admin/refund/${k.id}/${modal}`, {
                preserveScroll: true,
                onSuccess: tutup,
            });
    };

    /* lightbox foto: kunci scroll halaman, Esc menutup */
    useEffect(() => {
        if (!lihat) return;
        lenis?.stop();
        const lama = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const esc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setLihat(null);
        };
        window.addEventListener('keydown', esc);
        return () => {
            lenis?.start();
            document.body.style.overflow = lama;
            window.removeEventListener('keydown', esc);
        };
    }, [lihat, lenis]);

    const punyaAksi =
        bisa_proses && (k.status === 'diajukan' || k.status === 'disetujui');
    const kartuAksi = (
        <div className="flex flex-col gap-2">
            {k.status === 'diajukan' && (
                <>
                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setModal('setujui')}
                        className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
                    >
                        Setujui klaim
                    </motion.button>
                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setModal('tolak')}
                        className="w-full rounded-xl border border-red-500/40 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10"
                    >
                        Tolak klaim
                    </motion.button>
                </>
            )}
            {k.status === 'disetujui' && (
                <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setModal('selesai')}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                    Tandai selesai
                </motion.button>
            )}
        </div>
    );

    return (
        <>
            <Head title={`Klaim ${k.nomor}`} />

            <Muncul y={12}>
                <Link
                    href="/admin/refund"
                    className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
                >
                    <ArrowLeft className="size-4" /> Kembali
                </Link>
                <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h1 className="text-xl font-bold tracking-tight break-all sm:text-2xl">
                        {k.nomor}
                    </h1>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c}`}
                    >
                        {l}
                    </span>
                    <span className="w-full text-sm text-muted-foreground sm:w-auto">
                        Diajukan {k.tanggal}
                    </span>
                </div>
            </Muncul>

            {/* HP & tablet: tindakan di atas */}
            {punyaAksi && (
                <Muncul className="mb-5 lg:hidden">
                    <Card className="p-4">
                        <h2 className="mb-3 font-semibold">Tindakan</h2>
                        {kartuAksi}
                    </Card>
                </Muncul>
            )}

            <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
                <div className="min-w-0 space-y-5 lg:col-span-2 lg:space-y-6">
                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <h2 className="mb-3 font-semibold">
                                Bukti video unboxing
                            </h2>
                            <video
                                controls
                                preload="metadata"
                                playsInline
                                src={k.video}
                                className="max-h-[70vh] w-full rounded-xl bg-black"
                            />
                            <h2 className="mt-5 mb-3 font-semibold">
                                Foto detail ({k.foto.length})
                            </h2>
                            <Daftar
                                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                                jeda={0.05}
                            >
                                {k.foto.map((u) => (
                                    <Butir key={u}>
                                        <button
                                            type="button"
                                            onClick={() => setLihat(u)}
                                            className="group block w-full overflow-hidden rounded-lg border"
                                        >
                                            <img
                                                src={u}
                                                alt="Foto bukti"
                                                loading="lazy"
                                                className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110"
                                            />
                                        </button>
                                    </Butir>
                                ))}
                            </Daftar>
                        </Card>
                    </Muncul>

                    <Muncul>
                        <Card className="p-4 sm:p-5">
                            <h2 className="mb-1 font-semibold">
                                Alasan: {k.alasan}
                            </h2>
                            <p className="text-sm whitespace-pre-line text-muted-foreground">
                                {k.deskripsi}
                            </p>
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-sm">
                                    <tbody>
                                        {k.item.map((i) => (
                                            <tr
                                                key={i.item_id}
                                                className="border-t"
                                            >
                                                <td className="py-2 pr-2">
                                                    {i.nama}
                                                    {i.varian
                                                        ? ` · ${i.varian}`
                                                        : ''}
                                                </td>
                                                <td className="py-2 text-right whitespace-nowrap text-muted-foreground">
                                                    x{i.jumlah}
                                                </td>
                                                <td className="py-2 pl-2 text-right font-medium whitespace-nowrap">
                                                    {rupiah(i.harga * i.jumlah)}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr className="border-t font-bold">
                                            <td className="py-2" colSpan={2}>
                                                Nilai barang diklaim
                                            </td>
                                            <td className="py-2 text-right">
                                                {rupiah(k.nominal_diajukan)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </Muncul>
                </div>

                <div className="min-w-0 space-y-5 lg:space-y-6">
                    {punyaAksi && (
                        <Muncul className="hidden lg:block">
                            <Card className="p-5">
                                <h2 className="mb-3 font-semibold">Tindakan</h2>
                                {kartuAksi}
                            </Card>
                        </Muncul>
                    )}

                    {k.status !== 'diajukan' && (
                        <Muncul>
                            <Card className="p-4 text-sm sm:p-5">
                                <h2 className="mb-2 font-semibold">
                                    Keputusan
                                </h2>
                                <div>
                                    Solusi:{' '}
                                    <b>
                                        {k.solusi_final === 'tukar'
                                            ? 'Tukar barang'
                                            : k.solusi_final === 'refund'
                                              ? 'Refund dana'
                                              : '-'}
                                    </b>
                                </div>
                                {k.nominal_disetujui !== null && (
                                    <div>
                                        Nominal:{' '}
                                        <b>{rupiah(k.nominal_disetujui)}</b>
                                    </div>
                                )}
                                {k.catatan_admin && (
                                    <p className="mt-2 text-muted-foreground">
                                        {k.catatan_admin}
                                    </p>
                                )}
                                {k.referensi && (
                                    <div className="mt-2">
                                        Referensi:{' '}
                                        <span className="font-mono font-bold">
                                            {k.referensi}
                                        </span>
                                    </div>
                                )}
                            </Card>
                        </Muncul>
                    )}

                    <Muncul>
                        <Card className="p-4 text-sm sm:p-5">
                            <h2 className="mb-2 font-semibold">Pembeli</h2>
                            <div className="font-medium">{pembeli?.name}</div>
                            <div className="break-all text-muted-foreground">
                                {pembeli?.email}
                                {pembeli?.telepon
                                    ? ` · ${pembeli.telepon}`
                                    : ''}
                            </div>
                            {k.rekening && (
                                <div className="mt-3 rounded-xl bg-muted/60 p-3">
                                    <div className="text-xs font-bold text-muted-foreground uppercase">
                                        Tujuan pengembalian dana
                                    </div>
                                    <div className="mt-1">
                                        {k.rekening.bank}
                                    </div>
                                    <div className="font-mono font-bold">
                                        {k.rekening.nomor}
                                    </div>
                                    <div>a.n. {k.rekening.nama}</div>
                                </div>
                            )}
                        </Card>
                    </Muncul>

                    <Muncul>
                        <Card className="p-4 text-sm sm:p-5">
                            <h2 className="mb-2 font-semibold">Pesanan</h2>
                            <Link
                                href={`/admin/pesanan/${p.id}`}
                                className="font-bold text-blue-600 dark:text-blue-400"
                            >
                                {p.nomor}
                            </Link>
                            <div className="mt-1 text-muted-foreground">
                                Status: {p.status} · Total {rupiah(p.total)}
                            </div>
                            {p.resi && (
                                <div className="text-muted-foreground">
                                    Resi: {p.resi}
                                </div>
                            )}
                            {p.dikirim && (
                                <div className="text-muted-foreground">
                                    Dikirim: {p.dikirim}
                                </div>
                            )}
                            {p.selesai && (
                                <div className="text-muted-foreground">
                                    Diterima: {p.selesai}
                                </div>
                            )}
                        </Card>
                    </Muncul>
                </div>
            </div>

            {/* Lightbox foto */}
            <AnimatePresence>
                {lihat && (
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pratinjau foto"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
                        onClick={() => setLihat(null)}
                    >
                        <button
                            type="button"
                            aria-label="Tutup"
                            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                        >
                            <X className="size-5" />
                        </button>
                        <motion.img
                            src={lihat}
                            alt="Foto bukti"
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.92, opacity: 0 }}
                            transition={{
                                duration: 0.25,
                                ease: [0.22, 1, 0.36, 1],
                            }}
                            className="max-h-full max-w-full rounded-xl object-contain"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            <Modal
                buka={modal !== null}
                tutup={tutup}
                judul={
                    modal === 'setujui'
                        ? 'Setujui klaim'
                        : modal === 'tolak'
                          ? 'Tolak klaim'
                          : 'Selesaikan klaim'
                }
            >
                <form onSubmit={kirim} className="space-y-4">
                    {modal === 'setujui' && (
                        <>
                            <Field label="Solusi" error={f.errors.solusi}>
                                <select
                                    className={inputCls}
                                    value={f.data.solusi}
                                    onChange={(e) =>
                                        f.setData('solusi', e.target.value)
                                    }
                                >
                                    <option value="refund">
                                        Pengembalian dana
                                    </option>
                                    <option value="tukar">Tukar barang</option>
                                </select>
                            </Field>
                            {f.data.solusi === 'refund' && (
                                <Field
                                    label={`Nominal refund (maks. ${rupiah(p.total)})`}
                                    error={f.errors.nominal}
                                >
                                    <input
                                        type="number"
                                        min={1}
                                        inputMode="numeric"
                                        className={inputCls}
                                        value={f.data.nominal}
                                        onChange={(e) =>
                                            f.setData('nominal', e.target.value)
                                        }
                                    />
                                </Field>
                            )}
                        </>
                    )}
                    {modal === 'selesai' && k.solusi_final === 'refund' && (
                        <Field
                            label="No. referensi / bukti transfer pengembalian"
                            error={f.errors.referensi}
                        >
                            <input
                                className={inputCls}
                                value={f.data.referensi}
                                onChange={(e) =>
                                    f.setData('referensi', e.target.value)
                                }
                            />
                        </Field>
                    )}
                    <Field
                        label={
                            modal === 'tolak'
                                ? 'Alasan penolakan (dibaca pembeli)'
                                : 'Catatan untuk pembeli (opsional)'
                        }
                        error={f.errors.catatan}
                    >
                        <textarea
                            rows={3}
                            className={inputCls}
                            value={f.data.catatan}
                            onChange={(e) =>
                                f.setData('catatan', e.target.value)
                            }
                        />
                    </Field>
                    {modal === 'selesai' && (
                        <p className="text-xs text-muted-foreground">
                            Lakukan transfer pengembalian dana lebih dulu
                            (rekening pembeli di kartu Pembeli), lalu catat
                            referensinya di sini. Stok barang tidak otomatis
                            bertambah; gunakan menu Stok jika barang
                            dikembalikan.
                        </p>
                    )}
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={tutup}
                            className="rounded-xl border px-4 py-2 text-sm transition hover:bg-muted active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            disabled={f.processing}
                            className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                        >
                            Konfirmasi
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

Show.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
