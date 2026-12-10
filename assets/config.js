// streetovr.com ayarları. anonKey herkese açık anahtardır (uygulamada da var);
// erişimi RLS ve SQL 0094'teki web_* fonksiyonları sınırlar.
window.STREETOVR_CONFIG = {
  supabaseUrl: 'https://ytgfsfquyewerevidjbu.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0Z2ZzZnF1eWV3ZXJldmlkamJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMzNjIyNTEsImV4cCI6MjA5ODkzODI1MX0.iWlMD6YUyWdd90ERI3GfPnCuwBame-V97auN-hqjD4w',
  // Google AdSense yayıncı kimliği (AdMob hesabıyla aynı yayıncı numarası).
  // AdSense'te streetovr.com onaylanınca 'Otomatik reklamlar' kendiliğinden çıkar.
  adsenseClient: 'ca-pub-5045118237781853',
  // İsteğe bağlı: AdSense'te oluşturulan görüntülü reklam birimlerinin slot kimlikleri.
  // Boş kalan alan sayfada hiç çizilmez.
  adsenseSlots: { ana_1: '', ana_2: '', profil: '' },
};
