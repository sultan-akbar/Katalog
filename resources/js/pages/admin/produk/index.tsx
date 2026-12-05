import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { Pagination, Paginator, inputCls, rupiah } from '@/components/admin/ui';
import { useIzin } from '@/hooks/use-izin';
import AdminLayout from '@/layouts/admin-layout';

type Row = {
    id: number;
    nama: string;
    merek: string | null;
    aktif: boolean;
    unggulan: boolean;
    gambar: string[] | null;
    kategori: { nama: string };
    varian_count: number;
    varian_min_harga: string | null;
    varian_sum_stok: string | null;
};

export default function Index({
    produk,
    kategori,
    filter,
}: {
    produk: Paginator<Row>;
    kategori: { id: number; nama: string }[];
    filter: { q: string; kategori: string };
}) {
    const { can } = useIzin();
    const [q, setQ] = useState(filter.q);
    const [kat, setKat] = useState(filter.kategori);

    const cari = (e?: FormEvent, k = kat) => {
        e?.preventDefault();
        router.get(
            '/admin/produk',
            { q, kategori: k },
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Produk" />
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-xl font-bold">Produk</h1>
                {can('produk.tambah') && (
                    <Link
                        href="/admin/produk/create"
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
                    >
                        + Tambah produk
                    </Link>
                )}
            </div>

            <form onSubmit={cari} className="mb-4 flex flex-wrap gap-2">
                <input
                    className={`${inputCls} max-w-xs`}
                    placeholder="Cari nama / merek..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <select
                    className={`${inputCls} max-w-xs`}
                    value={kat}
                    onChange={(e) => {
                        setKat(e.target.value);
                        cari(undefined, e.target.value);
                    }}
                >
                    <option value="">Semua kategori</option>
                    {kategori.map((k) => (
                        <option key={k.id} value={k.id}>
                            {k.nama}
                        </option>
                    ))}
                </select>
                <button className="rounded-lg border px-4 py-2 text-sm">
                    Cari
                </button>
            </form>

            <div className="overflow-x-auto rounded-2xl rounded-xl border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-muted/50 text-muted-foreground">
                        <tr>
                            <th className="px-4 py-2">Produk</th>
                            <th className="px-4 py-2">Kategori</th>
                            <th className="px-4 py-2">Varian</th>
                            <th className="px-4 py-2">Harga mulai</th>
                            <th className="px-4 py-2">Stok</th>
                            <th className="px-4 py-2">Status</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {produk.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-4 py-6 text-center text-muted-foreground"
                                >
                                    Belum ada produk
                                </td>
                            </tr>
                        )}
                        {produk.data.map((p) => (
                            <tr key={p.id} className="border-t">
                                <td className="flex items-center gap-3 px-4 py-2">
                                    {p.gambar?.[0] ? (
                                        <img
                                            src={`/storage/${p.gambar[0]}`}
                                            className="size-10 rounded object-cover"
                                            alt=""
                                        />
                                    ) : (
                                        <div className="size-10 rounded bg-muted" />
                                    )}
                                    <div>
                                        <div className="font-medium">
                                            {p.nama}
                                            {p.unggulan && ' ★'}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {p.merek}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-2">{p.kategori.nama}</td>
                                <td className="px-4 py-2">{p.varian_count}</td>
                                <td className="px-4 py-2">
                                    {p.varian_min_harga
                                        ? rupiah(p.varian_min_harga)
                                        : '-'}
                                </td>
                                <td className="px-4 py-2">
                                    {p.varian_sum_stok ?? 0}
                                </td>
                                <td className="px-4 py-2">
                                    {p.aktif ? 'Aktif' : 'Nonaktif'}
                                </td>
                                <td className="space-x-3 px-4 py-2 text-right">
                                    {can('produk.ubah') && (
                                        <Link
                                            href={`/admin/produk/${p.id}/edit`}
                                            className="text-blue-600"
                                        >
                                            Edit
                                        </Link>
                                    )}
                                    {can('produk.hapus') && (
                                        <button
                                            onClick={() =>
                                                confirm('Hapus produk ini?') &&
                                                router.delete(
                                                    `/admin/produk/${p.id}`,
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className="text-red-600"
                                        >
                                            Hapus
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination links={produk.links} />
        </>
    );
}

Index.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
