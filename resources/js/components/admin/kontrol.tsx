import type { LucideIcon } from 'lucide-react';
import { PackageOpen } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/** Saklar on/off dengan animasi pegas. */
export function Saklar({
    nilai,
    onChange,
    label,
    hint,
    disabled = false,
}: {
    nilai: boolean;
    onChange: (v: boolean) => void;
    label: string;
    hint?: string;
    disabled?: boolean;
}) {
    return (
        <div
            className={`flex items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2.5 ${disabled ? 'opacity-50' : ''}`}
        >
            <div className="min-w-0">
                <div className="text-sm font-medium">{label}</div>
                {hint && (
                    <div className="text-xs text-muted-foreground">{hint}</div>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={nilai}
                aria-label={label}
                disabled={disabled}
                onClick={() => onChange(!nilai)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed ${nilai ? 'bg-blue-600' : 'bg-muted-foreground/30'}`}
            >
                <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${nilai ? 'right-0.5' : 'left-0.5'}`}
                />
            </button>
        </div>
    );
}

/** Chip filter yang bisa digeser di HP; pil aktif bergeser mulus. */
export function ChipTab({
    items,
    aktif,
    onPilih,
    idPrefix,
}: {
    items: { nilai: string; label: string; jumlah?: number | null }[];
    aktif: string;
    onPilih: (nilai: string) => void;
    idPrefix: string;
}) {
    return (
        <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
            {items.map((t) => {
                const on = aktif === t.nilai;
                return (
                    <button
                        key={t.nilai}
                        type="button"
                        onClick={() => onPilih(t.nilai)}
                        className={`relative shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${on ? 'border-transparent text-white' : 'bg-card hover:bg-muted'}`}
                    >
                        {on && (
                            <motion.span
                                layoutId={`${idPrefix}-pil`}
                                transition={{
                                    type: 'spring',
                                    stiffness: 500,
                                    damping: 38,
                                }}
                                className="absolute inset-0 rounded-full bg-blue-600 shadow-md shadow-blue-600/25"
                            />
                        )}
                        <span className="relative">
                            {t.label}
                            {t.jumlah ? (
                                <span
                                    className={`ml-1.5 text-xs ${on ? 'text-blue-100' : 'text-muted-foreground'}`}
                                >
                                    {t.jumlah}
                                </span>
                            ) : null}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

/** Tampilan kosong yang ramah. */
export function StateKosong({
    judul,
    teks,
    ikon: Ikon = PackageOpen,
    aksi,
}: {
    judul: string;
    teks?: string;
    ikon?: LucideIcon;
    aksi?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <Ikon className="size-7" />
            </span>
            <div className="mt-4 font-semibold">{judul}</div>
            {teks && (
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    {teks}
                </p>
            )}
            {aksi && <div className="mt-4">{aksi}</div>}
        </div>
    );
}
