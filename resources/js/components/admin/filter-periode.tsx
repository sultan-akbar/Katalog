import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { inputCls } from '@/components/admin/ui';

const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const PRESET: { label: string; hitung: () => [string, string] }[] = [
    {
        label: 'Hari ini',
        hitung: () => {
            const t = new Date();
            return [iso(t), iso(t)];
        },
    },
    {
        label: '7 hari',
        hitung: () => {
            const t = new Date();
            const s = new Date();
            s.setDate(t.getDate() - 6);
            return [iso(s), iso(t)];
        },
    },
    {
        label: '30 hari',
        hitung: () => {
            const t = new Date();
            const s = new Date();
            s.setDate(t.getDate() - 29);
            return [iso(s), iso(t)];
        },
    },
    {
        label: 'Bulan ini',
        hitung: () => {
            const t = new Date();
            return [iso(new Date(t.getFullYear(), t.getMonth(), 1)), iso(t)];
        },
    },
    {
        label: 'Bulan lalu',
        hitung: () => {
            const t = new Date();
            return [
                iso(new Date(t.getFullYear(), t.getMonth() - 1, 1)),
                iso(new Date(t.getFullYear(), t.getMonth(), 0)),
            ];
        },
    },
];

type Props = {
    url: string;
    dari: string;
    sampai: string;
    params?: Record<string, string>;
};

export default function FilterPeriode({
    url,
    dari,
    sampai,
    params = {},
}: Props) {
    const [d, setD] = useState(dari);
    const [s, setS] = useState(sampai);

    const pergi = (a: string, b: string) => {
        const q = Object.fromEntries(
            Object.entries({ ...params, dari: a, sampai: b }).filter(
                ([, v]) => v !== '',
            ),
        );
        router.get(url, q, { preserveState: true, replace: true });
    };
    const pakaiPreset = (a: string, b: string) => {
        setD(a);
        setS(b);
        pergi(a, b);
    };
    const terapkan = (e: FormEvent) => {
        e.preventDefault();
        pergi(d, s);
    };

    return (
        <div className="mb-5 flex flex-wrap items-end gap-3">
            <div className="flex flex-wrap gap-1.5">
                {PRESET.map((p) => (
                    <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                            const [a, b] = p.hitung();
                            pakaiPreset(a, b);
                        }}
                        className="rounded-full border bg-card px-3 py-1.5 text-sm transition hover:bg-muted"
                    >
                        {p.label}
                    </button>
                ))}
            </div>
            <form
                onSubmit={terapkan}
                className="flex flex-wrap items-end gap-2"
            >
                <input
                    type="date"
                    className={`${inputCls} max-w-[160px]`}
                    value={d}
                    onChange={(e) => setD(e.target.value)}
                />
                <span className="pb-2 text-muted-foreground">–</span>
                <input
                    type="date"
                    className={`${inputCls} max-w-[160px]`}
                    value={s}
                    onChange={(e) => setS(e.target.value)}
                />
                <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                    Terapkan
                </button>
            </form>
        </div>
    );
}
