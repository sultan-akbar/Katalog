import { Head, Link, router, useForm } from '@inertiajs/react';
import { MailCheck } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';
import { Judul, Pesan, TombolAuth } from '@/components/auth/bidang';
import AuthMerek from '@/layouts/auth-merek';

export default function VerifyEmail({ status }: { status?: string }) {
    const f = useForm({});

    const kirim = (e: FormEvent) => {
        e.preventDefault();
        f.post('/email/verification-notification');
    };

    return (
        <>
            <Head title="Verifikasi email" />
            <div className="mb-5 flex justify-center">
                <span className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-sw-biru to-sw-navy text-white shadow-lg shadow-sw-biru/30">
                    <MailCheck className="size-9" />
                </span>
            </div>
            <Judul
                tengah
                judul="Cek email Anda"
                teks="Kami sudah mengirim tautan verifikasi ke email Anda. Klik tautan itu untuk mengaktifkan akun. Periksa juga folder Spam."
            />

            {status === 'verification-link-sent' && (
                <Pesan>
                    Tautan verifikasi baru sudah dikirim ke email yang Anda
                    daftarkan.
                </Pesan>
            )}

            <form onSubmit={kirim} className="space-y-3">
                <TombolAuth loading={f.processing}>
                    Kirim ulang email verifikasi
                </TombolAuth>
            </form>

            <div className="mt-5 flex items-center justify-center gap-5 text-sm">
                <Link href="/" className="font-semibold text-sw-biru">
                    Lanjut belanja
                </Link>
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="text-muted-foreground"
                >
                    Keluar
                </button>
            </div>
        </>
    );
}

VerifyEmail.layout = (page: ReactNode) => <AuthMerek>{page}</AuthMerek>;
