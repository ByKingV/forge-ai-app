# Forge AI Android APK — Kurulum Talimatı

## Hızlı Başlangıç

Forge AI'ı Android cihazınıza yüklemek için aşağıdaki adımları izleyin.

---

## Seçenek 1: EAS Build ile APK Oluşturma (Önerilen)

### Gereksinimler
- Node.js 18+ ve npm
- Expo CLI: `npm install -g eas-cli`
- Expo hesabı (ücretsiz): https://expo.dev/signup

### Adımlar

1. **Proje dizinine girin:**
   ```bash
   cd /home/ubuntu/forge-ai-android
   ```

2. **EAS CLI'ye giriş yapın:**
   ```bash
   eas login
   ```
   (Expo hesabınızla giriş yapın)

3. **APK'yı oluşturun:**
   ```bash
   eas build --platform android --local
   ```
   
   Veya hızlı build için:
   ```bash
   npm run build:apk
   ```

4. **Build tamamlandığında**, APK dosyası indirilecek ve `/home/ubuntu/forge-ai-android/` dizinine kaydedilecek.

---

## Seçenek 2: Yerel Derleme (Gelişmiş)

### Gereksinimler
- Android SDK
- Java Development Kit (JDK) 17+
- Android NDK

### Adımlar

1. **Expo'yu bare workflow'a dönüştürün:**
   ```bash
   cd /home/ubuntu/forge-ai-android
   npx expo prebuild --clean
   ```

2. **Android'i derleyin:**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

3. **APK dosyası şurada bulunur:**
   ```
   app/build/outputs/apk/release/app-release.apk
   ```

---

## APK'yı Android Cihazına Yükleme

### Adım 1: Cihazı Hazırlayın
1. Android cihazınızda **Ayarlar → Güvenlik** açın
2. **Bilinmeyen kaynaklardan kurulum** seçeneğini etkinleştirin

### Adım 2: APK'yı Transfer Edin
- **USB ile:** APK dosyasını USB kablosu ile cihaza kopyalayın
- **QR Kod ile:** APK dosyasını barındıran bir URL oluşturun ve QR kod tarayıcısı ile tarayın
- **Email ile:** APK dosyasını email ile gönderin ve cihazdan açın

### Adım 3: Yükleme
1. Dosya yöneticisinde APK dosyasını bulun
2. Dosyaya dokunun
3. **Yükle** butonuna tıklayın
4. Yükleme tamamlandıktan sonra **Aç** butonuna tıklayın

---

## Uygulama Ayarları

Uygulamayı ilk açtığınızda:

1. **Sağ üstteki ⚙️ Ayarlar butonuna tıklayın**
2. **Gemini API Anahtarı** alanına API anahtarınızı yapıştırın
   - API anahtarı almak için: https://aistudio.google.com
   - **Ücretsiz** ve sınırlı kullanım için hazır
3. **Sistemi Kaydet** butonuna tıklayın

---

## Sorun Giderme

### "Bilinmeyen Kaynaklardan Kurulum" Seçeneği Görünmüyor
- Android 12+: **Ayarlar → Uygulamalar → Özel Uygulama Erişimi → Dosya Yöneticisi** → **Bilinmeyen Uygulamaları Yükle** etkinleştirin

### APK Yükleme Başarısız Oldu
- Cihazda yeterli depolama alanı olduğundan emin olun
- APK dosyasını yeniden indirin
- Android sürümünüz 9.0+ olduğundan emin olun

### Uygulama Çöküyor
- API anahtarının doğru olduğundan emin olun
- İnternet bağlantınızı kontrol edin
- Uygulamayı kaldırıp yeniden yükleyin

---

## Teknik Bilgiler

- **Minimum Android Sürümü:** 9.0 (API 28)
- **Hedef Android Sürümü:** 14 (API 34)
- **Uygulama Boyutu:** ~50-70 MB
- **İzinler:** İnternet, AsyncStorage (cihaz hafızası)

---

## İletişim & Destek

Sorularınız varsa:
- Expo Docs: https://docs.expo.dev
- React Native Docs: https://reactnative.dev
- Forge AI GitHub: [Proje deposu]

---

**Forge AI v1.0** — Evrensel İçerik Mimarı
