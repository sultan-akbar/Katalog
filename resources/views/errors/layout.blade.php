<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0f2a5c">
    <title>@yield('kode') · {{ config('app.name') }}</title>
    <link rel="icon" href="/favicon.ico" sizes="any">
    <style>
        *{box-sizing:border-box}
        body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f2a5c;background:linear-gradient(160deg,#eef4fc 0%,#fff 45%,#fdecee 100%)}
        main{width:100%;max-width:440px;text-align:center;background:#fff;border-radius:28px;padding:36px 28px;box-shadow:0 20px 50px rgba(15,42,92,.12);border:1px solid rgba(15,42,92,.08)}
        .logo{height:84px;width:auto;margin:0 auto 8px;display:block}
        .kode{font-size:84px;line-height:1;font-weight:900;letter-spacing:-2px;background:linear-gradient(90deg,#d91920,#1262b3);-webkit-background-clip:text;background-clip:text;color:transparent}
        h1{margin:8px 0 6px;font-size:22px}
        p{margin:0 0 24px;color:#5b6b85;line-height:1.6;font-size:15px}
        .aksi{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
        a,button{font:inherit;font-weight:700;font-size:15px;border-radius:999px;padding:12px 26px;cursor:pointer;text-decoration:none;border:2px solid #1262b3;color:#1262b3;background:#fff}
        a.utama{background:linear-gradient(90deg,#d91920,#a8121a);border-color:transparent;color:#fff;box-shadow:0 8px 20px rgba(217,25,32,.3)}
    </style>
</head>
<body>
    <main>
        <img class="logo" src="/icons/logo-penuh.png" alt="PT SinergiWarna">
        <div class="kode">@yield('kode')</div>
        <h1>@yield('judul')</h1>
        <p>@yield('pesan')</p>
        <div class="aksi">
            <a class="utama" href="/">Kembali ke beranda</a>
            @hasSection('muat')
                <button type="button" onclick="location.reload()">Muat ulang</button>
            @endif
        </div>
    </main>
</body>
</html>