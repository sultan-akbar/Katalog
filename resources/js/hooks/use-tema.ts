import { useEffect, useState } from 'react';

export function useTema() {
    const [gelap, setGelap] = useState(false);

    useEffect(() => {
        setGelap(document.documentElement.classList.contains('dark'));
    }, []);

    const toggle = () => {
        const next = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', next);
        const v = next ? 'dark' : 'light';
        localStorage.setItem('appearance', v);
        document.cookie = `appearance=${v};path=/;max-age=31536000;SameSite=Lax`;
        setGelap(next);
    };

    return { gelap, toggle };
}
