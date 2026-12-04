import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

export default function Tautan({
    href,
    className,
    children,
}: {
    href: string;
    className?: string;
    children: ReactNode;
}) {
    return href.startsWith('/') ? (
        <Link href={href} className={className}>
            {children}
        </Link>
    ) : (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
        >
            {children}
        </a>
    );
}
