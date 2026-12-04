import { useCallback, useSyncExternalStore } from 'react';

export type Appearance = 'light' | 'dark' | 'system';
export type ResolvedAppearance = 'light' | 'dark';

const BAWAAN: Appearance = 'light';
const pendengar = new Set<() => void>();

const mediaQuery = () =>
    typeof window === 'undefined'
        ? null
        : window.matchMedia('(prefers-color-scheme: dark)');

const baca = (): Appearance => {
    if (typeof window === 'undefined') return BAWAAN;
    const v = window.localStorage.getItem('appearance');
    return v === 'light' || v === 'dark' || v === 'system' ? v : BAWAAN;
};

const resolusi = (a: Appearance): ResolvedAppearance =>
    a === 'system' ? (mediaQuery()?.matches ? 'dark' : 'light') : a;

const terapkan = (a: Appearance) => {
    if (typeof document === 'undefined') return;
    const gelap = resolusi(a) === 'dark';
    document.documentElement.classList.toggle('dark', gelap);
    document.documentElement.style.colorScheme = gelap ? 'dark' : 'light';
};

const simpanCookie = (nilai: string) => {
    document.cookie = `appearance=${nilai};path=/;max-age=31536000;SameSite=Lax`;
};

const beritahu = () => pendengar.forEach((fn) => fn());

const langganan = (fn: () => void) => {
    pendengar.add(fn);
    return () => {
        pendengar.delete(fn);
    };
};

export function initializeTheme() {
    terapkan(baca());
    mediaQuery()?.addEventListener('change', () => {
        if (baca() === 'system') {
            terapkan('system');
            beritahu();
        }
    });
}

export function useAppearance() {
    const appearance = useSyncExternalStore(langganan, baca, () => BAWAAN);

    const updateAppearance = useCallback((mode: Appearance) => {
        window.localStorage.setItem('appearance', mode);
        simpanCookie(mode);
        terapkan(mode);
        beritahu();
    }, []);

    return {
        appearance,
        resolvedAppearance: resolusi(appearance),
        updateAppearance,
    } as const;
}
