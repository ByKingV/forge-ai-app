# Forge AI — Android Native Uygulaması

**Forge AI**, Gemini API'sini kullanarak senaryo, TTS talimatı ve görsel prompt üretimi yapan **evrensel bir içerik mimarı** mobil uygulamasıdır.

## 🚀 Özellikler

✅ **Splash Screen** — 2.5 saniyelik animasyonlu giriş ekranı  
✅ **Gemini API Entegrasyonu** — `gemini-2.5-flash-preview-09-2025` ile içerik analizi  
✅ **Görsel Üretimi** — `imagen-4.0-generate-001` + fallback görsel oluşturma  
✅ **Geçmiş Saklama** — AsyncStorage ile cihazda veri saklama  
✅ **Ayarlar Paneli** — API anahtarı ve Master Prompt özelleştirmesi  
✅ **Dark Theme** — Industrial Dark tasarım (#050505 bg, #ea580c primary)  
✅ **Mobile-First** — Portrait modunda optimize edilmiş UI  

---

## 📋 Gereksinimler

- **Node.js** 18+ ve **npm**
- **Expo CLI**: `npm install -g eas-cli` (APK oluşturmak için)
- **Expo Hesabı** (ücretsiz): https://expo.dev/signup
- **Gemini API Anahtarı** (ücretsiz): https://aistudio.google.com

---

## ⚙️ Kurulum

### 1. Bağımlılıkları Yükleyin
```bash
cd /home/ubuntu/forge-ai-android
npm install
```

### 2. Geliştirme Sunucusunu Başlatın
```bash
npm start
```

Seçenekler:
- **Web Preview:** `npm run web`
- **Android Emülatör:** `npm run android`
- **iOS Simulator:** `npm run ios` (macOS gerekli)

### 3. APK Oluşturun
```bash
npm run build:apk
```

Veya manuel olarak:
```bash
eas build --platform android --local
```

---

## 📱 Kullanım

### İlk Açılış
1. Uygulamayı açın
2. Sağ üstteki ⚙️ **Ayarlar** butonuna tıklayın
3. **Gemini API Anahtarı** alanına API anahtarınızı yapıştırın
4. **Sistemi Kaydet** butonuna tıklayın

### İçerik Oluşturma

#### Senaryo Üretimi
```
Metin girin: "Sosyal medya için viral bir video senaryo yaz"
```
Sonuç:
- 📝 Senaryo
- 🎤 TTS Talimatı
- 🎨 Görsel Promptlar (her biri için görsel üretebilirsiniz)

#### Video Fikri Üretimi
```
Metin girin: "İdea: Teknoloji ve yapay zeka"
```
Sonuç:
- 10 viral video başlığı

---

## 🎨 Tasarım Felsefesi

**Industrial Dark** — Siyah zemin, turuncu aksanlar, bold tipografi

- **Arka Plan:** `#050505` (neredeyse siyah)
- **Yüzey:** `#0a0a0a`
- **Birincil Renk:** `#ea580c` (turuncu)
- **Metin:** Beyaz, gri tonları
- **Animasyonlar:** Splash bounce, fade-in, slide-in geçişleri

---

## 📂 Proje Yapısı

```
forge-ai-android/
├── app/
│   ├── App.tsx              # Ana uygulama (tüm mantık)
│   ├── _layout.tsx          # Root layout
│   └── (tabs)/              # Tab navigasyonu
├── assets/                  # İkonlar, splash screen
├── app.json                 # Expo konfigürasyonu
├── eas.json                 # EAS Build konfigürasyonu
├── package.json             # Bağımlılıklar
└── APK_BUILD_GUIDE.md       # APK oluşturma talimatı
```

---

## 🔧 Özelleştirme

### Master Prompt Değiştirme
Ayarlar panelinde **Master Prompt** alanını düzenleyin. Örnek:

```
Sen bir sosyal medya danışmanısın.
Kullanıcının girişini analiz et ve:
1. 5 viral hashtag üret
2. Optimal yayın saati öner
3. Engagement stratejisi yaz
```

### Tema Renkleri Değiştirme
`app/App.tsx` içinde `COLORS` objesini düzenleyin:

```typescript
const COLORS = {
  bg: '#050505',           // Arka plan
  surface: '#0a0a0a',      // Yüzey
  primary: '#ea580c',      // Birincil renk
  text: '#ffffff',         // Metin
  // ... diğer renkler
};
```

---

## 🐛 Sorun Giderme

### "API Anahtarı Gerekli" Uyarısı
→ Ayarlar panelinde API anahtarını ekleyin

### Görsel Oluşturma Başarısız
→ API anahtarının doğru olduğundan emin olun  
→ İnternet bağlantınızı kontrol edin  
→ Fallback model (Gemini Flash) otomatik olarak kullanılır

### APK Yükleme Hatası
→ `APK_BUILD_GUIDE.md` dosyasını okuyun

---

## 📦 Dağıtım

### Google Play Store'a Yayınlama
1. Signed APK oluşturun: `eas build --platform android --local`
2. Google Play Developer Console'a giriş yapın
3. Yeni uygulama oluşturun ve APK yükleyin

### Doğrudan Dağıtım
1. APK dosyasını barındıran bir URL oluşturun
2. QR kod oluşturun
3. Kullanıcılar QR kodu tarayıp yükleyebilir

---

## 📚 Kaynaklar

- **Expo Docs:** https://docs.expo.dev
- **React Native:** https://reactnative.dev
- **Gemini API:** https://ai.google.dev
- **Lucide Icons:** https://lucide.dev

---

## 📝 Lisans

MIT

---

**Forge AI v1.0** — Evrensel İçerik Mimarı  
Gemini API ile desteklenmektedir.
