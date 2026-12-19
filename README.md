# Sevim Akpınar — Kişisel Portfolyo

**Backend & AI destekli yazılım geliştirici** Sevim Akpınar'ın kişisel portfolyo sitesi.
Framework'süz (vanilla JS), Vite ile kurulmuş, tam ekran WebGL "fluid-trail" efektli
hero'ya sahip, editöryel/koyu temalı, tek sayfalık, uçtan uca erişilebilir ve SEO'ya
hazır bir site.

[![Live Demo](https://img.shields.io/badge/demo-canl%C4%B1%20site-c0392b?style=flat-square)](https://sevimakpinar.onrender.com)
[![Vite](https://img.shields.io/badge/build-vite%207-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Three.js](https://img.shields.io/badge/webgl-three.js-black?style=flat-square&logo=three.js)](https://threejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#lisans)

**🔗 Canlı site: [sevimakpinar.onrender.com](https://sevimakpinar.onrender.com)**

---

## Önizleme

| Masaüstü — Hero | Masaüstü — Seçili Projeler |
|---|---|
| ![Hero bölümü](docs/screenshots/hero-desktop.jpg) | ![Proje kartları](docs/screenshots/projects-desktop.jpg) |

<img src="docs/screenshots/hero-mobile.jpg" alt="Mobil görünüm" width="260" />

*Her proje kartı gerçek ekran görüntüleri/demo videoları ve Problem → Çözüm →
Mimari → Sonuç formatında yazılmış açıklamalar içerir.*

## Özellikler

- **Özel WebGL hero** — Three.js + el yazımı GLSL shader'larla fare/dokunuşla
  etkileşimli bir "fluid trail" simülasyonu; WebGL desteklemeyen veya düşük
  güçlü cihazlarda statik bir portreye zarifçe geri düşer.
- **Gerçek proje vitrini** — 4 proje (FinTrack, Démarches, AI PR Reviewer,
  Reservation System API), her biri GitHub'dan çekilmiş gerçek ekran
  görüntüleri/demo videosu ve Problem/Çözüm/Mimari/Sonuç dökümüyle.
- **Tam erişilebilirlik** — skip-to-content linki, görünür `:focus-visible`
  stilleri, tam klavye navigasyonu, `prefers-reduced-motion` desteği, WCAG AA
  kontrast oranları için ölçülüp düzeltilmiş renk paleti.
- **SEO & paylaşım hazır** — Open Graph/Twitter Card meta etiketleri, özel
  tasarlanmış OG görseli, `Person` schema.org JSON-LD, `sitemap.xml`,
  `robots.txt`, tam favicon/PWA ikon seti.
- **Gerçek CV'den beslenen içerik** — tüm deneyim/proje/beceri metinleri
  `public/cv/Sevim-Akpinar-CV.pdf` dosyasındaki özgeçmişten birebir alınır,
  abartı veya uydurma rakam içermez.
- **Özel 404 sayfası** ve otomatik güncellenen footer yılı.

## Teknoloji

| Katman | Kullanılan araçlar |
|---|---|
| Build / dev server | [Vite](https://vite.dev/) 7 |
| Dil | Vanilla JavaScript (ES modules) — framework yok |
| 3D / WebGL | [Three.js](https://threejs.org/) (ESM) |
| Shader | Özel GLSL vertex/fragment shader'lar (`shaders.js`) |
| Stil | Plain CSS (`styles.css`) — custom design system, CSS grid, responsive |
| Barındırma | [Render](https://render.com/) (statik site, `main`'e push'ta otomatik deploy) |

## Hızlı başlangıç

```bash
# Bağımlılıkları kur
npm install

# Geliştirme sunucusunu başlat (http://localhost:5173)
npm run dev

# Production build al (dist/ klasörüne)
npm run build

# Production build'i yerelde önizle
npm run preview
```

## Proje yapısı

```
index.html         Sayfa iskeleti, tüm section'lar, inline menü/scroll-reveal script'i
script.js           Three.js hero: WebGL kurulumu, mouse/dokunuş trail, WebGL fallback
shaders.js          Vertex/fragment shader'lar (fluid trail + display composite)
styles.css          Tüm tasarım sistemi ve responsive kurallar
404.html            Özel 404 sayfası
public/
  cv/                Gerçek özgeçmiş (PDF, indirilebilir)
  projects/          GitHub repo'larından çekilen gerçek proje ekran görüntüleri/videoları
  og-image.png       Özel tasarlanmış Open Graph / Twitter Card görseli
  favicon*, icon-*   Favicon / PWA ikon seti
  site.webmanifest, robots.txt, sitemap.xml
docs/
  screenshots/       Bu README'deki önizleme görselleri
```

## İçerik kaynağı

Sitedeki tüm proje, deneyim, beceri ve eğitim bilgileri `public/cv/Sevim-Akpinar-CV.pdf`
dosyasındaki gerçek özgeçmişten alınmıştır. İçerik güncellenmek istendiğinde önce CV
güncellenmeli, site metinleri ona göre senkronize edilmelidir — sitede CV'de yer
almayan hiçbir rakam veya iddia bulunmaz.

## Erişilebilirlik & performans

- `prefers-reduced-motion` tam olarak destekleniyor: scroll-reveal, ambient shader
  döngüsü ve proje videosu bu tercihte durağan hale geliyor.
- WebGL desteklemeyen/düşük güçlü cihazlarda hero, statik bir portre + gradyana
  zarifçe geri düşüyor (`script.js` içindeki WebGL feature-detection).
- Klavye ile tam gezinilebilir menü, "İçeriğe geç" (skip-link) ve görünür focus
  stilleri mevcut.
- Renk paleti WCAG AA kontrast oranlarına göre ölçülüp düzeltildi (ör. hero
  üzerindeki metin, en kötü senaryo arka planda bile ≥4.5:1 kontrast korur).
- Favicon seti, Open Graph/Twitter Card meta etiketleri ve `Person` JSON-LD
  yapılandırılmış verisi `index.html` `<head>` içinde tanımlı.

## Dağıtım (Deployment)

Site [Render](https://render.com/) üzerinde statik site olarak barındırılıyor:
**https://sevimakpinar.onrender.com**. GitHub `main` dalına yapılan her push,
`npm install && npm run build` komutuyla otomatik olarak yeniden derlenip
yayınlanıyor (build çıktısı: `dist/`).

## Yapılacaklar / bilinen eksikler

- `index.html`, `robots.txt` ve `sitemap.xml` içindeki canonical/OG/sitemap
  referansları şu an **geçici Render alt alan adını** (`sevimakpinar.onrender.com`)
  kullanıyor. Özel bir domain alındığında: (1) Render servisine "Custom Domain"
  olarak eklenmeli, (2) bu üç dosyadaki tüm `onrender.com` referansları yeni
  domainle değiştirilmelidir.

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır — kod serbestçe incelenebilir
ve referans alınabilir. Site içeriği (metin, CV, görseller) Sevim Akpınar'a aittir.

## İletişim

**Sevim Akpınar** — Backend & AI Destekli Yazılım Geliştirici, İstanbul

- E-posta: [sevimakpinarengineer@gmail.com](mailto:sevimakpinarengineer@gmail.com)
- LinkedIn: [linkedin.com/in/sevimakpinar](https://www.linkedin.com/in/sevimakpinar/)
- GitHub: [github.com/sevimakpinareng](https://github.com/sevimakpinareng)
