import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode } from 'react';
import {
    Bidang,
    Judul,
    Masukan,
    Pesan,
    TombolAuth,
} from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function ForgotPassword({ status }: { status?: string }) {
    const f = useForm({ email: '' });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/forgot-password');
    };

    return (
        <>
            <Head title="Lupa kata sandi" />
            <Judul
                judul="Lupa kata sandi?"
                teks="Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru."
            />
            {status && (
                <Pesan>
                    Tautan reset kata sandi sudah dikirim ke email Anda. Periksa
                    juga folder Spam.
                </Pesan>
            )}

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
                <TombolAuth loading={f.processing}>
                    Kirim tautan reset
                </TombolAuth>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
                Ingat kata sandi?{' '}
                <Link href="/login" className="font-bold text-sw-merah">
                    Kembali masuk
                </Link>
            </p>
        </>
    );
}

ForgotPassword.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
