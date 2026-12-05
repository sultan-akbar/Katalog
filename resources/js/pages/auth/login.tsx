import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode } from 'react';
import {
    Bidang,
    InputSandi,
    Judul,
    Masukan,
    Pesan,
    TombolAuth,
} from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

type Props = {
    status?: string;
    canResetPassword?: boolean;
    canRegister?: boolean;
};

export default function Login({
    status,
    canResetPassword = true,
    canRegister = true,
}: Props) {
    const f = useForm({ email: '', password: '', remember: false });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/login', { onFinish: () => f.reset('password') });
    };

    return (
        <>
            <Head title="Masuk" />
            <Judul
                judul="Selamat datang kembali"
                teks="Masuk untuk melanjutkan belanja dan melihat pesanan Anda."
            />
            {status && <Pesan>Berhasil. Silakan masuk dengan akun Anda.</Pesan>}

            <form onSubmit={kirim} className="space-y-4">
                <Bidang id="email" label="Email" error={f.errors.email}>
                    <Masukan
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoFocus
                        required
                        placeholder="nama@email.com"
                        value={f.data.email}
                        onChange={(e) => f.setData('email', e.target.value)}
                    />
                </Bidang>

                <Bidang
                    id="password"
                    label="Kata sandi"
                    error={f.errors.password}
                    aksi={
                        canResetPassword ? (
                            <Link
                                href="/forgot-password"
                                className="text-xs font-semibold text-sw-biru"
                            >
                                Lupa kata sandi?
                            </Link>
                        ) : undefined
                    }
                >
                    <InputSandi
                        id="password"
                        autoComplete="current-password"
                        required
                        placeholder="Kata sandi Anda"
                        value={f.data.password}
                        onChange={(e) => f.setData('password', e.target.value)}
                    />
                </Bidang>

                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        className="size-4 accent-sw-merah"
                        checked={f.data.remember}
                        onChange={(e) =>
                            f.setData('remember', e.target.checked)
                        }
                    />
                    Ingat saya di perangkat ini
                </label>

                <TombolAuth loading={f.processing}>Masuk</TombolAuth>
            </form>

            {canRegister && (
                <p className="mt-6 text-center text-sm text-muted-foreground">
                    Belum punya akun?{' '}
                    <Link href="/register" className="font-bold text-sw-merah">
                        Daftar sekarang
                    </Link>
                </p>
            )}
            <Link
                href="/"
                className="mt-3 block text-center text-sm text-muted-foreground"
            >
                ← Kembali ke toko
            </Link>
        </>
    );
}

Login.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
