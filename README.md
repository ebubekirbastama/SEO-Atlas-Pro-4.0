# SEO Atlas Pro 4.0

![Version](https://img.shields.io/badge/version-4.0.0-2563eb?style=for-the-badge)
![Chrome Extension](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=222)
![SEO](https://img.shields.io/badge/Focus-SEO%20%7C%20Technical%20Audit-0F766E?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**SEO Atlas Pro 4.0**, yayımlanmış web sayfalarında içerik ve teknik SEO kontrolleri yapmaya; CMS editörlerinde yayın öncesi içerik değerlendirmesi ve öneri sunmaya yönelik Manifest V3 tabanlı bir Chrome/Chromium tarayıcı eklentisidir.

Araç, yerel editoryal kontrolleri Google sıralama puanı olarak sunmaz. Google PageSpeed Insights entegrasyonu isteğe bağlıdır ve kullanıcı tarafından başlatılır.

## İçindekiler
- [Özellikler](#-özellikler)
- [Teknoloji kartları](#-teknoloji-kartları)
- [Proje yapısı](#-proje-yapısı)
- [Kurulum](#-kurulum)
- [Kullanım](#-kullanım)
- [Çalışma akışı](#-çalışma-akışı)
- [Gizlilik ve veri akışı](#-gizlilik-ve-veri-akışı)
- [Teknik sınırlamalar](#️-teknik-sınırlamalar)
- [Güvenli kullanım](#-güvenli-kullanım)
- [Modernizasyon önerileri](#-modernizasyon-önerileri)
- [Lisans ve geliştirici](#-lisans)
 
## ✨ Özellikler

### Web sayfası SEO denetimi
Açık sekmedeki sayfanın işlenmiş DOM'u üzerinden şu sinyalleri inceler:

- Title ve meta description
- H1 ve başlık hiyerarşisi
- Canonical ve robots meta direktifleri
- HTTPS ve meta refresh
- Mobil viewport ve HTML dil tanımı
- Hreflang etiketlerinin biçimi
- Görsellerin alt metni, boyut nitelikleri ve yüklenme durumu
- İç/dış bağlantılar ve bağlantı metinleri
- JSON-LD / yapılandırılmış veri algılama
- Open Graph ve X/Twitter kartı alanları
- Karışık HTTP/HTTPS kaynak referansları
- Tarayıcının sağlayabildiği HTTP yanıtı ve yerel gezinme ölçümleri

Teknik sekmesinde kullanıcı onayıyla robots.txt, sitemap.xml ve X-Robots-Tag için çerezsiz istek kontrolleri de bulunur.

### CMS içerik editörü
- Başlık, açıklama, içerik, URL/slug, kategori, etiket ve görsel alanlarını değerlendirme
- Siteye özgü alan eşleştirmesi ve profil saklama
- Genel, e-ticaret, kurumsal/hizmet, blog ve haber profilleri
- Odak ifade ve içerik tutarlılığı kontrolleri
- Başlık, meta açıklama ve slug önerileri
- Özet, anahtar kelime ve 5N1K yardımcıları
- Desteklenen form alanlarına öneri uygulama veya panoya kopyalama

Eklenti CMS adına kaydetme veya yayınlama işlemi yapmaz.

### Haber ve editoryal kontrol
Haber profili 5N1K desteği ve yayın etiği kontrol başlıkları sunar. Tarafsız anlatım, iddia/masumiyet karinesi, alıntı doğruluğu, kaynak doğrulama, kişisel veriler ve tarih bağlamı gibi konularda editöre hatırlatmalar gösterir. Bu kontroller insan editörün doğrulamasının yerine geçmez.

### Google araçları
Kullanıcı isterse Google PageSpeed Insights API üzerinden mobil veya masaüstü Lighthouse analizi başlatabilir. Sonuçlarda mevcutsa SEO, performans, erişilebilirlik ve en iyi uygulamalar kategorileri, temel metrikler ve iyileştirme fırsatları gösterilir. PageSpeed web aracı, Rich Results Test, Google arama ve Search Console bağlantıları da sağlanır.

## 🧰 Teknoloji kartları

| Teknoloji | Projedeki rolü |
|---|---|
| **JavaScript (Vanilla)** | İçerik analizi, DOM inceleme, öneri ve arayüz mantığı |
| **HTML5** | Eklenti popup arayüzü |
| **CSS3** | Popup ve sayfa içi panel stilleri |
| **Chrome Extensions Manifest V3** | Eklenti tanımı ve izin modeli |
| **Chrome Tabs API** | Aktif sekmeyi bulma ve mesajlaşma |
| **Chrome Scripting API** | Analiz paneli dosyalarını seçilen sekmeye ekleme |
| **Chrome Storage API** | Site tercihleri ve oturumluk API anahtarı |
| **Extension Service Worker** | PageSpeed istekleri ve Google araç bağlantıları |
| **Google PageSpeed Insights API** | İsteğe bağlı Lighthouse analizi |
| **DOM / Performance API** | Sayfa işaretlemesi ve yerel gezinme sinyalleri |

Projede ayrı bir backend sunucusu veya paket yöneticisi tabanlı build adımı tanımlı değildir. Eklenti kaynak JavaScript, HTML ve CSS dosyalarıyla çalışır.

## 📁 Proje yapısı

~~~
SEO-Atlas-Pro-4.0/
├── manifest.json              # Manifest V3, izinler, popup ve service worker
├── popup.html                 # Eklenti açılır penceresi
├── popup.css                  # Popup stilleri
├── popup.js                   # Mod seçimi, sekme kontrolü, API anahtarı
├── background.js              # PageSpeed API ve Google araç yönlendirmeleri
├── content.js                 # Sayfa içi panel ve CMS etkileşimi
├── engine.js                  # Yerel SEO ve editoryal analiz mantığı
├── editorial.js               # İçerik önerileri ve haber/editoryal yardımcıları
├── page-audit.js              # Teknik sayfa denetimleri
├── position.js                # Sürüklenebilir panel konum hesaplamaları
├── style.js                   # Sayfa içi panel stilleri
├── icon16.png                 # Eklenti simgesi
├── icon48.png                 # Eklenti simgesi
├── icon128.png                # Eklenti simgesi
├── SEO-Atlas-Pro-4.0.crx     # Paketlenmiş eklenti dosyası
├── KURULUM.txt                # Kurulum ve kullanım notları
├── GIZLILIK.txt               # Gizlilik ve veri akışı açıklaması
├── LICENSE                    # MIT lisansı
└── README.md
~~~

### Bileşenlerin sorumlulukları
- **popup.js:** Aktif sekmenin HTTP/HTTPS olup olmadığını kontrol eder; sayfaya önceden eklenmiş panelle mesajlaşır veya gerekli script dosyalarını yükler.
- **background.js:** Kullanıcı tarafından başlatılan herkese açık URL PageSpeed isteğini işler; Google araç bağlantılarını açar.
- **engine.js:** Türkçe odaklı metin normalizasyonu, konu sınıflandırma ve yerel içerik kontrollerini yürütür.
- **page-audit.js:** Sayfanın DOM ve erişilebilir tarayıcı sinyallerini inceleyerek teknik denetim maddeleri üretir.
- **editorial.js:** İçerik önerileri, haber ve editoryal yardımcı fonksiyonlarını sağlar.
- **content.js:** Sayfa üzerinde açılan panelin ve CMS editör etkileşimlerinin ana bileşenidir.
- **position.js / style.js:** Panelin konumlandırılması ve görünümünü yönetir.

## 🚀 Kurulum

### Gereksinimler
- Google Chrome veya Chromium tabanlı uyumlu bir tarayıcı
- Yerel kaynak kodundan yükleme için proje dosyalarına erişim
- PageSpeed entegrasyonu kullanılacaksa isteğe bağlı Google PageSpeed Insights API anahtarı

### Geliştirici modu ile yükleme
1. Repository'yi klonlayın:

   ~~~bash
   git clone https://github.com/ebubekirbastama/SEO-Atlas-Pro-4.0.git
   cd SEO-Atlas-Pro-4.0
   ~~~

2. Chrome'da chrome://extensions, Microsoft Edge'de edge://extensions adresini açın.
3. **Geliştirici modu** seçeneğini etkinleştirin.
4. **Paketlenmemiş öğe yükle** seçeneğine tıklayın.
5. manifest.json dosyasının bulunduğu SEO-Atlas-Pro-4.0 klasörünü seçin.
6. Eklenti listesinde SEO Atlas Pro'nun etkin olduğunu doğrulayın.

Kaynak dosyalarda değişiklik yaptıktan sonra uzantılar sayfasından eklentiyi yeniden yükleyin ve açık web sayfasını yenileyin.

### CRX dosyası
Repository'de SEO-Atlas-Pro-4.0.crx paket dosyası da bulunur. CRX yükleme yöntemi tarayıcı sürümüne ve kurum politikalarına göre değişebilir. Kaynak kodunu incelemek ve geliştirmek için paketlenmemiş yükleme yöntemi tercih edilir.

## ▶️ Kullanım

### Web sayfasını analiz etme
1. Analiz etmek istediğiniz yayımlanmış HTTP/HTTPS sayfasını açın.
2. Tarayıcı araç çubuğundan SEO Atlas Pro simgesine tıklayın.
3. **Web sayfasını analiz et** seçeneğini seçin.
4. Açılan panelde içerik ve teknik SEO sonuçlarını inceleyin.
5. Gerektiğinde raporu panoya kopyalayın veya metin dosyası olarak indirin.
6. Google sekmesinden PageSpeed veya diğer Google araçlarına geçin.

### CMS içerik editörü
1. CMS'de içerik düzenleme ekranını açın.
2. Eklenti simgesine tıklayıp **İçerik editörünü aç** seçeneğini kullanın.
3. Alanlar bölümünde başlık, açıklama, metin, URL, görsel ve diğer CMS alanlarının eşleşmesini kontrol edin.
4. Uygun içerik profilini seçin: genel, e-ticaret, kurumsal/hizmet, blog veya haber.
5. Önerileri inceleyin; desteklenen alanlara uygulayın veya özel editörlerde kopyalama yolunu kullanın.
6. Yayın öncesinde önerileri ve haber doğrulamalarını editör olarak kontrol edin.

### PageSpeed API anahtarı
1. Popup içindeki **PageSpeed API ayarları** bölümünü açın.
2. İsteğe bağlı Google API anahtarını girin.
3. **Oturum için kaydet / sil** düğmesini kullanın.
4. Anahtar yalnızca tarayıcının oturum depolamasında tutulur; boş bırakıp aynı düğmeye basarak silinebilir.

API anahtarı olmadan ücretsiz kota denenir. Kota ve erişim Google hizmetlerinin politikalarına bağlıdır.

## 🔍 Çalışma akışı

### Yerel sayfa/CMS analizi

~~~
Kullanıcı eklenti simgesine tıklar
              |
              v
       popup.html / popup.js
              |
              v
     Aktif HTTP/HTTPS sekmesi
              |
              v
   Var olan panelle mesajlaşma
       veya script enjeksiyonu
              |
              v
  engine.js + page-audit.js
  editorial.js + content.js
              |
              v
  Yerel DOM / CMS alan analizi
              |
              v
  Öneriler, denetimler ve rapor
              |
              v
     Kullanıcı inceler/kopyalar
~~~

### Google PageSpeed akışı

~~~
Kullanıcının açık analizi ve herkese açık URL'si
                     |
                     v
             background.js
                     |
                     v
       URL güvenlik/biçim kontrolleri
                     |
                     v
      Google PageSpeed Insights API
                     |
                     v
     Lighthouse kategorileri/metrikleri
                     |
                     v
          Panelde analiz sonuçları
~~~

## 🔐 Gizlilik ve veri akışı

Repository'deki GIZLILIK.txt ve Manifest V3 izinlerine göre:
- Yerel içerik analizi, kullanıcı eklentiyi açtığında seçili sekmede yapılır.
- CMS taslak metni ve form değerleri eklenti sunucusuna gönderilmez.
- Siteye özgü eşleştirme, profil ve panel konumu tarayıcı eklenti depolamasında tutulur.
- PageSpeed entegrasyonu isteğe bağlıdır. Kullanıcı başlatırsa herkese açık URL, cihaz stratejisi ve varsa API anahtarı Google'a gönderilir.
- PageSpeed isteğinde URL sorgu parametreleri ve fragment kabul edilmez; bilinen yönetim/özel yolları reddedilir.
- Site dosyası kontrolleri kullanıcı onayıyla, aynı kaynağa çerezsiz istek yapar.
- Manifest'te genel tüm-siteler erişimi yerine activeTab, scripting, storage ve Google API host izni tanımlıdır.

Gizlilik açıklaması kodun davranışına dair proje dokümantasyonudur; tarayıcı, Google hizmetleri ve gelecekte yapılacak kod değişiklikleri ayrıca değerlendirilmelidir.

## ⚠️ Teknik sınırlamalar

- Yerel SEO puanı bir Google sıralama puanı değildir; editoryal sezgisel kontrollerden oluşur.
- Sabit başlık/açıklama uzunlukları, kelime sayısı veya etiket sayısı Google sıralama garantisi değildir.
- Analiz, sayfanın tarayıcıda işlenmiş DOM'una dayanır; Googlebot'un gördüğü tüm yanıtı veya sunucu tarafı yapılandırmayı temsil etmez.
- Robots.txt ve sitemap kontrolleri standart konumları inceler; kesin indekslenme durumu, URL bazlı tüm robots kuralları ve sitemap keşfi garanti edilmez.
- X-Robots-Tag kontrolü çerezsiz HEAD yanıtına bağlıdır; bazı sunucular HEAD isteklerini farklı ele alabilir.
- HTTP yanıt kodu ve performans ölçümleri tarayıcının sağlayabildiği sinyallerle sınırlıdır; yerel gezinme ölçümleri Core Web Vitals yerine geçmez.
- CMS alan tanıma sezgiseldir. Özel editörler, kapalı Shadow DOM ve farklı kaynaklı iframe'ler manuel eşleştirme/kopyalama gerektirebilir.
- Eklenti özel tarayıcı sayfalarında, mağaza sayfalarında veya kısıtlı sekmelerde çalışmaz.
- Google PageSpeed API kotası, anahtar kısıtları, ağ erişimi ve analiz edilebilirlik Google'a bağlıdır.
- Search Console için Google hesabı ve ilgili mülke erişim gerekir.
- Eklenti CMS'de otomatik kaydetme veya yayınlama yapmaz; kullanıcı son kararı verir.

## 🔐 Güvenli kullanım

- Yalnızca erişim yetkiniz olan sayfaları ve CMS hesaplarını kullanın.
- PageSpeed için yalnızca herkese açık, yayımlanmış URL girin; özel içerik veya oturum bağlantısı kullanmayın.
- Google API anahtarını paylaşmayın, kaynak koda eklemeyin ve gereksiz yere kalıcı depolamayın.
- Eklentiyi yüklemeden önce manifest izinlerini ve kaynak kodunu inceleyin.
- SEO önerilerini uygulamadan önce içerik doğruluğunu, marka dilini ve yayın politikasını kontrol edin.
- Slug/URL değişikliklerinde mevcut bağlantıları korumak için uygun 301 yönlendirmesini planlayın.
- Haberlerde iddiaları kaynaklarına atfedin; alıntı, kişi bilgisi, tarih ve sayıları yayımlamadan önce doğrulayın.

## 🛠️ Modernizasyon önerileri

- Otomatik birim testleri: metin normalizasyonu, slug üretimi, konu sınıflandırma ve SEO kontrol kuralları.
- Playwright tabanlı Chrome/Edge entegrasyon testleri.
- Manifest ve izinler için CI doğrulaması; sürüm paketleme otomasyonu.
- Büyük content.js bileşenini panel, CMS adaptörleri ve raporlama modüllerine ayırma.
- CMS alan eşleştirmeleri için dışa/içe aktarılabilir profil formatı.
- API hata kodları, kota, zaman aşımı ve tekrar deneme davranışları için merkezi hata yönetimi.
- Google API anahtarı için alan adı/API kısıtlaması ve daha belirgin anahtar yaşam döngüsü açıklaması.
- Erişilebilirlik iyileştirmeleri: klavye ile panel kullanımı, odak yönetimi ve ekran okuyucu testleri.
- Analiz raporlarına tarih, sayfa URL'si, kullanılan profil ve ölçüm kaynağı bilgisi ekleme.
- Çok dilli arayüz ve dil algılama desteği.
- Güvenlik incelemesi ve izin değişiklikleri için sürüm kontrol listesi.

## 📄 Lisans

Bu proje [MIT License](LICENSE) ile yayımlanmıştır. Lisans koşulları için repository'deki LICENSE dosyasını inceleyin.

## 👤 Geliştirici

**Ebubekir Bastama**
- GitHub: [@ebubekirbastama](https://github.com/ebubekirbastama)
- Repository: [SEO-Atlas-Pro-4.0](https://github.com/ebubekirbastama/SEO-Atlas-Pro-4.0)

---

SEO Atlas Pro 4.0, editörlere ve site yöneticilerine yayın öncesi kontrol ve teknik inceleme desteği sunmak için geliştirilmiştir. Otomatik öneriler, uzman değerlendirmesi ve gerçek veri doğrulamasının yerine geçmez.
