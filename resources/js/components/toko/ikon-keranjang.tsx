import { Link } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { useKeranjang } from '@/lib/keranjang';

export default function IkonKeranjang({
    className = '',
}: {
    className?: string;
}) {
    const { total } = useKeranjang();

    return (
        <Link
            href="/keranjang"
            aria-label="Keranjang belanja"
            className={`relative inline-flex rounded-full p-2 ${className}`}
        >
            <ShoppingCart className="size-6" />
            {total > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-[18px] font-bold text-white">
                    {total > 99 ? '99+' : total}
                </span>
            )}
        </Link>
    );
}
