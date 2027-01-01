# TV Tarayıcı

Samsung TV (Tizen) için telefondan kontrol edilen sade tarayıcı. Siteleri olduğu gibi açar, hiçbir şeyi engellemez. TizenBrew modülüdür.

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
- Büyük alan imleci oynatır, dokununca tıklar. İki parmakla ya da sağdaki şeritle sayfa kayar.
- TV'de bir yazı kutusuna tıklayın, sonra alttaki klavye satırına yazın. Yazdıklarınız anında TV'ye gider.

## Oyunlar
TV ana sayfasında ya da telefondaki kumandada **Oyunlar**'ı açın. Herkes TV'deki karekodu bir kez okutup adını yazar, ilk katılan oyunu seçer ve başlatır: Tabu, Bilgi yarışması, Çiz ve tahmin et, Casus kim?, Tombala, Yalanı bul, Yakını bul, Kim yapar?, İsim şehir. Telefonlar TV ile aynı Wi-Fi'da olmalıdır.

Kelimeler ve sorular `src/kartlar.txt` (Tabu), `src/sorular.txt` (ilk şık doğru cevap), `src/cizim.txt`, `src/yerler.txt`, `src/yalan.txt` (ilk cevap doğru, kalanı hazır yalan), `src/yakin.txt` ve `src/kim.txt` dosyalarındadır.

## Güncelleme
Tarayıcı açılışta ve 6 saatte bir bu depodaki `package.json` sürümüne bakar. Daha yenisi varsa ana sayfadayken kendiliğinden geçer. Yeni sürüm yayınlamak için sürüm numarasını artırıp `main` dalına gönderin.

## Sorun giderme
- "Servis başlamadı": depo adını, deponun herkese açık olduğunu ve `service.js` dosyasının yüklendiğini kontrol edin.
- "Tarayıcı kapısı bulunamadı": Host PC IP `127.0.0.1` olmalı.
- Telefon sayfası açılmıyor: misafir ağı veya "istemci yalıtımı" telefonla TV'yi ayırıyor olabilir.

## Geliştirme
`npm install`, ardından `npm run build`. Kaynaklar `src/` içinde.
