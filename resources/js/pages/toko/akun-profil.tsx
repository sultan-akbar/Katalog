import { Head, router, useForm } from '@inertiajs/react';
import { BadgeCheck, MailWarning } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import { Modal } from '@/components/admin/ui';
import {
    Bidang,
    InputSandi,
    Masukan,
    TombolAuth,
} from '@/components/auth/bidang';
import FlashToko from '@/components/toko/flash';
import StoreLayout from '@/layouts/store-layout';

type Props = {
    profil: {
        name: string;
        email: string;
        telepon: string | null;
        terverifikasi: boolean;
        perlu_verifikasi: boolean;
        admin: boolean;
    };
};

export default function AkunProfil({ profil }: Props) {
    const f = useForm({
        name: profil.name,
        email: profil.email,
        telepon: profil.telepon ?? '',
    });
    const hapus = useForm({ password: '' });
    const [bukaHapus, setBukaHapus] = useState(false);
    const [terkirim, setTerkirim] = useState(false);

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.patch('/akun/profil', { preserveScroll: true });
    };
    const kirimUlang = () =>
        router.post(
            '/email/verification-notification',
            {},
            { preserveScroll: true, onSuccess: () => setTerkirim(true) },
        );
    const tutup = () => {
        setBukaHapus(false);
        hapus.reset();
        hapus.clearErrors();
    };
    const konfirmasi = (e: FormEvent) => {
        e.preventDefault();
        hapus.delete('/akun/profil', {
            preserveScroll: true,
            onSuccess: tutup,
        });
    };

    return (
        <>
            <Head title="Profil saya" />
            <div className="mx-auto max-w-xl space-y-4 p-4 md:py-8">
                <FlashToko />

                <form
                    onSubmit={simpan}
                    className="space-y-4 rounded-2xl border bg-card p-5"
                >
                    <h2 className="font-bold">Data diri</h2>

                    <Bidang
                        id="name"
                        label="Nama lengkap"
                        error={f.errors.name}
                    >
                        <Masukan
                            id="name"
                            autoComplete="name"
                            required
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
                            readOnly={profil.admin}
                            className={profil.admin ? 'bg-muted/60' : ''}
                            value={f.data.email}
                            onChange={(e) => f.setData('email', e.target.value)}
                        />
                        {profil.admin && (
                            <p className="mt-1.5 text-xs text-muted-foreground">
                                Email akun admin diubah oleh Super Admin.
                            </p>
                        )}
                    </Bidang>

                    {profil.perlu_verifikasi &&
                        (profil.terverifikasi ? (
                            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                <BadgeCheck className="size-4" /> Email sudah
                                terverifikasi
                            </div>
                        ) : (
                            <div className="flex items-center justify-between gap-3 rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                                <span className="flex items-center gap-2">
                                    <MailWarning className="size-4 shrink-0" />{' '}
                                    Email belum diverifikasi
                                </span>
                                <button
                                    type="button"
                                    onClick={kirimUlang}
                                    disabled={terkirim}
                                    className="font-bold underline disabled:no-underline disabled:opacity-60"
                                >
                                    {terkirim ? 'Terkirim ✓' : 'Kirim ulang'}
                                </button>
                            </div>
                        ))}

                    <Bidang
                        id="telepon"
                        label="Nomor telepon / WhatsApp"
                        error={f.errors.telepon}
                    >
                        <Masukan
                            id="telepon"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="08123456789"
                            value={f.data.telepon}
                            onChange={(e) =>
                                f.setData('telepon', e.target.value)
                            }
                        />
                    </Bidang>

                    <TombolAuth loading={f.processing}>
                        Simpan perubahan
                    </TombolAuth>
                </form>

                <div className="rounded-2xl border border-sw-merah/30 bg-sw-merah/5 p-5">
                    <h2 className="font-bold text-sw-merah">Hapus akun</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Akun dan data pribadi Anda akan dihapus dan tidak dapat
                        dipulihkan. Riwayat transaksi tetap disimpan toko untuk
                        pembukuan.
                    </p>
                    {profil.admin ? (
                        <p className="mt-3 text-xs text-muted-foreground">
                            Akun admin tidak dapat dihapus dari sini. Hubungi
                            Super Admin.
                        </p>
                    ) : (
                        <button
                            onClick={() => setBukaHapus(true)}
                            className="mt-4 h-11 rounded-full border-2 border-sw-merah px-6 text-sm font-bold text-sw-merah transition hover:bg-sw-merah hover:text-white"
                        >
                            Hapus akun saya
                        </button>
                    )}
                </div>
            </div>

            <Modal buka={bukaHapus} tutup={tutup} judul="Hapus akun?">
                <form onSubmit={konfirmasi} className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Masukkan kata sandi Anda untuk memastikan ini
                        benar-benar Anda.
                    </p>
                    <Bidang
                        id="hapus_password"
                        label="Kata sandi"
                        error={hapus.errors.password}
                    >
                        <InputSandi
                            id="hapus_password"
                            autoComplete="current-password"
                            autoFocus
                            required
                            value={hapus.data.password}
                            onChange={(e) =>
                                hapus.setData('password', e.target.value)
                            }
                        />
                    </Bidang>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={tutup}
                            className="h-12 flex-1 rounded-xl border text-sm font-semibold hover:bg-muted"
                        >
                            Batal
                        </button>
                        <button
                            disabled={hapus.processing}
                            className="h-12 flex-1 rounded-xl bg-sw-merah text-sm font-bold text-white disabled:opacity-60"
                        >
                            {hapus.processing ? 'Menghapus...' : 'Ya, hapus'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

AkunProfil.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Profil saya" kembali="/akun">
        {page}
    </StoreLayout>
);
