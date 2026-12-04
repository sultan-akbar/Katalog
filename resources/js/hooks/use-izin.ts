import { usePage } from '@inertiajs/react';

export function useIzin() {
    const { auth } = usePage<{ auth: { izin: string[] } }>().props;
    const izin = auth?.izin ?? [];
    const can = (kode: string) => izin.includes('*') || izin.includes(kode);
    return { can };
}
