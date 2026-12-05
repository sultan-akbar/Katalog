import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { ReactNode, useState } from 'react';
import FooterEditor, {
    FooterServer,
} from '@/components/admin/tampilan/footer-editor';
import HalamanEditor, {
    HalamanRow,
} from '@/components/admin/tampilan/halaman-editor';
import SlideEditor, {
    SlideServer,
} from '@/components/admin/tampilan/slide-editor';
import { Muncul } from '@/components/toko/gerak';
import AdminLayout from '@/layouts/admin-layout';

type Props = {
    izin: { slide: boolean; footer: boolean; halaman: boolean };
    slide: SlideServer[];
    footer: FooterServer | null;
    halaman: HalamanRow[];
};

export default function Tampilan({ izin, slide, footer, halaman }: Props) {
    const tabs = [
        { k: 'slide', t: 'Slide beranda', ada: izin.slide },
        { k: 'footer', t: 'Footer & media sosial', ada: izin.footer },
        { k: 'halaman', t: 'Halaman statis', ada: izin.halaman },
    ].filter((x) => x.ada);
    const [tab, setTab] = useState(tabs[0]?.k ?? 'slide');

    return (
        <>
            <Head title="Tampilan Toko" />
            <Muncul y={12}>
                <div className="mb-5">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        Tampilan Toko
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Atur slide, footer, dan halaman informasi yang tampil di
                        toko.
                    </p>
                </div>
            </Muncul>

            {/* Tab: bisa digeser di HP, garis aktif bergeser mulus */}
            <div className="sticky top-0 z-20 -mx-4 mb-6 border-b bg-background/90 px-4 backdrop-blur sm:mx-0 sm:px-0">
                <div
                    role="tablist"
                    className="flex [scrollbar-width:none] gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden"
                >
                    {tabs.map((t) => (
                        <button
                            key={t.k}
                            role="tab"
                            aria-selected={tab === t.k}
                            onClick={() => setTab(t.k)}
                            className={`relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors ${tab === t.k ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            {t.t}
                            {tab === t.k && (
                                <motion.span
                                    layoutId="garis-tab-tampilan-admin"
                                    transition={{
                                        type: 'spring',
                                        stiffness: 500,
                                        damping: 38,
                                    }}
                                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-blue-600"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* key = isi dari server, agar form dimuat ulang setelah berhasil disimpan */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={tab}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                    {tab === 'slide' && izin.slide && (
                        <SlideEditor key={JSON.stringify(slide)} awal={slide} />
                    )}
                    {tab === 'footer' && izin.footer && footer && (
                        <FooterEditor
                            key={JSON.stringify(footer)}
                            awal={footer}
                        />
                    )}
                    {tab === 'halaman' && izin.halaman && (
                        <HalamanEditor halaman={halaman} />
                    )}
                </motion.div>
            </AnimatePresence>
        </>
    );
}

Tampilan.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;
