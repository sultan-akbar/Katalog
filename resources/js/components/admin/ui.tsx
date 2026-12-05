import { Link, usePage } from '@inertiajs/react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { PropsWithChildren } from 'react';

export const rupiah = (n: number | string | null) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(n ?? 0));

export const inputCls =
    'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none transition placeholder:text-muted-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30';

export function Card({
    className = '',
    children,
}: PropsWithChildren<{ className?: string }>) {
    return (
        <div
            className={`rounded-2xl border bg-card text-card-foreground shadow-sm ${className}`}
        >
            {children}
        </div>
    );
}

export function Field({
    label,
    error,
    children,
}: PropsWithChildren<{ label: string; error?: string }>) {
    return (
        <label className="block">
            <span className="mb-1 block text-sm font-medium">{label}</span>
            {children}
            {error && (
                <span className="mt-1 block text-xs text-red-600">{error}</span>
            )}
        </label>
    );
}

export function Flash() {
    const { flash } = usePage<{
        flash?: { success?: string; error?: string };
    }>().props;
    if (!flash?.success && !flash?.error) return null;
    const gagal = !!flash.error;
    return (
        <div
            className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                gagal
                    ? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            }`}
        >
            {gagal ? (
                <XCircle className="size-4" />
            ) : (
                <CheckCircle2 className="size-4" />
            )}
            {flash.error ?? flash.success}
        </div>
    );
}

const STATUS: Record<string, [string, string]> = {
    menunggu_pembayaran: [
        'Menunggu bayar',
        'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    ],
    dibayar: ['Dibayar', 'bg-blue-500/10 text-blue-700 dark:text-blue-400'],
    diproses: [
        'Diproses',
        'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
    ],
    dikirim: ['Dikirim', 'bg-sky-500/10 text-sky-700 dark:text-sky-400'],
    selesai: [
        'Selesai',
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    ],
    dibatalkan: ['Dibatalkan', 'bg-red-500/10 text-red-700 dark:text-red-400'],
    kedaluwarsa: [
        'Kedaluwarsa',
        'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
    ],
    dikembalikan: [
        'Dikembalikan',
        'bg-orange-500/10 text-orange-700 dark:text-orange-400',
    ],
};

export function StatusBadge({ status }: { status: string }) {
    const [label, cls] = STATUS[status] ?? [
        status,
        'bg-muted text-muted-foreground',
    ];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}
        >
            {label}
        </span>
    );
}

export type Paginator<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
};

export function Pagination({ links }: { links: Paginator<unknown>['links'] }) {
    if (links.length <= 3) return null;
    return (
        <div className="mt-4 flex flex-wrap gap-1">
            {links.map((l, i) =>
                l.url ? (
                    <Link
                        key={i}
                        href={l.url}
                        preserveScroll
                        className={`rounded-lg border px-3 py-1 text-sm ${l.active ? 'border-blue-600 bg-blue-600 text-white' : 'bg-card hover:bg-muted'}`}
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ) : (
                    <span
                        key={i}
                        className="rounded-lg border px-3 py-1 text-sm text-muted-foreground"
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ),
            )}
        </div>
    );
}

export function Modal({
    buka,
    tutup,
    judul,
    lebar = 'max-w-md',
    children,
}: PropsWithChildren<{
    buka: boolean;
    tutup: () => void;
    judul: string;
    lebar?: string;
}>) {
    if (!buka) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center">
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                onClick={tutup}
            />
            <div
                className={`relative my-auto w-full ${lebar} rounded-2xl border bg-card p-6 shadow-2xl`}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{judul}</h3>
                    <button
                        onClick={tutup}
                        className="rounded-lg p-1 hover:bg-muted"
                    >
                        <X className="size-5" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export const JENIS_MUTASI: Record<string, [string, string]> = {
    barang_masuk: [
        'Barang masuk',
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    ],
    penjualan: ['Penjualan', 'bg-blue-500/10 text-blue-700 dark:text-blue-400'],
    tahan: ['Ditahan', 'bg-amber-500/10 text-amber-700 dark:text-amber-400'],
    lepas_tahan: [
        'Lepas tahan',
        'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
    ],
    penyesuaian: [
        'Penyesuaian',
        'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
    ],
    retur: ['Retur', 'bg-sky-500/10 text-sky-700 dark:text-sky-400'],
    rusak: ['Rusak/hilang', 'bg-red-500/10 text-red-700 dark:text-red-400'],
    opname: ['Opname', 'bg-violet-500/10 text-violet-700 dark:text-violet-400'],
};

export function JenisBadge({ jenis }: { jenis: string }) {
    const [label, cls] = JENIS_MUTASI[jenis] ?? [
        jenis,
        'bg-muted text-muted-foreground',
    ];
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}
        >
            {label}
        </span>
    );
}
