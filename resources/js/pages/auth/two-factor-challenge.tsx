import { Head, useForm } from '@inertiajs/react';
import { FormEvent, ReactNode, useState } from 'react';
import { Bidang, Judul, Masukan, TombolAuth } from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function TwoFactorChallenge() {
    const [pemulihan, setPemulihan] = useState(false);
    const f = useForm({ code: '', recovery_code: '' });

    const ganti = () => {
        setPemulihan(!pemulihan);
        f.setData({ code: '', recovery_code: '' });
        f.clearErrors();
    };
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/two-factor-challenge');
    };

    return (
        <>
            <Head title="Verifikasi dua langkah" />
            <Judul
                judul="Verifikasi dua langkah"
                teks={
                    pemulihan
                        ? 'Masukkan salah satu kode pemulihan darurat Anda.'
                        : 'Masukkan kode 6 digit dari aplikasi autentikator Anda.'
                }
            />

            <form onSubmit={kirim} className="space-y-4">
                {pemulihan ? (
                    <Bidang
                        id="recovery_code"
                        label="Kode pemulihan"
                        error={f.errors.recovery_code}
                    >
                        <Masukan
                            id="recovery_code"
                            autoComplete="one-time-code"
                            autoFocus
                            required
                            value={f.data.recovery_code}
                            onChange={(e) =>
                                f.setData('recovery_code', e.target.value)
                            }
                        />
                    </Bidang>
                ) : (
                    <Bidang
                        id="code"
                        label="Kode autentikasi"
                        error={f.errors.code}
                    >
                        <Masukan
                            id="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            autoFocus
                            required
                            placeholder="000000"
                            className="text-center text-xl tracking-[0.5em]"
                            value={f.data.code}
                            onChange={(e) =>
                                f.setData(
                                    'code',
                                    e.target.value.replace(/\D/g, ''),
                                )
                            }
                        />
                    </Bidang>
                )}
                <TombolAuth loading={f.processing}>Lanjutkan</TombolAuth>
            </form>

            <button
                type="button"
                onClick={ganti}
                className="mt-5 block w-full text-center text-sm font-semibold text-sw-biru"
            >
                {pemulihan ? 'Pakai kode autentikator' : 'Pakai kode pemulihan'}
            </button>
        </>
    );
}

TwoFactorChallenge.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
