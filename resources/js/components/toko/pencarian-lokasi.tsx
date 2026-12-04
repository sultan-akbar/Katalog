import { Loader2, MapPin, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ambilJson } from '@/lib/http';

export type Lokasi = {
    id: number;
    label: string;
    provinsi: string;
    kota: string;
    kecamatan: string;
    kelurahan: string;
    kode_pos: string;
};

const cache = new Map<string, Lokasi[]>();

export default function PencarianLokasi({
    onPilih,
    placeholder = 'Ketik kelurahan atau kecamatan...',
}: {
    onPilih: (l: Lokasi) => void;
    placeholder?: string;
}) {
    const [q, setQ] = useState('');
    const [hasil, setHasil] = useState<Lokasi[]>([]);
    const [memuat, setMemuat] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);
    const [buka, setBuka] = useState(false);

    useEffect(() => {
        const kata = q.trim();
        if (kata.length < 3) {
            setHasil([]);
            setGalat(null);
            setMemuat(false);
            return;
        }
        const tersimpan = cache.get(kata.toLowerCase());
        if (tersimpan) {
            setHasil(tersimpan);
            setGalat(null);
            setMemuat(false);
            return;
        }

        const ac = new AbortController();
        const t = setTimeout(async () => {
            setMemuat(true);
            setGalat(null);
            const r = await ambilJson<{ data: Lokasi[]; galat?: string }>(
                `/lokasi/cari?q=${encodeURIComponent(kata)}`,
                ac.signal,
            );
            if (ac.signal.aborted) return;
            setMemuat(false);
            if (r.ok && r.data) {
                cache.set(kata.toLowerCase(), r.data.data);
                setHasil(r.data.data);
            } else {
                setGalat(r.data?.galat ?? 'Pencarian lokasi gagal. Coba lagi.');
            }
        }, 450);

        return () => {
            clearTimeout(t);
            ac.abort();
        };
    }, [q]);

    const pilih = (l: Lokasi) => {
        onPilih(l);
        setQ('');
        setHasil([]);
        setBuka(false);
    };
    const tampil = buka && q.trim().length >= 3;

    return (
        <div className="relative">
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
                value={q}
                placeholder={placeholder}
                onChange={(e) => {
                    setQ(e.target.value);
                    setBuka(true);
                }}
                onFocus={() => setBuka(true)}
                className="h-12 w-full rounded-xl border border-input bg-background pr-10 pl-10 text-[15px] transition outline-none focus:border-sw-biru focus:ring-4 focus:ring-sw-biru/15"
            />
            {memuat && (
                <Loader2 className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}

            {tampil && (
                <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border bg-popover p-1 shadow-xl">
                    {galat && (
                        <div className="p-3 text-sm text-sw-merah">{galat}</div>
                    )}
                    {!galat && !memuat && hasil.length === 0 && (
                        <div className="p-3 text-sm text-muted-foreground">
                            Lokasi tidak ditemukan.
                        </div>
                    )}
                    {hasil.map((l) => (
                        <button
                            key={l.id}
                            type="button"
                            onClick={() => pilih(l)}
                            className="flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-sm hover:bg-muted"
                        >
                            <MapPin className="mt-0.5 size-4 shrink-0 text-sw-merah" />{' '}
                            <span>{l.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
