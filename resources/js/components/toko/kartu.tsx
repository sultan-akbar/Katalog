import { PropsWithChildren } from 'react';

export default function Kartu({
    className = '',
    children,
}: PropsWithChildren<{ className?: string }>) {
    return (
        <div className={`rounded-2xl border bg-card p-4 ${className}`}>
            {children}
        </div>
    );
}
