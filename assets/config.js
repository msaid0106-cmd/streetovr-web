// streetovr.com ayarları. anonKey herkese açık anahtardır (uygulamada da var);
// erişimi RLS ve SQL 0094'teki web_* fonksiyonları sınırlar.
window.STREETOVR_CONFIG = {
  supabaseUrl: 'https://ytgfsfquyewerevidjbu.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0Z2ZzZnF1eWV3ZXJldmlkamJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzNjIyNTEsImV4cCI6MjA5ODkzODI1MX0.iWlMD6YUyWdd90ERI3GfPnCuwBame-V97auN-hqjD4w',
  // Google AdSense yayıncı kimliği (AdMob hesabıyla aynı yayıncı numarası).
  // 'Otomatik reklamlar' AdSense panelinde KAPALI (2026-12-13): reklam yalnızca
  // aşağıdaki sabit alanlarda çıkar. Site onaylanana kadar birimler dolmaz.
  adsenseClient: 'ca-pub-5045118237781853',
  // AdSense > Reklamlar > Reklam birimine göre: streetovr_ana_1 / _ana_2 / _profil
  // (görüntülü, esnek boyut). Boş kalan alan sayfada hiç çizilmez.
  // Rehber yazıları (2026-12-21) şimdilik ana sayfa birimlerini paylaşır:
  // yazi = yazının ortası (ana_1 birimi), yazi_son = yazının sonu (ana_2 birimi).
  // İstenirse AdSense'te ayrı birim açılıp kimlikleri buraya yazılır.
  adsenseSlots: {
    ana_1: '8645580966', ana_2: '3217673663', profil: '8797303406',
    yazi: '8645580966', yazi_son: '3217673663',
  },
};
