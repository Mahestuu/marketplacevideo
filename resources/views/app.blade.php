<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta
      name="description"
      content="EVICOMP — Editing Video Composite. Pasar jasa video: temukan editor yang bisa dipercaya, sepakati harga lewat penawaran tertulis, dan awasi pekerjaan sampai selesai."
    />
    <title>EVICOMP — Editing Video Composite</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />

    {{-- Tema dipasang sebelum React hidup, supaya tidak ada kedip putih. --}}
    <script>
      ;(function () {
        try {
          var t = localStorage.getItem('tema')
          var gelap = t ? t === 'gelap' : window.matchMedia('(prefers-color-scheme: dark)').matches
          if (gelap) document.documentElement.classList.add('dark')
        } catch (e) {}
      })()
    </script>

    @php
      $manifes = public_path('app/.vite/manifest.json');
      $isi = file_exists($manifes) ? json_decode(file_get_contents($manifes), true) : null;
      $utama = $isi['index.html'] ?? null;
    @endphp

    @if ($utama)
      @foreach ($utama['css'] ?? [] as $css)
        <link rel="stylesheet" href="/app/{{ $css }}" />
      @endforeach
      <script type="module" src="/app/{{ $utama['file'] }}"></script>
    @else
      {{-- Bundel belum dibangun: beri tahu, jangan tampilkan halaman kosong. --}}
      <style>
        body { font-family: system-ui, sans-serif; margin: 0; display: grid; place-items: center; min-height: 100dvh; background: #f8fafc; color: #0f172a; }
        .kotak { max-width: 30rem; padding: 2rem; text-align: center; }
        code { background: #e2e8f0; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.9em; }
      </style>
    @endif
  </head>
  <body>
    <div id="root"></div>

    @unless ($utama)
      <div class="kotak">
        <h1>Antarmuka belum dibangun</h1>
        <p>Jalankan <code>npm run build</code> di folder <code>frontend/</code>, lalu muat ulang halaman ini.</p>
        <p>Untuk pengembangan, jalankan <code>npm run dev</code> dan buka <code>http://localhost:5173</code>.</p>
      </div>
    @endunless
  </body>
</html>
