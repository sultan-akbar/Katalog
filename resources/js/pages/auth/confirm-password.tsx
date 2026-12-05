import { Head, useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';
import {
    Bidang,
    InputSandi,
    Judul,
    TombolAuth,
} from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function ConfirmPassword() {
    const f = useForm({ password: '' });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/user/confirm-password', {
            onFinish: () => f.reset('password'),
        });
    };

    return (
        <>
            <Head title="Konfirmasi kata sandi" />
            <div className="mb-5 flex justify-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-sw-merah/10 text-sw-merah">
                    <ShieldCheck className="size-8" />
                </span>
            </div>
            <Judul
                tengah
                judul="Konfirmasi kata sandi"
                teks="Ini area aman. Masukkan kata sandi Anda untuk melanjutkan."
            />

            <form onSubmit={kirim} className="space-y-4">
                <Bidang
                    id="password"
                    label="Kata sandi"
                    error={f.errors.password}
                >
                    <InputSandi
                        id="password"
                        autoComplete="current-password"
                        autoFocus
                        required
                        value={f.data.password}
                        onChange={(e) => f.setData('password', e.target.value)}
                    />
                </Bidang>
                <TombolAuth loading={f.processing}>Konfirmasi</TombolAuth>
            </form>
        </>
    );
}

ConfirmPassword.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
