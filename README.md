# Sevim Akpınar — Kişisel Portfolyo

Backend & AI destekli yazılım geliştirici Sevim Akpınar'ın kişisel portfolyo sitesi.
Vite + vanilla JavaScript + Three.js ile kurulmuş, tam ekran WebGL "fluid trail"
efektli bir hero'ya sahip editöryel/koyu temalı tek sayfalık bir site.

**Canlı site:** _(yayına alındığında buraya eklenecek)_

## Teknoloji

- [Vite](https://vite.dev/) 7 — build aracı, dev server
- Vanilla JavaScript (ES modules) — framework yok
- [Three.js](https://threejs.org/) (ESM) — WebGL hero sahnesi
- Özel GLSL shader'lar (`shaders.js`) — fluid-trail simülasyonu ve kompozit
- Plain CSS (`styles.css`) — tasarım sistemi, grid layout'lar, responsive kurallar

## Kurulum

```bash
npm install
```

## Geliştirme

```bash
npm run dev
```

Vite dev server'ı başlatır (varsayılan: `http://localhost:5173`).

## Production build

```bash
npm run build
```

`dist/` klasörüne optimize edilmiş statik dosyaları üretir.

```bash
npm run preview
```

Üretilen `dist/` build'ini yerelde önizlemek için.

## Proje yapısı

```
index.html        Sayfa iskeleti, tüm section'lar, inline menü/scroll-reveal script'i
script.js          Three.js hero: WebGL kurulumu, mouse/idle trail, WebGL fallback
shaders.js         Vertex/fragment shader'lar (fluid trail + display composite)
styles.css         Tüm tasarım sistemi ve responsive kurallar
public/            Statik varlıklar (portreler, proje görselleri/videoları, favicon, CV, SEO dosyaları)
public/projects/   GitHub repo'larından çekilen gerçek proje ekran görüntüleri/videoları
404.html           Özel 404 sayfası
```

## İçerik kaynağı

Sitedeki tüm proje, deneyim, beceri ve eğitim bilgileri `public/cv/Sevim-Akpinar-CV.pdf`
dosyasındaki gerçek özgeçmişten alınmıştır. İçerik güncellenmek istendiğinde önce CV
güncellenmeli, site metinleri ona göre senkronize edilmelidir.

## Erişilebilirlik & performans notları

- `prefers-reduced-motion` tam olarak destekleniyor: scroll-reveal, ambient shader
  döngüsü ve proje videosu bu tercihte durağan hale geliyor.
- WebGL desteklemeyen/düşük güçlü cihazlarda hero, statik bir portre + gradyan'a
  zarifçe geri düşüyor (`script.js` içindeki WebGL feature-detection).
- Klavye ile tam gezinilebilir menü, "İçeriğe geç" (skip-link) ve görünür focus
  stilleri mevcut.
- Favicon seti, Open Graph/Twitter Card meta etiketleri ve `Person` JSON-LD
  yapılandırılmış verisi `index.html` `<head>` içinde tanımlı.

## Yapılacaklar / bilinen eksikler

- `index.html` ve `robots.txt`/`sitemap.xml` içindeki `https://sevimakpinar.dev`
  **placeholder bir alan adıdır** — gerçek domain alındığında tüm canonical/OG/
  sitemap referansları güncellenmelidir.
