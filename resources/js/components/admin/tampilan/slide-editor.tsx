import { useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useMemo } from 'react';
import { Card, Field, inputCls } from '@/components/admin/ui';

export type SlideServer = {
    judul: string;
    subjudul: string;
    gambar_desktop: string | null;
    gambar_mobile: string | null;
    url: string;
    teks_tombol: string;
    aktif: boolean;
    tayang_mulai: string;
    tayang_sampai: string;
};
type SlideForm = SlideServer & {
    kunci: string;
    gambar_desktop_file: File | null;
    gambar_mobile_file: File | null;
};

const kunciBaru = () => Math.random().toString(36).slice(2, 10);
const dariServer = (s: SlideServer): SlideForm => ({
    ...s,
    kunci: kunciBaru(),
    gambar_desktop_file: null,
    gambar_mobile_file: null,
});
const kosong = (): SlideForm =>
    dariServer({
        judul: '',
        subjudul: '',
        gambar_desktop: null,
        gambar_mobile: null,
        url: '',
        teks_tombol: '',
        aktif: true,
        tayang_mulai: '',
        tayang_sampai: '',
    });

function Unggah({
    label,
    hint,
    path,
    file,
    onFile,
    error,
}: {
    label: string;
    hint: string;
    path: string | null;
    file: File | null;
    onFile: (f: File | null) => void;
    error?: string;
}) {
    const objUrl = useMemo(
        () => (file ? URL.createObjectURL(file) : null),
        [file],
    );
    useEffect(
        () => () => {
            if (objUrl) URL.revokeObjectURL(objUrl);
        },
        [objUrl],
    );
    const src = objUrl ?? (path ? `/storage/${path}` : null);

    return (
        <div>
            <div className="mb-1 text-sm font-medium">
                {label}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                    {hint}
                </span>
            </div>
            <label className="relative flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-muted/40 transition hover:border-blue-500">
                {src ? (
                    <img src={src} alt="" className="size-full object-cover" />
                ) : (
                    <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                        <ImagePlus className="size-6" /> Pilih gambar
                    </span>
                )}
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                />
            </label>
            {error && <div className="mt-1 text-xs text-red-600">{error}</div>}
        </div>
    );
}

export default function SlideEditor({ awal }: { awal: SlideServer[] }) {
    const form = useForm<{ slide: SlideForm[] }>({
        slide: awal.map(dariServer),
    });
    const err = (k: string) => (form.errors as Record<string, string>)[k];

    const ubah = (i: number, patch: Partial<SlideForm>) =>
        form.setData(
            'slide',
            form.data.slide.map((s, x) => (x === i ? { ...s, ...patch } : s)),
        );
    const geser = (i: number, arah: number) => {
        const j = i + arah;
        if (j < 0 || j >= form.data.slide.length) return;
        const arr = [...form.data.slide];
        [arr[i], arr[j]] = [arr[j], arr[i]];
        form.setData('slide', arr);
    };
    const simpan = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/tampilan/slide', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={simpan} className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Slide tampil di beranda toko sesuai urutan. Ukuran disarankan
                1920×720 (desktop) dan 800×800 (mobile, opsional). Maksimal 8
                slide.
            </p>

            {form.data.slide.length === 0 && (
                <Card className="p-10 text-center text-sm text-muted-foreground">
                    Belum ada slide. Klik “Tambah slide”.
                </Card>
            )}

            {form.data.slide.map((s, i) => (
                <Card key={s.kunci} className="p-5">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="font-semibold">Slide {i + 1}</div>
                        <div className="flex items-center gap-1">
                            <label className="mr-2 flex items-center gap-1.5 text-sm">
                                <input
                                    type="checkbox"
                                    checked={s.aktif}
                                    onChange={(e) =>
                                        ubah(i, { aktif: e.target.checked })
                                    }
                                />{' '}
                                Tayang
                            </label>
                            <button
                                type="button"
                                onClick={() => geser(i, -1)}
                                className="rounded-lg p-1.5 hover:bg-muted"
                                title="Naik"
                            >
                                <ArrowUp className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => geser(i, 1)}
                                className="rounded-lg p-1.5 hover:bg-muted"
                                title="Turun"
                            >
                                <ArrowDown className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData(
                                        'slide',
                                        form.data.slide.filter(
                                            (_, x) => x !== i,
                                        ),
                                    )
                                }
                                className="rounded-lg p-1.5 text-red-600 hover:bg-red-500/10"
                                title="Hapus"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <Unggah
                            label="Gambar desktop"
                            hint="(wajib)"
                            path={s.gambar_desktop}
                            file={s.gambar_desktop_file}
                            onFile={(f) => ubah(i, { gambar_desktop_file: f })}
                            error={
                                err(`slide.${i}.gambar_desktop`) ??
                                err(`slide.${i}.gambar_desktop_file`)
                            }
                        />
                        <Unggah
                            label="Gambar mobile"
                            hint="(opsional)"
                            path={s.gambar_mobile}
                            file={s.gambar_mobile_file}
                            onFile={(f) => ubah(i, { gambar_mobile_file: f })}
                            error={err(`slide.${i}.gambar_mobile_file`)}
                        />
                        <Field label="Judul" error={err(`slide.${i}.judul`)}>
                            <input
                                className={inputCls}
                                value={s.judul}
                                onChange={(e) =>
                                    ubah(i, { judul: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            label="Sub judul"
                            error={err(`slide.${i}.subjudul`)}
                        >
                            <input
                                className={inputCls}
                                value={s.subjudul}
                                onChange={(e) =>
                                    ubah(i, { subjudul: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            label="Tautan tombol"
                            error={err(`slide.${i}.url`)}
                        >
                            <input
                                className={inputCls}
                                placeholder="/produk atau https://..."
                                value={s.url}
                                onChange={(e) =>
                                    ubah(i, { url: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            label="Teks tombol"
                            error={err(`slide.${i}.teks_tombol`)}
                        >
                            <input
                                className={inputCls}
                                placeholder="Belanja sekarang"
                                value={s.teks_tombol}
                                onChange={(e) =>
                                    ubah(i, { teks_tombol: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            label="Tayang mulai (opsional)"
                            error={err(`slide.${i}.tayang_mulai`)}
                        >
                            <input
                                type="date"
                                className={inputCls}
                                value={s.tayang_mulai}
                                onChange={(e) =>
                                    ubah(i, { tayang_mulai: e.target.value })
                                }
                            />
                        </Field>
                        <Field
                            label="Tayang sampai (opsional)"
                            error={err(`slide.${i}.tayang_sampai`)}
                        >
                            <input
                                type="date"
                                className={inputCls}
                                value={s.tayang_sampai}
                                onChange={(e) =>
                                    ubah(i, { tayang_sampai: e.target.value })
                                }
                            />
                        </Field>
                    </div>
                </Card>
            ))}

            <div className="flex flex-wrap gap-3">
                {form.data.slide.length < 8 && (
                    <button
                        type="button"
                        onClick={() =>
                            form.setData('slide', [
                                ...form.data.slide,
                                kosong(),
                            ])
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
                    >
                        <Plus className="size-4" /> Tambah slide
                    </button>
                )}
                <button
                    disabled={form.processing}
                    className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                    {form.processing ? 'Menyimpan...' : 'Simpan slide'}
                </button>
            </div>
        </form>
    );
}
