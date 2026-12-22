# WoW Classic Hub: Proje ve teslim gereksinimleri

Bu belge, `.course/CEN303 Web Mobil Programlama – Final Projesi.pdf` içindeki CEN303 final projesi koşullarını ve öğrencinin bu projeye özel kararlarını bir araya getirir. Geliştirme boyunca aşağıdaki maddeler esas alınmalıdır.

## Proje özeti

- Proje bireysel bir CEN303 final projesidir.
- WoW Classic Hub, World of Warcraft Classic Era için Türkçe bir başlangıç rehberi sitesidir.
- PDF kapsamındaki beş sayfa şunlardır: `index.html` (Ana Sayfa), `getting-started.html` (Başlangıç Rehberi), `characters.html` (Karakterler), `addons.html` (Addonlar), `dashboard.html` (Macera Paneli). Projeye ayrıca `leveling.html` (Leveling Rehberi) eklenmiştir.
- Görünen kullanıcı arayüzü Türkçe; dosya, sınıf, değişken ve fonksiyon adları İngilizce olmalıdır.
- Arayüz modern, fantastik ve özgün olmalıdır. Ana renkler: `#161C1A`, `#27332C`, `#B8955B`, `#E9DFC9`, `#854D3B`.
- Blizzard logosu, görselleri veya oyun arayüzü kopyalanmamalıdır. Bu proje için doğrulanmamış oyun bilgisi yazılmamalıdır.
- Hazır şablon veya framework kullanılmamalıdır. Bootstrap, Tailwind, jQuery ve benzeri kütüphaneler eklenmemelidir. PDF ikon ve web fontu kullanımına izin verir; harici görsel indirme ayrıca proje sahibinin isteğine bağlıdır.

## Teknik gereksinimler

### HTML

- En az üç ayrı sayfa ve bütün sayfalarda ortak gezinme menüsü bulunmalıdır. Projede PDF kapsamındaki beş sayfaya ek olarak `leveling.html` yer alır.
- Anlamsal HTML kullanılmalıdır: `header`, `nav`, `main`, `section`, `article`, `footer`.
- Her sayfada mobil cihazlar için `meta viewport` bulunmalıdır.
- En az bir formda HTML doğrulama nitelikleri bulunmalıdır. Gereksinim örnekleri `required`, `type="email"` ve `minlength` nitelikleridir.
- Görsel kullanıldığında anlamlı `alt` metni eklenmelidir. Dekoratif görseller uygun biçimde yardımcı teknolojilerden gizlenmelidir.

### CSS

- Harici tek stil dosyası `css/style.css` kullanılmalıdır.
- Flexbox ve CSS Grid kullanılmalıdır.
- Telefon, tablet ve masaüstü düzenleri için en az iki kırılma noktalı medya sorgusu bulunmalıdır.
- Mobilde açılıp kapanan gezinme menüsü olmalıdır.
- Renk ve diğer ortak değerler için `:root` CSS değişkenleri kullanılmalıdır.
- En az bir geçiş veya animasyon; ayrıca `:hover` ve `:focus` durumları bulunmalıdır.

### JavaScript ve DOM

- HTML'den ayrı `js/main.js` dosyası kullanılmalıdır.
- Olaylar satır içi niteliklerle (`onclick` vb.) değil, `addEventListener` ile bağlanmalıdır.
- En az üç farklı olay türü kullanılmalıdır (ör. `click`, `submit`, `input`).
- Bir dizi veya JSON verisinden `createElement` gibi DOM yöntemleriyle içerik oluşturulmalıdır.
- Arama veya filtreleme işlevi bulunmalıdır.
- `classList` ile görünüm değiştirilmelidir (ör. menü veya tema).
- `fetch` ve `async/await` ile herkese açık ücretsiz bir API'den ya da projedeki `data.json` dosyasından veri alınmalıdır.
- Veri yüklenirken ve hata oluştuğunda kullanıcıya ekranda durum gösterilmelidir.
- En az bir tercih veya veri `localStorage` içinde saklanmalıdır (ör. favoriler, tema tercihi, form taslağı).
- Form gönderiminde JavaScript doğrulaması yapılmalı ve varsayılan gönderim `preventDefault()` ile yönetilmelidir. Hata mesajı ilgili alanın yanında görünmeli, başarılı gönderimde kullanıcıya geri bildirim verilmelidir.
- Kullanıcı girdisi DOM'a güvenli biçimde, örneğin `textContent` ile eklenmelidir; kullanıcı girdisi için `innerHTML` kullanılmamalıdır.
- API anahtarı gerektiren servis seçilirse anahtar herkese açık depoya eklenmemelidir; tercihen anahtarsız servis veya yerel JSON verisi kullanılmalıdır.

## Leveling rehberi ek gereksinimleri

- `leveling.html`, `data/leveling.json` ve `data/characters.json` verisini `fetch` ve `async/await` ile yükler; yükleniyor, hata ve yeniden deneme durumlarını gösterir.
- Sınıf seçildiğinde önce o sınıfa özel genel değerlendirme paneli açılır; ardından üç uzmanlık seçeneği sunulur. Uzmanlık seçilmeden Talent sıralaması gösterilmez.
- Dokuz sınıfın solo leveling deneyimi ve zorluk seviyesi, grup deneyimi, önerilen leveling uzmanlığı, oyun sonu uzmanlıkları, avantajı ve dezavantajı ayrı ve sınıfa özgü kısa metinlerle anlatılır. Her alan en fazla iki cümledir.
- `characters.json` içindeki 27 uzmanlığın rol ve açıklamaları gösterilir. Dokuz önerilen leveling rotası Icy Veins Classic rehberlerine dayanır; diğer 18 uzmanlık, `talent-trees.json` içindeki Classic Era rank, kademe ve ön koşul verileriyle üretilen, açıkça kural temelli örnek olarak etiketlenen alternatif rotalardır.
- Talent ağacı yerleşimi, talent adları, maksimum rank ve ön koşullar Classic Era kaynağıyla doğrulanır. Alternatif örnekler oyun sonu build'i olarak sunulmaz ve kaynağı olmayan seviye sırası doğrulanmış gibi etiketlenmez.
- Seviye sistemi 1–60 aralığındadır. 1–9 arasında Talent puanı yoktur; 10. seviyeden itibaren her seviyede bir puan verilir ve 60. seviyede toplam 51 puana ulaşılır.
- Priest'in 40. seviye Talent reseti eski dağılımı kaldırır ve JSON'daki yeni dağılımı gösterir; eski ve yeni puanlar bir arada sayılmaz.
- Seviye, sınıf ve uzmanlık seçimleri URL hash'inde tutulur; tarayıcının geri/ileri gezinmesi desteklenir. Talent görünümü yatırılan rank'ı önerilen nihai rank'tan ayırır.
- Leveling Talent dağılımı ile Raid, dungeon ve PvP için kullanılan oyun sonu build'lerinin farklı olabileceği açıkça belirtilir.
- Görünen metin doğal ve kısa Türkçe olmalı; oyuncuların kullandığı `Leveling`, `DPS`, `Tank`, `Healer`, `Raid` ve `Talent` terimleri ile uzmanlık/yetenek adları korunmalıdır.
- Sayfalar arası içerik gözden geçirilirken slogan, tekrarlanan başlık, anlamsız açıklama ve yapay çeviri hissi veren metinler sadeleştirilir.

## Kod yönetimi ve klasör düzeni

- Proje GitHub deposunda tutulmalıdır.
- Düzenli ve anlamlı commit mesajları kullanılmalıdır.
- Klasör düzeni açıklayıcı olmalıdır; PDF'nin örneklediği `css/`, `js/`, `img/` klasörleri kullanılabilir.
- Değişken ve fonksiyon isimleri yaptıkları işi açıkça anlatmalıdır.

## Yayınlama ve yerelde çalıştırma

- Statik site ücretsiz platformlardan biriyle yayınlanmalıdır: GitHub Pages, Netlify, Vercel veya Cloudflare Pages.
- Site yayına alınamıyorsa nedeni `README.md` içinde açıklanmalıdır.
- `fetch` ile yerel `data.json` kullanılırsa sayfayı doğrudan `index.html` dosyasından açmak yerine yerel sunucu kullanılmalıdır. PDF, VS Code Live Server eklentisini önerir.

## Teslim

- Teslim yeri Google Classroom'daki ödevdir. PDF'de yazan son tarih `25.12.2026`'dır.
- Tüm proje tek bir ZIP dosyası olarak yüklenmelidir. Dosya adı `AdSoyad_OgrenciNo.zip` biçiminde olmalıdır.
- ZIP şunları içermelidir:
  1. Tüm sayfalar ve kaynak dosyaları (HTML, CSS, JavaScript, görseller ve varsa `data.json`).
  2. `README.md`.
- `README.md` en başta canlı site adresini ve GitHub depo bağlantısını göstermelidir. Ardından sitenin amacı, sayfaların kısa açıklaması, gereksinimlerin hangi dosyada karşılandığı (mümkünse satır numarasıyla), kullanılan API ve ekran görüntüleri yer almalıdır.
- Telefon ve masaüstü görünümünde sitenin bütün sayfalarını gösteren ekran görüntüleri README'ye eklenmelidir.
- Hazır şablon, eğitim videosu veya yapay zekâ araçlarından yararlanıldıysa nerede ve nasıl kullanıldığı README'de beyan edilmelidir.
- Başka bir öğrencinin veya internetteki projenin kopyalanması akademik dürüstlük ihlalidir.

## Bu uygulama aşamasının sınırı

- İlk aşamada beş sayfanın iskeleti, ortak header/navigation/footer, tek harici CSS dosyası, temel JavaScript ve responsive altyapı hazırlanır.
- Ana sayfanın yazı ve içerik alanları öğrencinin kendisinin doldurması için boş bırakılır.
- Henüz görsel indirilmez, oyun bilgisi doğrulanmış gibi eklenmez, framework/kütüphane kullanılmaz, commit/push/yayınlama yapılmaz.
- Bu aşamada form, arama/filtre, veri çekme ve kalıcı saklama gibi PDF'nin sonraki işlevleri tamamlanmış sayılmaz; bunlar öğrencinin ilerleyen geliştirme görevleridir.
