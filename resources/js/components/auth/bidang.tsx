import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import {
    ButtonHTMLAttributes,
    InputHTMLAttributes,
    ReactNode,
    useState,
} from 'react';

const inputAuth =
    'h-12 w-full rounded-xl border border-input bg-background px-4 text-[15px] outline-none transition placeholder:text-muted-foreground focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15';

export function Judul({
    judul,
    teks,
    tengah = false,
}: {
    judul: string;
    teks?: string;
    tengah?: boolean;
}) {
    return (
        <div className={`mb-6 ${tengah ? 'text-center' : ''}`}>
            <h1 className="text-2xl font-extrabold tracking-tight text-sw-navy dark:text-foreground">
                {judul}
            </h1>
            {teks && (
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {teks}
                </p>
            )}
        </div>
    );
}

export function Bidang({
    id,
    label,
    error,
    aksi,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    aksi?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
                <label htmlFor={id} className="text-sm font-semibold">
                    {label}
                </label>
                {aksi}
            </div>
            {children}
            {error && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Masukan(props: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input {...props} className={`${inputAuth} ${props.className ?? ''}`} />
    );
}

export function InputSandi(
    props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>,
) {
    const [lihat, setLihat] = useState(false);
    return (
        <div className="relative">
            <Masukan
                {...props}
                type={lihat ? 'text' : 'password'}
                className="pr-12"
            />
            <button
                type="button"
                onClick={() => setLihat(!lihat)}
                aria-label={
                    lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                }
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg p-2.5 text-muted-foreground hover:text-foreground"
            >
                {lihat ? (
                    <EyeOff className="size-5" />
                ) : (
                    <Eye className="size-5" />
                )}
            </button>
        </div>
    );
}

export function Pesan({
    jenis = 'sukses',
    children,
}: {
    jenis?: 'sukses' | 'galat';
    children: ReactNode;
}) {
    const Ikon = jenis === 'sukses' ? CheckCircle2 : AlertCircle;
    return (
        <div
            role="status"
            className={`mb-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
                jenis === 'sukses'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400'
            }`}
        >
            <Ikon className="mt-0.5 size-4 shrink-0" /> <span>{children}</span>
        </div>
    );
}

export function TombolAuth({
    loading = false,
    children,
    ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
    return (
        <button
            {...rest}
            disabled={loading || rest.disabled}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sw-merah to-sw-merah-tua text-[15px] font-bold text-white shadow-lg shadow-sw-merah/25 transition active:scale-[0.99] disabled:opacity-60"
        >
            {loading && <Loader2 className="size-4 animate-spin" />} {children}
        </button>
    );
}
