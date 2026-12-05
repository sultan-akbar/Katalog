import { Head, router, useForm } from '@inertiajs/react';
import {
    Eye,
    EyeOff,
    Pencil,
    Plus,
    Search,
    Shield,
    Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, ReactNode, useState } from 'react';
import {
    Card,
    Field,
    Modal,
    Pagination,
    Paginator,
    inputCls,
} from '@/components/admin/ui';
import { Saklar, StateKosong } from '@/components/admin/kontrol';
import { Butir, Daftar, Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    name: string;
    email: string;
    telepon: string | null;
    peran: string;
    peran_label: string;
    aktif: boolean;
    login_terakhir: string | null;
    saya: boolean;
};
type Props = {
    admin: Paginator<Row>;
    q: string;
    peranOpsi: { nilai: string; label: string }[];
    matriks: {
        label: string;
        semua: boolean;
        grup: Record<string, string[]>;
    }[];
};

const kosong = () => ({
    id: null as number | null,
    name: '',
    email: '',
    telepon: '',
    password: '',
    peran: 'admin_gudang',
    aktif: true,
});

const inisial = (n: string) =>
    n
        .split(' ')
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

function Avatar({ nama }: { nama: string }) {
    return (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white">
            {inisial(nama)}
        </span>
    );
}

function Status({ aktif }: { aktif: boolean }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${aktif ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-red-500/10 text-red-700 dark:text-red-400'}`}
        >
            {aktif ? 'Aktif' : 'Nonaktif'}
        </span>
    );
}

export default function Index({ admin, q: qAwal, peranOpsi, matriks }: Props) {
    const [q, setQ] = useState(qAwal);
    const [buka, setBuka] = useState(false);
    const [sendiri, setSendiri] = useState(false);
    const [lihatSandi, setLihatSandi] = useState(false);
    const f = useForm(kosong());

    const cari = (e: FormEvent) => {
        e.preventDefault();
        router.get('/admin/pengguna', q ? { q } : {}, {
            preserveState: true,
            replace: true,
        });
    };
    const baru = () => {
        f.setData(kosong());
        f.clearErrors();
        setSendiri(false);
        setLihatSandi(false);
        setBuka(true);
    };
    const ubah = (u: Row) => {
        f.setData({
            id: u.id,
            name: u.name,
            email: u.email,
            telepon: u.telepon ?? '',
            password: '',
            peran: u.peran,
            aktif: u.aktif,
        });
        f.clearErrors();
        setSendiri(u.saya);
        setLihatSandi(false);
        setBuka(true);
    };
    const tutup = () => {
        setBuka(false);
        f.clearErrors();
    };
    const hapus = (u: Row) =>
        confirm(`Hapus akun ${u.name}?`) &&
        router.delete(`/admin/pengguna/${u.id}`, { preserveScroll: true });
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        const opsi = { preserveScroll: true, onSuccess: tutup };
        if (f.data.id === null) f.post('/admin/pengguna', opsi);
        else f.put(`/admin/pengguna/${f.data.id}`, opsi);
    };

    return (
        <>
            <Head title="Kelola Admin" />

            <Muncul y={12}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                            <Shield className="size-5" />
                        </span>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                                Kelola Admin
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Akun dashboard beserta peran dan hak aksesnya.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={baru}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 sm:w-auto"
                    >
                        <Plus className="size-4" /> Admin baru
                    </button>
                </div>
            </Muncul>

            <form onSubmit={cari} className="mb-4 flex gap-2">
                <div className="relative max-w-sm flex-1">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        className={`${inputCls} pl-9`}
                        placeholder="Cari nama / email..."
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                </div>
                <button className="rounded-xl border bg-card px-4 py-2 text-sm transition hover:bg-muted active:scale-95">
                    Cari
                </button>
            </form>

            {admin.data.length === 0 ? (
                <Card>
                    <StateKosong
                        ikon={Shield}
                        judul="Tidak ada data"
                        teks="Coba kata kunci lain."
                    />
                </Card>
            ) : (
                <>
                    {/* HP & tablet: kartu */}
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 lg:hidden"
                        jeda={0.05}
                    >
                        {admin.data.map((u) => (
                            <Butir key={u.id}>
                                <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                                    <div className="flex items-center gap-3 p-4">
                                        <Avatar nama={u.name} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 font-semibold">
                                                <span className="truncate">
                                                    {u.name}
                                                </span>
                                                {u.saya && (
                                                    <span className="shrink-0 rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] text-blue-700 dark:text-blue-300">
                                                        Anda
                                                    </span>
                                                )}
                                            </div>
                                            <div className="truncate text-xs text-muted-foreground">
                                                {u.email}
                                            </div>
                                        </div>
                                        <Status aktif={u.aktif} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 border-t px-4 py-3 text-xs">
                                        <div>
                                            <div className="text-muted-foreground">
                                                Peran
                                            </div>
                                            <div className="mt-0.5 text-sm font-medium">
                                                {u.peran_label}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-muted-foreground">
                                                Login terakhir
                                            </div>
                                            <div className="mt-0.5 text-sm">
                                                {u.login_terakhir ??
                                                    'Belum pernah'}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 border-t bg-muted/20 p-2">
                                        <button
                                            onClick={() => ubah(u)}
                                            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-500/10 active:scale-95"
                                        >
                                            <Pencil className="size-3.5" /> Edit
                                        </button>
                                        {!u.saya && (
                                            <button
                                                onClick={() => hapus(u)}
                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-red-600 transition hover:bg-red-500/10 active:scale-95"
                                            >
                                                <Trash2 className="size-3.5" />{' '}
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </Butir>
                        ))}
                    </Daftar>

                    {/* Desktop: tabel */}
                    <Muncul className="hidden lg:block">
                        <Card className="overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">
                                                Nama
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Peran
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Login terakhir
                                            </th>
                                            <th className="px-5 py-3 font-medium">
                                                Status
                                            </th>
                                            <th />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {admin.data.map((u, i) => (
                                            <motion.tr
                                                key={u.id}
                                                initial={{ opacity: 0, x: -12 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    duration: 0.3,
                                                    delay:
                                                        Math.min(i, 10) * 0.03,
                                                }}
                                                className="border-t transition hover:bg-muted/40"
                                            >
                                                <td className="px-5 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar nama={u.name} />
                                                        <div>
                                                            <div className="font-medium">
                                                                {u.name}
                                                                {u.saya && (
                                                                    <span className="ml-2 rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] text-blue-700 dark:text-blue-300">
                                                                        Anda
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {u.email}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3">
                                                    {u.peran_label}
                                                </td>
                                                <td className="px-5 py-3 text-muted-foreground">
                                                    {u.login_terakhir ??
                                                        'Belum pernah'}
                                                </td>
                                                <td className="px-5 py-3">
                                                    <Status aktif={u.aktif} />
                                                </td>
                                                <td className="px-5 py-3 whitespace-nowrap">
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            onClick={() =>
                                                                ubah(u)
                                                            }
                                                            aria-label={`Edit ${u.name}`}
                                                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-500/10 active:scale-90"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </button>
                                                        {!u.saya && (
                                                            <button
                                                                onClick={() =>
                                                                    hapus(u)
                                                                }
                                                                aria-label={`Hapus ${u.name}`}
                                                                className="rounded-lg p-2 text-red-600 transition hover:bg-red-500/10 active:scale-90"
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </Muncul>
                </>
            )}
            <Pagination links={admin.links} />

            <Muncul className="mt-6">
                <Card className="p-4 sm:p-5">
                    <h2 className="mb-3 font-semibold">Hak akses per peran</h2>
                    <Daftar
                        className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
                        jeda={0.07}
                    >
                        {matriks.map((m) => (
                            <Butir key={m.label}>
                                <div className="h-full rounded-xl bg-muted/50 p-4">
                                    <div className="mb-2 text-sm font-semibold">
                                        {m.label}
                                    </div>
                                    {m.semua ? (
                                        <div className="text-xs text-muted-foreground">
                                            Akses penuh ke seluruh dashboard.
                                        </div>
                                    ) : (
                                        <ul className="space-y-1 text-xs text-muted-foreground">
                                            {Object.entries(m.grup).map(
                                                ([modul, aksi]) => (
                                                    <li key={modul}>
                                                        <span className="font-medium text-foreground">
                                                            {modul}
                                                        </span>
                                                        : {aksi.join(', ')}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </Butir>
                        ))}
                    </Daftar>
                </Card>
            </Muncul>

            <Modal
                buka={buka}
                tutup={tutup}
                judul={f.data.id === null ? 'Admin baru' : 'Edit admin'}
            >
                <form onSubmit={kirim} className="space-y-4">
                    <Field label="Nama" error={f.errors.name}>
                        <input
                            className={inputCls}
                            value={f.data.name}
                            onChange={(e) => f.setData('name', e.target.value)}
                        />
                    </Field>
                    <Field label="Email" error={f.errors.email}>
                        <input
                            type="email"
                            className={inputCls}
                            value={f.data.email}
                            onChange={(e) => f.setData('email', e.target.value)}
                        />
                    </Field>
                    <Field label="Telepon (opsional)" error={f.errors.telepon}>
                        <input
                            className={inputCls}
                            inputMode="tel"
                            value={f.data.telepon}
                            onChange={(e) =>
                                f.setData('telepon', e.target.value)
                            }
                        />
                    </Field>
                    <Field
                        label={
                            f.data.id === null
                                ? 'Kata sandi'
                                : 'Kata sandi baru (kosongkan jika tidak diubah)'
                        }
                        error={f.errors.password}
                    >
                        <div className="relative">
                            <input
                                type={lihatSandi ? 'text' : 'password'}
                                autoComplete="new-password"
                                className={`${inputCls} pr-10`}
                                value={f.data.password}
                                onChange={(e) =>
                                    f.setData('password', e.target.value)
                                }
                            />
                            <button
                                type="button"
                                onClick={() => setLihatSandi((v) => !v)}
                                aria-label={
                                    lihatSandi
                                        ? 'Sembunyikan kata sandi'
                                        : 'Tampilkan kata sandi'
                                }
                                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                            >
                                {lihatSandi ? (
                                    <EyeOff className="size-4" />
                                ) : (
                                    <Eye className="size-4" />
                                )}
                            </button>
                        </div>
                        <span className="mt-1 block text-xs text-muted-foreground">
                            Minimal 8 karakter, mengandung huruf dan angka.
                        </span>
                    </Field>
                    <Field label="Peran" error={f.errors.peran}>
                        <select
                            className={inputCls}
                            disabled={sendiri}
                            value={f.data.peran}
                            onChange={(e) => f.setData('peran', e.target.value)}
                        >
                            {peranOpsi.map((p) => (
                                <option key={p.nilai} value={p.nilai}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Saklar
                        label="Akun aktif"
                        hint={
                            sendiri
                                ? undefined
                                : 'Akun nonaktif tidak bisa masuk'
                        }
                        disabled={sendiri}
                        nilai={f.data.aktif}
                        onChange={(v) => f.setData('aktif', v)}
                    />
                    {sendiri && (
                        <p className="text-xs text-muted-foreground">
                            Peran dan status akun Anda sendiri tidak dapat
                            diubah.
                        </p>
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={tutup}
                            className="rounded-xl border px-4 py-2 text-sm transition hover:bg-muted active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            disabled={f.processing}
                            className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                        >
                            {f.processing ? 'Menyimpan...' : 'Simpan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

Index.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
