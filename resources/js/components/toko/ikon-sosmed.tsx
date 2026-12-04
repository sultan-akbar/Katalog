import { Globe, Mail, MessageCircle, Send } from 'lucide-react';

type P = { nama: string; className?: string };

const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
} as const;

// Ikon brand dibuat manual karena lucide-react versi baru tidak menyertakan ikon brand.
export function IkonSosmed({ nama, className = 'size-4' }: P) {
    const n = nama.toLowerCase();

    if (n.includes('instagram')) {
        return (
            <svg viewBox="0 0 24 24" {...stroke} className={className}>
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
        );
    }
    if (n.includes('tiktok')) {
        return (
            <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
            </svg>
        );
    }
    if (n.includes('facebook')) {
        return (
            <svg viewBox="0 0 24 24" {...stroke} className={className}>
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
        );
    }
    if (n.includes('youtube')) {
        return (
            <svg viewBox="0 0 24 24" {...stroke} className={className}>
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3z" />
            </svg>
        );
    }
    if (n === 'x' || n.includes('twitter')) {
        return (
            <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
        );
    }
    if (n.includes('linkedin')) {
        return (
            <svg viewBox="0 0 24 24" {...stroke} className={className}>
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
            </svg>
        );
    }
    if (n.includes('whatsapp') || n === 'wa')
        return <MessageCircle className={className} />;
    if (n.includes('telegram')) return <Send className={className} />;
    if (n.includes('email') || n.includes('mail'))
        return <Mail className={className} />;
    return <Globe className={className} />;
}

// Warna hover per platform
export function warnaSosmed(nama: string) {
    const n = nama.toLowerCase();
    if (n.includes('instagram'))
        return 'hover:border-transparent hover:bg-gradient-to-tr hover:from-amber-400 hover:via-pink-500 hover:to-purple-600 hover:text-white';
    if (n.includes('tiktok'))
        return 'hover:border-black hover:bg-black hover:text-white';
    if (n.includes('whatsapp') || n === 'wa')
        return 'hover:border-emerald-600 hover:bg-emerald-600 hover:text-white';
    if (n.includes('facebook'))
        return 'hover:border-blue-600 hover:bg-blue-600 hover:text-white';
    if (n.includes('youtube'))
        return 'hover:border-red-600 hover:bg-red-600 hover:text-white';
    if (n === 'x' || n.includes('twitter'))
        return 'hover:border-black hover:bg-black hover:text-white';
    if (n.includes('linkedin'))
        return 'hover:border-sky-700 hover:bg-sky-700 hover:text-white';
    if (n.includes('telegram'))
        return 'hover:border-sky-500 hover:bg-sky-500 hover:text-white';
    return 'hover:border-sw-biru hover:bg-sw-biru hover:text-white';
}
