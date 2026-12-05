import { useForm } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';
import { Card, Field, inputCls } from '@/components/admin/ui';

type Tautan = { label: string; url: string };
type Kolom = { judul: string; tautan: Tautan[] };
type Sosial = { platform: string; url: string; aktif: boolean };
export type FooterServer = {
    tentang: string;
    hak_cipta: string;
    kolom: Kolom[];
    sosial: Sosial[];
};

const PLATFORM = [
    'instagram',
    'facebook',
    'tiktok',
    'whatsapp',
    'youtube',
    'x',
    'shopee',
    'tokopedia',
];

export default function FooterEditor({ awal }: { awal: FooterServer }) {
    const form = useForm<FooterServer>(awal);
    const err = (k: string) => (form.errors as Record<string, string>)[k];

    const setKolom = (i: number, fn: (k: Kolom) => Kolom) =>
        form.setData(
            'kolom',
            form.data.kolom.map((k, x) => (x === i ? fn(k) : k)),
        );
    const setSosial = (i: number, patch: Partial<Sosial>) =>
        form.setData(
            'sosial',
            form.data.sosial.map((s, x) => (x === i ? { ...s, ...patch } : s)),
        );

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        form.put('/admin/tampilan/footer', { preserveScroll: true });
    };

    return (
        <form onSubmit={simpan} className="space-y-6">
            <Card className="grid gap-4 p-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <Field label="Teks tentang toko" error={err('tentang')}>
                        <textarea
                            rows={3}
                            className={inputCls}
                            value={form.data.tentang}
                            onChange={(e) =>
                                form.setData('tentang', e.target.value)
                            }
                        />
                    </Field>
                </div>
                <div className="sm:col-span-2">
                    <Field label="Teks hak cipta" error={err('hak_cipta')}>
                        <input
                            className={inputCls}
                            value={form.data.hak_cipta}
                            onChange={(e) =>
                                form.setData('hak_cipta', e.target.value)
                            }
                        />
                    </Field>
                </div>
            </Card>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">Kolom tautan (maks. 4)</h2>
                    {form.data.kolom.length < 4 && (
                        <button
                            type="button"
                            onClick={() =>
                                form.setData('kolom', [
                                    ...form.data.kolom,
                                    { judul: '', tautan: [] },
                                ])
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-sm hover:bg-muted"
                        >
                            <Plus className="size-4" /> Tambah kolom
                        </button>
                    )}
                </div>

                {form.data.kolom.map((k, i) => (
                    <Card key={i} className="p-5">
                        <div className="mb-3 flex items-end gap-3">
                            <div className="flex-1">
                                <Field
                                    label="Judul kolom"
                                    error={err(`kolom.${i}.judul`)}
                                >
                                    <input
                                        className={inputCls}
                                        placeholder="Bantuan"
                                        value={k.judul}
                                        onChange={(e) =>
                                            setKolom(i, (c) => ({
                                                ...c,
                                                judul: e.target.value,
                                            }))
                                        }
                                    />
                                </Field>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData(
                                        'kolom',
                                        form.data.kolom.filter(
                                            (_, x) => x !== i,
                                        ),
                                    )
                                }
                                className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"
                                title="Hapus kolom"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>

                        <div className="space-y-2">
                            {k.tautan.map((t, j) => (
                                <div key={j} className="flex items-start gap-2">
                                    <div className="flex-1">
                                        <input
                                            className={inputCls}
                                            placeholder="Label"
                                            value={t.label}
                                            onChange={(e) =>
                                                setKolom(i, (c) => ({
                                                    ...c,
                                                    tautan: c.tautan.map(
                                                        (x, y) =>
                                                            y === j
                                                                ? {
                                                                      ...x,
                                                                      label: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : x,
                                                    ),
                                                }))
                                            }
                                        />
                                        {err(
                                            `kolom.${i}.tautan.${j}.label`,
                                        ) && (
                                            <div className="mt-1 text-xs text-red-600">
                                                {err(
                                                    `kolom.${i}.tautan.${j}.label`,
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            className={inputCls}
                                            placeholder="/halaman/tentang-kami"
                                            value={t.url}
                                            onChange={(e) =>
                                                setKolom(i, (c) => ({
                                                    ...c,
                                                    tautan: c.tautan.map(
                                                        (x, y) =>
                                                            y === j
                                                                ? {
                                                                      ...x,
                                                                      url: e
                                                                          .target
                                                                          .value,
                                                                  }
                                                                : x,
                                                    ),
                                                }))
                                            }
                                        />
                                        {err(`kolom.${i}.tautan.${j}.url`) && (
                                            <div className="mt-1 text-xs text-red-600">
                                                {err(
                                                    `kolom.${i}.tautan.${j}.url`,
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setKolom(i, (c) => ({
                                                ...c,
                                                tautan: c.tautan.filter(
                                                    (_, y) => y !== j,
                                                ),
                                            }))
                                        }
                                        className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        {k.tautan.length < 8 && (
                            <button
                                type="button"
                                onClick={() =>
                                    setKolom(i, (c) => ({
                                        ...c,
                                        tautan: [
                                            ...c.tautan,
                                            { label: '', url: '' },
                                        ],
                                    }))
                                }
                                className="mt-3 text-sm text-blue-600 dark:text-blue-400"
                            >
                                + Tambah tautan
                            </button>
                        )}
                    </Card>
                ))}
            </div>

            <Card className="p-5">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-semibold">Media sosial (maks. 8)</h2>
                    {form.data.sosial.length < 8 && (
                        <button
                            type="button"
                            onClick={() =>
                                form.setData('sosial', [
                                    ...form.data.sosial,
                                    {
                                        platform: 'instagram',
                                        url: '',
                                        aktif: true,
                                    },
                                ])
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-3 py-1.5 text-sm hover:bg-muted"
                        >
                            <Plus className="size-4" /> Tambah
                        </button>
                    )}
                </div>
                <div className="space-y-2">
                    {form.data.sosial.length === 0 && (
                        <div className="text-sm text-muted-foreground">
                            Belum ada media sosial.
                        </div>
                    )}
                    {form.data.sosial.map((s, i) => (
                        <div
                            key={i}
                            className="flex flex-wrap items-start gap-2"
                        >
                            <select
                                className={`${inputCls} max-w-[160px]`}
                                value={s.platform}
                                onChange={(e) =>
                                    setSosial(i, { platform: e.target.value })
                                }
                            >
                                {PLATFORM.map((p) => (
                                    <option key={p} value={p}>
                                        {p}
                                    </option>
                                ))}
                            </select>
                            <div className="min-w-[220px] flex-1">
                                <input
                                    className={inputCls}
                                    placeholder="https://instagram.com/akunanda"
                                    value={s.url}
                                    onChange={(e) =>
                                        setSosial(i, { url: e.target.value })
                                    }
                                />
                                {err(`sosial.${i}.url`) && (
                                    <div className="mt-1 text-xs text-red-600">
                                        {err(`sosial.${i}.url`)}
                                    </div>
                                )}
                            </div>
                            <label className="flex items-center gap-1.5 py-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={s.aktif}
                                    onChange={(e) =>
                                        setSosial(i, {
                                            aktif: e.target.checked,
                                        })
                                    }
                                />{' '}
                                Tampil
                            </label>
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData(
                                        'sosial',
                                        form.data.sosial.filter(
                                            (_, x) => x !== i,
                                        ),
                                    )
                                }
                                className="rounded-lg p-2 text-red-600 hover:bg-red-500/10"
                            >
                                <Trash2 className="size-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </Card>

            <button
                disabled={form.processing}
                className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
                {form.processing ? 'Menyimpan...' : 'Simpan footer'}
            </button>
        </form>
    );
}
