<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'light') == 'dark'])>

@php
    $seo       = $page['props']['seo'] ?? [];
    $namaSitus = config('app.name', 'SinergiWarna');
    $judul     = $seo['title'] ?? $namaSitus . ' — Toko Cat & Perlengkapan Pengecatan';
    $deskripsi = $seo['description'] ?? 'PT SinergiWarna melayani kebutuhan cat dan perlengkapan pengecatan. Pesan langsung dari HP, pengiriman cepat, harga bersaing.';
    $gambar    = $seo['image'] ?? asset('images/SinergiWarna.png'); // 1200x630
    $url       = $seo['url'] ?? url()->current();
    $tipe      = $seo['type'] ?? 'website';
    $noindex   = $seo['noindex'] ?? false;
    $v         = '1'; // naikkan angka ini kalau ganti logo (cache-busting)
@endphp

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="theme-color" content="#0f2a5c">

<link rel="icon" type="image/png" sizes="32x32" href="{{ asset('icons/logo-ikon.png') }}?v={{ $v }}">
<link rel="icon" type="image/png" sizes="192x192" href="{{ asset('icons/logo-ikon.png') }}?v={{ $v }}">
<link rel="shortcut icon" href="{{ asset('icons/logo-ikon.png') }}?v={{ $v }}">
<link rel="apple-touch-icon" href="{{ asset('icons/logo-ikon.png') }}?v={{ $v }}">
<link rel="manifest" href="/manifest.webmanifest">

    {{-- SEO --}}
    <meta name="description" content="{{ $deskripsi }}">
    <meta name="robots" content="{{ $noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large' }}">
    <link rel="canonical" href="{{ $url }}">

    {{-- Open Graph (WhatsApp, Facebook, Telegram, dll.) --}}
    <meta property="og:site_name" content="{{ $namaSitus }}">
    <meta property="og:type" content="{{ $tipe }}">
    <meta property="og:locale" content="id_ID">
    <meta property="og:title" content="{{ $judul }}">
    <meta property="og:description" content="{{ $deskripsi }}">
    <meta property="og:url" content="{{ $url }}">
    <meta property="og:image" content="{{ $gambar }}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{{ $judul }}">

    {{-- Twitter / X --}}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $judul }}">
    <meta name="twitter:description" content="{{ $deskripsi }}">
    <meta name="twitter:image" content="{{ $gambar }}">

    {{-- Structured data: bantu Google mengenali nama & logo toko --}}
    <script type="application/ld+json">
    {!! json_encode([
        '@context' => 'https://schema.org',
        '@graph' => [
            [
                '@type' => 'Organization',
                'name'  => 'PT SinergiWarna',
                'url'   => url('/'),
                'logo'  => asset('icons/icon-512.png'),
            ],
            [
                '@type' => 'WebSite',
                'name'  => $namaSitus,
                'url'   => url('/'),
                'potentialAction' => [
                    '@type'       => 'SearchAction',
                    'target'      => url('/shop') . '?q={search_term_string}',
                    'query-input' => 'required name=search_term_string',
                ],
            ],
        ],
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}
    </script>

    <script>
        (function () {
            const appearance = '{{ $appearance ?? "system" }}';
            if (appearance === 'system') {
                if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                    document.documentElement.classList.add('dark');
                }
            }
        })();
    </script>

    <style>
        html { background-color: oklch(1 0 0); }
        html.dark { background-color: oklch(0.145 0 0); }
    </style>

    @fonts

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
    <x-inertia::head>
        <title>{{ $judul }}</title>
    </x-inertia::head>
</head>

<body class="font-sans antialiased">
    <x-inertia::app />
</body>

</html>