import { useState } from 'react';
import { rupiah } from '@/components/admin/ui';

export type Titik = {
    label: string;
    tanggal: string;
    total: number;
    jumlah: number;
};

const W = 640,
    H = 240,
    PX = 20,
    PT = 16,
    PB = 30;

export default function GrafikPenjualan({
    data,
    satuan = 'pesanan',
}: {
    data: Titik[];
    satuan?: string;
}) {
    const [hover, setHover] = useState<number | null>(null);
    if (data.length === 0) return null;

    const max = Math.max(...data.map((d) => d.total), 1);
    const step = (W - PX * 2) / Math.max(data.length - 1, 1);
    const pts = data.map((d, i) => ({
        x: PX + i * step,
        y: PT + (H - PT - PB) * (1 - d.total / max),
    }));

    const garis = pts
        .map((p, i) => {
            if (i === 0) return `M${p.x},${p.y}`;
            const m = (pts[i - 1].x + p.x) / 2;
            return `C${m},${pts[i - 1].y} ${m},${p.y} ${p.x},${p.y}`;
        })
        .join(' ');
    const area = `${garis} L${pts[pts.length - 1].x},${H - PB} L${pts[0].x},${H - PB} Z`;
    const kosong = data.every((d) => d.total === 0);
    const kecil = data.length > 31;
    const tip = hover !== null ? data[hover] : null;
    const tipX = hover !== null ? pts[hover].x : 0;

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full">
                <defs>
                    <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor="#3b82f6"
                            stopOpacity="0.35"
                        />
                        <stop
                            offset="100%"
                            stopColor="#3b82f6"
                            stopOpacity="0"
                        />
                    </linearGradient>
                </defs>

                {[0, 1, 2, 3].map((i) => {
                    const y = PT + ((H - PT - PB) / 3) * i;
                    return (
                        <line
                            key={i}
                            x1={PX}
                            x2={W - PX}
                            y1={y}
                            y2={y}
                            className="stroke-border"
                            strokeDasharray="4 4"
                        />
                    );
                })}

                <path d={area} fill="url(#gp)" />
                <path
                    d={garis}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    strokeLinecap="round"
                />

                {pts.map((p, i) => (
                    <g key={i}>
                        {data[i].label !== '' && (
                            <text
                                x={p.x}
                                y={H - 8}
                                textAnchor="middle"
                                className="fill-muted-foreground text-[12px]"
                            >
                                {data[i].label}
                            </text>
                        )}
                        {hover === i && (
                            <line
                                x1={p.x}
                                x2={p.x}
                                y1={PT}
                                y2={H - PB}
                                className="stroke-blue-500/40"
                            />
                        )}
                        {(!kecil || hover === i) && (
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={hover === i ? 6 : 4}
                                fill="#3b82f6"
                                className="stroke-card"
                                strokeWidth="2.5"
                            />
                        )}
                        <rect
                            x={p.x - step / 2}
                            y={0}
                            width={step}
                            height={H}
                            fill="transparent"
                            onMouseEnter={() => setHover(i)}
                            onMouseLeave={() => setHover(null)}
                            onTouchStart={() => setHover(i)}
                        />
                    </g>
                ))}
            </svg>

            {tip && (
                <div
                    className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg"
                    style={{
                        left: `${Math.min(Math.max((tipX / W) * 100, 12), 88)}%`,
                    }}
                >
                    <div className="font-semibold">{tip.tanggal}</div>
                    <div className="text-blue-600 dark:text-blue-400">
                        {rupiah(tip.total)}
                    </div>
                    <div className="text-muted-foreground">
                        {tip.jumlah} {satuan}
                    </div>
                </div>
            )}

            {kosong && (
                <div className="absolute inset-0 flex items-center justify-center pb-6 text-sm text-muted-foreground">
                    Belum ada data pada periode ini
                </div>
            )}
        </div>
    );
}
