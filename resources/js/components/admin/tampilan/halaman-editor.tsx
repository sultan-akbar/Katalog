import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Card, Field, Modal, inputCls } from '@/components/admin/ui';

export type HalamanRow = {
    slug: string;
    judul: string;
    isi: string;
    judul_seo: string;
    deskripsi_seo: string;
    aktif: boolean;
};

const slugify = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);

const kosong = () => ({
    slug: '',
    judul: '',
    isi: '',
    judul_seo: '',
    deskripsi_seo: '',
    aktif: true,
    baru: true,
});

export default function HalamanEditor({ halaman }: { halaman: HalamanRow[] }) {
    const [buka, setBuka] = useState(false);
    const [slugManual, setSlugManual] = useState(false);
    const f = useForm(kosong());

    const tambah = () => {
        f.setData(kosong());
        f.clearErrors();
        setSlugManual(false);
        setBuka(true);
    };
    const ubah = (h: HalamanRow) => {
        f.setData({ ...h, baru: false });
        f.clearErrors();
        setSlugManual(true);
        setBuka(true);
    };
    const tutup = () => {
        setBuka(false);
        f.clearErrors();
    };
    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.post('/admin/tampilan/halaman', {
            preserveScroll: true,
            onSuccess: tutup,
        });
    };
    const ubahJudul = (v: string) => {
        f.setData(
            slugManual || !f.data.baru
                ? { ...f.data, judul: v }
                : { ...f.data, judul: v, slug: slugify(v) },
        );
    };

    return (
        <>
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Halaman statis seperti Tentang Kami, Kebijakan Privasi, atau
                    Cara Pemesanan. Isi berupa teks biasa; pisahkan paragraf
                    dengan baris kosong.
                </p>
                <button
                    onClick={tambah}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white"
                >
                    <Plus className="size-4" /> Halaman baru
                </button>
            </div>

            <Card className="overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                        <tr>
                            <th className="px-5 py-3 font-medium">Judul</th>
                            <th className="px-5 py-3 font-medium">Alamat</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {halaman.length === 0 && (
                            <tr>
                                <td
                                    colSpan={4}
                                    className="px-5 py-10 text-center text-muted-foreground"
                                >
                                    Belum ada halaman
                                </td>
                            </tr>
                        )}
                        {halaman.map((h) => (
                            <tr
                                key={h.slug}
                                className="border-t transition hover:bg-muted/40"
                            >
                                <td className="px-5 py-3 font-medium">
                                    {h.judul}
                                </td>
                                <td className="px-5 py-3 text-muted-foreground">
                                    /halaman/{h.slug}
                                </td>
                                <td className="px-5 py-3">
                                    {h.aktif ? 'Tayang' : 'Draft'}
                                </td>
                                <td className="space-x-3 px-5 py-3 text-right whitespace-nowrap">
                                    <button
                                        onClick={() => ubah(h)}
                                        className="text-blue-600 dark:text-blue-400"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() =>
                                            confirm(
                                                `Hapus halaman "${h.judul}"?`,
                                            ) &&
                                            router.delete(
                                                `/admin/tampilan/halaman/${h.slug}`,
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="text-red-600"
                                    >
                                        Hapus
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>

            <Modal
                buka={buka}
                tutup={tutup}
                judul={f.data.baru ? 'Halaman baru' : 'Edit halaman'}
                lebar="max-w-2xl"
            >
                <form onSubmit={simpan} className="space-y-4">
                    <Field label="Judul" error={f.errors.judul}>
                        <input
                            className={inputCls}
                            value={f.data.judul}
                            onChange={(e) => ubahJudul(e.target.value)}
                        />
                    </Field>
                    <Field label="Alamat (slug)" error={f.errors.slug}>
                        <input
                            className={inputCls}
                            disabled={!f.data.baru}
                            value={f.data.slug}
                            onChange={(e) => {
                                setSlugManual(true);
                                f.setData('slug', slugify(e.target.value));
                            }}
                        />
                        <span className="mt-1 block text-xs text-muted-foreground">
                            Akan tampil di /halaman/{f.data.slug || '...'}
                            {!f.data.baru && ' (tidak bisa diubah)'}
                        </span>
                    </Field>
                    <Field label="Isi halaman" error={f.errors.isi}>
                        <textarea
                            rows={10}
                            className={inputCls}
                            value={f.data.isi}
                            onChange={(e) => f.setData('isi', e.target.value)}
                        />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Judul SEO (opsional)"
                            error={f.errors.judul_seo}
                        >
                            <input
                                className={inputCls}
                                value={f.data.judul_seo}
                                onChange={(e) =>
                                    f.setData('judul_seo', e.target.value)
                                }
                            />
                        </Field>
                        <Field
                            label="Deskripsi SEO (opsional)"
                            error={f.errors.deskripsi_seo}
                        >
                            <input
                                className={inputCls}
                                value={f.data.deskripsi_seo}
                                onChange={(e) =>
                                    f.setData('deskripsi_seo', e.target.value)
                                }
                            />
                        </Field>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={f.data.aktif}
                            onChange={(e) =>
                                f.setData('aktif', e.target.checked)
                            }
                        />{' '}
                        Tayangkan halaman
                    </label>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={tutup}
                            className="rounded-xl border px-4 py-2 text-sm hover:bg-muted"
                        >
                            Batal
                        </button>
                        <button
                            disabled={f.processing}
                            className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
