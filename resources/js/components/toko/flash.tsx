import { usePage } from '@inertiajs/react';
import { Pesan } from '@/components/auth/bidang';

export default function FlashToko() {
    const { flash } = usePage<{
        flash?: { success?: string | null; error?: string | null };
    }>().props;

    if (flash?.error) return <Pesan jenis="galat">{flash.error}</Pesan>;
    if (flash?.success) return <Pesan>{flash.success}</Pesan>;
    return null;
}
