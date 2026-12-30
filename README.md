# TV Tarayıcı

Samsung TV (Tizen) için reklam engelleyicili, telefondan kontrol edilen tarayıcı. TizenBrew modülüdür.

## Kurulum

### 1. Modülü GitHub'a yükleyin
1. github.com'da herkese açık (public) yeni bir depo açın. Adı `tv-tarayici` olsun.
2. Bu klasörün içindekileri depoya sürükleyip bırakın ve kaydedin. `package.json` en üstte durmalı.

### 2. TizenBrew'u TV'ye kurun (bilgisayar gerekir)
1. TV'de Uygulamalar ekranını açın, kumandadan 12345 yazın. Developer mode'u açın, Host PC IP alanına bilgisayarınızın IP adresini yazın.
2. TV'yi yeniden başlatın.
3. Bilgisayarda TizenBrew Installer'ı çalıştırıp "Install TizenBrew" deyin:
   https://github.com/reisxd/TizenBrewInstaller/releases/latest
4. Kurulum bitince Host PC IP alanını `127.0.0.1` yapın ve TV'yi tekrar başlatın. Bu adım şart.

### 3. Tarayıcıyı ekleyin
1. TV'de TizenBrew'u açın, modül yöneticisinden GitHub modülü ekleyin.
2. `kullaniciadiniz/tv-tarayici` yazın.
3. Listeden TV Tarayıcı'yı açın, ekrandaki QR kodu telefonla okutun. Telefon ve TV aynı ağda olmalı.

## Kullanım
- Telefonda **Ana sayfa**'dan siteyi açın. Dizi ve filmler **Seç** bölümünde listelenir. Gezinirken site TV'de açılmaz, TV yalnızca seçtiğiniz bölümün oynatıcısını açar.
- Oynatıcı bulunan sayfada TV yalnızca oynatıcıyı gösterir. Durdurma, sarma ve kalite **Oynatıcı** bölümündedir.
- Giriş ya da doğrulama isteyen sayfalarda **Sayfa** bölümündeki dokunmatik alanı kullanın.

## Güncelleme
Tarayıcı açılışta ve 6 saatte bir bu depodaki `package.json` sürümüne bakar. Daha yenisi varsa ana sayfadayken kendiliğinden geçer. Yeni sürüm yayınlamak için sürüm numarasını artırıp `main` dalına gönderin.

## Sorun giderme
- "Servis başlamadı": depo adını, deponun herkese açık olduğunu ve `service.js` dosyasının yüklendiğini kontrol edin.
- "Tarayıcı kapısı bulunamadı": Host PC IP `127.0.0.1` olmalı.
- Telefon sayfası açılmıyor: misafir ağı veya "istemci yalıtımı" telefonla TV'yi ayırıyor olabilir.
- Video donuyor: Oynatıcı bölümünden kaliteyi düşürün.
- Bir site bozuk görünüyor: Sayfa bölümünden "Bu siteye hiç karışma"yı seçin.

## Geliştirme
`npm install`, ardından `npm run build`. Kaynaklar `src/` içinde, engel listesi `src/hosts.txt`.
