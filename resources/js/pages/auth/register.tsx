import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode } from 'react';
import {
    Bidang,
    InputSandi,
    Judul,
    Masukan,
    TombolAuth,
} from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function Register() {
    const f = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/register', {
            onFinish: () => f.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Daftar" />
            <Judul
                judul="Buat akun baru"
                teks="Daftar gratis untuk checkout lebih cepat dan memantau pesanan Anda."
            />

            <form onSubmit={kirim} className="space-y-4">
                <Bidang id="name" label="Nama lengkap" error={f.errors.name}>
                    <Masukan
                        id="name"
                        autoComplete="name"
                        autoFocus
                        required
                        placeholder="Nama Anda"
                        value={f.data.name}
                        onChange={(e) => f.setData('name', e.target.value)}
                    />
                </Bidang>
                <Bidang id="email" label="Email" error={f.errors.email}>
                    <Masukan
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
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
                >
                    <InputSandi
                        id="password"
                        autoComplete="new-password"
                        required
                        placeholder="Minimal 8 karakter"
                        value={f.data.password}
                        onChange={(e) => f.setData('password', e.target.value)}
                    />
                </Bidang>
                <Bidang
                    id="password_confirmation"
                    label="Ulangi kata sandi"
                    error={f.errors.password_confirmation}
                >
                    <InputSandi
                        id="password_confirmation"
                        autoComplete="new-password"
                        required
                        placeholder="Ketik ulang kata sandi"
                        value={f.data.password_confirmation}
                        onChange={(e) =>
                            f.setData('password_confirmation', e.target.value)
                        }
                    />
                </Bidang>

                <TombolAuth loading={f.processing}>Daftar</TombolAuth>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
                Sudah punya akun?{' '}
                <Link href="/login" className="font-bold text-sw-merah">
                    Masuk
                </Link>
            </p>
            <Link
                href="/"
                className="mt-3 block text-center text-sm text-muted-foreground"
            >
                ← Kembali ke toko
            </Link>
        </>
    );
}

Register.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
