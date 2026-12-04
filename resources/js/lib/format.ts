const fmt = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export const rupiah = (n: number | string | null | undefined) =>
    fmt.format(Number(n ?? 0));

export function ringkas(n: number): string {
    if (n < 1000) return String(n);
    const v = n / 1000;
    return `${(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toString().replace('.', ',')}rb`;
}

export function nomorWa(v: string): string {
    const d = v.replace(/\D/g, '');
    return d.startsWith('0') ? `62${d.slice(1)}` : d;
}
