import { useEffect, useState } from 'react';

export function usePwaInstall() {
    const [prompt, setPrompt] = useState<any>(null);

    useEffect(() => {
        const onPrompt = (e: Event) => {
            e.preventDefault();
            setPrompt(e);
        };
        const onInstalled = () => setPrompt(null);
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    const pasang = async () => {
        if (!prompt) return;
        prompt.prompt();
        await prompt.userChoice;
        setPrompt(null);
    };

    return { bisaPasang: !!prompt, pasang };
}
