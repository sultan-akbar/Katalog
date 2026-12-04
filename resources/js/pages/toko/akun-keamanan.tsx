import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { FormEvent, ReactNode } from 'react';
import { Bidang, InputSandi, TombolAuth } from '@/components/auth/bidang';
import FlashToko from '@/components/toko/flash';
import StoreLayout from '@/layouts/store-layout';

export default function AkunKeamanan({
    dua_langkah,
    login_terakhir,
}: {
    dua_langkah: boolean;
    login_terakhir: string | null;
}) {
    const f = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const simpan = (e: FormEvent) => {
        e.preventDefault();
        f.put('/akun/kata-sandi', {
            preserveScroll: true,
            onSuccess: () => f.reset(),
            onError: () => f.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Keamanan" />
            <div className="mx-auto max-w-xl space-y-4 p-4 md:py-8">
                <FlashToko />

                <form
                    onSubmit={simpan}
                    className="space-y-4 rounded-2xl border bg-card p-5"
                >
                    <div>
                        <h2 className="font-bold">Ubah kata sandi</h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            Setelah diubah, perangkat lain akan otomatis keluar
                            dari akun Anda.
                        </p>
                    </div>

                    <Bidang
                        id="current_password"
                        label="Kata sandi saat ini"
                        error={f.errors.current_password}
                    >
                        <InputSandi
                            id="current_password"
                            autoComplete="current-password"
                            required
                            value={f.data.current_password}
                            onChange={(e) =>
                                f.setData('current_password', e.target.value)
                            }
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
                            required
                            placeholder="Minimal 8 karakter, ada huruf dan angka"
                            value={f.data.password}
                            onChange={(e) =>
                                f.setData('password', e.target.value)
                            }
                        />
                    </Bidang>
                    <Bidang
                        id="password_confirmation"
                        label="Ulangi kata sandi baru"
                        error={f.errors.password_confirmation}
                    >
                        <InputSandi
                            id="password_confirmation"
                            autoComplete="new-password"
                            required
                            value={f.data.password_confirmation}
                            onChange={(e) =>
                                f.setData(
                                    'password_confirmation',
                                    e.target.value,
                                )
                            }
                        />
                    </Bidang>

                    <TombolAuth loading={f.processing}>
                        Simpan kata sandi
                    </TombolAuth>
                </form>

                {login_terakhir && (
                    <p className="text-center text-xs text-muted-foreground">
                        Login terakhir: {login_terakhir}
                    </p>
                )}
            </div>
        </>
    );
}

AkunKeamanan.layout = (page: ReactNode) => (
    <StoreLayout header="judul" judul="Keamanan" kembali="/akun">
        {page}
    </StoreLayout>
);
