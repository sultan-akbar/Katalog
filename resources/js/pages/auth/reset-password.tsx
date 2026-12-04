import { Head, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode } from 'react';
import {
    Bidang,
    InputSandi,
    Judul,
    Masukan,
    TombolAuth,
} from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function ResetPassword({
    token,
    email,
}: {
    token: string;
    email: string;
}) {
    const f = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/reset-password', {
            onFinish: () => f.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Atur ulang kata sandi" />
            <Judul
                judul="Buat kata sandi baru"
                teks="Pilih kata sandi baru yang kuat dan mudah Anda ingat."
            />

            <form onSubmit={kirim} className="space-y-4">
                <Bidang id="email" label="Email" error={f.errors.email}>
                    <Masukan
                        id="email"
                        type="email"
                        readOnly
                        value={f.data.email}
                        className="bg-muted/60"
                    />
                </Bidang>
                <Bidang
                    id="password"
                    label="Kata sandi baru"
                    error={f.errors.password}
                >
                    <InputSandi
                        id="password"
                        autoComplete="new-password"
                        autoFocus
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
                {f.errors.token && (
                    <p role="alert" className="text-xs text-red-600">
                        {f.errors.token}
                    </p>
                )}

                <TombolAuth loading={f.processing}>
                    Simpan kata sandi
                </TombolAuth>
            </form>
        </>
    );
}

ResetPassword.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
