/* StreetOVR — streetovr.com ortak betik. Derleme yok, kütüphane yok.
   Veri: Supabase'in herkese açık (anon) iki fonksiyonu — web_vitrin, web_profil
   (SQL 0094). Anon anahtar zaten uygulamanın içinde de herkese açık; RLS ve
   fonksiyonlar yalnızca gizli olmayan profilleri ve onaylı videoları döndürür. */

const CFG = window.STREETOVR_CONFIG;
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.streetovr.app';

const STAT_ETIKET = {
  hiz: 'HIZ', sut: 'ŞUT', pas: 'PAS', dribling: 'DRİ', defans: 'DEF', fizik: 'FİZ',
  kurtaris: 'KUR', toplama: 'TOP', vurus: 'VUR', refleks: 'REF', pozisyon: 'POZ',
};
const OZELLIK_AD = {
  hiz: 'Hız', sut: 'Şut', pas: 'Pas', dribling: 'Dribling', defans: 'Defans', fizik: 'Fizik',
  kurtaris: 'Kurtarış', toplama: 'Top Toplama', vurus: 'Vuruş', refleks: 'Refleks', pozisyon: 'Pozisyon Alma',
};

async function rpc(ad, govde = {}) {
  const yanit = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${ad}`, {
    method: 'POST',
    headers: {
      apikey: CFG.anonKey,
      Authorization: `Bearer ${CFG.anonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(govde),
  });
  if (!yanit.ok) throw new Error(`${ad}: ${yanit.status}`);
  return yanit.json();
}

const videoUrl = (yol) => `${CFG.supabaseUrl}/storage/v1/object/public/videolar/${yol.split('/').map(encodeURIComponent).join('/')}`;
const profilUrl = (kod) => `/p/?k=${encodeURIComponent(kod)}`;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function guvenliFoto(url) {
  // Yalnızca https görseller (javascript:/data: vb. değil).
  return typeof url === 'string' && /^https:\/\//.test(url) ? url : null;
}
function basHarf(isim) {
  return esc((isim || '?').trim().charAt(0).toUpperCase());
}

function kartSinifi(ovr, tasarim) {
  if (tasarim === 'ozel3') return 'pcard--siyah';
  if (ovr >= 75) return '';
  if (ovr >= 65) return 'pcard--silver';
  return 'pcard--bronze';
}

/** Uygulamadaki kartın web karşılığı. p: web_profil / vitrin oyuncusu. */
function kartHtml(p, boyut = '') {
  const ovr = p.ovr ?? 0;
  const kaleci = p.mevki === 'GK' && p.kaleci_stats && p.kaleci_ovr != null;
  const st = kaleci ? p.kaleci_stats : p.stats;
  const anahtarlar = kaleci
    ? ['kurtaris', 'refleks', 'toplama', 'vurus', 'pozisyon', 'hiz']
    : ['hiz', 'sut', 'pas', 'dribling', 'defans', 'fizik'];
  const foto = guvenliFoto(p.foto_url);
  const satirlar = st
    ? anahtarlar.map((k) => `<div><b>${st[k] ?? '–'}</b><span>${STAT_ETIKET[k]}</span></div>`).join('')
    : '';
  return `
  <div class="pcard ${boyut} ${kartSinifi(ovr, p.kart_tasarimi)}" data-tilt>
    <div class="pcard__body">
      <div class="pcard__top"><div class="pcard__ovr">${ovr || '–'}</div><div class="pcard__pos">${esc(p.mevki || '—')}</div></div>
      ${foto ? `<img class="pcard__photo" src="${esc(foto)}" alt="" loading="lazy">` : `<div class="pcard__photo pcard__photo--empty">${basHarf(p.isim)}</div>`}
      ${p.video_puani != null ? `<div class="pcard__video" title="Video puanı">🎬 ${Number(p.video_puani)}</div>` : ''}
      <div class="pcard__name">${esc(p.isim)}</div>
      <div class="pcard__rule"></div>
      <div class="pcard__stats">${satirlar}</div>
    </div>
  </div>`;
}

function avatarHtml(v) {
  const foto = guvenliFoto(v.foto_url);
  return foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : `<span class="avatar">${basHarf(v.isim)}</span>`;
}

/** Videonun etiketi: özellik adı ya da (0097) skill adı. */
function videoEtiketi(v) {
  return v.skill_ad ? `🎬 ${v.skill_ad}` : OZELLIK_AD[v.ozellik] || v.ozellik || '';
}

/** Skor yazısı: skill videosu 10 üzerinden (7.4), özellik videosu 99 üzerinden (78). */
function skorYazisi(skor, olcek) {
  if (skor == null) return '';
  return Number(olcek) === 10 ? Number(skor).toFixed(1) : String(Math.round(skor));
}

/** Video kartı (duvar). v: {dosya_yolu, ozellik, skill_ad, olcek, skor/ortalama, oy_sayisi, isim, foto_url, mevki, kod} */
function videoKartHtml(v) {
  const skor = skorYazisi(v.skor ?? v.ortalama, v.olcek);
  return `
  <article class="vcard reveal" data-video="${esc(v.dosya_yolu)}" data-kod="${esc(v.kod || '')}" data-etiket="${esc(videoEtiketi(v))}" data-isim="${esc(v.isim || '')}" data-skor="${esc(skor)}" data-oy="${v.oy_sayisi || 0}">
    <video muted loop playsinline preload="metadata" src="${esc(videoUrl(v.dosya_yolu))}#t=0.1"></video>
    <div class="vcard__shade"></div>
    <span class="vcard__skill">${esc(videoEtiketi(v))}</span>
    <div class="vcard__score">${skor || '—'}<small>${v.oy_sayisi ? `${v.oy_sayisi} oy` : 'yeni'}</small></div>
    ${v.isim ? `<div class="vcard__who">${avatarHtml(v)}<div><b>${esc(v.isim)}</b><span>${esc(v.mevki || '')}</span></div></div>` : ''}
    <div class="vcard__play">▶</div>
  </article>`;
}

/* ---------- Etkileşimler ---------- */

function kartEgimi(root = document) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('[data-tilt]').forEach((el) => {
    if (el.dataset.tiltOk) return;
    el.dataset.tiltOk = '1';
    const alan = el.closest('.hero__stage, .prof__stage') || el;
    alan.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg) translateZ(20px)`;
      el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    });
    alan.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

function belirmeler(root = document) {
  const io = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => { if (g.isIntersecting) { g.target.classList.add('in'); io.unobserve(g.target); } });
  }, { threshold: 0.12 });
  root.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
}

function videoDuvari(root) {
  // Görünen kart sessizce oynar; ekran dışına çıkınca durur (veri + pil).
  const io = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => {
      const v = g.target.querySelector('video');
      if (!v) return;
      if (g.isIntersecting) v.play().catch(() => {}); else v.pause();
    });
  }, { threshold: 0.5 });
  root.querySelectorAll('.vcard').forEach((k) => {
    io.observe(k);
    k.addEventListener('click', () => videoAc(k.dataset));
  });
}

function videoAc(d) {
  let m = document.getElementById('vmodal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'vmodal'; m.className = 'modal';
    m.innerHTML = `<div class="modal__box"><button class="modal__close" aria-label="Kapat">✕</button><video controls loop playsinline autoplay></video><div class="modal__info"></div></div>`;
    document.body.appendChild(m);
    const kapat = () => { m.classList.remove('open'); m.querySelector('video').pause(); };
    m.addEventListener('click', (e) => { if (e.target === m) kapat(); });
    m.querySelector('.modal__close').addEventListener('click', kapat);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') kapat(); });
  }
  const v = m.querySelector('video');
  v.src = videoUrl(d.video);
  v.play().catch(() => {});
  m.querySelector('.modal__info').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
      <div><span class="eyebrow">${esc(d.etiket || '')}</span>${d.isim ? `<div style="margin-top:10px;font-weight:700">${esc(d.isim)}</div>` : ''}</div>
      <div style="font:700 44px/1 var(--display);color:var(--gold-400)">${d.skor || '—'}<div style="font:500 11px var(--body);color:var(--ink-3);text-align:right">${d.oy > 0 ? `${d.oy} oy` : 'henüz oy yok'}</div></div>
    </div>
    <a class="btn btn--gold" href="${PLAY_URL}" target="_blank" rel="noopener">Puanlamak için uygulamayı indir</a>
    ${d.kod ? `<a class="btn btn--glass btn--sm" href="${profilUrl(d.kod)}">Oyuncu profilini gör →</a>` : ''}`;
  m.classList.add('open');
}

function sayac(el, hedef) {
  if (!el) return;
  const sure = 1400; const bas = performance.now();
  const adim = (t) => {
    const p = Math.min((t - bas) / sure, 1);
    el.textContent = Math.round(hedef * (1 - Math.pow(1 - p, 3))).toLocaleString('tr-TR');
    if (p < 1) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}

/* ---------- Reklam (Google AdSense) ----------
   Yayıncı kimliği ve birim (slot) kimlikleri config'te. Kimliği boş alan hiç
   çizilmez; reklam dolmazsa alan CSS ile gizlenir (data-ad-status="unfilled"). */
function reklamlar(root = document) {
  if (!CFG.adsenseClient) return;
  // AdSense politikası (2026-12-21 reddi): içeriği olmayan ekranda (yükleniyor,
  // "profil bulunamadı", gezinme sayfaları) reklam OLMAZ. Bu yüzden alanlar
  // yalnızca ana sayfada, rehber yazılarında ve profil yüklendikten SONRA
  // çizilir. adsbygoogle.js ana sayfa + yazılarda <head>'de statik (site
  // doğrulaması statik etiketi arıyor); profil sayfasında yoksa burada eklenir.
  const alanlar = [...root.querySelectorAll('[data-ad]:not([data-ad-ok])')]
    .filter((alan) => CFG.adsenseSlots?.[alan.dataset.ad]);
  if (!alanlar.length) return;
  if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CFG.adsenseClient}`;
    document.head.appendChild(s);
  }
  alanlar.forEach((alan) => {
    alan.dataset.adOk = '1';
    alan.innerHTML = `<span class="ad-slot__label">Reklam</span><ins class="adsbygoogle" style="display:block" data-ad-client="${CFG.adsenseClient}" data-ad-slot="${CFG.adsenseSlots[alan.dataset.ad]}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  });
}

/* ---------- Genel ---------- */
function genel() {
  const nav = document.querySelector('.nav');
  const kaydir = () => nav?.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', kaydir, { passive: true }); kaydir();

  addEventListener('pointermove', (e) => {
    document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
    document.documentElement.style.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });

  document.querySelectorAll('.tile').forEach((t) => {
    t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--tx', `${e.clientX - r.left}px`);
      t.style.setProperty('--ty', `${e.clientY - r.top}px`);
    });
  });

  document.querySelectorAll('[data-play]').forEach((a) => { a.href = PLAY_URL; });
  const yil = document.getElementById('yil'); if (yil) yil.textContent = new Date().getFullYear();

  belirmeler();
  kartEgimi();
  reklamlar();
}

window.SO = { rpc, kartHtml, videoKartHtml, videoDuvari, videoAc, kartEgimi, belirmeler, sayac, esc, profilUrl, OZELLIK_AD, PLAY_URL, guvenliFoto, basHarf, reklamlar };
document.addEventListener('DOMContentLoaded', genel);
