{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
@foreach ($halaman as [$path, $freq, $prio])
    <url>
        <loc>{{ url($path) }}</loc>
        <changefreq>{{ $freq }}</changefreq>
        <priority>{{ $prio }}</priority>
    </url>
@endforeach
@foreach ($produk as $p)
    <url>
        <loc>{{ url('/produk/' . $p->slug) }}</loc>
        <lastmod>{{ $p->updated_at->toAtomString() }}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
@endforeach
</urlset>