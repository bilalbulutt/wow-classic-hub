# WoW Classic Hub

**Canlı site** — [WoW Classic Hub](https://wow-classic-hub-tr.consideratearmadillo256.chatgpt.site)

**GitHub** — [bilalbulutt/wow-classic-hub](https://github.com/bilalbulutt/wow-classic-hub)

## Amaç

WoW Classic Era’ya Türkçe bir başlangıç rehberi. Oyuncu sunucu türünü ve karakterini seçebilir, seviyesine uygun yetenek dağılımını inceleyebilir ve ilk raid’ine kadar kendi hedeflerini takip edebilir.

## Yerelde çalıştırma

Projeyi VS Code’da açıp `index.html` için **Open with Live Server** seçeneğini kullan. Python 3 kuruluysa proje klasöründe şu komut da yeterli.

```sh
python3 -m http.server 5500 --bind 127.0.0.1
```

Tarayıcıda [yerel siteyi aç](http://127.0.0.1:5500/). JSON dosyaları `fetch` ile okunduğundan doğrudan dosyaya çift tıklamak veri yükleme hatasına yol açabilir. Paket kurulumu veya derleme gerekmez.

### Telefonda yerel deneme

Mac ve telefon aynı güvenilir Wi-Fi ağına bağlıyken proje klasöründe aşağıdaki komutları çalıştır. Bu komutlar geçici bir sunucu açar ve telefonun tarayıcısına yazacağın adresi gösterir. Aynı ağdaki diğer cihazlar da sitenin dosyalarına erişebilir. Denemen bitince terminalde **Control + C** ile sunucuyu kapat.

```sh
ip=$(ipconfig getifaddr en0 || true)
if [ -z "$ip" ]; then
  echo "Mac’in Wi-Fi IP adresini girin"
  read -r ip
fi
if [ -n "$ip" ]; then
  site=$(mktemp -d) && cp -R *.html css data img js "$site/" && (
    echo "http://${ip}:5501/"
    python3 -m http.server 5501 --bind "$ip" --directory "$site"
  )
fi
```

Adres çıkmazsa Mac’in Wi-Fi ayarlarındaki IP adresini kullan. Telefonda `127.0.0.1` telefonun kendisini gösterir.

## Sayfalar

| Sayfa | Neler yapılabilir? |
| --- | --- |
| [Ana sayfa](index.html) | Liman, Alliance ve Horde manzaraları arasında geçiş yap. Kayıtlı karakterinin ilerlemesini gör. |
| [Başlangıç rehberi](getting-started.html) | Kurulumdan ilk göreve uzanan yedi adımı takip et. PvP ve rol yapma tercihlerine göre sunucu türü önerisi al. |
| [Karakterler](characters.html) | Sekiz ırkı ve dokuz sınıfı keşfet. Uzmanlığını koruyarak aynı sınıfı oynayabilen ırklar arasında geçiş yap. |
| [Leveling](leveling.html) | 1–60 arasında seviye seç. Yeteneklerin puanlarını, ön koşullarını ve nasıl geliştiğini incele. Telefonda üç ağaç arasında sekmelerle geçiş yap. |
| [Addonlar](addons.html) | 21 eklentiyi arayıp filtrele. Kullanım örneklerine, indirme bağlantılarına ve kurulum adımlarına ulaş. Beğendiklerini listene ekle. |
| [Macera paneli](dashboard.html) | Karakterine özel hedefler ekle. Seviye, haritadaki durağı ve önerileri belirler. Oyunda tamamladığın görevleri kendin işaretlersin. |

**Örnek akış** — Karakterler sayfasında Horde → Ork → Hunter → Survival seç. Aynı uzmanlığı Cüce olarak incele. Leveling rehberinde 25. seviyeyi seçip bir yeteneği aç. Macera panelinde profilini kaydet ve kendi hedefini ekle. Ana sayfaya döndüğünde ilerleme özetini görebilirsin.

Harita dört aşamadan oluşur. Kamp 1–9, Köy 10–19, Zindan 20–59 ve Kale 60. seviyeyi kapsar. Bu aralıklar rehberin önerdiği aşamalardır. Site oyun hesabına bağlanmaz.

### Karakter yönetimi

- **Düzenle** ile kayıtlı karakteri seç. Adını, sınıfını veya uzmanlığını değiştirip **Kaydet** düğmesine bas. Seviyen ve işaretlediğin görevler korunur.
- Ayrı bir görev listesi için **+ Yeni karakter** seçeneğini kullan. Tamamen aynı görünen kayıtlar listede numarayla ayrılır.
- **Karakteri sil** seçili kaydı ve görevlerini onaydan sonra kaldırır. Son karakter silinirse panel başlangıç görevlerine döner. Addon listesi ortak kalır.

## Teknik gereksinimler

Proje HTML, CSS ve tarayıcıda çalışan JavaScript ile hazırlandı. Aşağıdaki satırlar bu sürümdeki ilgili bölümlerin başlangıçlarını gösterir.

| Özellik | Uygulama ve konum |
| --- | --- |
| Anlamsal HTML, ortak menü, mobil görünüm | [index.html](index.html) 5–34 ve sayfa sonu, [getting-started.html](getting-started.html) 35–164. Tüm sayfalarda viewport, ana içerik ve alt gezinme bulunur. |
| Renk değişkenleri, Flexbox, Grid, klavye odağı | [css/style.css](css/style.css) 1, 53, 98 ve 115 |
| Mobil menü ve ekran boyutları | [css/style.css](css/style.css) 826, 865, 4859 ve 4903. [js/main.js](js/main.js) 11 ile menü tıklama ve Escape tuşuyla yönetilir. |
| Geçişler ve hareket azaltma | [css/style.css](css/style.css) 1000, 4798 ve 5024. [js/main.js](js/main.js) 2747 ile ana sayfa sahnesi değişir. |
| DOM oluşturma ve olaylar | [js/main.js](js/main.js) 89, 1109, 1179, 2093 ve 2805. `createElement`, `classList` ve `addEventListener` ile tıklama, giriş, seçim ve form olayları işlenir. |
| JSON okuma, yüklenme, hata ve tekrar deneme | [js/main.js](js/main.js) 650 ve 1554. `async/await` ile veri yüklenir ve HTTP yanıtı kontrol edilir. |
| Arama, filtreler ve favoriler | [js/main.js](js/main.js) 2411, 2558, 2647 ve 2689. Eklenti listesi kategoriye ve Türkçe arama metnine göre süzülür. |
| Form ve güvenli metin gösterimi | [dashboard.html](dashboard.html) 102–109 ve 157–195. [js/main.js](js/main.js) 2093 ve 2374. Gönderim `preventDefault()` ile yönetilir. Hedeflerde 3–100 karakter ve tekrar kontrolü yapılır. Metinler `textContent` ile gösterilir. |
| Kalıcı kayıt | [js/main.js](js/main.js) 1677, 1787, 2397 ve 2788. Profil, görevler ve favoriler aynı tarayıcıda korunur. |

## Veriler ve kaynaklar

Tarayıcının Fetch API’si üç yerel veri dosyasını okur. Harici bir API anahtarı gerekmez.

- [characters.json](data/characters.json) tarafları, ırkları, oynanabilir sınıfları ve 27 uzmanlığı tanımlar.
- [leveling.json](data/leveling.json) sınıf değerlendirmelerini, puan sırasını ve kaynak bağlantılarını içerir. Dokuz rota Icy Veins rehberlerine dayanır. Diğer 18 rota, yetenek kurallarına göre hazırlanmış alternatif örneklerdir. Oyun sonu için ayrı bir dağılım gerekebilir.
- [talent-trees.json](data/talent-trees.json) 432 yeteneğin konumunu, puan sınırını, ön koşullarını ve simge eşleşmesini içerir. Ağaç yapısı için [Zockify Classic Era](https://www.zockify.com/classic/talents/) kullanıldı. Bazı Türkçe açıklamalar yetenek etkisini özetler.

`localStorage` içindeki `wowClassicHub.journal.v3` profilleri ve görevleri, `wow-classic-hub.addons.v1` eklenti listesini saklar. Site verilerini silmek bu kayıtları kaldırır. Farklı cihazlar, tarayıcılar ve site adresleri kayıtları paylaşmaz.

## Proje katkıları ve yapay zekâ kullanımı

**Kendi katkılarım** — WoW Classic Era deneyimimden yola çıkarak rehberin konusunu ve oyuncunun ilk görevden ilk raid’e kadar izleyeceği yolu belirledim. Başlangıç listesine Plater, Titan Panel ve Pawn gibi eklentilerin eklenmesini önerdim. Portreleri ve yetenek ağacının görünümünü inceleyip hangi görsellerin değişeceğini belirledim. Güncellemeleri yerel projeme uyguladım ve Safari’de denedim. Uzmanlık değiştirirken ikinci karakter oluştuğunu tespit edip düzeltmeyi kontrol ettim.

**Yapay zekâ desteği** — Araştırma, eklenti bilgilerinin ve Türkçe metinlerin hazırlanması, HTML, CSS ve JavaScript kodlarının geliştirilmesi, JSON verilerinin düzenlenmesi, hata düzeltmeleri, otomatik testler ve README için ChatGPT ve Codex kullandım. Portreler, manzaralar ve [yetenek simgeleri](img/talents/ATTRIBUTION.md) OpenAI görsel üretim araçlarıyla hazırlandı. Hazır site şablonu veya arayüz kütüphanesi kullanılmadı.

## Testler

Chromium’da 320–1440 piksel aralığındaki ekran düzenleri, 40 ırk ve sınıf eşleşmesi, 120 uzmanlık görünümü ve 1.620 seviye durumu kontrol edildi. Karakter düzenleme, silmeyi iptal etme, son karakteri silme ve sayfayı yenileyince kayıtların korunması da test edildi. Telefon görüntüleri tarayıcı emülasyonundan alındı.

## Ekran görüntüleri

Görselleri tam boyutta incelemek için ilgili küçük resme tıkla.

| Sayfa | Masaüstü · 1440 px | Telefon · 390 px |
| --- | --- | --- |
| Ana sayfa | [<img src="docs/screenshots/index-desktop.jpg" width="520" alt="Ana sayfa · masaüstü">](docs/screenshots/index-desktop.jpg) | [<img src="docs/screenshots/index-mobile.jpg" width="170" alt="Ana sayfa · mobil">](docs/screenshots/index-mobile.jpg) |
| Başlangıç rehberi | [<img src="docs/screenshots/getting-started-desktop.jpg" width="520" alt="Başlangıç rehberi · masaüstü">](docs/screenshots/getting-started-desktop.jpg) | [<img src="docs/screenshots/getting-started-mobile.jpg" width="170" alt="Başlangıç rehberi · mobil">](docs/screenshots/getting-started-mobile.jpg) |
| Karakterler | [<img src="docs/screenshots/characters-desktop.jpg" width="520" alt="Karakterler · masaüstü">](docs/screenshots/characters-desktop.jpg) | [<img src="docs/screenshots/characters-mobile.jpg" width="170" alt="Karakterler · mobil">](docs/screenshots/characters-mobile.jpg) |
| Leveling | [<img src="docs/screenshots/leveling-desktop.jpg" width="520" alt="Leveling · masaüstü">](docs/screenshots/leveling-desktop.jpg) | [<img src="docs/screenshots/leveling-mobile.jpg" width="170" alt="Leveling · mobil">](docs/screenshots/leveling-mobile.jpg) |
| Addonlar | [<img src="docs/screenshots/addons-desktop.jpg" width="520" alt="Addonlar · masaüstü">](docs/screenshots/addons-desktop.jpg) | [<img src="docs/screenshots/addons-mobile.jpg" width="170" alt="Addonlar · mobil">](docs/screenshots/addons-mobile.jpg) |
| Macera paneli | [<img src="docs/screenshots/dashboard-desktop.jpg" width="520" alt="Macera paneli · masaüstü">](docs/screenshots/dashboard-desktop.jpg) | [<img src="docs/screenshots/dashboard-mobile.jpg" width="170" alt="Macera paneli · mobil">](docs/screenshots/dashboard-mobile.jpg) |

### Etkileşim örnekleri

| Ayrıntı | Masaüstü | Telefon |
| --- | --- | --- |
| Ork Hunter | [<img src="docs/screenshots/hunter-desktop.jpg" width="520" alt="Ork Hunter · masaüstü">](docs/screenshots/hunter-desktop.jpg) | [<img src="docs/screenshots/hunter-mobile.jpg" width="170" alt="Ork Hunter · mobil">](docs/screenshots/hunter-mobile.jpg) |
| Talent ağaçları | [<img src="docs/screenshots/talents-desktop.jpg" width="520" alt="Talent ağaçları · masaüstü">](docs/screenshots/talents-desktop.jpg) | [<img src="docs/screenshots/talents-mobile.jpg" width="170" alt="Talent ağaçları · mobil">](docs/screenshots/talents-mobile.jpg) |
| Addon kataloğu | [<img src="docs/screenshots/catalog-desktop.jpg" width="520" alt="Addon kataloğu · masaüstü">](docs/screenshots/catalog-desktop.jpg) | [<img src="docs/screenshots/catalog-mobile.jpg" width="170" alt="Addon kataloğu · mobil">](docs/screenshots/catalog-mobile.jpg) |
| Pawn örneği ve Talent ayrıntısı | [<img src="docs/screenshots/pawn-desktop.jpg" width="520" alt="Pawn ile eşya karşılaştırma · masaüstü">](docs/screenshots/pawn-desktop.jpg) | [<img src="docs/screenshots/talent-mobile.jpg" width="170" alt="Kilitli yeteneğin ön koşulu · mobil">](docs/screenshots/talent-mobile.jpg) |
