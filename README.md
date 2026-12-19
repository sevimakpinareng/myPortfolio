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

## Canlı adres

Site şu anda Render üzerinde yayında: **https://sevim-akpinar-portfolio.onrender.com**
(statik site, GitHub `main` dalına her push'ta otomatik yeniden deploy olur.)

## Yapılacaklar / bilinen eksikler

- `index.html`, `robots.txt` ve `sitemap.xml` içindeki canonical/OG/sitemap
  referansları şu an **geçici Render alt alan adını** (`sevim-akpinar-portfolio.onrender.com`)
  kullanıyor. Özel bir domain (ör. `sevimakpinar.dev` veya `sevimakpinar.com`)
  alındığında: (1) Render servisine "Custom Domain" olarak eklenmeli, (2) bu
  üç dosyadaki tüm `onrender.com` referansları yeni domainle değiştirilmelidir.
