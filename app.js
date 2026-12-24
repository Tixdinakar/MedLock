/* MedLock — kişisel ders arşivi. İçerik şifreli (AES-GCM); anahtar giriş şifresinden türetilir. */
(() => {
"use strict";

const NAME = "MedLock";
// Sürüm: büyük güncelleme +0.1 (1.1 → 1.2), küçük düzeltme +0.0.1 (1.1.1 → 1.1.2). Her arayüz değişikliğinde CHANGES'in başına kısa not ekle.
const VERSION = "2.8";
const CHANGES = [
  { v: "2.8", d: "2026-12-24", l: [
    "Çıkmışın aslı artık bütün sayfayı değil, yalnız o soruyu gösteriyor; istersen altındaki “Bütün sayfayı gör”",
    "Slayt kısa ya da yetersizse yanında “Notta oku”: konunun anlatıldığı not sayfasını testten çıkmadan açar",
    "Tekrar’da da çıkmış soruların aslına bakılabiliyor"] },
  { v: "2.7.1", d: "2026-12-23", l: ["Bilgisayarda kartlar klavyeyle: sağ ok Bildim, sol ok Bilemedim (kartı çevirmeden de geçer), Boşluk kartı çevirir"] },
  { v: "2.7", d: "2026-12-23", l: [
    "Yanlışları yeniden çözünce ya da yeni denemeye başlayınca ilk sonucun artık silinmiyor: oranlar, cevapların ve emin olmadıkların sonuç sayfasındaki “Diğer denemelerin” listesinde duruyor",
    "Senkron açıksa, daha önce bu yüzden kaybolan sonuçlar eski kayıtlarda aranıp geri getiriliyor",
    "Çıkmışlar’da “Tüm Dersler”: kurulun bütün çıkmışlarını karışık çözebilirsin"
  ] },
  { v: "2.6.5", d: "2026-12-23", l: [
    "Sınav puanlarında her dersin tek kutusu var: vize, final ve ortalama aynı yerde"
  ] },
  { v: "2.6.4", d: "2026-12-23", l: [
    "Tam ekranda Gemini’yi kapatınca üstte kalan gri şerit artık sayfayı kaydırınca da gidiyor, dokunman gerekmiyor"
  ] },
  { v: "2.6.3", d: "2026-12-23", l: [
    "“Çıkmışın aslı” artık o sorunun üstünde, okunacak boyda açılıyor ve soru sarıyla işaretli geliyor",
    "Testte yandan açılan slayt ve çıkmış penceresine büyüteç geldi (sürgüyle 4 kata kadar, çift dokununca da büyür)",
    "Test tam ekrandayken yan pencerenin kendi tam ekran düğmesi köşedeki düğmenin altında kalıyordu, düzeldi",
    "Tam ekranda yanda Gemini açıp kapatınca üstte kalan gri şerit ilk dokunuşta gidiyor"
  ] },
  { v: "2.6.2", d: "2026-12-23", l: [
    "Testte “Ara ver”e basınca çalışan Saat de duraklıyor, “Devam et” deyince o da kaldığı yerden sürüyor"
  ] },
  { v: "2.6.1", d: "2026-12-22", l: [
    "Çıkmış sorularında açıklamanın altı sadeleşti: aynı bilgi hem yazıda hem “Çıkmışın aslı” düğmesinde tekrarlanmıyor"
  ] },
  { v: "2.6", d: "2026-12-22", l: [
    "Hesap sorularının açıklaması artık paragraf değil: formül, yerine koyma ve sonuç alt alta, adım adım",
    "Yanlış yaptığında yalnız senin seçtiğin şıkka nereden varıldığı yazıyor (ör. “10 çıktıysa ikiye bölmeyi unutmuşsun”)"
  ] },
  { v: "2.5.9", d: "2026-12-22", l: [
    "Ana sayfadaki “Hazırlan” penceresinde Sınav Sabahı Notu, Formüller ve Vurgulu Yerler de var",
    "Test sonucundaki “Test nasıldı?” kutusuna “Gizle” düğmesi geldi. Gizlersen sonraki testlerde de kapalı gelir, “Göster” ile açarsın"
  ] },
  { v: "2.5.8", d: "2026-12-22", l: [
    "Telefonda testin üst satırı ekrana sığıyor; “Bitir” düğmesi artık ekranın dışında kalmıyor",
    "Vurgulu Yerler'in içindekiler sayfalarında her konunun sayfa aralığı yazıyor. Konuya dokununca o sayfaya gidiyorsun, “Listeye dön” ile geri geliyorsun",
    "Ders sayfasındaki düğmelerde hangi not olduğu yazıyor: El notu, Sınav notu, Pratik notu ya da kimin notu olduğu",
    "Arama: kart sonuçları düzgün açılıyor, tek başına Yunan harfi de (σ, τ, ω) aranabiliyor",
    "Test açıklamaları şıkkı harfiyle değil kendisiyle anlatıyor; Tekrar'da şıkların yeri değişince de doğru kalıyor"
  ] },
  { v: "2.5.7", d: "2026-12-22", l: [
    "Slayt, not ya da özeti nereden açarsan aç kaldığın sayfadan devam ediyor; sonuna geldiysen baştan başlıyor. Altta çıkan “Başa dön” ile ilk sayfaya geçebilirsin",
    "Bir sorudan ya da aramadan slayta bakmak kaldığın yeri değiştirmiyor"
  ] },
  { v: "2.5.6", d: "2026-12-22", l: [
    "Slayt okurken yanda Gemini (ya da bölünmüş ekranda başka uygulama) açılıp kapanınca sayfa artık kaymıyor, okuduğun yerde kalıyor",
    "Tam ekranda başka uygulamaya geçip dönünce ya da alttaki çubuk çıkınca slayt birkaç sayfa atlamıyor"
  ] },
  { v: "2.5.5", d: "2026-12-22", l: [
    "İşlem alanı yazmayı bırakmasın diye çizim kısmı yenilendi (test ve tekrar): alana dokununca sayfa kaymamalı, çizgi yarıda kesilmemeli",
    "Testte de kalemin yan tuşuna basılı yaklaşınca siliyor (eskiden yalnız tekrarda çalışıyordu)"
  ] },
  { v: "2.5.4", d: "2026-12-21", l: [
    "Senkron hata verirse artık nedenini de yazıyor (\"GitHub 403\" yerine GitHub'ın açıklaması)",
    "GitHub çok sık eşitleme yüzünden geçici olarak sınırlarsa uygulama bekleyip kendisi yeniden deniyor; eşitleme de biraz daha seyrek yapılıyor"
  ] },
  { v: "2.5.3", d: "2026-12-21", l: [
    "Slayttan ya da testten geri dönünce liste artık en tepeye atmıyor, kaldığın yerde açılıyor",
    "Test sonucunda slayt paneli tam ekran yapılınca artık testten çıkmıyor: panel yerinde büyüyor, geri tuşu yalnız tam ekrandan çıkarıyor"
  ] },
  { v: "2.5.2", d: "2026-12-19", l: [
    "Ders sayfasında her konunun altında \"İndir\" düğmesi: slaytı açmadan doğrudan cihaza indirebilirsin",
    "Not: Bu düğme Efe'nin isteğiyle geldi. Slayta girip indirip çıkmak ona çok zahmetli gelmiş. Efe, hayırlı olsun; bir dahaki istekte slaytları da sen okursun artık."
  ] },
  { v: "2.5.1", d: "2026-12-18", l: [
    "Hazır denemeler (ör. Biyofizik vurgu denemesi) soru bankasında ve karmada ikinci kez çıkmıyor"
  ] },
  { v: "2.5", d: "2026-12-18", l: [
    "Telefonun ana ekranı için Claude widget’ı: serin ve bugün çalışıp çalışmadığın kendiliğinden görünür",
    "Ayarlar › Profil’de “Adresi kopyala”: widget’ın okuyacağı adres (içinde yalnız seri ve bugünkü soru/dakika sayısı var)"
  ] },
  { v: "2.4.2", d: "2026-12-16", l: [
    "Tam ekranda sağ üst köşede, çıkış düğmesinin yanında yakınlaştırma düğmesi var"
  ] },
  { v: "2.4.1", d: "2026-12-16", l: [
    "Slaytta büyüteç artık sürgü açıyor: yakınlaştırmayı 1× ile 3× arasında istediğin kadar ayarlayabilirsin (eskiden tek dokunuşta 1,6× oluyordu)",
    "Sayfaya çift dokununca son seçtiğin yakınlaştırmaya geçer, bir daha çift dokununca normale döner"
  ] },
  { v: "2.4", d: "2026-12-15", l: [
    "Plan: haftanın günlerine çalışacağın konuları ekle (Diğer › Plan). Bugünün planı ana sayfadaki Bugün kartında görünür",
    "Desteyi \"Okudum\" diye işaretleyince ya da o gün o konudan en az 5 soru çözünce plandaki konu kendiliğinden bitmiş sayılır; istersen elle de işaretlersin",
    "Her profilin planı kendine ait, senkronla kendi cihazlarına gider. Geçen haftanın planını tek dokunuşla kopyalayabilirsin"
  ] },
  { v: "2.3.5", d: "2026-12-14", l: [
    "Slayt açılınca üstte çıkan \"Okumadan önce 5 soru?\" kutusu kaldırıldı"
  ] },
  { v: "2.3.4", d: "2026-12-14", l: [
    "Tam ekranda slaytlar ekranı dolduruyor (bilgisayarda ve geniş ekranda küçük kalıyordu)"
  ] },
  { v: "2.3.3", d: "2026-12-14", l: [
    "İşlem alanında silmek için kalemin yan tuşuna ekrana değmeden önce bas, basılı tutarak çiz"
  ] },
  { v: "2.3.2", d: "2026-12-14", l: [
    "Kalemin yan tuşuyla silme tabletinde çalışacak biçimde düzeltildi"
  ] },
  { v: "2.3.1", d: "2026-12-14", l: [
    "Tekrarda alttaki düğmelerin çevresindeki koyu alan kalktı",
    "İşlem alanında kalemin yan tuşuna basılı tutarak silebilirsin (tekrarda ve testte)"
  ] },
  { v: "2.3", d: "2026-12-14", l: [
    "Kurul 2 için her dersin tekrar özeti ders sayfasının en üstünde; her konunun kısa tekrar özeti konu kartında (Özet). Uzun konu anlatımlarının adı artık \"Not\"",
    "Kurul 2 sorularının açıklamaları yeniden yazıldı: doğru cevabın nedeni, hesaplarda adım adım çözüm; fazla ayrıntıcı ve kopya sorular ayıklandı",
    "Karma, kurul provası, soru bankası ve deste testinde aynı bilgiyi soran iki soru aynı denemeye birlikte gelmiyor",
    "Tekrar ekranı yenilendi: tam ekran, şık başına ? ve ✕ (şıkkın içinde), Bilmiyorum, Sona at ve Sonraki hep sağ altta aynı yerde, işlem alanı",
    "Yazı boyutu ayarı (A− / A+): tekrarda ve testte, her cihaz kendi ayarını hatırlar",
    "✕ ile elediğin şık artık işaretlenemiyor; altıncı ve sonraki öncüllerde \"undefined\" yazması düzeldi",
    "Çıkmışın aslı doğru dersin PDF'ini açıyor ve sorunun sayfadaki yerini yazıyor (ör. Zeynep Akbulut, 1. soru)",
    "Tıbbi Biyoloji'ye DNA izolasyonu pratiği: slaytlar, kartlar, sorular ve çıkmışlar",
  ] },
  { v: "2.2", d: "2026-12-09", l: [
    "Tekrar yaparken geçen süre artık Saat'te sayılıyor (önceden 0 yazıyordu)",
    "Bir şıkka ? koyduğunda soru da \"kısmen emin değilim\" sayılıyor: sorunun ? düğmesi yarım sarı olur, optikte numara sarı çerçeveli çıkar, \"Emin değilim\" süzgecine girer ve doğru yapsan da ertesi gün tekrar gelir",
  ] },
  { v: "2.1.3", d: "2026-12-07", l: [
    "Kurul 2 provası sorularını derslere gerçek sınavdaki gibi dağıtıyor: Biyokimya 31, Biyoloji 22, Biyofizik 14, Davranış 12, Biyoistatistik 12, Anatomi 9",
    "Kurul 2 çıkmışları eklendi: Biyokimya, Biyoloji, Biyofizik ve Davranış için çözülebilir çıkmış testleri",
  ] },
  { v: "2.1.2", d: "2026-12-01", l: [
    "Şıkların yanındaki ? ve ✕ kutuları büyüdü, parmakla rahat basılıyor",
  ] },
  { v: "2.1.1", d: "2026-12-01", l: [
    "Şıklar eski boyutuna döndü; yanlarındaki ? ve ✕ kutuları küçüldü",
  ] },
  { v: "2.1", d: "2026-12-01", l: [
    "Her şıkkın yanında iki küçük kutu: ? ile \"bu şıktan emin değilim\" diye işaretle (sarı), ✕ ile şıkkı ele (üstü çizilir). Tekrar dokununca kalkar; cevabını etkilemez",
  ] },
  { v: "2.0", d: "2026-11-27", l: [
    "Soru çözerken Ara ver: üstteki düğmeyle süre durur, soru gizlenir; Devam et ile kaldığın yerden sürer. Arada geçen süre çalışma süresine sayılmaz",
    "Ders sayfası sadeleşti: her konu tek kart; slayt, not, kart ve sorular kartın altındaki düğmelerde. Üstte tek satır \"Bütün konulardan soru çöz\"; arama ve süzgeçler sağ üstteki büyüteçte",
    "Kurul sayfası sadeleşti: uzun test listesi kalktı (testler ders sayfalarında ve soru bankasında); her derste konu ve soru sayısı, okuduğun konulara göre çubuk; İndir düğmesi Kurul provası'nın yanında",
    "Kütüphane'de kurullar sırayla (I, II, III, IV), ortak dersler en altta; her kartta konu ve soru sayısı",
    "Ana sayfa sadeleşti: Karma, Çıkmışlar ve Latince tek satırda; son eklenenler, senkron ve ana ekrana ekle kartları kalktı (Ayarlar'da duruyor); sınav satırında tek Hazırlan düğmesi",
    "Diğer menüsünden Çıkmışlar ve Anatomi Latincesi kalktı (ana sayfada ve Kütüphane'de duruyor)"
  ] },
  { v: "1.9", d: "2026-11-27", l: [
    "Dosya ekle: Kütüphane'de ve ders sayfasında sağ üstteki + ile slayt, not, özet ya da çıkmış gönderebilirsin. Dosya şifrelenip gider; Claude işleyince (sayfalar, kartlar, hoca vurguları) kütüphanede görünür. Bir kez Ayarlar › Dosya ekleme'den anahtar girilmeli; bekleyen dosyalar da orada görünür"
  ] },
  { v: "1.8", d: "2026-11-27", l: [
    "Slayt ve notlara not ekleyebilirsin: sayfanın altındaki “Not ekle” ile açıklayıcı not yaz; “Arkadaşım da görsün” işaretliyse senkronla arkadaşına da gider. Notlar sayfanın altında başlığıyla durur, dokununca açılıp kapanır; destenin sonunda bütün notların listesi var",
    "Bilgisayarda ok tuşlarıyla sayfa atlama: ← → (slaytta ↑ ↓ da), Page Up/Down, Home/End"
  ] },
  { v: "1.7.1", d: "2026-11-26", l: [
    "Hoca derste bir konu için “bunu sormam” dediyse slaytın altında artık “Hoca: sormam dedi” diye görünür (ses kaydı olan derslerde); o konudan soru da yazılmaz"
  ] },
  { v: "1.7", d: "2026-11-24", l: [
    "Soru bankası, karma ve deste testlerinde çözdüğün denemeler artık kaybolmuyor: soru bankasında o konunun altında, Karma deneme sayfasında hepsi “Son denemelerin” olarak durur; sonucu açıp yanlışlarına bakabilir, yarım kalanlara devam edebilirsin. Sen ✕ ile kaldırana kadar silinmez",
    "Karma deneme ve İlerleme'de konular slayt destesine göre gruplandı: aynı dersin (ör. Redoks) konuları tek başlık altında; başlığa dokununca o dersin bütün konuları seçilir",
    "I, II, III öncülleri olan sorularda öncüller artık alt alta liste hâlinde",
    "Tepkime soruları molekül yapılarıyla (glutamat, pirüvat, glukoz…)"
  ] },
  { v: "1.6.2", d: "2026-11-24", l: [
    "Tekrar sayfasında her dersin yanında “Tekrardan çıkar”: o dersin soruları ve kartları tekrara gelmez, kayıtların silinmez; sayfanın altından istediğin zaman geri alırsın",
    "Sınavı geçmiş dersler (Kanser ve Kök Hücre) artık Tekrar sayfasındaki sayılarda ve ders listesinde de görünmüyor"
  ] },
  { v: "1.6.1", d: "2026-11-24", l: [
    "Tam ekranda okurken başka uygulamaya bakıp dönünce not ya da slayt artık başa dönmüyor; kaldığın sayfada açılıyor",
    "Tam ekrandaysan tam ekran da geri geliyor (ekrana ilk dokunuşunda); kendin tam ekrandan çıkınca da sayfan yerinde kalıyor"
  ] },
  { v: "1.6", d: "2026-11-19", l: [
    "Ders sayfasının başında Soru bankası: aynı konunun ayrı testlere dağılmış bütün soruları tek yerde, konu konu",
    "Konuya dokun: kaç soru, yeni sorular ya da yanlışların, çalışma ya da sınav biçimi seç ve başla; her konuda kaç soru çözdüğün görünür",
    "Denemeler ve derleme “Hazır testler” başlığında toplu duruyor; konu başlığındaki “N soru” da soru bankasını açar",
  ] },
  { v: "1.5.5", d: "2026-11-16", l: [
    "Vizesi geçen Kanser ve Kök Hücre'nin soruları ve kartları tekrara gelmiyor; finaline iki hafta kala yeniden gelir, final geçince hiç gelmez",
  ] },
  { v: "1.5.4", d: "2026-11-16", l: [
    "Ana sayfada puanı sorulan sınavı geçsen de puanını sonra İlerleme › Sınav puanların bölümünden yazabilirsin",
  ] },
  { v: "1.5.3", d: "2026-11-15", l: [
    "Kurul dışı derslerde (ATA, Türk Dili, Ekoloji, Kanser ve Kök Hücre) vize puanını yazınca, ortalama 50 için finalde en az kaç alman gerektiği yazar; final yaklaşınca ana sayfadaki sınav satırında da görünür",
    "ATA ve Türk Dili vizeleri için de puan sorulur",
  ] },
  { v: "1.5.2", d: "2026-11-15", l: [
    "Tekrar sayfasında artık kart tekrarı da görünüyor; soru tekrarından ayrı kendi sayacı ve “Kart tekrarına başla” düğmesi var",
  ] },
  { v: "1.5.1", d: "2026-11-15", l: [
    "Ders sayfasında “çıkmışta N soru” ve “hoca N yer vurguladı” etiketlerine dokununca hangi slaytlar olduğu listelenir; dokunduğun sayfa açılır, hepsi işaretli gelir",
  ] },
  { v: "1.5", d: "2026-11-15", l: [
    "Yeni: Kartlar (Diğer menüsünde). Kurul 2'nin bütün slayt destelerinden hazır kartlar: 19 deste, 273 kart",
    "Üç çalışma biçimi: çevir ve kendini puanla, yazarak cevapla, boşluk doldur; arada istediğin an geçebilirsin",
    "Arka yüzde kısa cevap, kartın geldiği slayta giden düğme ve hoca o yeri derste vurguladıysa işaret",
    "Kendi destelerini yaz: deste açarken gizli (yalnız sen) ya da açık (Efe de görür) seç; sonra değiştirebilirsin",
    "Kart tekrarı soru tekrarından ayrı: Bilemedim yarın, Zorlandım kısa, Bildim uzun aralıkla yeniden gelir",
  ] },
  { v: "1.4", d: "2026-11-13", l: [
    "Çalışma süresi kendiliğinden sayılıyor: slayt, not, özet, test ve tekrar açıkken geçen süre derse eklenir (Saat açık değilse). Uzun süre dokunmazsan sayım durur",
    "Saat açık unutulursa: 45 dakika dokunulmayınca sayım durur, uygulamaya dönünce “Bu sürede çalıştın mı?” diye sorar",
    "Süreyi düzelt: Saat ekranında Bugün’ün yanındaki “Düzelt”e ya da haftanın bir gününe dokun, derslere gerçek dakikayı yaz; Düello’ya da öyle geçer",
  ] },
  { v: "1.3.4", d: "2026-11-13", l: [
    "Profil seçme ekranındayken geri tuşuna basınca ya da eşitleme bitince çıkan hata düzeldi",
    "Telefonda slayt düğmeleri başlığın altında kendi satırında; uzun başlıklar artık kesilmiyor",
  ] },
  { v: "1.3.3", d: "2026-11-13", l: [
    "Ana sayfada kurul kartı ile Karma, Çıkmışlar ve Latince kutuları hep en üstte",
    "Slayt ve notlarda üstte “Cihaza indir” düğmesi: belge PDF olarak İndirilenler klasörüne iner",
    "Tam ekran düğmesi slaytta üst çubuğa, yakınlaştırmanın yanına taşındı",
    "Düello’da Eşitle’ye basınca uygulamanın donması düzeldi; internet takılırsa 20 saniyede vazgeçip söyler",
  ] },
  { v: "1.3.2", d: "2026-11-08", l: [
    "Testte işlem alanı: kalemle yaz, parmakla sayfayı kaydır; silgi, geri al, temizle. Hesaplı sorularda kendiliğinden açık, diğerlerinde “İşlem alanı”na dokun",
    "Sonuçtaki “Bakman gereken slaytlar”: bir numaraya dokununca o destenin bütün işaretli sayfaları vurgulu açılır; üstteki ‹ › ile aralarında geçersin",
  ] },
  { v: "1.3.1", d: "2026-11-08", l: [
    "Hocanın derste vurguladığı ya da \"soru olarak geldi\" dediği yerler slaytın altında işaretli; slaytın sonunda listesi, ders sayfasında sayısı var (ses kaydı olan derslerde)",
    "Kurul sayfasında \"Çevrimdışı indir\"; sınava 1 hafta kala ana sayfadaki sınav satırında da çıkıyor, indirilmişse \"İndirildi\" yazıyor",
  ] },
  { v: "1.3", d: "2026-11-08", l: [
    "Testte “?” düğmesi: emin olmadığın soruyu işaretle; optik formda sarı görünür, doğru bilsen de ertesi gün tekrar sorulur",
    "Test içinde “Boş” ve “Emin değilim” süzgeci; bitirirken “Boşlara dön” ve “Emin olmadıklarıma dön”",
    "Optik form sol kenarda, ortada küçük bir sekme; artık Sonraki düğmesini örtmüyor. İçindeki “Yana sabitle” ile solda ya da sağda sütun olur, soru kalan alana sığar",
    "Slayt ve testte tam ekran düğmesi: üst ve alt çubuklar gizlenir; sağ üstteki düğmeyle ya da geri tuşuyla çıkılır",
    "Test bitince “Test nasıldı?”: zorluk ve sorular hakkında kısa yorum; hata bildirimleriyle birlikte Ayarlar’dan kopyalanır",
  ] },
  { v: "1.2.2", d: "2026-11-08", l: [
    "Sayfayı aşağı çekince alttaki çubuğun kaybolması düzeldi",
  ] },
  { v: "1.2.1", d: "2026-11-08", l: [
    "Seçmeli ve ortak derslerin (ATA, Türk Dili) sınav uyarısı ana sayfada 5 gün önceden çıkar (önceden 3 hafta)",
    "Ekoloji vizesi (27 Kasım) ve ATA 151 · Türk Dili finali (30 Aralık) eklendi",
  ] },
  { v: "1.2", d: "2026-11-08", l: [
    "Ana sayfada “Bugün” kartı: yaklaşan sınav, bekleyen tekrar, yarım kalan bütün testlerin ve okumaların, sıradaki ders",
    "Alttaki çubukta “Diğer”: İlerleme, Saat, Düello, Karma, Çıkmışlar, Latince ve Ayarlar buradan açılır",
    "Saat: kronometre ve çalışma turu (Pomodoro 25/5, 50/10, Serbest). Ekran kararmaz, aşama değişince telefon titrer, ses çıkmaz; süre derse göre kaydedilir",
    "Düello: Efe’yle bugün kim ne kadar çalıştı, kaç soru çözdü; ortak seri ve haftalık ortak hedef",
    "Ders sayfası konulara göre: her slaytın notu, özeti ve testleri bir arada, “çıkmışta N soru” etiketiyle; ders içinde arama. Slaytın sonunda “Okudum” ve “Bu desteden 10 soru”",
    "Karma deneme tek ekranda ve kurul seçerek; kurul provası: gerçek sınav gibi 100 soru, 100 dakika, ders saatine göre dağılım",
    "Tekrar: yaklaşan sınavın soruları önce gelir, sınavdan önceki 3 gün öğrendiklerin bir kez daha sorulur, şıkların yeri karışır, “Tahmin ettim” düğmesi; yanlışta soru en başa dönmez",
    "İlerleme yalnız ilk denemeyi sayar (cevabını az önce gördüğün soru başarını şişirmez) ve kurula göre ayrılır; aynı konunun farklı adları tek konu oldu; günlük soru sayısı artık doğru; seri haftada 1 gün arayla bozulmaz",
    "Arama ekli kelimeleri de bulur (kültürünün → kültür), sonuçlar desteye göre toplu",
    "Sınav geçince puanın bir kez sorulur; test sonucunda zayıf konunun yanında “özetten oku”; çıkmışlarda “Çıkmışın aslı” o sayfayı açar, yan taranmış sayfalar düzeldi",
  ] },
  { v: "1.1.9", d: "2026-11-08", l: [
    "Yatay tablette ve bilgisayarda test ekranı genişledi, soru ve şıklar büyüdü",
  ] },
  { v: "1.1.8", d: "2026-11-08", l: [
    "Slayt ve notlarda yakınlaştırma: büyüteç düğmesi ya da sayfaya çift dokunma (1× → 1,6× → 2,2×); özetler telefonda okunur",
    "Telefonda üstteki yol sığmayınca yarım kesilmiyor, baştaki parça gizleniyor",
    "Yeni profilde bütün sürüm geçmişi değil yalnız son sürüm notu çıkıyor",
    "Tekrar ve İlerleme'de ders adı iki kez yazılmıyor",
  ] },
  { v: "1.1.7", d: "2026-11-08", l: [
    "Net kaldırıldı (sınavlarda yanlış doğruyu götürmüyor): sonuçlarda doğru sayısı ve yüzde var",
    "İlerleme › Kurul sınavı ile karşılaştır: artık kuruldan aldığın puanı (100 üzerinden) yazıyorsun",
  ] },
  { v: "1.1.6", d: "2026-11-08", l: [
    "Ana sayfada yaklaşan sınav uyarısı: kaç gün kaldığı, özete, denemeye ve derse tek dokunuş (ilki Kanser ve Kök Hücre vizesi, 13 Kasım Cuma)",
    "Kanser ve Kök Hücre denemesinde açıklamalardaki kaynak satırı iki kez yazıyordu; düzeldi",
  ] },
  { v: "1.1.5", d: "2026-11-07", l: [
    "Ortak Dersler’e Kanser ve Kök Hücre eklendi: vize özeti ve 100 soruluk vize denemesi",
  ] },
  { v: "1.1.4", d: "2026-11-07", l: [
    "Telefonun geri tuşu önce açık pencereyi ya da testteki slayt panelini kapatıyor, testten çıkmıyor",
    "Alt sekmelere ya da yoldaki Kurul/Ders düğmesine basınca geçmiş uzamıyor; geri tuşu geldiğin yolu yukarı doğru izliyor",
    "Sol üstteki ok, yoldan yukarı çıktıktan sonra seni slayta geri indirmiyor; bir üst ekrana çıkıyor",
  ] },
  { v: "1.1.3", d: "2026-11-07", l: [
    "Telefonda sayfa sayacı, işaret ve döndürme artık ekranın üstündeki slayta uygulanıyor (önceden bir iki sonrakine gidiyordu)",
    "Sayfa numarasına dokunup sayfaya giderken çıkan hata düzeldi",
    "Geri düğmesi bazen uygulamadan çıkabiliyordu; düzeldi",
    "Tıbbi Biyoloji Kurul 1 çıkmışında bir sorunun eksik E şıkkı eklendi",
    "“Kurulu indir” artık aramayı ve Anatomi Latincesi’ni de internetsiz kullanıma alıyor",
    "Eski sürüm dosyaları cihazda birikmiyor; net ve MB değerleri virgülle yazılıyor",
  ] },
  { v: "1.1.2", d: "2026-11-07", l: ["Üstteki yol (Tıp › Kurul › Ders) düğmeleri büyüdü, dokunması kolay", "Slaytı kaydırdıktan hemen sonra yol düğmesine basınca slayta geri dönme hatası düzeldi", "Sürüm numarası ve bu yenilik notu"] },
  { v: "1.1.1", d: "2026-11-07", l: ["Alttaki çubuk slayt, test ve tekrarda da görünüyor"] },
  { v: "1.1", d: "2026-11-07", l: [
    "Çıkmışlar sayfası: her derste çözülebilir test ve orijinal PDF yan yana, ilerleme ve netinle",
    "Üstteki yol dokunulabilir; testten ya da slayttan tek dokunuşla kurula veya derse dönersin",
    "Testte tek başlık, altta sabit “Başla · N soru”; karma denemede de",
    "Optik formda başka sorunun satırına dokunmak önce o soruya götürür",
    "Sorularda “Hata bildir”; Ayarlar › Hata bildirimleri’nden kopyalanır",
    "İnternet yokken anında açılış",
    "Tırnaklı arama: \"sodyum pompası\" yalnız yan yana geçenleri bulur",
    "Ana sayfa sadeleşti; Psikoloji artık Davranış Bilimleri; Drive videoları; final döneminde öğrenilmiş sorular yeniden gelir",
  ] },
  { v: "1.0", l: ["İlk sürüm: kütüphane, slaytlar, testler ve “Slayta git”, tekrar listesi, arama, Anatomi Latincesi, cihazlar arası senkron"] },
];
const vcmp = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
const APPV = "81d7379688";                            // arayüz sürümü; tools/medlock.py stamp yazar
const INT = [1, 3, 7, 14, 30];             // Leitner aralıkları (gün)
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const strip = s => String(s || "").replace(/<\/?[a-z!][^>]*>/gi, " ").replace(/\s+/g, " ").trim();
// 2.6: hesap sorusunun açıklamasındaki şıkka özel tuzaklardan (.ct) yalnız işaretlenen yanlış şıkkınki kalır (motordaki exE'nin aynısı; o = sorunun asıl şık sırası)
const exE = (e, o, ok) => { let n = 0; return String(e || "").replace(/<span class="ct" data-o="(\d)">[\s\S]*?<\/span>/g, (m, i) => ok ? "" : o == null || o < 0 ? (n++ ? "" : m) : +i === +o ? m : ""); };
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};

/* ---------- icons ---------- */
const ICONS = {
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  unfull: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  lib: '<path d="M5 4h4v16H5z"/><path d="M11 4h4v16h-4z"/><path d="m17 5.2 2.6-.7 2.4 15-2.6.7z"/>',
  rep: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  set: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  slide: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
  test: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="m8 9 1.6 1.6L12.5 7.7M8 15.5h8M14.5 10H16"/>',
  note: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5M9 12h7M9 15.5h7"/>',
  ozet: '<path d="M5 5h14M5 9.5h14M5 14h9M5 18.5h6"/>',
  star: '<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>',
  cards: '<rect x="3.5" y="7" width="13" height="13" rx="2"/><path d="M8 4h10.5a2 2 0 0 1 2 2v10.5"/>',
  audio: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
  q: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6v.5M12 16.8v.2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  dl: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
  shuffle: '<path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.4 0 2.4-1.2 3.3-2.8M13.2 9.8C14.1 8.2 15.1 7 16.5 7H20"/><path d="m17.5 4.5 2.5 2.5-2.5 2.5M17.5 14.5l2.5 2.5-2.5 2.5"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  mix: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  rot: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9"/><path d="M19.5 4v5h-5"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"/>',
  lex: '<path d="M5 4.5h10.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h10.5M9 8h6M9 11h4"/>',
  bm: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  bmf: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="currentColor"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
  flag: '<path d="M5.5 21V4.5"/><path d="M5.5 5h11l-2 4 2 4h-11"/>',
  more: '<circle cx="5.5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18.5" cy="12" r="1.5"/>',
  clock: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 2.6M9.5 3h5M12 3v2.5"/>',
  duel: '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19.5c.5-3.5 2.6-5.5 5-5.5s4.5 2 5 5.5M13.5 15.2c.9-.8 1.9-1.2 3-1.2 2.1 0 3.7 1.6 4 4.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.2 2.2-5 3.4-7.6.4 1.6 1.4 2.6 2.4 3 .2-3 1.4-5.4 3.6-7.3-.2 3 .9 4.6 2 6.4.8 1.3 1.6 2.6 1.6 4.6C19 18.6 15.6 21 12 21z"/>',
  today: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
};
const icon = (n, cls) => '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || "") + "</svg>";

const KIND = {
  slayt: { l: "Slayt", ic: "slide", c: "#2b5bd7" },
  not: { l: "Not", ic: "note", c: "#1f8a7a" },
  ozet: { l: "Özet", ic: "ozet", c: "#7a4fd0" },
  test: { l: "Test", ic: "test", c: "#e2691f" },
  kart: { l: "Kart", ic: "cards", c: "#c0398a" },
  cikmis: { l: "Çıkmış", ic: "star", c: "#b8861b" },
  soru: { l: "Soru", ic: "q", c: "#c23b2e" },
  ses: { l: "Ses", ic: "audio", c: "#5c6b8a" },
  video: { l: "Video", ic: "play", c: "#d23b5a" },
};
const notAdi = it => /El Notu$/.test(it.t) ? "El notu" : /Sınavda Çıkacaklar/.test(it.t) ? "Sınav notu" : /Pratik — Sınav Notu$/.test(it.t) ? "Pratik notu" : it.k === "not" && it.u ? it.u.split(" ")[0] + " · not" : "";
const KORDER = ["slayt", "not", "ozet", "test", "kart", "video", "cikmis", "soru", "ses"];
const CCOL = {
  "Biyokimya": "#e0672a", "Tıbbi Biyoloji ve Genetik": "#2c9a5a", "Biyofizik": "#3567e0", "Tıp Tarihi": "#b88a22",
  "Biyoistatistik": "#8656d8", "Davranış Bilimleri": "#d2478c", "Psikoloji": "#d2478c", "ATA 151 · Türk Dili I": "#1d98ae",
};
function ccol(c) {
  if (CCOL[c]) return CCOL[c];
  let h = 0; for (const ch of c) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return "hsl(" + (h % 360) + " 58% 48%)";
}

/* ---------- text helpers ---------- */
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MSHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const pad = n => String(n).padStart(2, "0");
const isoDay = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => isoDay(new Date());
const addDays = (iso, n) => { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return isoDay(d); };
const dayDiff = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
function fdate(iso, withYear) {
  if (!iso) return "";
  const d = new Date(iso.length <= 10 ? iso + "T12:00" : iso);
  return d.getDate() + " " + MSHORT[d.getMonth()] + (withYear ? " " + d.getFullYear() : "");
}
const fmtMB = b => (b / 1048576).toFixed(b > 104857600 ? 0 : 1).replace(".", ",") + " MB";
const FOLD = new Map();
function foldChar(ch) {
  let f = FOLD.get(ch);
  if (f === undefined) {
    f = ch.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
    f = f.length === 1 ? f : f.length === 0 ? " " : f[0];
    FOLD.set(ch, f);
  }
  return f;
}
function fold(s) { let o = ""; for (let i = 0; i < s.length; i++) o += foldChar(s[i]); return o; }
const slug = s => fold(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Konu adı karşılaştırması: aynı konu testlerde farklı yazılmış olabilir ("Asitler ve Bazlar" / "Asitler – Bazlar", "Biyolojik oksidasyon")
const tnorm = t => fold(String(t || "")).replace(/[^a-z0-9°]+/g, " ").replace(/(^| )(ve|ile)(?= |$)/g, " ").replace(/\s+/g, " ").trim();
const fmtDur = s => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + " sa " + m + " dk" : m + " dk"; };
const weekStart = iso => { const d = new Date(iso + "T12:00"); return addDays(iso, -((d.getDay() + 6) % 7)); };   // haftanın pazartesisi
const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- crypto & data ---------- */
let KEY = null;
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64e = u => { let s = ""; u.forEach(b => s += String.fromCharCode(b)); return btoa(s); };
const importDek = raw => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);

async function unlockSaved() {
  const s = LS.get("ml.k");
  if (!s) return false;
  try { KEY = await importDek(b64d(s)); return true; } catch (e) { return false; }
}
async function login(pw) {
  const K = await (await fetch("k.json", { cache: "no-store" })).json();
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  for (const e of K.keys) {
    const kek = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64d(e.salt), iterations: e.it, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    const w = b64d(e.w);
    try {
      const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: w.slice(0, 12) }, kek, w.slice(12)));
      KEY = await importDek(raw);
      LS.set("ml.k", b64e(raw));
      return true;
    } catch (err) { /* sonraki anahtar */ }
  }
  return false;
}
async function decrypt(buf) {
  const u = new Uint8Array(buf);
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, KEY, u.slice(12)));
}
async function fetchBlob(path, v) {
  const r = await fetch(path + (v ? "?v=" + v : ""));
  if (!r.ok) throw new Error("HTTP " + r.status + " " + path);
  return decrypt(await r.arrayBuffer());
}
let fflateP = null;
function loadFflate() {
  if (!fflateP) fflateP = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js";
    s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  return fflateP;
}
async function gunzip(u8) {
  if ("DecompressionStream" in window) {
    const st = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  await loadFflate();
  return window.fflate.gunzipSync(u8);
}
async function fetchJSON(path, v) { return JSON.parse(new TextDecoder().decode(await gunzip(await fetchBlob(path, v)))); }

/* ---------- state ---------- */
const S = { cat: null, byId: {}, ver: null, tests: {}, texts: {}, index: null, cur: null, cleanup: [], filters: {}, nav: 0 };
function setCatalog(cat) {
  S.cat = cat; S.byId = {};
  cat.items.forEach(it => { S.byId[it.id] = it; });
  cat.items.sort((a, b) => (b.d || "").localeCompare(a.d || ""));
}
// v.json ağdan beklenmez: bu cihazdaki son sürümle hemen açılır, yenisi arka planda denetlenir (checkUpdate)
async function fetchV(ms) {
  const ac = "AbortController" in window ? new AbortController() : null;
  const t = setTimeout(() => ac && ac.abort(), ms || 5000);
  try { const r = await fetch("v.json", { cache: "no-store", signal: ac && ac.signal }); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); }
  finally { clearTimeout(t); }
}
async function loadCatalog() {
  const cached = LS.get("ml.v", null);
  if (cached) {
    try { S.ver = cached; setCatalog(await fetchJSON("d/c", cached.c)); return; }
    catch (e) { if (e && e.name === "OperationError") throw e; }
  }
  const v = await fetchV(8000).catch(() => null);
  if (!v) throw new Error("offline");
  LS.set("ml.v", v); S.ver = v;
  setCatalog(await fetchJSON("d/c", v.c));
}
const LEXITEM = { id: "lex", k: "lex", c: "Tıbbi Terimler", t: "Kökler", g: "" };
const RTYPE = { on: "Ön ek", kok: "Kök", son: "Son ek" };
let lexP = null;
function loadLex() {
  if (!lexP) lexP = fetchJSON("d/" + S.cat.lex.x, S.cat.lex.v).then(L => {
    const ex = L.roots.map(() => []);
    L.terms.forEach((t, ti) => { new Set(t[1].map(p => p[1]).filter(x => x != null)).forEach(ri => { if (ex[ri].length < 6) ex[ri].push(ti); }); });
    L.ex = ex;
    L.cards = L.roots.map((r, i) => [RTYPE[r[0]] || "", "<b>" + esc(r[1]) + "</b>" + (ex[i].length ? '<div class="muted small" style="margin-top:8px">' + ex[i].slice(0, 3).map(ti => esc(L.terms[ti][0])).join(", ") + "</div>" : ""), esc(r[2]) + '<div class="muted small" style="margin-top:6px">' + esc(r[3]) + "</div>"]);
    return L;
  });
  return lexP;
}
const loadTest = async it => it.k === "lex" ? loadLex() : it.k === "lat" ? loadLat() : S.tests[it.id] || (S.tests[it.id] = await fetchJSON("d/" + it.x, it.v));
const loadTexts = async it => S.texts[it.id] || (S.texts[it.id] = await fetchJSON("d/" + it.x + "/t", it.v));
let engineP = null;
const engineTpl = () => engineP || (engineP = fetch("engine.html").then(r => { if (!r.ok) throw new Error("engine"); return r.text(); }));

// Kurul dışı grup: ortak dersler (seçmeliler dahil; tarihsiz, kurul numarası yok)
const SPECIAL = { ortak: "Ortak Dersler" };
const kurulById = id => SPECIAL[id] ? Object.assign({ no: "", start: "", end: "" }, { id, name: SPECIAL[id], dn: "d1" }, S.cat[id]) : S.cat.kurullar.find(k => k.id === id);
const specialGs = () => Object.keys(SPECIAL).filter(g => S.cat.items.some(i => i.g === g));
const DEFDN = { id: "d1", no: "I", name: "Dönem I" };
const donemler = () => S.cat.donemler && S.cat.donemler.length ? S.cat.donemler : [DEFDN];
const donemById = id => donemler().find(d => d.id === id) || donemler()[0];
const donemOf = g => { const k = g && kurulById(g); return donemById(k && k.dn || "d1"); };
const kurulLabel = k => k.no ? "Kurul " + k.no : k.name;
// Üstteki yol: Tıp › Dönem I › Kurul II › Biyokimya (her parça dokunulabilir)
// "Ders · Başlık"; başlık zaten ders adıyla başlıyorsa ders adı tekrar yazılmaz
const ct = (c, t) => (t || "").toLocaleLowerCase("tr").startsWith((c || "").toLocaleLowerCase("tr")) ? t : c + " · " + t;
// Dar ekranda yol sığmazsa baştaki parçalar gizlenir (yarım kesik "m I" görünmesin); en az son iki parça kalır
function fitCrumbs() {
  $$(".bar .crumb").forEach(n => {
    const as = $$("a", n).filter(a => getComputedStyle(a).display !== "none");
    for (let i = 0; i < as.length - 2 && n.scrollWidth > n.clientWidth + 1; i++) {
      as[i].style.display = "none"; const sp = as[i].nextElementSibling; if (sp && sp.classList.contains("sep")) sp.style.display = "none";
    }
    n.scrollLeft = n.scrollWidth;
  });
}
function crumbs(P) { return P.map(([l, h], i) => h ? '<a href="' + h + '"' + (i === 0 && l === "Tıp" ? ' class="root"' : "") + ">" + esc(l) + "</a>" : "<span>" + esc(l) + "</span>").join('<i class="sep">›</i>'); }
function crumbFor(g, c, upTo) {
  const P = [["Tıp", "#/lib"]];
  if (donemler().length > 1 || g !== undefined) { const d = donemOf(g); P.push([d.name, "#/lib?dn=" + d.id]); }
  const k = g && kurulById(g);
  if (k && upTo !== "dn") P.push([kurulLabel(k), "#/lib/" + g]);
  if (c && k && upTo !== "k") P.push([c, "#/lib/" + g + "/" + slug(c)]);
  return crumbs(P);
}
// Final sınavı dönemi: öğrenilmiş sorular bir kez daha tekrar listesine gelir
function finalInfo() {
  const d = donemOf(currentKurul().id), f = d && d.final, t = today();
  if (!f) return null;
  return { d, start: f.start, end: f.end, est: !!f.est, on: t >= f.start && t <= f.end, key: d.id + ":" + f.start };
}
const finalBack = e => { const F = finalInfo(); return !!(F && F.on && e && e.m && e.fr !== F.key); };
// Yaklaşan sınavlar: kurul sınavı (kurulun son günü) ve katalogdaki "sinavlar" (ortak/seçmeli ders vizeleri). Dönem finali final dönemiyle ayrıca gelir.
function upcomingExams(within) {
  const t = today(), out = [];
  S.cat.kurullar.forEach(k => { if (k.end && k.end >= t && dayDiff(t, k.end) <= within) out.push({ d: k.end, key: "k:" + k.id + ":" + k.end, c: "Kurul " + k.no, label: "Kurul " + k.no + " sınavı", has: it => it && it.g === k.id }); });
  (S.cat.sinavlar || []).forEach(x => {
    if (x.d < t || dayDiff(t, x.d) > within || donemler().some(d => d.name === x.c)) return;
    out.push({ d: x.d, key: "s:" + x.d + ":" + x.c, c: x.c, label: x.c + " " + (x.t || "sınavı").toLocaleLowerCase("tr"), has: it => it && cMatch(it.c, x.c) });
  });
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
// Sınav öncesi son tur: sınavdan önceki 3 gün, o sınavın derslerinden öğrenilmiş sorular bir kez daha gelir
const EXW = 3;
function examBackKey(k, e, X) {
  if (!e || !e.m) return null;
  const it = srsKeyItem(k), x = it && (X || upcomingExams(EXW)).find(x => x.has(it));
  return x && e.xr !== x.key ? x.key : null;
}
function currentKurul() {
  const t = today(), K = S.cat.kurullar;
  return K.find(k => t >= k.start && t <= k.end) || K.find(k => t < k.start) || K[K.length - 1];
}
function courseItems(g, cslug) { return S.cat.items.filter(it => it.g === g && slug(it.c) === cslug); }
function coursesOf(g) {
  const m = new Map();
  S.cat.items.filter(it => it.g === g).forEach(it => {
    if (!m.has(it.c)) m.set(it.c, { c: it.c, items: [], hocas: new Set(), latest: "" });
    const o = m.get(it.c); o.items.push(it); if (it.h) o.hocas.add(it.h); if ((it.d || "") > o.latest) o.latest = it.d || "";
  });
  return Array.from(m.values()).sort((a, b) => b.latest.localeCompare(a.latest));
}
const unitWord = it => it.k === "test" ? "soru" : it.k === "kart" ? "kart" : it.k === "slayt" ? "slayt" : "sayfa";

/* ---------- progress records ---------- */
const srsLoad = () => Object.assign({}, PS.get("srs", {}));
const srsSave = s => PS.set("srs", s);
// Uyuyan dersler (katalogda "uyut", medlock.py uyut): soruları ve kartları yalnız o dersin sınavına UYW gün kala tekrara gelir; son sınav geçince hiç gelmez
const UYW = 14;
// Kullanıcının Tekrar sayfasından çıkardığı dersler (profilde ux {ders: {on, at}}; senkronda en yeni kazanır)
const uxOn = c => { const e = PS.get("ux", {})[c]; return !!(e && e.on); };
function uxSet(c, on) { const X = Object.assign({}, PS.get("ux", {})); X[c] = { on: on ? 1 : 0, at: Date.now() }; PS.set("ux", X); }
function asleep(it) {
  if (it && it.c && uxOn(it.c)) return true;
  const U = S.cat.uyut || [];
  if (!it || !U.length || !U.some(c => cMatch(it.c, c))) return false;
  const t = today();
  return !(S.cat.sinavlar || []).some(x => cMatch(it.c, x.c) && x.d >= t && dayDiff(t, x.d) <= UYW);
}
function srsDue(all) {
  const s = srsLoad(), t = today(), X = upcomingExams(EXW);
  return Object.keys(s).filter(k => !asleep(srsKeyItem(k)) && (finalBack(s[k]) || examBackKey(k, s[k], X) || (!s[k].m && (all || s[k].due <= t))));
}
function srsKeyItem(k) { const id = k.split("|")[0]; return id === "lex" ? (S.cat.lex ? LEXITEM : null) : id === "lat" ? (S.cat.lat ? LATITEM : null) : S.byId[id]; }
const testRes = () => Object.assign({}, PS.get("tres", {}));
const bmLoad = () => Object.values(PS.get("bm", {})).filter(b => !b.x).sort((a, b) => b.at - a.at);
const bmHas = (id, p) => { const b = PS.get("bm", {})[id + "|" + p]; return !!b && !b.x; };
function bmToggle(id, p) {
  const M = Object.assign({}, PS.get("bm", {})), had = bmHas(id, p);
  M[id + "|" + p] = { id, p, at: Date.now(), x: had ? 1 : 0 };
  PS.set("bm", M);
  return !had;
}
const getLast = k => (PS.get("last", {})[k] || null);
function setLast(k, v) { const L = Object.assign({}, PS.get("last", {})); L[k] = Object.assign({ at: Date.now() }, v); PS.set("last", L); }
const dayN = (days, d) => Object.values(days[d] || {}).reduce((a, b) => a + b, 0);
function addDayAnswers(days, n) { const d = today(); days[d] = Object.assign({}, days[d]); days[d][DEV] = (days[d][DEV] || 0) + n; return days; }
// Konu hakimiyeti yalnız ilk denemeden: aynı soru aynı gün ikinci kez (tekrarda yeniden sorulduğunda, yanlışları yeniden çözerken) sayılmaz
function qhRecord(qh, key, ok, meta) {
  const d = today(), h = qh[key] = Object.assign({ n: 0, k: 0 }, qh[key]);
  if (h.d === d) return false;
  h.d = d; h.n++; if (ok) h.k++; h.l = ok ? 1 : 0; h.t = meta.t; h.c = meta.c; h.at = Date.now();
  h.hh = (h.hh || []).concat([[d, ok ? 1 : 0]]).slice(-6);
  return true;
}
// Bütün ekranlarda aynı konu adı: (ders, konu) için testlerde en çok geçen yazılış; katalogdaki "ta" eşlemesi
// (medlock.py konu-ad) aynı konunun farklı adlarını birleştirir, eski adla kaydedilmiş geçmiş de yeni adla görünür
let TN = null, TNc = null, TA = null;
function tname(c, t) {
  if (TNc !== S.cat) {
    TNc = S.cat; TN = new Map(); TA = new Map(); const cnt = new Map();
    Object.entries(S.cat.ta || {}).forEach(([cc, m]) => Object.entries(m || {}).forEach(([o, n]) => TA.set(cc + "|" + tnorm(o), n)));
    S.cat.items.forEach(it => { if (it.k === "test" && !it.nb) (it.tp || []).forEach(([x0, n]) => { const x = TA.get(it.c + "|" + tnorm(x0)) || x0, k = it.c + "|" + tnorm(x), m = cnt.get(k) || new Map(); m.set(x, (m.get(x) || 0) + n); cnt.set(k, m); }); });
    cnt.forEach((m, k) => TN.set(k, Array.from(m.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"))[0][0]));
  }
  const a = TA.get(c + "|" + tnorm(t)) || t;
  return TN.get(c + "|" + tnorm(a)) || a;
}
// Çalışma süresi (Saat): tm[gün][cihaz][ders] = saniye
const tmDay = (tm, d) => { let s = 0; Object.values((tm || {})[d] || {}).forEach(m => Object.values(m || {}).forEach(x => { s += x || 0; })); return s; };
// Elle düzeltme (Saat › Düzelt): tx[gün] = {at, m: {ders: düşülecek saniye}}; ham süre cihazlar arasında yalnız büyür (max),
// düzeltme gün başına en yenisi kazanır. Gösterilen süre = ham − düzeltme.
function tmRaw(prof, d) { const o = new Map(); Object.values(((prof && prof.tm) || {})[d] || {}).forEach(m => Object.entries(m || {}).forEach(([c, x]) => o.set(c, (o.get(c) || 0) + (x || 0)))); return o; }
function tmC(prof, d) {
  const o = tmRaw(prof, d), x = ((((prof && prof.tx) || {})[d]) || {}).m || {};
  Object.entries(x).forEach(([c, v]) => o.set(c, Math.max(0, (o.get(c) || 0) - (v || 0))));
  o.forEach((v, c) => { if (v < 1) o.delete(c); });
  return o;
}
const tmTot = (prof, d) => { let s = 0; tmC(prof, d).forEach(v => { s += v; }); return s; };
function tmAdd(course, sec) {
  if (!(sec >= 1) || !P) return;
  const tm = Object.assign({}, PS.get("tm", {})), d = today();
  tm[d] = Object.assign({}, tm[d]); const m = tm[d][DEV] = Object.assign({}, tm[d][DEV]);
  m[course] = Math.round((m[course] || 0) + sec);
  PS.set("tm", tm);
}
// Seri: en az 1 soru çözülen ya da Saat'le 15 dk çalışılan her gün 1 artar; haftada (Pzt–Paz) 1 gün ara serbest
const STREAK_TXT = "Seri, en az 1 soru çözdüğün ya da 15 dakika çalıştığın her gün 1 artar. Haftada 1 gün ara verirsen bozulmaz.";
const dayActive = (prof, d) => dayN((prof && prof.days) || {}, d) > 0 || tmTot(prof, d) >= 900;
function streakOf(act) {
  const t = today(), used = new Set();
  let n = 0, d = act(t) ? t : addDays(t, -1);
  for (let i = 0; i < 1500; i++) {
    if (act(d)) n++;
    else { const w = weekStart(d); if (used.has(w) || (!n && i > 0)) break; used.add(w); }
    d = addDays(d, -1);
  }
  return n;
}
const myStreak = () => streakOf(d => dayActive(P, d));
// Ana ekran widget'ı (2.5): senkron gist'ine şifresiz, yalnız birkaç sayı: seri, bugün çalışıldı mı, bugünkü soru ve dakika, son 28 gün
const WSTF = id => "w-" + id + ".json";
function wStatus() {
  const t = today(), h = [];
  for (let i = 27; i >= 0; i--) h.push(dayActive(P, addDays(t, -i)) ? 1 : 0);
  return { v: 1, d: t, s: myStreak(), a: h[27], q: dayN(P.days || {}, t), m: Math.round(tmTot(P, t) / 60), h };
}
const wUrl = () => { const o = LS.get("ml.gowner", ""), g = LS.get("ml.gist", ""); return o && g && P ? "https://gist.githubusercontent.com/" + o + "/" + g + "/raw/" + encodeURIComponent(WSTF(P.id)) : ""; };
function bmRow(b) {
  const it = S.byId[b.id];
  return '<a class="it" href="#/d/' + it.id + "/" + b.p + "?h=" + b.p + '">' + kindBox(it.k) + '<div class="txt"><div class="t">' + esc(it.t) + '</div><div class="m"><span><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(it.c) + "</span><span>" + (it.k === "slayt" ? "Slayt " : "Sayfa ") + b.p + "</span></div></div>" + icon("chev", "chev") + "</a>";
}

/* ---------- profiles ---------- */
// Her kişinin ilerlemesi (tekrar listesi, sonuçlar, işaretler, test durumları) kendi profilinde durur.
// Senkron açıksa profil şifrelenip GitHub Gist'e yazılır; aynı kişi başka cihazdan girince kaldığı yerden devam eder.
const DEV = LS.get("ml.dev") || (() => { const d = Math.random().toString(36).slice(2, 10); LS.set("ml.dev", d); return d; })();
let PID = LS.get("ml.prof", null), P = null, saveT2 = 0;
const PKEY = id => "ml.p." + id;
const engKey = k => "ml.e." + PID + "." + k;
const blankProfile = (id, name) => ({ v: 1, id, name, at: Date.now(), srs: {}, tres: {}, hist: [], qh: {}, days: {}, bm: {}, real: {}, eng: {}, rot: {}, last: {}, rep: {}, rd: {}, tm: {}, dz: null, mix: null });
function saveProfile() { clearTimeout(saveT2); if (P) LS.set(PKEY(P.id), P); }
const PS = {
  get(k, d) { const v = P ? P[k] : undefined; return v === undefined || v === null ? d : v; },
  set(k, v) { if (!P) return; P[k] = v; P.at = Date.now(); clearTimeout(saveT2); saveT2 = setTimeout(saveProfile, 300); syncSoon(); },
};
function profilesLocal() { return LS.get("ml.profiles", []); }
function rememberProfile(id, name) { const L = profilesLocal().filter(x => x.id !== id); L.unshift({ id, name }); LS.set("ml.profiles", L); }
function useProfile(id, name) {
  PID = id; LS.set("ml.prof", id);
  P = LS.get(PKEY(id), null);
  if (!P) { P = blankProfile(id, name); migrateLegacy(); }
  if (name && !P.name) P.name = name;
  saveProfile(); rememberProfile(id, P.name);
}
function migrateLegacy() {             // profil öncesi sürümden kalan veriler ilk profile taşınır
  const g = k => LS.get("ml." + k, null);
  if (g("srs")) P.srs = g("srs");
  if (g("tres")) P.tres = g("tres");
  if (g("hist")) P.hist = g("hist");
  if (g("qh")) P.qh = g("qh");
  if (g("real")) P.real = g("real");
  const d = g("days"); if (d) Object.keys(d).forEach(k => { P.days[k] = { [DEV]: d[k] }; });
  const b = g("bm"); if (Array.isArray(b)) b.forEach(x => { P.bm[x.id + "|" + x.p] = x; });
  ["srs", "tres", "hist", "qh", "real", "days", "bm", "lastDoc", "lastTest", "mix"].forEach(k => LS.del("ml." + k));
}
function mergeMap(A, B, f) {
  const o = Object.assign({}, A || {});
  Object.entries(B || {}).forEach(([k, y]) => { const x = o[k]; if (!x || ((y && (y[f] || y.t || 0)) > (x[f] || x.t || 0))) o[k] = y; });
  return o;
}
function mergeP(a, b) {
  if (!a) return b; if (!b) return a;
  const o = Object.assign({}, a);
  o.name = (b.at > a.at ? b.name : a.name) || a.name || b.name;
  o.srs = mergeMap(a.srs, b.srs, "u");
  ["tres", "qh", "bm", "real", "eng", "rot", "last", "rep", "rd", "tx", "cd", "ux", "mx", "sn", "pl"].forEach(k => { o[k] = mergeMap(a[k], b[k], "at"); });
  o.cs = mergeMap(a.cs, b.cs, "u");
  const newer = (x, y) => !x ? y : !y ? x : (y.at || 0) > (x.at || 0) ? y : x;
  o.mix = newer(a.mix, b.mix); o.dz = newer(a.dz, b.dz);
  o.tm = {};                                       // çalışma süresi: gün › cihaz › ders, her cihazın en büyük değeri
  [a.tm || {}, b.tm || {}].forEach(T => Object.entries(T).forEach(([d, devs]) => {
    o.tm[d] = Object.assign({}, o.tm[d]);
    Object.entries(devs || {}).forEach(([dev, m]) => { const x = o.tm[d][dev] = Object.assign({}, o.tm[d][dev]); Object.entries(m || {}).forEach(([c, s]) => { x[c] = Math.max(x[c] || 0, s || 0); }); });
  }));
  const H = new Map(); (a.hist || []).concat(b.hist || []).forEach(h => H.set(h.r, h));
  o.hist = Array.from(H.values()).sort((x, y) => x.at - y.at).slice(-400);
  o.days = {};
  [a.days || {}, b.days || {}].forEach(D => Object.entries(D).forEach(([d, m]) => {
    o.days[d] = Object.assign({}, o.days[d]);
    Object.entries(m || {}).forEach(([dev, n]) => { o.days[d][dev] = Math.max(o.days[d][dev] || 0, n); });
  }));
  o.at = Math.max(a.at || 0, b.at || 0);
  return o;
}

/* ---------- sync (GitHub Gist, şifreli) ---------- */
const SY = { gist: null, t: 0, busy: false, again: false, last: 0, err: "" };
// Anahtar repoya konmaz: her cihazda Ayarlar › Senkron'dan bir kez girilir ve yalnız o cihazda durur.
const syncToken = () => LS.get("ml.st", "");
// Tarayıcının İngilizce ağ hatası yerine Türkçe
const netMsg = m => /failed to fetch|networkerror|load failed|network request failed/i.test(m || "") ? "Bağlantı kurulamadı; internet açıkken yeniden dene." : m;
const syncOn = () => !!syncToken();
// Ağ takılırsa senkron sonsuza dek beklemesin (eskiden "Eşitle" donup kalıyordu)
async function fetchT(u, o, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 20000);
  try { return await fetch(u, Object.assign({}, o, { signal: ac.signal })); }
  catch (e) { throw ac.signal.aborted ? new Error("Bağlantı zaman aşımına uğradı; internet açıkken yeniden dene.") : e; }
  finally { clearTimeout(t); }
}
async function gh(method, path, body) {
  const r = await fetchT("https://api.github.com" + path, {
    method, cache: "no-store", body: body ? JSON.stringify(body) : undefined,
    headers: { Authorization: "Bearer " + syncToken(), Accept: "application/vnd.github+json" },
  });
  if (!r.ok) {
    // 2.5.4: GitHub'ın kendi açıklamasını da göster (Buğra "GitHub 403" gördü; neden belli değildi)
    let msg = ""; try { msg = ((await r.json()) || {}).message || ""; } catch (e) {}
    const rem = r.headers.get("x-ratelimit-remaining"), ra = +r.headers.get("retry-after") || 0, rst = +r.headers.get("x-ratelimit-reset") || 0;
    if (r.status === 429 || ((r.status === 403) && (rem === "0" || ra || /rate limit/i.test(msg)))) {
      SY.until = Date.now() + (ra ? ra * 1000 : rst ? Math.max(60e3, rst * 1000 - Date.now()) : 10 * 60e3);
      throw new Error("GitHub kısa süreliğine sınırladı (çok sık eşitleme); " + new Date(SY.until).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }) + "'de kendiliğinden yeniden dener.");
    }
    if (r.status === 401) throw new Error("Senkron anahtarı geçersiz ya da süresi dolmuş; Ayarlar'dan yeni anahtar gir.");
    if (r.status === 403 && /not accessible|permission/i.test(msg)) throw new Error("Senkron anahtarının gist izni yok (GitHub 403: " + msg + ").");
    throw new Error("GitHub " + r.status + (msg ? ": " + msg : ""));
  }
  return r.status === 204 ? null : r.json();
}
async function encJSON(o) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, KEY, new TextEncoder().encode(JSON.stringify(o))));
  const u = new Uint8Array(12 + ct.length); u.set(iv); u.set(ct, 12);
  let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function decJSON(b64) { return JSON.parse(new TextDecoder().decode(await decrypt(b64d(b64.trim()).buffer))); }
async function findGist() {
  if (SY.gist) return SY.gist;
  const fixed = LS.get("ml.gist", null);
  if (fixed) return (SY.gist = fixed);
  for (let page = 1; page <= 5; page++) {
    const L = await gh("GET", "/gists?per_page=100&page=" + page);
    const g = L.find(x => x.description === "MedLock senkron");
    if (g) { LS.set("ml.gist", g.id); return (SY.gist = g.id); }
    if (L.length < 100) break;
  }
  const g = await gh("POST", "/gists", { description: "MedLock senkron", public: false, files: { "README.md": { content: "MedLock ilerleme verisi (şifreli)." } } });
  LS.set("ml.gist", g.id);
  return (SY.gist = g.id);
}
async function remoteAll() {
  const g = await gh("GET", "/gists/" + (await findGist()));
  if (g.owner && g.owner.login) LS.set("ml.gowner", g.owner.login);
  const out = {};
  for (const [name, f] of Object.entries(g.files || {})) {
    const m = name.match(/^p-(.+)\.txt$/); if (!m) continue;
    let c = f.content;
    if (f.truncated) c = await (await fetchT(f.raw_url, { cache: "no-store" })).text();
    try { out[m[1]] = await decJSON(c); } catch (e) {}
  }
  return out;
}
/* 2.7: 2.6.5'e kadar "yanlışları yeniden çöz" ilk sonucun üstüne yazıyordu. Gist'in eski kayıtlarında ilk deneme duruyorsa bir kez geri getirir. */
const RE_LBL = /^Yanlış ve boş tekrarı/;
let recRan = false;
async function recoverRuns() {
  if (recRan || !syncOn() || !P) return; recRan = true;
  const pid = P.id, pre = "ml.e." + pid + ".", seen = LS.get("ml.geri." + pid, {});
  const L = Object.entries(P.eng || {}).filter(([k, e]) => { const S0 = e && e.s, r = S0 && S0.run; return k.startsWith(pre) && r && r.mlid && RE_LBL.test(r.label || "") && !(S0.old || []).some(x => !RE_LBL.test(x.label || "")) && !seen[k + r.mlid]; });
  if (!L.length) return;
  const gid = await findGist(), revs = [];
  for (let p = 1; p <= 10; p++) { const a = await gh("GET", "/gists/" + gid + "/commits?per_page=100&page=" + p); revs.push(...a); if (a.length < 100) break; }
  const R = revs.map(x => ({ v: x.version, t: Date.parse(x.committed_at) })).sort((a, b) => b.t - a.t), cache = new Map(), got = [];
  const at = async v => {
    if (!cache.has(v)) {
      const g = await gh("GET", "/gists/" + gid + "/" + v), f = (g.files || {})["p-" + pid + ".txt"];
      let c = f && f.content; if (f && f.truncated) c = await (await fetchT(f.raw_url, { cache: "no-store" })).text();
      cache.set(v, c ? await decJSON(c).catch(() => null) : null);
    }
    return cache.get(v);
  };
  for (const [k, e] of L) {
    let T = e.s.run.mlid, hit = null; const T0 = T;
    for (let i = 0, j = 0; i < R.length && j < 12; i++) {
      if (R[i].t > T + 2000) continue;
      j++; const o = await at(R[i].v), x = o && o.eng && o.eng[k] && o.eng[k].s && o.eng[k].s.run;
      if (!x || !x.ans) continue;
      if (RE_LBL.test(x.label || "")) { T = Math.min(T, x.mlid || T); continue; }   // tekrarın tekrarı: daha eskiye bak
      hit = x; break;
    }
    if (P.id !== pid) return;
    if (hit) {
      const h = (P.hist || []).find(y => y.r === hit.mlid), cur = P.eng[k];
      if (!cur || !cur.s || !cur.s.run || (S.cur && S.cur.ekey === k)) continue;   // test şu an açık: sonraki açılışta
      if (!hit.finished) { hit.finished = true; const n = Object.keys(hit.ans).length; if (h && n < h.ok + h.bad) hit.label += " (kaydedilebilen " + n + " cevap)"; }
      hit.srsd = 1; hit.onlyWrong = false; hit.filter = "";
      const E2 = Object.assign({}, P.eng), s2 = JSON.parse(JSON.stringify(cur.s)); s2.old = (s2.old || []).filter(y => y.mlid !== hit.mlid).concat([hit]).sort((a, b) => a.mlid - b.mlid);
      E2[k] = { at: Date.now(), s: s2 }; PS.set("eng", E2);
      const it = S.cat.items.find(y => y.k === "test" && pre + y.sk === k);
      if (it && h) { const res = testRes(); res[it.id] = { ok: h.ok, done: h.ok + h.bad, n: h.n, fin: true, at: Date.now(), r: hit.mlid }; PS.set("tres", res); }
      if (it) got.push(it);
      const mk = k.slice(pre.length), mx = (P.mx || {})[mk];                                     // soru bankası / karma denemesi
      if (!it && h && mx && !mx.del) PS.set("mx", Object.assign({}, P.mx, { [mk]: Object.assign({}, mx, { ok: h.ok, bad: h.bad, done: h.ok + h.bad, n: h.n, fin: true, r: hit.mlid, at: Date.now() }) }));
    }
    seen[k + T0] = 1; LS.set("ml.geri." + pid, seen);
  }
  if (got.length) { syncSoon(); toast(got.length > 1 ? got.length + " testin ilk sonucu geri geldi" : "“" + got[0].t + "”: ilk sonucun geri geldi", "Aç", () => navTo("#/t/" + got[0].id), 15000); }
}
let syncT = 0;
function syncSoon() { if (!syncOn()) return; clearTimeout(syncT); syncT = setTimeout(() => syncNow(), 20000); }
// Senkron sürerken yeniden çağrılırsa aynı işi bekler (eskiden hemen dönüyordu; Düello bunu sonsuz döngüye sokup uygulamayı donduruyordu)
function syncNow(opts) {
  if (!syncOn() || !P) return Promise.resolve(false);
  if (SY.until && Date.now() < SY.until && !(opts && opts.force)) return Promise.resolve(false);   // GitHub sınırı: süre dolana dek bekle
  if (SY.p) { SY.again = true; return SY.p; }
  SY.p = syncRun(opts).finally(() => { SY.p = null; });
  return SY.p;
}
async function syncRun(opts) {
  SY.busy = true;
  let changedLocal = false;
  try {
    const all = await remoteAll(), remote = all[P.id];
    SY.others = Object.values(all).filter(x => x && x.id && x.id !== P.id);   // düello: aynı senkrondaki diğer profiller
    // arkadaşın açık kart desteleri (yalnız açık olanlar cihazda tutulur; çevrimdışı da görünür)
    const oc = {}; SY.others.forEach(o => { const cd = {}; Object.entries(o.cd || {}).forEach(([k, d]) => { if (d && d.vis === "acik" && !d.del) cd[k] = d; }); if (Object.keys(cd).length) oc[o.id] = { name: o.name || o.id, cd }; });
    LS.set("ml.ocd", oc);
    // arkadaşın paylaştığı sayfa notları (1.8)
    const on = {}; SY.others.forEach(o => { const sn = {}; Object.entries(o.sn || {}).forEach(([k, n]) => { if (n && n.vis === "acik" && !n.del && n.d) sn[k] = n; }); if (Object.keys(sn).length) on[o.id] = { name: o.name || o.id, sn }; });
    LS.set("ml.osn", on);
    const before = JSON.stringify(P);
    const merged = mergeP(P, remote);
    changedLocal = JSON.stringify(merged) !== before;
    P = merged; saveProfile();
    const files = {}, ws = JSON.stringify(wStatus()), wk = "ml.wst." + P.id;
    if (!remote || JSON.stringify(remote) !== JSON.stringify(merged)) files["p-" + P.id + ".txt"] = { content: await encJSON(P) };
    if (LS.get(wk, "") !== ws) files[WSTF(P.id)] = { content: ws };
    if (Object.keys(files).length) { await gh("PATCH", "/gists/" + (await findGist()), { files }); LS.set(wk, ws); }
    SY.last = Date.now(); SY.err = "";
  } catch (e) { SY.err = netMsg(String(e.message || e)); }
  SY.busy = false;
  if (SY.again) { SY.again = false; syncSoon(); }
  if (!SY.err) setTimeout(() => recoverRuns().catch(() => { recRan = false; }), 1500);
  if (changedLocal && !(opts && opts.quiet) && passive()) { updateBadge(); route(); }
  return changedLocal;
}

/* ---------- toast ---------- */
let toastT = 0, toastAt = 0;
function toast(msg, act, fn, ms) {
  toastAt = Date.now();
  const el = $("#toast");
  el.innerHTML = "<span>" + esc(msg) + "</span>" + (act ? "<button type=button>" + esc(act) + "</button>" : "");
  if (act) el.querySelector("button").onclick = () => { el.classList.remove("show"); fn(); };
  el.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("show"), ms || (act ? 9000 : 3200));
}

/* ---------- shell ---------- */
const app = () => $("#app");
const main = () => $("#main");
function shell() {
  const kl = S.cat.kurullar.filter(k => k.start <= today() || S.cat.items.some(i => i.g === k.id));   // 1.12: sırayla
  app().innerHTML = '<div class="shell" id="shell">'
    + '<aside class="side"><a class="brand" href="#/"><img src="icons/64.png" alt=""><span>' + NAME + '</span><small class="ver">' + VERSION + '</small></a><nav>'
    + '<a data-nav="home" href="#/">' + icon("home") + 'Ana sayfa</a>'
    + '<a data-nav="lib" href="#/lib">' + icon("lib") + 'Kütüphane</a>'
    + (cxAny() ? '<a class="sub" data-nav="cikmis" href="#/cikmis">Çıkmışlar</a>' : "")
    + kl.map(k => '<a class="sub" data-nav="k:' + k.id + '" href="#/lib/' + k.id + '">Kurul ' + k.no + '</a>').join("")
    + specialGs().map(g => '<a class="sub" data-nav="k:' + g + '" href="#/lib/' + g + '">' + "Ortak dersler" + "</a>").join("")
    + '<a data-nav="tekrar" href="#/tekrar">' + icon("rep") + 'Tekrar<span class="badge" data-badge hidden></span></a>'
    + '<a data-nav="kartlar" href="#/kartlar">' + icon("cards") + 'Kartlar<span class="badge" data-cbadge hidden></span></a>'
    + '<a data-nav="ilerleme" href="#/ilerleme">' + icon("chart") + 'İlerleme</a>'
    + '<a data-nav="plan" href="#/plan">' + icon("today") + 'Plan</a>'
    + '<a data-nav="saat" href="#/saat">' + icon("clock") + 'Saat</a>'
    + '<a data-nav="duello" href="#/duello">' + icon("duel") + 'Düello</a>'
    + '<a data-nav="karma" href="#/karma">' + icon("mix") + 'Karma deneme</a>'
    + (S.cat.lex || S.cat.lat ? '<a data-nav="sozluk" href="#/sozluk">' + icon("lex") + 'Anatomi Latincesi</a>' : "")
    + '<a data-nav="ara" href="#/ara">' + icon("search") + 'Ara</a>'
    + '<div class="sep"></div><a data-nav="ayarlar" href="#/ayarlar">' + icon("set") + 'Ayarlar</a></nav>'
    + '<div class="clockchip cc-s" hidden></div><div class="foot" id="side-foot"></div></aside>'
    + '<main class="main" id="main"></main>'
    + '<div class="clockchip cc-m" hidden></div>'
    + '<nav class="tabs">'
    + '<a data-nav="home" href="#/">' + icon("home") + 'Ana sayfa</a>'
    + '<a data-nav="lib" href="#/lib">' + icon("lib") + 'Kütüphane</a>'
    + '<a data-nav="tekrar" href="#/tekrar">' + icon("rep") + 'Tekrar<span class="badge" data-badge hidden></span></a>'
    + '<a data-nav="ara" href="#/ara">' + icon("search") + 'Ara</a>'
    + '<button type="button" data-nav="diger" id="morebtn" aria-haspopup="menu">' + icon("more") + 'Diğer</button>'
    + '</nav></div>';
  $("#morebtn").onclick = openMore;
  updateBadge();
  footNote();
  clockTick();
}
// Alttaki "Diğer": yukarı doğru açılan menü (telefonun geri tuşu kapatır)
const MOREKEYS = ["kartlar", "plan", "ilerleme", "saat", "duello", "karma", "isaretler", "ayarlar"];   // 1.12: Çıkmışlar ve Latince ana sayfada ve Kütüphane'de
function moreItems() {
  const cn = cardsDueKeys().length;
  return [["kartlar", "#/kartlar", "cards", "Kartlar", cn ? cn + " kart tekrar bekliyor" : "Çevir, yaz ya da boşluk doldur"],
    ["plan", "#/plan", "today", "Plan", "Haftalık çalışma planın"],
    ["ilerleme", "#/ilerleme", "chart", "İlerleme", "Seri, konu hakimiyeti, deneme geçmişi"],
    ["saat", "#/saat", "clock", "Saat", "Kronometre ve çalışma turu"],
    ["duello", "#/duello", "duel", "Düello", "Bugün kim ne kadar çalıştı"],
    ["karma", "#/karma", "mix", "Karma deneme", "Kurul provası ya da seçtiğin konulardan"],
    ["isaretler", "#/isaretler", "bm", "İşaretli sayfalar", ""],
    ["ayarlar", "#/ayarlar", "set", "Ayarlar", "Profil, senkron, çevrimdışı"]].filter(Boolean);
}
function openMore() {
  const old = $(".more-bg"); if (old) { old.close(); return; }
  const bg = document.createElement("div"); bg.className = "more-bg";
  bg.innerHTML = '<nav class="more" role="menu">' + moreItems().map(([k, h, ic, l, d]) => '<a href="' + h + '" role="menuitem"' + (curHash().startsWith(h) ? ' class="on"' : "") + ">" + icon(ic) + "<span><b>" + l + "</b>" + (d ? "<small>" + d + "</small>" : "") + "</span></a>").join("") + "</nav>";
  let tok = null;
  const close = fromPop => { if (!bg.isConnected) return; bg.remove(); $("#morebtn") && $("#morebtn").classList.remove("open"); if (!fromPop) ovDone(tok); };
  bg.close = () => close(false);
  bg.addEventListener("click", e => { if (e.target === bg) close(false); });
  document.body.appendChild(bg); $("#morebtn").classList.add("open");
  tok = ovOpen(() => close(true));
}
function footNote() {
  const f = $("#side-foot");
  if (f && S.cat) f.textContent = S.cat.items.length + " öğe · güncelleme " + fdate(stampIso(S.cat.v));
}
const stampIso = v => v ? v.slice(0, 4) + "-" + v.slice(4, 6) + "-" + v.slice(6, 8) : "";
function updateBadge() {
  const n = srsDue().length;
  $$("[data-badge]").forEach(b => { b.hidden = !n; b.textContent = n > 99 ? "99+" : n; });
  cardBadge();
}
function setNav(key, immersive) {
  $$("[data-nav]").forEach(a => {
    const k = a.dataset.nav;
    a.classList.toggle("on", k === key || ((key.startsWith("k:") || key === "cikmis" || key === "yeni") && k === "lib" && !a.classList.contains("sub")) || (k === "diger" && MOREKEYS.concat(["yenilikler", "kurulum"]).includes(key)));
  });
  $("#shell").classList.toggle("immersive", !!immersive);   // alttaki sekme çubuğu hiç gizlenmez; yatay tablette yalnız yan menü gizlenir
  tabH();
}
// testten açılan slayt paneli telefonda alttaki çubuğun üstünde biter
function tabH() { const t = $(".tabs"), c = $(".cc-m"); document.documentElement.style.setProperty("--tabh", ((t ? t.offsetHeight : 0) + (c && !c.hidden ? c.offsetHeight : 0)) + "px"); }
addEventListener("resize", () => tabH());
function bar(o) {
  const back = o.back ? '<a class="ibtn bk" href="' + o.back + '" data-back aria-label="Geri">' + icon("back") + "</a>" : "";
  return '<header class="bar' + (o.solid ? " solid" : "") + (o.crumb ? " has-crumb" : "") + '">' + back + '<div class="ttl">' + (o.crumb ? '<nav class="crumb">' + o.crumb + "</nav>" : "")
    + "<h1>" + esc(o.title) + "</h1></div>" + (o.actions ? '<div class="acts">' + o.actions + "</div>" : "") + "</header>";
}
/* ---------- geçmiş ve geri tuşu ----------
   Geçmiş bir yığın gibi tutulur: her kayıtta derinlik (history.state.d), sessionStorage'da o derinlikteki adres.
   - Yığında zaten olan bir ekrana (alt sekmeler, yoldaki Kurul II, Çıkmışlar…) giderken yeni kayıt açılmaz, o kayda dönülür.
     Böylece geçmiş şişmez; telefonun geri tuşu geldiğin yolu yukarı doğru izler.
   - Sol üstteki ok: geldiğin ekran üst ya da aynı seviyedeyse oraya döner; değilse (ör. slayttan yolla kurula çıktıysan)
     üst ekrana çıkar, slayta geri inmez. İlk ekransa uygulamadan çıkmaz.
   - Alt pencere ya da testteki slayt paneli açıkken telefonun geri tuşu önce onu kapatır. */
const NAVK = "ml.navstack";
const navStack = () => { try { return JSON.parse(sessionStorage.getItem(NAVK)) || []; } catch (e) { return []; } };
const navSave = A => { try { sessionStorage.setItem(NAVK, JSON.stringify(A)); } catch (e) {} };
const curHash = () => location.hash || "#/";
function navDepth() {
  const st = history.state, A = navStack();
  if (st && st.d) S.nav = st.d;
  else {
    S.nav = (S.nav || 0) + 1;
    A.length = S.nav;                                            // ileri kayıtlar artık geçersiz
    try { history.replaceState(Object.assign({}, st, { d: S.nav }), ""); } catch (e) {}
  }
  A[S.nav] = curHash(); navSave(A);
}
const keepState = () => history.state;
function replaceHash(h) {                                        // adresi değiştir, geçmişe kayıt ekleme
  if (FS) FS.h = h;                                              // tam ekrandayken sayfa değişti: çıkınca geri dönülen eski kayıt değil bu geçerli
  history.replaceState(keepState(), "", h);
  const A = navStack(); A[S.nav] = h; navSave(A);
}
function navLevel(h) {
  const [p, q] = String(h || "#/").replace(/^#/, "").split("?"), a = p.split("/").filter(Boolean);
  if (!a.length) return 0;
  if (a[0] === "lib") return a.length;
  if (["d", "t", "c", "v"].includes(a[0])) return 4;
  if (a[0] === "tekrar") return /(^|&)s=/.test(q || "") ? 2 : 1;
  if (["cikmis", "yenilikler", "kurulum"].includes(a[0])) return 2;
  return 1;
}
function navKey(h) {
  const [p, q] = String(h || "#/").replace(/^#/, "").split("?"), a = p.split("/").filter(Boolean);
  if (a[0] === "d") return "/d/" + a[1];
  if (a[0] === "tekrar" && /(^|&)s=/.test(q || "")) return h;
  if (a[0] === "kartlar" && (a[1] === "calis" || a[1] === "yeni")) return h;   // farklı destelerin çalışma ekranları ayrı kayıt
  return "/" + a.join("/");
}
function findUp(href) {                                          // geride, yığında aynı ekran var mı
  const A = navStack(), exact = /[?&](h|final|s|w|e|r)=/.test(href) || /^#\/karma/.test(href);
  for (let k = S.nav - 1; k >= 1; k--) {
    const h = A[k];
    if (h && (h === href || (!exact && navKey(h) === navKey(href)))) return k;
  }
  return -1;
}
const OV = [];                                                   // açık katmanlar (alt pencere, slayt paneli)
let ovSkip = 0, afterPop = null;
function ovOpen(close) { OV.push(close); try { history.pushState(Object.assign({}, history.state, { ov: OV.length }), ""); } catch (e) {} return close; }
function ovDone(tok) {                                           // katman düğmeyle kapandı: eklediği geçmiş kaydını geri al
  const i = OV.indexOf(tok); if (i < 0) return;
  OV.splice(i, 1);
  if (((history.state && history.state.ov) || 0) > OV.length) { ovSkip++; history.back(); }
}
addEventListener("popstate", () => {
  const st = history.state || {};
  if (ovSkip) { ovSkip--; }
  else {
    const want = st.ov || 0;
    while (OV.length > want) { const f = OV.pop(); try { f(true); } catch (e) {} }
    if (want > OV.length) { history.back(); return; }          // artık açık olmayan bir katmanın eski kaydı: atla
  }
  if (afterPop) { const f = afterPop; afterPop = null; setTimeout(f, 0); }
});
let docRes = null;
function navTo(href, isBack) {
  if (!S.cat) { location.hash = href; return; }
  if ((history.state && history.state.ov) || ovSkip) {           // önce açık katmanın geçmiş kaydını kapat
    while (OV.length) { const f = OV.pop(); try { f(true); } catch (e) {} }
    afterPop = () => navTo(href, isBack);
    if (!ovSkip) { ovSkip = 1; history.go(-history.state.ov); }  // zaten geri gidiliyorsa ikinci kez gitme
    return;
  }
  const cur = curHash();
  if (href === cur) return;
  const A = navStack();
  if (isBack) {
    const from = A[S.nav - 1];
    if (S.nav > 1 && from && navLevel(from) <= navLevel(cur)) { history.back(); return; }
  }
  const k = findUp(href);
  if (k > 0) { docRes = (/^#\/d\/([^/?]+)$/.exec(href) || [])[1] || null; history.go(k - S.nav); return; }   // eski kayda dönülse de kaldığın yerden
  if (isBack) { replaceHash(href); route(); return; }           // üst ekrana çık, geçmiş uzamasın
  location.hash = href;
}
document.addEventListener("click", e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest('a[href^="#/"], a[href="#"]');
  if (!a || a.target || !S.cat) return;
  e.preventDefault();
  navTo(a.getAttribute("href") === "#" ? "#/" : a.getAttribute("href"), a.hasAttribute("data-back"));
});

/* ---------- router ---------- */
function parseHash() {
  const h = location.hash.slice(1) || "/";
  const [path, qs] = h.split("?");
  return { parts: path.split("/").filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || "") };
}
function cleanup() { S.cleanup.splice(0).forEach(f => { try { f(); } catch (e) {} }); }
// 2.5.3: geri gelince liste ekranı kaldığın yerde açılsın (Buğra: slayttan çıkınca hep en tepeye atıyordu)
const SCRY = {};
async function route() {
  const sv = S.back && SCRY[S.nav], h = curHash();
  S.back = false;
  const y = sv && sv.h === h && !/^#\/(d|t|c|v)\//.test(h) ? sv.y : 0;
  await routeView();
  if (!y) return;
  const m = main(); if (!m) return;
  let stop = false;
  const halt = () => { stop = true; };
  m.addEventListener("touchstart", halt, { once: true, passive: true }); m.addEventListener("wheel", halt, { once: true, passive: true });
  const go = () => { if (!stop && curHash() === h && main() === m) m.scrollTop = y; };
  go(); requestAnimationFrame(go); setTimeout(go, 150); setTimeout(go, 450);
  setTimeout(() => { m.removeEventListener("touchstart", halt); m.removeEventListener("wheel", halt); }, 500);
}
async function routeView() {
  { const zp = document.getElementById("zmp"); if (zp) zp.remove(); }
  if (!S.cat) return;
  cleanup();
  const { parts, q } = parseHash();
  const [a, b, c] = parts;
  const m = main();
  if (!m) return;   // profil seçim ekranı açıkken (kabuk henüz yok) geri tuşu ya da senkron ekranı çizmeye kalkmasın
  m.scrollTop = 0;
  requestAnimationFrame(fitCrumbs);
  const tt = $("#toast"); if (tt && Date.now() - toastAt > 600) tt.classList.remove("show");   // önceki ekranın bildirimi yeni ekranda kalmasın
  clockTick();
  try {
    if (!a) return viewHome();
    if (a === "lib") return !b ? viewLib(q) : !c ? viewKurul(b) : viewCourse(b, c);
    if (a === "d") return viewDoc(b, parseInt(c, 10) || 0, q);
    if (a === "t") return viewTest(b);
    if (a === "c") return viewCards(b);
    if (a === "v") return viewVideo(b);
    if (a === "cikmis") return viewCikmis(q);
    if (a === "yeni") return viewRecent();
    if (a === "yenilikler") return viewChanges();
    if (a === "tekrar") return q.get("s") ? viewSession(q) : viewReview();
    if (a === "ara") return viewSearch(q.get("q") || "");
    if (a === "ayarlar") return viewSettings();
    if (a === "isaretler") return viewBookmarks();
    if (a === "ilerleme") return viewProgress();
    if (a === "karma") return viewMix(q);
    if (a === "sozluk") return viewLexicon(q);
    if (a === "kurulum") return viewInstall(true);
    if (a === "saat") return viewClock();
    if (a === "plan") return viewPlan(q);
    if (a === "duello") return viewDuel();
    if (a === "kartlar") return viewKartlar(parts, q);
    viewHome();
  } catch (err) { showError(err); }
}
function showError(err) {
  console.error(err); logErr(err);
  setNav("", false);
  main().innerHTML = bar({ title: "Bir sorun çıktı", back: "#/" }) + '<div class="page narrow"><div class="card empty">'
    + esc(err && err.message || err) + '<br><br><button class="btn" onclick="location.reload()">Yeniden yükle</button></div></div>';
}
const notFound = () => { main().innerHTML = bar({ title: "Bulunamadı", back: "#/" }) + '<div class="page"><div class="card empty">Bu öğe artık yok.</div></div>'; };

/* ---------- item rows ---------- */
function kindBox(k) { const K = KIND[k] || KIND.not; return '<span class="kind" style="--kc:' + K.c + '" title="' + K.l + '">' + icon(K.ic) + "</span>"; }
function itemHref(it) { return it.k === "test" ? "#/t/" + it.id : it.k === "kart" ? "#/c/" + it.id : it.k === "video" ? "#/v/" + it.id : "#/d/" + it.id; }   // sayfasız adres: kaldığın yerden (docStart)
const fnum = x => String(x).replace(".", ",");
function itemMeta(it, opts) {
  const m = [];
  if (opts && opts.course) m.push('<span><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(it.c) + "</span>");
  m.push("<span>" + (KIND[it.k] || {}).l + "</span>");
  if (it.d && !it.dq) m.push("<span>" + fdate(it.d) + "</span>");
  if (it.h && !(opts && opts.noHoca)) m.push("<span>" + esc(it.h) + "</span>");
  if (it.n) m.push("<span>" + it.n + " " + unitWord(it) + "</span>");
  if (it.dur) m.push("<span>" + esc(it.dur) + "</span>");
  if (it.u) m.push('<span class="up">Yükleyen: ' + esc(it.u) + "</span>");
  if (it.k === "test") {
    const r = testRes()[it.id];
    if (r && r.fin) m.push('<span class="sc">Son: ' + r.ok + "/" + r.n + " doğru · %" + Math.round(100 * r.ok / r.n) + "</span>");
    else if (r && r.done) m.push('<span class="ip">Devam ediyor · ' + r.done + "/" + r.n + "</span>");
  }
  if (opts && opts.tag) m.push(opts.tag);
  return m.join("");
}
// prefix: başlığın önüne ders adı (kurul sayfasındaki testler: "Biyofizik · Deneme Sınavı 1")
function itemRow(it, opts) {
  const pre = opts && opts.prefix && !fold(it.t).includes(fold(it.c));
  return '<a class="it" href="' + itemHref(it) + '">' + kindBox(it.k) + '<div class="txt"><div class="t">' + (pre ? '<i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(it.c) + " · " : "") + esc(it.t) + (it.m ? ' <span class="muted small">· ' + esc(it.m) + "</span>" : "")
    + '</div><div class="m">' + itemMeta(it, pre ? Object.assign({}, opts, { course: 0 }) : opts) + "</div></div>" + icon("chev", "chev") + "</a>";
}

/* ---------- çıkmışlar ---------- */
const cxAny = () => S.cat.items.some(i => (i.k === "test" && i.cx) || i.k === "cikmis") || (S.cat.todo || []).some(t => t.kind === "cikmis");
function cxGroups() {
  const K = new Map();
  const slot = (g, c) => {
    if (!K.has(g)) K.set(g, new Map());
    const m = K.get(g);
    if (!m.has(c)) m.set(c, { c, tests: [], pdfs: [], pend: [] });
    return m.get(c);
  };
  S.cat.items.forEach(it => { if (it.k === "test" && it.cx) slot(it.g, it.c).tests.push(it); else if (it.k === "cikmis") slot(it.g, it.c).pdfs.push(it); });
  (S.cat.todo || []).filter(t => t.kind === "cikmis").forEach(t => slot(t.g, t.c).pend.push(t));
  const order = S.cat.kurullar.map(k => k.id).concat(Object.keys(SPECIAL));
  K.forEach((m, g) => { if (Array.from(m.values()).filter(r => r.tests.length).length > 1) slot(g, "Tüm Dersler").all = 1; });   // 2.7: bütün derslerin çıkmışları karışık
  return Array.from(K.entries()).sort((a, b) => order.indexOf(b[0]) - order.indexOf(a[0]))
    .map(([g, m]) => ({ g, k: kurulById(g), rows: Array.from(m.values()).sort((a, b) => (b.all || 0) - (a.all || 0) || a.c.localeCompare(b.c, "tr")) }));
}
const cxTests = g => S.cat.items.filter(i => i.k === "test" && i.cx && i.g === g);
async function cxAll(g) {
  const L = [], k = kurulById(g);
  for (const t of cxTests(g)) { const b = await loadTest(t); b.data.forEach(q => L.push([t.id, q.id])); }
  bankSheet((k && k.no ? "Kurul " + k.no + " " : "") + "çıkmışları", L, { c: "Tüm Dersler", back: "#/cikmis?g=" + g, bl: "Çıkmışlar" });
}
function cxCount() { let n = 0; cxGroups().forEach(G => { n += G.rows.length; }); return n; }
function viewCikmis(q) {
  setNav("cikmis");
  const G = cxGroups(), R = testRes();
  const card = (r, g) => {
    let all = "";
    if (r.all) {
      const T = cxTests(g), n = T.reduce((a, t) => a + t.n, 0), qh = PS.get("qh", {}), pre = T.map(t => t.id + "|"), ks = Object.keys(qh).filter(k => pre.some(p => k.startsWith(p))), ok = ks.filter(k => qh[k].l).length;
      all = '<button type="button" class="cxa" data-cxall="' + g + '">' + kindBox("test") + '<span class="tx"><b>Karışık çöz · ' + n + ' soru</b><small>' + (ks.length ? Math.min(ks.length, n) + " çözüldü · " + ok + " doğru" : "Bütün derslerin çıkmışları") + '</small><span class="pbar"><i style="width:' + Math.min(100, Math.round(100 * ks.length / n)) + '%"></i></span></span></button>'
        + S.cat.items.filter(i => i.k === "test" && i.cxl && i.g === g).map(it => { const x = R[it.id]; return '<a class="cxa" href="#/t/' + it.id + '">' + kindBox("test") + '<span class="tx"><b>' + esc(it.t) + "</b><small" + (x && x.fin ? ' class="sc"' : "") + ">" + (x && x.fin ? "Son: " + x.ok + "/" + x.n + " doğru" : it.n + " soru") + "</small></span></a>"; }).join("");
    }
    const tests = all + r.tests.map(it => {
      const x = R[it.id];
      const st = x && x.fin ? "Son: " + x.ok + "/" + x.n + " doğru · %" + Math.round(100 * x.ok / x.n)
        : x && x.done ? "Devam ediyor · " + x.done + "/" + x.n : "Henüz çözmedin";
      const pc = x ? Math.round(100 * (x.fin ? x.ok : x.done) / x.n) : 0;
      return '<a class="cxa" href="#/t/' + it.id + '">' + kindBox("test") + '<span class="tx"><b>Çöz · ' + it.n + ' soru</b><small class="' + (x && x.fin ? "sc" : x && x.done ? "ip" : "") + '">' + st + '</small><span class="pbar"><i class="' + (x && x.fin ? "ok" : "") + '" style="width:' + pc + '%"></i></span></span></a>';
    }).join("");
    const pdfs = r.pdfs.map(it => '<a class="cxa" href="#/d/' + it.id + '">' + kindBox("cikmis") + '<span class="tx"><b>Orijinal PDF</b><small>' + it.n + " sayfa · taranmış çıkmış</small></span></a>").join("")
      + r.pend.map(t => '<div class="cxa pend">' + kindBox("cikmis") + '<span class="tx"><b>Orijinal PDF</b><small>Drive’da, ' + Math.round((t.kb || 0) / 1024) + " MB; sohbete eklenince gelir</small></span></div>").join("");
    return '<div class="card cxc"><div class="cxh"><i class="cdot" style="background:' + ccol(r.c) + '"></i><b>' + esc(r.c) + "</b></div>"
      + '<div class="cxb">' + (tests || '<div class="cxa pend">' + kindBox("test") + '<span class="tx"><b>Çözülebilir test</b><small>Henüz hazırlanmadı</small></span></div>') + pdfs + "</div></div>";
  };
  main().innerHTML = bar({ title: "Çıkmışlar", crumb: crumbs([["Tıp", "#/lib"], [donemOf(currentKurul().id).name, "#/lib"]]), back: S.nav > 1 ? "#/lib" : "" })
    + '<div class="page">'
    + (G.length ? G.map(x => '<h2 class="sec" id="cx-' + x.g + '">' + esc(x.k ? (x.k.no ? "Kurul " + x.k.no + " · " + x.k.name : x.k.name) : x.g) + '</h2><div class="cxgrid">' + x.rows.map(r => card(r, x.g)).join("") + "</div>").join("")
      : '<div class="card empty">Henüz çıkmış eklenmedi.</div>')
    + '<p class="note">Çözülebilir testte yalnız bu yılın slaytlarında karşılığı olan sorular var; her açıklama slayttan alıntı ve “Slayta git” içerir. Teste girmeyen sorular orijinal PDF’te duruyor.</p></div>';
  $$("[data-cxall]").forEach(b => b.onclick = async () => { b.disabled = true; try { await cxAll(b.dataset.cxall); } catch (e) { toast("Sorular açılamadı; internet bağlantını denetle."); } b.disabled = false; });
  const g = q && q.get("g"), el = g && document.getElementById("cx-" + g);
  if (el) el.scrollIntoView();
}

/* ---------- views: home ---------- */
// Yaklaşan sınav uyarısı (katalogda "sinavlar": [{d, c, t, w}]; medlock.py sinav ile eklenir), w gün (yoksa 21) önceden; Bugün kartının ilk satırı
const cMatch = (ic, xc) => ic === xc || String(ic || "").split(" · ").includes(xc);
// Kurul dışı derslerde not hesabı: katalogda dersnot {ders: {vize, final, gec}} (yüzde). Vize puanı girildiyse finalde gereken en düşük puan
function finalNeed(c) {
  const W = (S.cat.dersnot || {})[c]; if (!W) return null;
  const R = PS.get("real", {});
  const v = (S.cat.sinavlar || []).find(x => x.c === c && /vize|ara/i.test(x.t || "") && R["s:" + x.d + ":" + x.c] && R["s:" + x.d + ":" + x.c].p != null);
  if (!v) return null;
  const p = R["s:" + v.d + ":" + v.c].p, got = p * W.vize / 100, gec = W.gec || 50;
  return { p, need: Math.max(0, Math.ceil((gec - got) / (W.final / 100) - 1e-9)), W, gec };
}
const needTxt = c => { const f = finalNeed(c); if (!f) return ""; return f.need > 100 ? "Vize " + f.p + " (%" + f.W.vize + "): finalle ortalama " + f.gec + "’ye ulaşılamıyor" : "Vize " + f.p + " (%" + f.W.vize + ") · ortalama " + f.gec + " için finalde en az " + f.need; };
let EXP = [];   // Bugün kartındaki sınav satırlarının "Hazırlan" penceresi
function examRows() {
  EXP = [];
  const t = today(), L = (S.cat.sinavlar || []).filter(x => x.d >= t && dayDiff(t, x.d) <= (x.w || 21));   // w: kaç gün önceden (seçmeliler 5)
  S.cat.kurullar.forEach(k => { if (k.end && k.end >= t && dayDiff(t, k.end) <= 14 && S.cat.items.some(i => i.g === k.id)) L.push({ d: k.end, c: "Kurul " + k.no, t: "sınavı", g: k.id }); });
  return L.sort((a, b) => a.d.localeCompare(b.d)).map(x => {
    const n = dayDiff(t, x.d), its = x.g ? [] : S.cat.items.filter(i => cMatch(i.c, x.c)), g = x.g || (its[0] && its[0].g);
    const wd = new Date(x.d + "T12:00").toLocaleDateString("tr", { weekday: "long" });
    const pick = k => its.filter(i => i.k === k && !i.cx).sort((a, b) => (b.d || "").localeCompare(a.d || ""))[0];
    const oz = pick("ozet"), ts = pick("test");
    // kurul sınavında: bütün dersleri kapsayan belgeler (Sınav Sabahı Notu, Formüller, Vurgulu Yerler), kısadan uzuna
    const all = !x.g ? "" : S.cat.items.filter(i => i.g === x.g && i.c === "Tüm Dersler" && (i.k === "ozet" || i.k === "not")).sort((a, b) => a.n - b.n)
      .map(i => '<a class="btn" href="' + itemHref(i) + '">' + icon("ozet") + esc(i.t.replace(/^Kurul \d+\s*(—\s*)?/, "")) + '<small class="muted">' + i.n + " sayfa</small></a>").join("");
    return '<div class="trow exam' + (n <= 2 ? " soon" : "") + '"><span class="ex-n">' + (n === 0 ? "Bugün" : n === 1 ? "Yarın" : n + " gün") + '</span><span class="tx"><b>' + esc(x.c) + " · " + esc(x.t || "Sınav") + '</b><small>' + fdate(x.d) + " " + wd + (/final|yarıyıl/i.test(x.t || "") && needTxt(x.c) ? " · " + esc(needTxt(x.c)) : "") + "</small>"
      + "</span>" + '<button type="button" class="btn sm" data-xp="' + EXP.length + '">Hazırlan</button></div>'
      + ((EXP.push({ t: x.c + " · " + (x.t || "Sınav"), h: (x.g ? '<a class="btn" href="#/karma?g=' + x.g + '&prova=1">' + icon("test") + "Kurul provası</a>" + all + "<a class=\"btn\" href=\"#/lib/" + x.g + '">' + icon("lib") + "Kurula git</a>"
        : (oz ? '<a class="btn" href="#/d/' + oz.id + '">' + icon("ozet") + "Özet</a>" : "") + (ts ? '<a class="btn" href="#/t/' + ts.id + '">' + icon("test") + "Deneme</a>" : "") + (g ? '<a class="btn" href="#/lib/' + g + "/" + slug(x.c) + '">' + icon("lib") + "Ders sayfası</a>" : ""))
        + (g && S.cat.items.some(i => i.g === g && i.k !== "video") ? '<button class="btn" data-off="' + g + '">' + icon("dl") + "İndir</button>" : "") }), ""));
  }).join("");
}
// Kaldığın yer: bütün yarım testler, yarım karma deneme ve sonuna kadar okunmamış slaytlar (en yeni üstte)
function contList() {
  const out = [], R = testRes(), rd = Object.assign({}, PS.get("rd", {}));
  Object.entries(R).forEach(([id, r]) => { const it = S.byId[id]; if (it && !r.fin && r.done > 0)
    out.push({ at: r.at, html: '<a class="trow" href="#/t/' + id + '">' + kindBox(it.cx ? "cikmis" : "test") + '<span class="tx"><b>' + esc(ct(it.c, it.t)) + '</b><small class="ip">Devam ediyor · ' + r.done + " / " + r.n + "</small></span>" + icon("chev", "chev") + "</a>" }); });
  const M = PS.get("mix", null), e = M && PS.get("eng", {})[engKey(M.k)], run = e && e.s && e.s.run;
  if (run && !run.finished && Object.keys(run.ans || {}).length)
    out.push({ at: e.at, html: '<a class="trow" href="#/t/mix">' + kindBox("test") + '<span class="tx"><b>' + esc(M.t) + '</b><small class="ip">Devam ediyor · ' + Object.keys(run.ans).length + " / " + run.ids.length + "</small></span>" + icon("chev", "chev") + "</a>" });
  const L = getLast("doc"); if (L && !rd[L.id]) rd[L.id] = { p: L.p, m: L.p, at: L.at };
  Object.entries(rd).forEach(([id, o]) => { const it = S.byId[id]; if (it && !o.ok && o.p > 1 && o.p < it.n && Date.now() - (o.at || 0) < 30 * 864e5)
    out.push({ at: o.at, html: '<a class="trow" href="#/d/' + id + "/" + o.p + '">' + kindBox(it.k) + '<span class="tx"><b>' + esc(it.t) + '</b><small>' + esc(it.c) + " · " + (it.k === "slayt" ? "slayt " : "sayfa ") + o.p + " / " + it.n + "</small></span>" + icon("chev", "chev") + "</a>" }); });
  return out.sort((a, b) => b.at - a.at).slice(0, 4).map(x => x.html);
}
// Sıradaki okunmamış ders: içinde bulunulan kurulda en eski, okundu işaretlenmemiş slayt
function nextUnread(k) {
  const rd = PS.get("rd", {}), ky = i => ((i.d || "") < (k.start || "") ? "9" : "") + (i.d || "");   // eski yılın kaynakları (kurul başından önceki tarih) en sona
  const decks = S.cat.items.filter(i => i.g === k.id && i.k === "slayt" && !(rd[i.id] && rd[i.id].ok)).sort((a, b) => ky(a).localeCompare(ky(b)));
  return decks.find(d => !rd[d.id]) || decks[0] || null;
}
function kurulPrep(g) {
  const rd = PS.get("rd", {}), qh = PS.get("qh", {});
  const decks = S.cat.items.filter(i => i.g === g && i.k === "slayt"), read = decks.filter(d => rd[d.id] && rd[d.id].ok).length;
  const tests = S.cat.items.filter(i => i.g === g && i.k === "test" && !i.cx && !i.nb), nQ = tests.reduce((a, t) => a + (t.n || 0), 0), ids = new Set(tests.map(t => t.id));
  let solved = 0; Object.keys(qh).forEach(key => { if (ids.has(key.split("|")[0])) solved++; });
  return { decks: decks.length, read, nQ, solved };
}
const prepLine = (p, short) => [p.decks ? p.read + "/" + p.decks + " deste okundu" : "", p.nQ ? p.solved + "/" + p.nQ + " soru çözüldü" : short ? "" : "henüz test yok"].filter(Boolean).join(" · ");
const newbie = () => !Object.keys(PS.get("days", {})).length && !Object.keys(PS.get("qh", {})).length && !Object.keys(PS.get("tres", {})).length;
function welcomeCard() {
  if (LS.get("ml.seenv", null) != null || !newbie()) return "";
  return '<div class="card upd welcome" id="updc"><div class="uh"><span class="k">Hoş geldin</span><b>' + NAME + '</b><button class="ibtn" id="updx" aria-label="Kapat">' + icon("close") + "</button></div>"
    + '<ol class="wsteps"><li><b>Kütüphane</b>’den kurulunu ve dersini aç, slaytı oku.</li><li>Test çöz: yanlışların <b>Tekrar</b>’a düşer, ertesi gün yeniden sorulur.</li><li>Her gün buradaki <b>Bugün</b> kartını bitir; serin böyle büyür.</li></ol>'
    + '<div class="row-btns"><button class="btn primary" id="updok">Tamam</button></div></div>';
}
function syncHint() {
  if (syncOn() || LS.get("ml.syh", null)) return "";
  return '<div class="card tile synch" id="synch"><span class="big">' + icon("rep") + '</span><span class="txt"><b>Senkron kapalı</b><span class="muted small">İlerlemen yalnız bu cihazda. Başka cihazda da çalışıyorsan anahtarı Ayarlar’dan bir kez gir; aynı adla açtığın profil birleşir.</span></span>'
    + '<span class="row-btns"><a class="btn" href="#/ayarlar">Ayarlar</a><button class="btn ghost" id="syhx">Gerek yok</button></span></div>';
}
function viewHome() {
  setNav("home");
  const k = currentKurul(), t = today(), F = finalInfo();
  const total = dayDiff(k.start, k.end) + 1, gone = Math.min(Math.max(dayDiff(k.start, t) + 1, 0), total);
  const week = Math.max(1, Math.ceil(gone / 7)), weeks = Math.ceil(total / 7), left = dayDiff(t, k.end);
  const due = srsDue(), tracked = srsDue(true).length;
  const byC = new Map(); due.forEach(key => { const it = srsKeyItem(key); if (it) byC.set(it.c, (byC.get(it.c) || 0) + 1); });
  const bms = bmLoad().filter(b => S.byId[b.id]);
  const started = t >= k.start, lastWeek = started && left >= 0 && left <= 7;
  const days = PS.get("days", {}), sk = myStreak(), nToday = dayN(days, t), tmT = tmTot(P, t);
  const hasCx = cxAny(), cont = contList(), nx = started && nextUnread(k), prep = kurulPrep(k.id);
  const todayCard = '<div class="card today"><div class="th">' + icon("today") + "<b>Bugün</b>"
    + '<span class="sk' + (dayActive(P, t) ? " on" : "") + '" title="' + esc(STREAK_TXT) + '">' + icon("flame") + sk + " gün</span>"
    + '<span class="muted small">' + nToday + " soru" + (tmT ? " · " + fmtDur(tmT) : "") + "</span></div>"
    + examRows()
    + (due.length ? '<a class="trow due" href="#/tekrar?s=1"><span class="ti">' + icon("rep") + '</span><span class="tx"><b>' + due.length + ' soru tekrar bekliyor</b><small>' + Array.from(byC.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, n]) => esc(c) + " " + n).join(" · ") + '</small></span><span class="btn flame sm">Başla</span></a>'
      : '<a class="trow" href="#/tekrar"><span class="ti">' + icon("rep") + '</span><span class="tx"><b>Bugün tekrar yok</b><small>' + (tracked ? "Listede " + tracked + " soru" : "Testte yanlışların buraya düşer") + "</small></span>" + icon("chev", "chev") + "</a>")
    + planToday()
    + (cont.length ? '<div class="tsub">Kaldığın yer</div>' + cont.join("") : "")
    + (nx ? '<div class="tsub">Sıradaki</div><a class="trow" href="#/d/' + nx.id + '">' + kindBox(nx.k) + '<span class="tx"><b>' + esc(nx.t) + "</b><small>" + esc(nx.c) + " · " + nx.n + " slayt" + (deckQn(nx.id) ? " · " + deckQn(nx.id) + " soru" : "") + "</small></span>" + icon("chev", "chev") + "</a>" : "")
    + "</div>";
  const hero = F && F.on
    ? '<div class="card hero"><div class="k">Final dönemi · ' + esc(F.d.name) + (F.est ? " · tarihler tahmini" : "") + "</div><h3>Final sınavları</h3>"
      + '<div class="meta"><span>' + fdate(F.start) + " – " + fdate(F.end, true) + "</span><span>Bütün kurulların soruları tekrar ve denemelerde</span></div>"
      + '<div class="row-btns"><a class="btn" href="#/karma?final=1">' + icon("mix") + "Final denemesi</a>" + (hasCx ? '<a class="btn" href="#/cikmis">' + icon("star") + "Çıkmışlar</a>" : "") + "</div></div>"
    : '<div class="card hero"><div class="k">Kurul ' + k.no + (started ? " · " + week + ". hafta / " + weeks : " · yakında") + (lastWeek ? ' <span class="lw">Son hafta</span>' : "") + '</div><h3>' + esc(k.name) + "</h3>"
      + '<div class="prog"><i style="width:' + Math.round(100 * gone / total) + '%"></i></div>'
      + '<div class="meta"><span>' + fdate(k.start) + " – " + fdate(k.end) + "</span>" + (left >= 0 ? "<span>Kurul sınavına <b>" + left + " gün</b></span>" : "") + "</div>"
      + (prepLine(prep, 1) ? '<div class="meta prep"><span>' + prepLine(prep, 1) + "</span></div>" : "")
      + '<div class="row-btns"><a class="btn" href="#/lib/' + k.id + '">Kurula git ' + icon("chev") + "</a>"
      + (prep.nQ ? '<a class="btn" href="#/karma?g=' + k.id + '&prova=1">' + icon("test") + "Kurul provası</a>" : "")
      + (lastWeek ? '<a class="btn" href="#/karma?w=1&g=' + k.id + '">' + icon("mix") + "Zayıf konulardan</a>" : "")
      + "</div></div>";
  main().innerHTML = bar({ title: NAME, crumb: fdate(t, true) + (P && P.name ? " · " + esc(P.name) : ""), actions: '<a class="ibtn" href="#/ayarlar" aria-label="Ayarlar">' + icon("set") + "</a>" })
    + '<div class="page">' + hero   // kurul kartı ve kutular hep en üstte (Buğra'nın isteği)
    + '<div class="qrow">'
    + '<a class="card qb" href="#/karma">' + icon("mix") + "<b>Karma</b></a>"
    + (hasCx ? '<a class="card qb" href="#/cikmis">' + icon("star") + "<b>Çıkmışlar</b></a>" : "")
    + (S.cat.lex || S.cat.lat ? '<a class="card qb" href="#/sozluk">' + icon("lex") + "<b>Latince</b></a>" : "")
    + "</div>"
    + (welcomeCard() || updCard()) + scoreCard() + todayCard
    + (bms.length ? '<h2 class="sec">İşaretli sayfalar' + (bms.length > 4 ? ' · <a href="#/isaretler" style="color:var(--accent)">tümü (' + bms.length + ")</a>" : "") + '</h2><div class="card list">' + bms.slice(0, 4).map(bmRow).join("") + "</div>" : "")
    + "</div>";
  bindUpd(); bindScoreCard();
  plBind(main(), () => { const sc = main().scrollTop; viewHome(); main().scrollTop = sc; });
  $$("[data-xp]").forEach(b => b.onclick = () => { const X = EXP[+b.dataset.xp]; if (!X) return; sheet("<h3>" + esc(X.t) + '</h3><div class="xbtns">' + X.h + '</div><div class="row-btns" style="margin-top:10px"><button class="btn ghost" data-close>Kapat</button></div>'); bindOff(); });
  const sx = $("#syhx"); if (sx) sx.onclick = () => { LS.set("ml.syh", 1); $("#synch").remove(); };
  bindOff();
}
// Güncellemeden sonra ana sayfada bir kez görünen kısa not (cihaz başına)
function updCard() {
  const seen = LS.get("ml.seenv", null);
  const news = seen == null || vcmp(seen, VERSION) > 0 ? CHANGES.slice(0, 1) : CHANGES.filter(c => vcmp(c.v, seen) > 0);   // 14 Ara: 2.4–2.5.1 tek 2.3 notunda birleşti; onları görmüş cihaz 2.3 notunu yine görür   // ilk kez açan cihaz yalnız son sürümü görür
  if (!news.length) return "";
  return '<div class="card upd" id="updc"><div class="uh"><span class="k">Yeni sürüm</span><b>MedLock ' + VERSION + '</b><button class="ibtn" id="updx" aria-label="Kapat">' + icon("close") + "</button></div>"
    + news.map(c => '<div class="uv">' + (news.length > 1 ? "<small>" + c.v + "</small>" : "") + "<ul>" + c.l.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div>").join("")
    + '<div class="row-btns"><button class="btn primary" id="updok">Tamam</button><a class="btn ghost" href="#/yenilikler">Bütün sürümler</a></div></div>';
}
function bindUpd() {
  const done = () => { LS.set("ml.seenv", VERSION); const c = $("#updc"); if (c) c.remove(); };
  ["#updx", "#updok"].forEach(s => { const b = $(s); if (b) b.onclick = done; });
}
function viewChanges() {
  setNav("ayarlar");
  LS.set("ml.seenv", VERSION);
  main().innerHTML = bar({ title: "Yenilikler", back: "#/ayarlar", crumb: "Şu an " + VERSION + " · büyük güncelleme 0.1, küçük düzeltme 0.0.1 artar" })
    + '<div class="page narrow">' + CHANGES.map(c => '<div class="card chg"><div class="ch"><b>' + c.v + "</b>" + (c.v === VERSION ? '<span class="now">Şu an</span>' : "") + (c.d ? '<span class="muted small">' + fdate(c.d, true) + "</span>" : "") + "</div><ul>"
      + c.l.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></div>").join("") + "</div>";
}
function viewRecent() {
  setNav("yeni");
  let lastM = "", rows = "";
  S.cat.items.forEach(it => {
    const m = it.d ? MONTHS[+it.d.slice(5, 7) - 1] + " " + it.d.slice(0, 4) : "Tarihsiz";
    if (m !== lastM) { if (rows) rows += "</div>"; rows += '<div class="month">' + m + '</div><div class="card list">'; lastM = m; }
    rows += itemRow(it, { course: 1, noHoca: 1 });
  });
  main().innerHTML = bar({ title: "Son eklenenler", back: "#/", crumb: S.cat.items.length + " öğe, en yeni üstte" }) + '<div class="page narrow">' + rows + (rows ? "</div>" : "") + "</div>";
}

function installCard() {
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone || LS.get("ml.noinst")) return "";
  return '<div class="card tile" style="margin-top:12px" id="instc"><img src="icons/64.png" width="40" height="40" style="border-radius:10px" alt=""><span class="txt"><b>Ana ekrana ekle</b><span class="muted small">Uygulama gibi açılır, çevrimdışı da çalışır.</span></span>'
    + '<a class="btn" href="#/kurulum">Nasıl?</a><button class="ibtn" onclick="localStorage.setItem(\'ml.noinst\',\'1\');this.parentNode.remove()" aria-label="Kapat">' + icon("close") + "</button></div>";
}
function viewBookmarks() {
  setNav("home");
  const bms = bmLoad().filter(b => S.byId[b.id]);
  main().innerHTML = bar({ title: "İşaretli sayfalar", back: "#/" }) + '<div class="page narrow">'
    + (bms.length ? '<div class="card list">' + bms.map(bmRow).join("") + "</div>" : '<div class="card empty">Henüz işaretli sayfa yok. Slayt açıkken üstteki işaret düğmesine dokun.</div>') + "</div>";
}

/* ---------- Plan (2.4, Efe'nin isteği): haftalık çalışma planı ----------
   Profilde "pl" {nid: {d: gün, id: slayt destesi, at, ok?, del?}}; senkronda kayıt bazında en yeni kazanır.
   Bitti sayılır: elle işaret (ok), o gün ya da sonra "Okudum" (rd), ya da o gün o desteden en az PL_Q soru. */
const PL_Q = 5;
const WDL = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const wdi = iso => (new Date(iso + "T12:00").getDay() + 6) % 7;
function plAll() { return Object.entries(PS.get("pl", {})).filter(([k, x]) => x && !x.del && x.d && S.byId[x.id]).map(([k, x]) => Object.assign({ nid: k }, x)); }
function plDay(d) { return plAll().filter(x => x.d === d).sort((a, b) => (a.at0 || a.at) - (b.at0 || b.at)); }
function plSet(nid, o) { const X = Object.assign({}, PS.get("pl", {})); X[nid] = o; PS.set("pl", X); }
// o gün o desteden çözülen soru sayısı (soru geçmişinin konu → deste eşlemesiyle)
let PLQ = null;
function plQ(d, id) {
  if (!PLQ || PLQ.at < Date.now() - 3000) {
    PLQ = { at: Date.now(), m: new Map() };
    Object.values(PS.get("qh", {})).forEach(h => {
      if (!h || !h.c || !h.t) return;
      const dk = tdeck(h.c, tname(h.c, h.t)); if (!dk) return;
      (h.hh || []).forEach(([dd]) => { const k = dd + "|" + dk; PLQ.m.set(k, (PLQ.m.get(k) || 0) + 1); });
    });
  }
  return PLQ.m.get(d + "|" + id) || 0;
}
function plDone(x) {
  if (x.ok) return true;
  const r = PS.get("rd", {})[x.id];
  if (r && r.ok && r.at && isoDay(new Date(r.at)) >= x.d) return true;
  return plQ(x.d, x.id) >= PL_Q;
}
function plRow(x, opt) {
  const it = S.byId[x.id], done = plDone(x), nq = plQ(x.d, x.id);
  const st = done ? (x.ok ? "Bitti" : "Bitti · " + (nq >= PL_Q ? nq + " soru" : "okundu")) : nq ? nq + " soru çözüldü" : it.n + " slayt";
  return '<div class="plrow' + (done ? " done" : "") + '"><button class="plck" data-plk="' + x.nid + '" aria-label="' + (done ? "Bitmedi say" : "Bitti say") + '">' + (done ? icon("check") : "") + "</button>"
    + '<a class="tx" href="#/d/' + it.id + '"><b>' + esc(it.t) + '</b><small><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(it.c) + " · " + st + "</small></a>"
    + (opt && opt.del ? '<button class="ibtn sm" data-pld="' + x.nid + '" aria-label="Plandan çıkar">' + icon("close") + "</button>" : "") + "</div>";
}
function plBind(root, redraw) {
  $$("[data-plk]", root).forEach(b => b.onclick = () => {
    const X = PS.get("pl", {}), x = X[b.dataset.plk]; if (!x) return;
    const done = plDone(Object.assign({}, x, { ok: 0 }));
    // otomatik bitmişse elle geri alınamaz; elle işaret yalnız kendi işaretini açıp kapatır
    if (done && !x.ok) return toast("Okudun ya da " + PL_Q + "+ soru çözdün, bitmiş sayılıyor");
    plSet(b.dataset.plk, Object.assign({}, x, { ok: x.ok ? 0 : 1, at: Date.now() })); redraw();
  });
  $$("[data-pld]", root).forEach(b => b.onclick = () => { plSet(b.dataset.pld, { del: 1, at: Date.now() }); redraw(); toast("Plandan çıkarıldı"); });
}
function viewPlan(q) {
  setNav("plan");
  const t = today(), ws = q && q.get("w") && /^\d{4}-\d\d-\d\d$/.test(q.get("w")) ? weekStart(q.get("w")) : weekStart(t);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const all = days.flatMap(plDay), nd = all.filter(plDone).length;
  const lbl = ws === weekStart(t) ? "Bu hafta" : ws === addDays(weekStart(t), 7) ? "Gelecek hafta" : ws === addDays(weekStart(t), -7) ? "Geçen hafta" : fdate(ws) + " – " + fdate(addDays(ws, 6));
  main().innerHTML = bar({ title: "Plan", crumb: "Haftalık çalışma planı", back: "#/" }) + '<div class="page narrow">'
    + '<div class="plweek"><a class="ibtn" href="#/plan?w=' + addDays(ws, -7) + '" aria-label="Önceki hafta">' + icon("back") + '</a><div><b>' + lbl + '</b><small>' + fdate(ws) + " – " + fdate(addDays(ws, 6)) + (all.length ? " · " + nd + "/" + all.length + " bitti" : "") + '</small></div><a class="ibtn" href="#/plan?w=' + addDays(ws, 7) + '" aria-label="Sonraki hafta">' + icon("chev") + "</a></div>"
    + (all.length ? "" : '<p class="muted small plhint">Her güne çalışacağın konuları ekle. Desteyi "Okudum" diye işaretleyince ya da o gün o konudan en az ' + PL_Q + " soru çözünce kendiliğinden bitti sayılır.</p>")
    + days.map(d => {
      const xs = plDay(d), past = d < t;
      return '<div class="card plday' + (d === t ? " now" : "") + (past ? " past" : "") + '"><div class="plh"><b>' + WDL[wdi(d)] + "</b><span>" + fdate(d) + (d === t ? " · bugün" : "") + "</span>"
        + '<button class="btn sm" data-pla="' + d + '">' + icon("plus") + "Ekle</button></div>"
        + xs.map(x => plRow(x, { del: 1 })).join("") + "</div>";
    }).join("")
    + (all.length ? "" : (() => { const prev = days.map(d => addDays(d, -7)).flatMap(plDay); return prev.length ? '<button class="btn" id="plcp">' + icon("copy") + "Geçen haftanın planını kopyala (" + prev.length + ")</button>" : ""; })())
    + "</div>";
  const redraw = () => { const s = main().scrollTop; viewPlan(q); main().scrollTop = s; };
  plBind(main(), redraw);
  $$("[data-pla]").forEach(b => b.onclick = () => planAddSheet(b.dataset.pla, redraw));
  const cp = $("#plcp"); if (cp) cp.onclick = () => {
    const X = Object.assign({}, PS.get("pl", {})), now = Date.now(); let i = 0;
    days.forEach(d => plDay(addDays(d, -7)).forEach(x => { X["p" + (now + i++).toString(36)] = { d, id: x.id, at: now, at0: now + i }; }));
    PS.set("pl", X); redraw(); toast(i + " konu kopyalandı");
  };
}
function planAddSheet(d, redraw) {
  const K = S.cat.kurullar.filter(k => S.cat.items.some(i => i.g === k.id && i.k === "slayt"));
  const gs = K.map(k => k.id).concat(specialGs().filter(g => S.cat.items.some(i => i.g === g && i.k === "slayt")));
  let g = LS.get("ml.plg", "") ; if (!gs.includes(g)) g = gs.includes(currentKurul().id) ? currentKurul().id : gs[0];
  let c = LS.get("ml.plc", "");
  const sel = new Set(plDay(d).map(x => x.id));
  const bg = sheet('<h3>' + WDL[wdi(d)] + " · " + fdate(d) + '</h3><p class="muted small">Konuları seç</p><div id="plk"></div><div id="plc"></div><div class="card list pllist" id="pll"></div>'
    + '<div class="row-btns"><button class="btn primary" id="plok">' + icon("check") + 'Ekle</button><button class="btn ghost" data-close>Vazgeç</button></div>');
  const pick = new Set();
  const draw = () => {
    const decks = S.cat.items.filter(i => i.g === g && i.k === "slayt");
    const cs = Array.from(new Set(decks.map(i => i.c)));
    if (!cs.includes(c)) c = cs[0];
    $("#plk", bg).innerHTML = gs.length > 1 ? '<div class="chips">' + gs.map(x => '<button class="chip' + (x === g ? " on" : "") + '" data-g="' + x + '">' + (kurulById(x).no ? "Kurul " + kurulById(x).no : "Ortak") + "</button>").join("") + "</div>" : "";
    $("#plc", bg).innerHTML = '<div class="chips">' + cs.map(x => '<button class="chip' + (x === c ? " on" : "") + '" data-c="' + esc(x) + '"><i class="cdot" style="background:' + ccol(x) + '"></i>' + esc(x) + "</button>").join("") + "</div>";
    const ds = decks.filter(i => i.c === c).sort((a, b) => (a.d || "").localeCompare(b.d || ""));
    $("#pll", bg).innerHTML = ds.map(i => '<label class="crow"><input type="checkbox" data-id="' + i.id + '"' + (pick.has(i.id) || sel.has(i.id) ? " checked" : "") + (sel.has(i.id) ? " disabled" : "") + '><span class="txt"><b>' + esc(i.t) + '</b><small class="muted">' + i.n + " slayt" + (deckQn(i.id) ? " · " + deckQn(i.id) + " soru" : "") + ((PS.get("rd", {})[i.id] || {}).ok ? " · okundu" : "") + (sel.has(i.id) ? " · planda" : "") + "</small></span></label>").join("") || '<div class="crow muted">Bu derste slayt yok</div>';
    $$("[data-g]", bg).forEach(b => b.onclick = () => { g = b.dataset.g; LS.set("ml.plg", g); draw(); });
    $$("[data-c]", bg).forEach(b => b.onclick = () => { c = b.dataset.c; LS.set("ml.plc", c); draw(); });
    $$("[data-id]", bg).forEach(b => b.onchange = () => { b.checked ? pick.add(b.dataset.id) : pick.delete(b.dataset.id); });
  };
  draw();
  $("#plok", bg).onclick = () => {
    if (!pick.size) return toast("Konu seçmedin");
    const X = Object.assign({}, PS.get("pl", {})), now = Date.now(); let i = 0;
    pick.forEach(id => { X["p" + (now + i).toString(36) + i] = { d, id, at: now, at0: now + i }; i++; });
    PS.set("pl", X); bg.close(); redraw(); toast(i + " konu eklendi");
  };
}
// Ana sayfadaki Bugün kartı: bugünün planı ve dünden kalanlar
function planToday() {
  const t = today(), xs = plDay(t), left = plAll().filter(x => x.d < t && x.d >= addDays(t, -6) && !plDone(x));
  if (!xs.length && !left.length) return "";
  const nd = xs.filter(plDone).length;
  return '<div class="tsub">Bugünün planı' + (xs.length ? " · " + nd + "/" + xs.length : "") + '<a class="lnk" href="#/plan">Plan ›</a></div><div class="plbox">' + xs.map(x => plRow(x)).join("")
    + (left.length ? '<a class="plleft" href="#/plan">' + left.length + " konu önceki günlerden kaldı ›</a>" : "") + "</div>";
}

/* ---------- views: library ---------- */
function viewLib(q) {
  setNav("lib");
  const t = today();
  const card = (k, cls) => {
    const its = S.cat.items.filter(i => i.g === k.id);
    // 1.12: kartta yalnız konu (slayt destesi) ve soru sayısı
    const nd = its.filter(i => i.k === "slayt").length, nq = its.filter(i => i.k === "test" && !i.cx && !i.nb).reduce((a, x) => a + (x.n || 0), 0);
    const cnt = its.length ? [nd ? nd + " konu" : its.length + " dosya", nq ? nq + " soru" : ""].filter(Boolean).join(" · ") : "";
    const now = k.start && t >= k.start && t <= k.end;
    return '<a class="card kurul ' + (cls || "") + '" href="#/lib/' + k.id + '">' + (k.no ? '<span class="no">KURUL ' + k.no + "</span>" : '<span class="no">' + esc(donemById(k.dn).name.toLocaleUpperCase("tr")) + "</span>")
      + "<h3>" + esc(k.name) + "</h3>" + (k.start ? '<span class="d">' + fdate(k.start) + " – " + fdate(k.end, true) + "</span>" : '<span class="d">Kurul dışı dersler</span>')
      + '<span class="cnt">' + (cnt || "Henüz içerik yok") + "</span>"
      + (now ? '<span class="st now">Şu an</span>' : k.end && t > k.end ? '<span class="st">Bitti</span>' : k.start && t < k.start ? '<span class="st">Yaklaşıyor</span>' : "") + "</a>";
  };
  const DN = donemler().slice().reverse(), curDn = donemOf(currentKurul().id).id;
  const sec = d => {
    const ks = S.cat.kurullar.filter(k => (k.dn || "d1") === d.id);
    const sp = specialGs().map(kurulById).filter(k => (k.dn || "d1") === d.id);
    // 1.12: kurullar sırayla (I, II, III, IV), ortak dersler en sonda tam genişlikte
    return '<h2 class="sec" id="dn-' + d.id + '">' + esc(d.name) + (d.yil ? ' <span class="muted">· ' + esc(d.yil) + "</span>" : "") + "</h2>"
      + '<div class="grid kgrid">' + ks.slice().sort((a, b) => (a.no || 0) - (b.no || 0)).map(k => card(k, k.start > t ? "future" : k.end && t > k.end ? "past" : "")).join("") + sp.map(k => card(k, "wide")).join("") + "</div>";
  };
  main().innerHTML = bar({ title: "Kütüphane", crumb: crumbs([["Tıp", ""]]), actions: '<button class="ibtn" id="upb" title="Dosya ekle" aria-label="Dosya ekle">' + icon("plus") + "</button>" }) + '<div class="page">'
    + (cxAny() ? '<a class="card tile" href="#/cikmis" style="margin-top:4px"><span class="big">' + icon("star") + '</span><span class="txt"><b>Çıkmışlar</b><span class="muted small">Kurul sınavlarının çıkmış soruları: çözülebilir test ve orijinal PDF</span></span>' + icon("chev", "chev") + "</a>" : "")
    + DN.filter(d => d.id === curDn).concat(DN.filter(d => d.id !== curDn)).map(sec).join("")
    + (S.cat.lex || S.cat.lat ? '<h2 class="sec">Ek kaynaklar</h2><a class="card tile" href="#/sozluk"><span class="big">' + icon("lex") + '</span><span class="txt"><b>Anatomi Latincesi</b><span class="muted small">Terim çözücü, kelimeler, dilbilgisi, alıştırma ve kökler</span></span>' + icon("chev", "chev") + "</a>" : "")
    + "</div>";
  $("#upb").onclick = () => uploadSheet();
  const dn = q && q.get("dn"), el = dn && donemler().length > 1 && document.getElementById("dn-" + dn);
  if (el) el.scrollIntoView();
}
function viewKurul(g) {
  const k = kurulById(g);
  if (!k) return notFound();
  setNav("k:" + g);
  const cs = coursesOf(g);
  const cx = cxGroups().find(x => x.g === g);
  main().innerHTML = bar({ title: k.no ? "Kurul " + k.no + " · " + k.name : k.name, crumb: crumbFor(g, null, "dn"), back: "#/lib" })
    + '<div class="page">' + (k.start ? '<p class="muted small" style="margin:0 0 6px">' + fdate(k.start, true) + " – " + fdate(k.end, true) + (k.end >= today() ? " · kurul sınavına " + dayDiff(today(), k.end) + " gün" : "") + "</p>" : "")
    + (() => { const pr = kurulPrep(g), L = prepLine(pr, 1), off = S.cat.items.some(i => i.g === g && i.k !== "video");
      return L || pr.nQ || off ? '<div class="kprep"><span class="muted small">' + L + "</span>" + (pr.nQ && k.no ? '<a class="btn sm" href="#/karma?g=' + g + '&prova=1">' + icon("test") + "Kurul provası</a>" : "")
        + (off ? '<button class="btn sm" data-off="' + g + '" data-sz="1" title="İnternet olmadan da açılsın diye bütün kurulu cihaza indir">' + icon("dl") + "İndir</button>" : "") + "</div>" : ""; })()
    + (cs.length ? '<div class="card list crs">' + cs.map(o => {
      // 1.11: ders satırı = konu (slayt destesi) ve soru sayısı, okunan destelere göre çubuk
      const rd = PS.get("rd", {}), dk = o.items.filter(i => i.k === "slayt"), rdn = dk.filter(d => rd[d.id] && rd[d.id].ok).length;
      const nq = o.items.filter(i => i.k === "test" && !i.cx && !i.nb).reduce((a, t) => a + (t.n || 0), 0);
      const cnt = (dk.length ? "<span><b>" + dk.length + "</b> konu</span>" : "<span><b>" + o.items.length + "</b> dosya</span>") + (nq ? "<span><b>" + nq + "</b> soru</span>" : "") + (rdn ? "<span>" + rdn + "/" + dk.length + " okundu</span>" : "");
      return '<a class="course" href="#/lib/' + g + "/" + slug(o.c) + '"><span class="bar-c" style="background:' + ccol(o.c) + '"></span><span class="txt"><b>' + esc(o.c) + '</b><span class="cnt">' + cnt + "</span>"
        + (rdn ? '<span class="pbar"><i class="' + (rdn === dk.length ? "ok" : "") + '" style="width:' + Math.round(100 * rdn / dk.length) + '%"></i></span>' : "") + "</span>" + icon("chev", "chev") + "</a>";
    }).join("") + "</div>" : '<div class="card empty">Bu kurula henüz içerik eklenmedi. Ders dosyaları Drive’a yüklendikçe burada görünecek.</div>')
    + (cx ? '<h2 class="sec" id="sec-cikmis">Çıkmışlar</h2><div class="card list"><a class="it" href="#/cikmis?g=' + g + '">' + kindBox("cikmis") + '<div class="txt"><div class="t">Kurul ' + esc(k.no) + ' çıkmışları</div><div class="m"><span>' + cx.rows.map(r => esc(r.c)).join(" · ") + "</span></div></div>" + icon("chev", "chev") + "</a></div>" : "")
    + "</div>";
  const sec = parseHash().q.get("s");
  if (sec) { const el = document.getElementById("sec-" + sec); if (el) el.scrollIntoView(); }
  bindOff();
}
function kurulSection(g, kind, title, id) {
  const its = S.cat.items.filter(i => i.g === g && i.k === kind && !i.cx);
  return its.length ? '<h2 class="sec" id="sec-' + id + '">' + title + '</h2><div class="card list">' + its.map(it => itemRow(it, { prefix: 1, noHoca: 1 })).join("") + "</div>" : "";
}
// Okuma durumu: rd[id] = {p: son sayfa, m: en ileri sayfa, ok: okundu işareti}
function rdSet(id, p, ok) {
  const R = Object.assign({}, PS.get("rd", {})), o = Object.assign({ p: 1, m: 0 }, R[id]);
  if (p) { o.p = p; o.m = Math.max(o.m || 0, p); }
  if (ok !== undefined) o.ok = ok ? 1 : 0;
  o.at = Date.now(); R[id] = o; PS.set("rd", R); return o;
}
const cxDeckN = deck => S.cat.items.filter(t => t.k === "test" && t.cx).reduce((a, t) => a + ((t.dk || []).find(d => d[0] === deck) || [0, 0])[1], 0);
function rdTag(it) {
  const o = PS.get("rd", {})[it.id];
  return o && o.ok ? '<span class="tag ok">' + icon("check") + "okundu</span>" : o && o.m > 1 ? '<span class="tag">' + (it.k === "slayt" ? "slayt " : "s. ") + o.m + "/" + it.n + "</span>" : "";
}
function viewCourse(g, cs) {
  const k = kurulById(g);
  const items = courseItems(g, cs);
  if (!k || !items.length) return notFound();
  setNav("k:" + g);
  const c = items[0].c, fk = g + "/" + cs;
  const F = S.filters[fk] || (S.filters[fk] = { h: "", k: "", q: "", by: "konu" });
  const hocas = Array.from(new Set(items.map(i => i.h).filter(Boolean)));
  const kinds = KORDER.filter(kk => items.some(i => i.k === kk));
  // Konu = slayt destesi; not/özet/video "kn" ile, test ağırlıklı destesiyle bağlanır
  const decks = items.filter(i => i.k === "slayt");
  const groups = decks.map(d => ({ d, its: [d] })), byDeck = new Map(groups.map(G => [G.d.id, G]));
  const multi = [], loose = [], cxs = [], dzs = [];
  items.forEach(it => {
    if (it.k === "slayt") return;
    if (it.dz) { dzs.push(it); return; }   // 2.3: dersin tekrar özeti sayfanın başında, konu kartlarına dağılmaz
    if (it.k === "cikmis" || (it.k === "test" && it.cx)) { cxs.push(it); return; }
    if (it.k === "test") { multi.push(it); return; }   // 1.6: sorular konu konu soru bankasında; hazır testler tek başlıkta
    const kn = [].concat(it.kn || []).filter(id => byDeck.has(id));
    if (kn.length) kn.forEach(id => byDeck.get(id).its.push(it)); else loose.push(it);
  });
  const okRow = it => (!F.h || it.h === F.h) && (!F.k || it.k === F.k);
  const qf = () => fold(F.q || "").trim();
  const hitT = (t, q) => !q || fold(t || "").includes(q);
  const grp = (title, its, extra, open) => {
    const q = qf(), vis = its.filter(okRow).filter(it => !q || hitT(title, q) || hitT(it.t, q) || hitT(it.h, q));
    if (!vis.length) return "";
    return '<div class="kgrp"><div class="kh"><b>' + esc(title) + "</b>" + (extra || "") + '</div><div class="card list">' + vis.map(it => itemRow(it, { noHoca: !!F.h || plain(), tag: it.k === "slayt" || it.k === "not" || it.k === "ozet" ? rdTag(it) : "" })).join("") + "</div></div>";
  };
  const plain = () => F.by === "konu" && !qf() && !F.k && !F.h;   // süzgeç yoksa konu kartları
  // 1.10: konu = tek kart (başlık, vurgu/çıkmış etiketi, okuma çubuğu, altında Slayt · Not · Kart · Soru düğmeleri)
  const tcard = G => {
    const d = G.d, n = deckQn(d.id), cx = cxDeckN(d.id), hv = (d.hv || []).length;
    const o = PS.get("rd", {})[d.id], pc = o ? (o.ok ? 100 : Math.round(100 * (o.m || 0) / (d.n || 1))) : 0;
    const L = BK ? BK.get(d.id) || [] : null, st = L && L.length ? bankStat(L) : null;
    const seen = {}, btn = it => { const K = KIND[it.k] || KIND.not, oz = notAdi(it); if (!oz) seen[it.k] = (seen[it.k] || 0) + 1;
      return '<a class="tcb" style="--kc:' + K.c + '" href="' + itemHref(it) + '" title="' + esc(it.t + (it.u ? " · Yükleyen: " + it.u : "")) + '">' + icon(K.ic) + esc(oz || K.l + (seen[it.k] > 1 ? " " + seen[it.k] : "")) + (it.k === "kart" && it.n ? " <small>" + it.n + "</small>" : "") + "</a>"; };
    const others = G.its.filter(it => it !== d).sort((a, b) => KORDER.indexOf(a.k) - KORDER.indexOf(b.k));
    return '<div class="card tcard"><a class="tc-h" href="' + itemHref(d) + '"><b>' + esc(d.t) + '</b><span class="tc-m"><span>' + (d.d && !d.dq ? fdate(d.d) + " · " : "") + d.n + " slayt</span>" + (o && o.ok ? '<span class="ok">' + icon("check") + "okundu</span>" : o && o.m > 1 ? "<span>" + o.m + "/" + d.n + " okundu</span>" : "") + "</span></a>"
      + (hv || cx ? '<div class="tc-t">' + (hv ? '<button type="button" class="tag hv" data-hvs="' + d.id + '">' + icon("star") + "hoca " + hv + " yer vurguladı ›</button>" : "") + (cx ? '<button type="button" class="tag cx" data-cxs="' + d.id + '">' + icon("star") + "çıkmışta " + cx + " soru ›</button>" : "") + "</div>" : "")
      + (pc ? '<span class="pbar"><i class="' + (o && o.ok ? "ok" : "") + '" style="width:' + pc + '%"></i></span>' : "")
      + '<div class="tc-a">' + btn(d) + others.map(btn).join("")
      + (n || (L && L.length) ? '<button type="button" class="tcb" style="--kc:' + KIND.test.c + '" data-bq="' + d.id + '">' + icon("test") + "Soru <small>" + (st && st.done ? st.done + "/" + st.n : L ? L.length : n) + "</small></button>" : "")
      + '<button type="button" class="tcb" style="--kc:' + KIND.slayt.c + '" data-dl="' + d.id + '" title="Slaytı cihaza indir (PDF)">' + icon("dl") + "İndir</button>"
      + "</div></div>";
  };
  const render = () => {
    let rows = "";
    if (plain()) {
      rows = grp("Tekrar özeti", dzs) + groups.sort((a, b) => (b.d.d || "").localeCompare(a.d.d || "")).map(tcard).join("")
        + grp("Hazır testler", multi) + grp(groups.length ? "Diğer notlar" : "Notlar ve dosyalar", loose) + grp("Çıkmışlar", cxs);
    } else if (F.by === "konu") {
      rows = groups.sort((a, b) => (b.d.d || "").localeCompare(a.d.d || "")).map(G => {
        const n = deckQn(G.d.id), cx = cxDeckN(G.d.id);
        const hv = (G.d.hv || []).length;
        return grp(G.d.t, G.its, (cx ? '<button type="button" class="tag cx" data-cxs="' + G.d.id + '">' + icon("star") + "çıkmışta " + cx + " soru ›</button>" : "") + (hv ? '<button type="button" class="tag hv" data-hvs="' + G.d.id + '">' + icon("star") + "hoca " + hv + " yer vurguladı ›</button>" : "") + (n ? '<button type="button" class="tag bq" data-bq="' + G.d.id + '">' + icon("test") + n + " soru ›</button>" : ""));
      }).join("")
        + grp("Hazır testler", multi) + grp(groups.length ? "Diğer notlar" : "Notlar ve dosyalar", dzs.concat(loose)) + grp("Çıkmışlar", cxs);
    } else {
      const q = qf(); let lastM = "";
      items.filter(okRow).filter(it => !q || hitT(it.t, q) || hitT(it.h, q)).forEach(it => {
        const m = it.dq ? "Tarihsiz" : it.d ? MONTHS[+it.d.slice(5, 7) - 1] + " " + it.d.slice(0, 4) : "";
        if (m !== lastM) { if (rows) rows += "</div>"; rows += '<div class="month">' + m + '</div><div class="card list">'; lastM = m; }
        rows += itemRow(it, { noHoca: !!F.h, tag: rdTag(it) });
      });
      if (rows) rows += "</div>";
    }
    $("#flt").innerHTML = '<div class="chips"><button class="chip' + (F.by === "konu" ? " on" : "") + '" data-f="by" data-v="konu">Konuya göre</button><button class="chip' + (F.by === "tarih" ? " on" : "") + '" data-f="by" data-v="tarih">Tarihe göre</button></div>'
      + (hocas.length > 1 ? '<div class="flabel">Hoca</div><div class="chips">' + chip("h", "", "Tümü", items.length) + hocas.map(h => chip("h", h, h, items.filter(i => i.h === h).length)).join("") + "</div>" : "")
      + (kinds.length > 1 ? '<div class="flabel">Tür</div><div class="chips">' + chip("k", "", "Tümü", null) + kinds.map(kk => chip("k", kk, KIND[kk].l, items.filter(i => i.k === kk && (!F.h || i.h === F.h)).length)).join("") + "</div>" : "");
    const pend = (S.cat.todo || []).filter(t => t.g === g && slug(t.c) === cs && (!F.k || t.kind === F.k) && (!F.h || t.h === F.h));
    if (pend.length && !qf()) rows += '<div class="month">Eklenmeyi bekleyen</div><div class="card list">' + pend.map(t => '<div class="it pend">' + kindBox(t.kind)
      + '<div class="txt"><div class="t">' + esc(t.t) + '</div><div class="m"><span>Drive’da · ' + Math.round((t.kb || 0) / 1024) + " MB</span><span>Dosya büyük olduğu için otomatik çekilemedi; sohbete ek olarak gönderilince eklenir.</span></div></div></div>").join("") + "</div>";
    drawBank();
    $("#rows").innerHTML = rows || '<div class="card empty">' + (qf() ? "Başlıklarda “" + esc(F.q) + "” geçmiyor." : "Bu filtreye uyan öğe yok.") + "</div>";
  };
  // Ders içi arama: başlıkları süzer, slayt ve notların içinde geçen sayfaları da gösterir
  let tq = 0;
  const contentHits = async () => {
    const qv = (F.q || "").trim(), box = $("#chits"); if (!box) return;
    if (qv.length < 2) { box.innerHTML = ""; return; }
    const I = await loadIndex(); if ((F.q || "").trim() !== qv || !$("#chits")) return;
    const ids = new Set(items.map(i => i.id)), H = searchHits(I, qv, o => ids.has(o.id));
    box.innerHTML = H.docs.length ? '<h2 class="sec">İçerikte geçenler · ' + H.docs.reduce((a, d) => a + d.pages.length, 0) + " sayfa</h2>" + docHitsHTML(H, 8) : "";
  };
  const chip = (f, v, l, n) => '<button class="chip' + (F[f] === v ? " on" : "") + '" data-f="' + f + '" data-v="' + esc(v) + '">' + esc(l) + (n != null ? '<span class="n">' + n + "</span>" : "") + "</button>";
  const toolsOn = () => F.t || !plain();
  main().innerHTML = bar({ title: c, crumb: crumbFor(g, null), back: "#/lib/" + g, actions: '<button class="ibtn" id="csb" title="Ara ve süz" aria-label="Ara ve süz">' + icon("search") + '</button><button class="ibtn" id="upb" title="Bu derse dosya ekle" aria-label="Dosya ekle">' + icon("plus") + "</button>" })
    + '<div class="page"><div id="ctools"' + (toolsOn() ? "" : " hidden") + '><div class="sbox csrch">' + icon("search") + '<input id="cq" type="search" placeholder="Bu derste ara: konu, başlık ya da slayttaki bir kelime" autocomplete="off" value="' + esc(F.q || "") + '"></div>'
    + '<div class="filters" id="flt"></div></div><div id="bank"></div><div id="rows"></div><div id="chits"></div></div>';
  $("#csb").onclick = () => { const t = $("#ctools"); F.t = t.hidden ? 1 : 0; t.hidden = !F.t && plain(); if (!t.hidden) $("#cq").focus(); };
  $("#flt").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; F[b.dataset.f] = b.dataset.v; F.t = 1; render(); });
  // Soru bankası: bütün testlerin soruları konu konu; açılınca testler yüklenir, ilerleme sonra dolar
  let BK = null;
  const bctx = { c, back: "#/lib/" + g + "/" + cs };
  const bankRows = () => groups.map(G => [G.d, BK ? BK.get(G.d.id) || [] : null, deckQn(G.d.id)]).filter(r => r[1] ? r[1].length : r[2]);
  function drawBank() {
    const box = $("#bank"); if (!box) return;
    if (F.by !== "konu" || qf() || (F.k && F.k !== "test")) { box.innerHTML = ""; return; }
    const R = bankRows(); if (!R.length) { box.innerHTML = ""; return; }
    const all = BK ? Array.from(BK.values()).reduce((a, L) => a.concat(L), []) : null;
    if (plain()) {
      const st = all ? bankStat(all) : null, pc = st && st.n ? Math.round(100 * st.done / st.n) : 0;
      box.innerHTML = '<div class="kgrp bank"><div class="card list"><button type="button" class="it bkr" data-bq="' + (R.length > 1 ? "_all" : R[0][0].id) + '">' + kindBox("test") + '<div class="txt"><div class="t">' + (R.length > 1 ? "Bütün konulardan soru çöz" : "Soru çöz") + '</div><div class="m"><span>' + (all ? all.length : R.reduce((a, r) => a + r[2], 0)) + " soru</span>" + (st ? "<span>çözdüğün " + st.done + (st.done ? " · " + st.ok + " doğru" : "") + "</span>" : "") + "</div>"
        + (st ? '<span class="pbar"><i class="' + (st.done && st.ok === st.done ? "ok" : "") + '" style="width:' + pc + '%"></i></span>' : "") + "</div>" + icon("chev", "chev") + "</button></div></div>";
      return;
    }
    box.innerHTML = '<div class="kgrp bank"><div class="kh"><b>Soru bankası</b><span class="muted small">' + (all ? all.length + " soru, bütün testlerden" : "bütün testlerden") + '</span></div><div class="card list">'
      + R.sort((x, y) => (y[0].d || "").localeCompare(x[0].d || "")).map(([d, L, n]) => { const st = L ? bankStat(L) : null, pc = st && st.n ? Math.round(100 * st.done / st.n) : 0;
        return '<button type="button" class="it bkr" data-bq="' + d.id + '">' + kindBox("test") + '<div class="txt"><div class="t">' + esc(d.t) + '</div><div class="m"><span>' + (L ? L.length : n) + " soru</span>" + (st ? "<span>çözdüğün " + st.done + (st.done ? " · " + st.ok + " doğru" : "") + "</span>" : "") + "</div>"
          + (st ? '<span class="pbar"><i class="' + (st.done && st.ok === st.done ? "ok" : "") + '" style="width:' + pc + '%"></i></span>' : "") + "</div>" + icon("chev", "chev") + "</button>"; }).join("")
      + (R.length > 1 ? '<button type="button" class="it bkr" data-bq="_all">' + kindBox("test") + '<div class="txt"><div class="t">Bütün konulardan karışık</div><div class="m"><span>' + (all ? all.length : R.reduce((a, r) => a + r[2], 0)) + " soru</span></div></div>" + icon("chev", "chev") + "</button>" : "")
      + "</div></div>";
  }
  const openBank = async id => {
    if (!BK) { toast("Sorular yükleniyor…"); BK = await bankPool(g, c); render(); }
    if (id === "_all") return bankSheet(c + " · karışık", Array.from(BK.values()).reduce((a, L) => a.concat(L), []), bctx);
    const d = S.byId[id], L = BK.get(id) || [];
    if (!L.length) return toast("Bu konudan henüz soru yok.");
    bankSheet(d.t, L, bctx);
  };
  $("#bank").addEventListener("click", e => { const b = e.target.closest("[data-bq]"); if (b) openBank(b.dataset.bq); });
  $("#rows").addEventListener("click", e => {
    const h = e.target.closest("[data-hvs]"), x = e.target.closest("[data-cxs]"), bq = e.target.closest("[data-bq]");
    const dl = e.target.closest("[data-dl]");
    if (dl) { docDownload(S.byId[dl.dataset.dl], dl); return; }
    if (h) deckHvSheet(S.byId[h.dataset.hvs]); else if (x) deckCxSheet(S.byId[x.dataset.cxs]); else if (bq) openBank(bq.dataset.bq);
  });
  $("#cq").addEventListener("input", e => { F.q = e.target.value; render(); clearTimeout(tq); tq = setTimeout(contentHits, 260); });
  render(); if (F.q) contentHits();
  $("#upb").onclick = () => uploadSheet({ g, c });
  bankPool(g, c).then(m => { BK = m; if ($("#rows")) render(); }).catch(() => {});
}

/* ---------- video (Drive'da durur) ---------- */
function viewVideo(id) {
  const it = S.byId[id];
  if (!it || it.k !== "video") return notFound();
  setNav("lib", true);
  const fid = encodeURIComponent((it.src || "").replace(/^drive:/, ""));
  main().innerHTML = '<div class="fill">' + bar({
    title: it.t, solid: 1, back: "#/lib/" + it.g + "/" + slug(it.c), crumb: crumbFor(it.g, it.c),
    actions: '<a class="btn" href="https://drive.google.com/file/d/' + fid + '/view" target="_blank" rel="noopener">Drive’da aç</a>',
  }) + '<div class="doc vdoc"><div class="vbox"><iframe src="https://drive.google.com/file/d/' + fid + '/preview" allow="autoplay; fullscreen" allowfullscreen title="' + esc(it.t) + '"></iframe></div>'
    + '<div class="vmeta"><div class="m">' + itemMeta(it, { course: 1 }) + '</div><p class="note">Video Drive’dan oynatılır, MedLock’a yüklenmez. Açılmazsa “Drive’da aç”a dokun; Drive’a o hesapla giriş yapmış olman gerekir. Çevrimdışı çalışmaz.</p></div></div></div>';
}

/* ---------- document viewer ---------- */
const URLS = new Map();          // "x/p" -> objectURL (küçük LRU)
function urlCache(key, url) {
  URLS.set(key, url);
  if (URLS.size > 80) { const [k0, u0] = URLS.entries().next().value; URLS.delete(k0); URL.revokeObjectURL(u0); }
}
async function pageURL(it, p) {
  const key = it.x + "/" + p;
  if (URLS.has(key)) return URLS.get(key);
  const b = await fetchBlob("d/" + it.x + "/" + p, it.v);
  const u = URL.createObjectURL(new Blob([b], { type: "image/webp" }));
  urlCache(key, u);
  return u;
}
async function rotURL(u, a, key) {
  if (URLS.has(key)) return URLS.get(key);
  const img = new Image(); img.src = u; await img.decode();
  const c = document.createElement("canvas"), side = a % 180 !== 0;
  c.width = side ? img.naturalHeight : img.naturalWidth; c.height = side ? img.naturalWidth : img.naturalHeight;
  const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(a * Math.PI / 180); x.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  const blob = await new Promise(r => c.toBlob(r, "image/webp", 0.88));
  const url = URL.createObjectURL(blob); urlCache(key, url); return url;
}
// Hocanın derste vurguladığı yerler (ses kaydı dökümünden; katalogda it.hv = [{p, t: "dk:sn", s: ses dosyası, n: not, q: 1 = "soru olarak geldi" dedi, q: -1 = "sormam" dedi}])
const hvLabel = (L, def) => L.some(h => h.q > 0) ? "Hoca: soru olarak geldi" : L.every(h => h.q < 0) ? "Hoca: sormam dedi" : def;
const hvTag = h => h.q > 0 ? ' <span class="tag cx">' + icon("star") + "soru olarak geldi</span>" : h.q < 0 ? ' <span class="tag">sormam dedi</span>' : "";
const hvList = (it, p) => (it.hv || []).filter(h => !p || h.p === p).sort((a, b) => a.p - b.p);
function hvBadge(it, p) {
  const L = hvList(it, p);
  return L.length ? ' <button class="hvb" data-hv="' + p + '">' + icon("star") + hvLabel(L, "Hoca vurguladı") + "</button>" : "";
}
function hvRows(it, L, jump) {
  return L.map(h => (jump ? '<button class="hvr" data-hvp="' + h.p + '">' : '<div class="hvr">')
    + '<b>' + (it.k === "slayt" ? "Slayt " : "Sayfa ") + h.p + hvTag(h) + "</b><span>" + esc(h.n) + '</span><small>Ses kaydı: ' + esc(h.s) + ", " + esc(h.t) + "</small>" + (jump ? "</button>" : "</div>")).join("");
}
// Ders sayfasındaki etiketler: hangi sayfalar? Her satır desteyi o sayfada açar, bütün sayfalar işaretli gelir.
const pagesHref = (d, pages, p) => "#/d/" + d.id + "/" + (p || pages[0]) + "?h=" + Array.from(new Set(pages)).sort((a, b) => a - b).join(",");
function deckHvSheet(d) {
  if (!d) return;
  const L = hvList(d), pages = L.map(h => h.p);
  const bg = sheet("<h3>Hoca derste vurguladı · " + esc(d.t) + '</h3><p class="muted small">Dokununca slayt o sayfada açılır; işaretli sayfalar arasında üstteki şeritle gezersin.</p>'
    + L.map(h => '<a class="hvr" href="' + pagesHref(d, pages, h.p) + '"><b>Slayt ' + h.p + hvTag(h) + "</b><span>" + esc(h.n) + "</span><small>Ses kaydı: " + esc(h.s) + ", " + esc(h.t) + "</small></a>").join("")
    + '<div class="row-btns" style="margin-top:10px"><a class="btn primary" href="' + pagesHref(d, pages) + '">' + icon("slide") + "Hepsini slaytta gör</a><button class=\"btn\">Kapat</button></div>");
  return bg;
}
async function deckCxSheet(d) {
  if (!d) return;
  const bg = sheet("<h3>Çıkmışta gelenler · " + esc(d.t) + '</h3><div id="cxl"><div class="loading"><div class="spin"></div></div></div>');
  const T = S.cat.items.filter(t => t.k === "test" && t.cx && (t.dk || []).some(x => x[0] === d.id));
  const rows = [], pages = [];
  for (const t of T) {
    const b = await loadTest(t);
    b.data.forEach((q, i) => { const r = b.refs && b.refs[q.id]; if (r && r[0] === d.id) { rows.push({ t, i, q, r }); pages.push(...r[1]); } });
  }
  const box = $("#cxl", bg); if (!box) return;
  box.innerHTML = '<p class="muted small">Bu konudan çıkmışta ' + rows.length + " soru gelmiş. Slayt numarasına dokununca o sayfa açılır; sorunun kendisi çıkmış testinde.</p>"
    + rows.map(o => '<div class="hvr"><b>' + esc(o.t.t) + " · " + (o.i + 1) + ". soru</b><span>" + esc(strip(o.q.q).slice(0, 170)) + (strip(o.q.q).length > 170 ? "…" : "") + "</span>"
      + '<small><a href="' + pagesHref(d, pages, o.r[1][0]) + '">' + icon("slide") + (o.r[2] ? "Tahmini slayt " : "Slayt ") + o.r[1].join(", ") + " ›</a></small></div>").join("")
    + '<div class="row-btns" style="margin-top:10px">' + (pages.length ? '<a class="btn primary" href="' + pagesHref(d, pages) + '">' + icon("slide") + "Hepsini slaytta gör</a>" : "")
    + T.map(t => '<a class="btn" href="#/t/' + t.id + '">' + icon("test") + "Çıkmışı çöz</a>").join("") + '<button class="btn">Kapat</button></div>';
}
function hvSheet(it, p) {
  sheet("<h3>Hoca derste vurguladı</h3>" + hvRows(it, hvList(it, p)) + '<p class="muted small">Ders kaydının yapay zekâ dökümünden; döküm birebir değil, slaytla karşılaştırılarak yazıldı.</p><div class="row-btns" style="margin-top:10px"><button class="btn" data-close>Kapat</button></div>');
}
function mountDoc(el, it, page, opts) {
  opts = opts || {};
  const hl = new Set(opts.highlight || []);
  // est: true (hepsi tahmini) ya da tahmini sayfaların kümesi
  const isEst = p => opts.est instanceof Set ? opts.est.has(p) : !!opts.est;
  const hls = Array.from(hl).sort((a, b) => a - b);
  let html = hls.length > 1 ? '<div class="hlnav"><div><button type="button" class="ibtn" data-hn="-1" aria-label="Önceki işaretli sayfa">' + icon("back") + '</button><span>İşaretli <b class="hli">–</b> / ' + hls.length + '</span><button type="button" class="ibtn" data-hn="1" aria-label="Sonraki işaretli sayfa">' + icon("back") + "</button></div></div>" : "";
  for (let p = 1; p <= it.n; p++) {
    // sayfa numarası ve "soruyla ilgili" etiketi görselin üstüne değil altına yazılır
    html += '<figure class="pg' + ((it.r || 1.333) < 1 ? " portrait" : "") + (hl.has(p) ? " hl" : "") + '" data-p="' + p + '" style="--ar:' + (it.r || 1.333) + '"><div class="pgi"><div class="ph" style="--ar:' + (it.r || 1.333) + '">' + p + "</div>" + ((it.ln || {})[p] || []).map(l => '<button type="button" class="plk" data-go="' + l[4] + '" style="left:' + l[0] + "%;top:" + l[1] + "%;width:" + l[2] + "%;height:" + l[3] + '%" aria-label="Sayfa ' + l[4] + '"></button>').join("") + "</div>"
      + '<figcaption class="pn">' + p + " / " + it.n + (hl.has(p) ? ' <b class="hlt">' + (isEst(p) ? "tahmini sayfa" : "soruyla ilgili") + "</b>" : "") + hvBadge(it, p)
      + (opts.noteAdd ? '<button type="button" class="pnb" data-na="' + p + '">' + icon("edit") + "Not ekle</button>" : "") + '</figcaption><div class="pnotes" data-np="' + p + '"></div></figure>';
  }
  el.innerHTML = html + (opts.foot || "");
  el.querySelectorAll("[data-hv]").forEach(b => b.onclick = e => { e.stopPropagation(); hvSheet(it, +b.dataset.hv); });
  const drawNotes = () => {
    const N = pageNotes(it.id);
    $$(".pnotes", el).forEach(box => { box.innerHTML = noteListHTML(N[box.dataset.np] || []); });
    bindNotes(el, it, drawNotes);
    opts.onNotes && opts.onNotes(N);
  };
  drawNotes();
  el.querySelectorAll("[data-na]").forEach(b => b.onclick = e => { e.stopPropagation(); noteSheet(it, +b.dataset.na, null, drawNotes); });
  const loadP = async fig => {
    if (fig.dataset.l) return; fig.dataset.l = "1";
    try {
      const pn = +fig.dataset.p, ra = (PS.get("rot", {})[it.x + "/" + pn] || {}).a || 0;
      let u = await pageURL(it, pn);
      if (ra) u = await rotURL(u, ra, it.x + "/" + pn + "@" + ra);
      const img = new Image(); img.alt = "Sayfa " + fig.dataset.p; img.decoding = "async"; img.src = u;
      await img.decode().catch(() => {});
      const ph = fig.querySelector(".ph"); if (ph) ph.replaceWith(img); else fig.querySelector(".pgi").prepend(img);
    } catch (e) { fig.dataset.l = ""; const ph = fig.querySelector(".ph"); if (ph) ph.textContent = "Yüklenemedi · tekrar kaydır"; }
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loadP(e.target); }), { root: el, rootMargin: "120% 0px" });
  // Açık sayfa: ekranın üst kısmındaki sayfa (telefonda kısa slaytlarda ortadaki değil). En alta inilince son sayfa.
  let curP = page, raf = 0;
  const figs = $$(".pg", el);
  const calc = () => {
    raf = 0;
    let p = 1;
    if (el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2) p = it.n;
    else { const y = el.scrollTop + Math.max(40, el.clientHeight * 0.12); for (const f of figs) { if (f.offsetTop <= y) p = +f.dataset.p; else break; } }
    if (p !== curP) { curP = p; opts.onPage && opts.onPage(p); }
    hlLbl();
  };
  const hlLbl = () => { const b = el.querySelector(".hli"); if (b) { const i = hls.filter(x => x <= curP).length; b.textContent = hls.includes(curP) || i ? String(i || 1) : "–"; } };
  // 2.5.6: yanda başka pencere (Gemini) açılınca ekran daralır, slaytların boyu değişir; okunan yer kaymasın.
  // Kaydırdıkça ekranın üstündeki sayfa ve o sayfanın neresi olduğu tutulur, alan değişince aynı yere dönülür.
  let anc = null, aw = 0, ah = 0, pw = 0, setY = -1;                  // pw: tam ekranda slayt eni ekranın boyuna bağlı
  const ancTake = () => {
    if (el.clientWidth !== aw || el.clientHeight !== ah || figs[0].offsetWidth !== pw) return;      // boyut değişti, henüz düzeltilmedi: eski yeri unutma
    if (Math.abs(el.scrollTop - setY) < 1.5) return;                  // bizim düzeltmemiz
    setY = -1;
    const top = el.getBoundingClientRect().top;
    for (const f of figs) { const r = f.getBoundingClientRect(); if (r.bottom > top + 2) { anc = { f, k: r.height ? (top - r.top) / r.height : 0, x: el.scrollLeft / (el.scrollWidth || 1) }; return; } }
    anc = null;                                                       // sayfaların altında (deste sonu)
  };
  const ro = window.ResizeObserver ? new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight, f0 = figs[0].offsetWidth;
    if (!w || !h || (w === aw && h === ah && f0 === pw)) return;
    const ilk = !aw; aw = w; ah = h; pw = f0;
    if (ilk || !anc) return;
    const r = anc.f.getBoundingClientRect();
    el.scrollTop += r.top + anc.k * r.height - el.getBoundingClientRect().top;
    if (el.scrollWidth > w + 1) el.scrollLeft = anc.x * el.scrollWidth;
    setY = el.scrollTop;
  }) : null;
  if (ro) { ro.observe(el); ro.observe(figs[0]); }
  const onScroll = () => { ancTake(); if (!raf) raf = requestAnimationFrame(calc); };
  el.addEventListener("scroll", onScroll, { passive: true });
  figs.forEach(f => io.observe(f));
  const goto = (p, smooth) => { const f = el.querySelector('[data-p="' + Math.min(Math.max(p, 1), it.n) + '"]'); if (f) { loadP(f); el.scrollTo({ top: f.offsetTop - 8, behavior: smooth ? "smooth" : "auto" }); } };
  requestAnimationFrame(() => { goto(page); hlLbl(); });
  el.querySelectorAll("[data-go]").forEach(b => b.onclick = e => { e.stopPropagation(); const f = +b.closest(".pg").dataset.p, t = +b.dataset.go; goto(t); toast("Sayfa " + t, "Listeye dön", () => goto(f), 6000); });
  el.querySelectorAll("[data-hn]").forEach(b => b.onclick = () => {
    const d = +b.dataset.hn, t = d > 0 ? hls.find(x => x > curP) : hls.slice().reverse().find(x => x < curP);
    if (t) { curP = t; goto(t, true); opts.onPage && opts.onPage(t); hlLbl(); } else toast(d > 0 ? "Son işaretli sayfadasın" : "İlk işaretli sayfadasın");
  });
  const reload = p => {
    const f = el.querySelector('[data-p="' + p + '"]'); if (!f) return;
    const img = f.querySelector("img"); if (img) { const ph = document.createElement("div"); ph.className = "ph"; ph.style.setProperty("--ar", img.naturalWidth / img.naturalHeight); img.replaceWith(ph); }
    f.dataset.l = ""; loadP(f);
  };
  return { goto, reload, notes: drawNotes, destroy() { io.disconnect(); ro && ro.disconnect(); el.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); }, get page() { return curP; } };
}
/* ---------- sayfa notları (1.8): slayt/not sayfasına açıklayıcı not; "Arkadaşım da görsün" ise senkronla öbür profile gider ----------
   profilde sn {nid: {d, p, txt, vis: "acik"|"gizli", at, del?}}; arkadaşınkiler cihazda ml.osn (senkron yazar). Açık/kapalı durumu cihazda ml.sno. */
function pageNotes(docId) {
  const N = {}, put = (p, o) => { (N[p] = N[p] || []).push(o); };
  Object.entries(PS.get("sn", {})).forEach(([k, n]) => { if (n && !n.del && n.d === docId) put(n.p, Object.assign({ nid: k, own: 1 }, n)); });
  Object.entries(LS.get("ml.osn", {}) || {}).forEach(([pid, o]) => Object.entries(o.sn || {}).forEach(([k, n]) => { if (n.d === docId) put(n.p, Object.assign({ nid: pid + "|" + k, who: o.name }, n)); }));
  Object.values(N).forEach(L => L.sort((a, b) => (a.at0 || a.at) - (b.at0 || b.at)));
  return N;
}
const noteTitle = t => { const l = String(t || "").trim().split("\n")[0]; return l.length > 70 ? l.slice(0, 68) + "…" : l; };
function noteListHTML(L) {
  if (!L.length) return "";
  const open = new Set(LS.get("ml.sno", []) || []);
  return L.map(n => '<details class="pnote' + (n.own ? " own" : " oth") + '" data-nid="' + esc(n.nid) + '"' + (open.has(n.nid) ? " open" : "") + '><summary><span class="who">' + (n.own ? "Notun" + (n.vis === "acik" ? " · paylaşıldı" : "") : esc(n.who || "Arkadaşın") + " · not") + '</span><span class="nt1">' + esc(noteTitle(n.txt)) + "</span></summary>"
    + '<div class="ntx">' + esc(n.txt).replace(/\n/g, "<br>") + "</div>" + (n.own ? '<div class="nact"><button type="button" class="btn ghost small" data-ne="' + esc(n.nid) + '">' + icon("edit") + "Düzenle</button></div>" : "") + "</details>").join("");
}
function bindNotes(root, it, redraw) {
  $$(".pnote", root).forEach(d => d.ontoggle = () => { const S0 = new Set(LS.get("ml.sno", []) || []); if (d.open) S0.add(d.dataset.nid); else S0.delete(d.dataset.nid); LS.set("ml.sno", Array.from(S0).slice(-400)); });
  $$("[data-ne]", root).forEach(b => b.onclick = e => { e.stopPropagation(); const n = PS.get("sn", {})[b.dataset.ne]; if (n) noteSheet(it, n.p, b.dataset.ne, redraw); });
}
function noteSheet(it, p, nid, redraw) {
  const cur = nid ? PS.get("sn", {})[nid] : null, share = cur ? cur.vis === "acik" : LS.get("ml.snv", "acik") === "acik";
  const bg = sheet('<h3>' + (cur ? "Notu düzenle" : "Not ekle") + '</h3><p class="muted small">' + esc(it.t) + " · " + (it.k === "slayt" ? "slayt " : "sayfa ") + p + '</p>'
    + '<textarea id="ntx" class="ntin" rows="6" placeholder="Açıklayıcı notun (ilk satır başlık olarak görünür)">' + esc(cur ? cur.txt : "") + "</textarea>"
    + '<label class="chk"><input type="checkbox" id="nsh"' + (share ? " checked" : "") + "> Arkadaşım da görsün (senkronla gider)</label>"
    + '<div class="row-btns"><button class="btn primary" id="nok">' + icon("check") + "Kaydet</button>" + (cur ? '<button class="btn" id="ndel">Sil</button>' : "") + '<button class="btn ghost" data-close>Vazgeç</button></div>');
  const ta = $("#ntx", bg); setTimeout(() => ta.focus(), 60);
  $("#nok", bg).onclick = () => {
    const txt = ta.value.replace(/\s+$/, "");
    if (!txt.trim()) return toast("Not boş");
    const vis = $("#nsh", bg).checked ? "acik" : "gizli", X = Object.assign({}, PS.get("sn", {})), k = nid || ("n" + Date.now().toString(36));
    X[k] = { d: it.id, p, txt, vis, at: Date.now(), at0: cur ? cur.at0 || cur.at : Date.now() };
    PS.set("sn", X); LS.set("ml.snv", vis);
    const O = new Set(LS.get("ml.sno", []) || []); O.add(k); LS.set("ml.sno", Array.from(O).slice(-400));
    bg.close(); redraw && redraw(); toast(vis === "acik" ? "Not kaydedildi · arkadaşın senkrondan sonra görür" : "Not kaydedildi");
  };
  const del = $("#ndel", bg);
  if (del) del.onclick = () => { const X = Object.assign({}, PS.get("sn", {})); X[nid] = { del: 1, at: Date.now() }; PS.set("sn", X); bg.close(); redraw && redraw(); toast("Not silindi"); };
}
/* ---------- cihaza indir: sayfa görsellerinden PDF (cihazda yapılır, internete bir şey gitmez) ---------- */
async function docPDF(it, prog) {
  const E = new TextEncoder(), parts = [], off = [];
  let len = 0;
  const put = x => { const u = typeof x === "string" ? E.encode(x) : x; parts.push(u); len += u.length; };
  put("%PDF-1.4\n"); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const R = PS.get("rot", {}), kids = [];
  for (let p = 1; p <= it.n; p++) {
    prog && prog(p);
    const bmp = await createImageBitmap(new Blob([await fetchBlob("d/" + it.x + "/" + p, it.v)], { type: "image/webp" }));
    const a = (R[it.x + "/" + p] || {}).a || 0, side = a % 180 !== 0;
    const c = document.createElement("canvas"); c.width = side ? bmp.height : bmp.width; c.height = side ? bmp.width : bmp.height;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.translate(c.width / 2, c.height / 2); g.rotate(a * Math.PI / 180); g.drawImage(bmp, -bmp.width / 2, -bmp.height / 2); bmp.close && bmp.close();
    const jb = new Uint8Array(await (await new Promise(r => c.toBlob(r, "image/jpeg", 0.86))).arrayBuffer());
    const pw = c.width >= c.height ? 842 : 595, ph = Math.round(pw * c.height / c.width * 100) / 100;
    const n = 3 + (p - 1) * 3, cs = "q " + pw + " 0 0 " + ph + " 0 0 cm /I Do Q";
    off[n] = len; put(n + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jb.length + " >>\nstream\n"); put(jb); put("\nendstream\nendobj\n");
    off[n + 1] = len; put((n + 1) + " 0 obj\n<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream\nendobj\n");
    off[n + 2] = len; put((n + 2) + " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /I " + n + " 0 R >> >> /Contents " + (n + 1) + " 0 R >>\nendobj\n");
    kids.push((n + 2) + " 0 R");
  }
  off[1] = len; put("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  off[2] = len; put("2 0 obj\n<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + kids.length + " >>\nendobj\n");
  const N = off.length, x = len;
  put("xref\n0 " + N + "\n0000000000 65535 f \n" + off.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join(""));
  put("trailer\n<< /Size " + N + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF\n");
  return new Blob(parts, { type: "application/pdf" });
}
async function docDownload(it, btn) {
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const blob = await docPDF(it, p => toast("PDF hazırlanıyor · " + p + " / " + it.n, null, null, 60000));
    const name = (it.t || "MedLock").replace(/[\\/:*?"<>|]+/g, " ").trim() + ".pdf";
    const u = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 120000);
    toast("İndirildi: " + name + " (İndirilenler klasörü)");
  } catch (e) { logErr(e, "pdf"); toast("PDF hazırlanamadı" + (navigator.onLine ? "" : ": internet yok, sayfalar önbellekte değil")); }
  btn.disabled = false;
}
// 2.5.7: listeden açılan slayt/not kaldığın sayfadan başlar; sona gelinmişse (son iki sayfa) baştan
function docStart(it) { const p = (PS.get("rd", {})[it.id] || {}).p || 1; return p > 1 && p < it.n - 1 ? p : 1; }
function viewDoc(id, page, q) {
  const it = S.byId[id];
  if (!it || it.k === "test" || it.k === "kart") return notFound();
  if (docRes) { if (decodeURIComponent(docRes) === id) { page = 0; q = new URLSearchParams(); } docRes = null; }
  const resumed = !page && docStart(it);
  if (!page) { page = resumed; replaceHash("#/d/" + it.id + "/" + page); }
  setNav("lib", true);
  const k = kurulById(it.g);
  const back = "#/lib/" + it.g + "/" + slug(it.c);
  main().innerHTML = '<div class="fill">' + bar({
    title: it.t, solid: 1, back, crumb: crumbFor(it.g, it.c),
    actions: (S.cat.lat && (S.cat.lat.ids || []).includes(it.id) ? '<button class="ibtn" id="latb" title="Bu sayfadaki Latince terimler">' + icon("lex") + "</button>" : "") + '<button class="ibtn" id="fsb" title="Tam ekran" aria-label="Tam ekran">' + icon("full") + '</button><button class="ibtn" id="zmb" title="Yakınlaştır">' + icon("zoom") + '</button><button class="ibtn" id="rotb" title="Sayfayı döndür">' + icon("rot") + '</button><button class="ibtn" id="bmb" title="Bu sayfayı işaretle">' + icon(bmHas(it.id, page) ? "bmf" : "bm") + '</button><button class="ibtn" id="dlb" title="Cihaza indir (PDF)" aria-label="Cihaza indir">' + icon("dl") + '</button><button class="pgc" id="pgc">' + page + " / " + it.n + "</button>",
  }) + '<div class="doc" id="doc" tabindex="-1"></div></div>';
  const rel = S.cat.items.filter(t => t.k === "test" && (t.dk || []).some(d => d[0] === it.id));
  const first = !PS.get("rd", {})[it.id], nq = deckQn(it.id), canRead = it.k !== "cikmis" && it.k !== "soru";
  const hvL = hvList(it);
  const foot = '<div class="doc-foot"><div id="dnotes"></div>'
    + (hvL.length ? '<b>Hocanın derste vurguladıkları</b><div class="hvl">' + hvRows(it, hvL, 1) + "</div>" : "")
    + (canRead || nq ? '<div class="rdrow">' + (canRead ? '<button class="btn" id="rdok"></button>' : "")
      + (nq ? '<button class="btn" id="dq10">' + icon("test") + "Bu " + (it.k === "slayt" ? "desteden" : "dosyadan") + " " + Math.min(10, nq) + " soru</button>" : "") + "</div>" : "")
    + (rel.length ? '<b>Bu ' + (it.k === "slayt" ? "slayttan" : "dosyadan") + " soru olan testler</b><div class=\"row-btns\">"
      + rel.map(t => '<a class="btn" href="#/t/' + t.id + '">' + icon("test") + esc(t.c === it.c ? t.t : t.c + " · " + t.t) + ' <span class="muted">' + (t.dk.find(d => d[0] === it.id)[1]) + " soru</span></a>").join("") + "</div>" : "")
    + "</div>";
  const hraw = (q && q.get("h") || "").split(",").filter(Boolean);
  const hl = hraw.map(x => +x.replace("~", "")).filter(Boolean), hest = new Set(hraw.filter(x => x[0] === "~").map(x => +x.slice(1)));
  // Sorudan/aramadan işaretli sayfaya gelindiyse (h=) kaldığın yer değişmesin; oradan okumaya devam edilirse (4. ayrı sayfa) yazılır
  const seenP = new Set([page]); let saveT = 0, pend = 0;
  const saveRd = p => { pend = 0; if (!hl.length || seenP.size > 3) rdSet(it.id, p); };
  const V = mountDoc($("#doc"), it, page, {
    highlight: hl, est: q && q.get("e") === "1" ? true : hest, foot, noteAdd: true,
    onNotes: N => {
      const box = $("#dnotes"); if (!box) return;
      const L = Object.keys(N).map(Number).sort((a, b) => a - b).flatMap(p => N[p]);
      box.innerHTML = L.length ? "<b>Bu " + (it.k === "slayt" ? "destedeki" : "dosyadaki") + " notlar</b><div class=\"hvl\">" + L.map(n => '<button type="button" class="hvr" data-nj="' + n.p + '"><b>' + (it.k === "slayt" ? "Slayt " : "Sayfa ") + n.p + "</b><span>" + (n.own ? "" : esc(n.who || "Arkadaşın") + ": ") + esc(noteTitle(n.txt)) + "</span></button>").join("") + "</div>" : "";
      $$("[data-nj]", box).forEach(b => b.onclick = () => { const p = +b.dataset.nj; V && V.goto(p, true); });
    },
    onPage: p => {
      $("#pgc").textContent = p + " / " + it.n;
      $("#bmb").innerHTML = icon(bmHas(it.id, p) ? "bmf" : "bm");
      clearTimeout(saveT); pend = p; seenP.add(p);
      // sayfa adresi yazılmadan başka yere geçildiyse yazma (yoksa yol düğmesine basınca slayta geri döner)
      saveT = setTimeout(() => { if (!location.hash.startsWith("#/d/" + it.id + "/")) return; replaceHash("#/d/" + it.id + "/" + p + (hl.length ? "?" + q.toString() : "")); setLast("doc", { id: it.id, p }); saveRd(p); }, 400);
    },
  });
  setLast("doc", { id: it.id, p: page }); if (!hl.length) rdSet(it.id, page);
  if (resumed > 1) toast("Kaldığın yerden: " + (it.k === "slayt" ? "slayt " : "sayfa ") + resumed, "Başa dön", () => V.goto(1), 5000);
  trkSet(it.c); S.cleanup.push(() => trkSet(""));
  // 1.8: bilgisayarda ok tuşlarıyla sayfa atlama (← → her zaman, PageUp/PageDown; slaytta ↑ ↓ da; Home/End)
  const onKey = e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.closest("input, textarea, select, [contenteditable]") || t.closest(".sheet-bg"))) return;
    if ($(".sheet-bg")) return;
    const k = e.key, ud = it.k === "slayt" && (S.zoom || 1) === 1;
    let to = 0;
    if (k === "ArrowRight" || k === "PageDown" || (ud && k === "ArrowDown")) to = V.page + 1;
    else if (k === "ArrowLeft" || k === "PageUp" || (ud && k === "ArrowUp")) to = V.page - 1;
    else if (k === "Home") to = 1; else if (k === "End") to = it.n;
    if (!to) return;
    e.preventDefault();
    to = Math.min(Math.max(to, 1), it.n);
    if (to !== V.page) V.goto(to);
  };
  document.addEventListener("keydown", onKey);
  S.cleanup.push(() => document.removeEventListener("keydown", onKey));
  fsBind();
  $("#dlb").onclick = () => docDownload(it, $("#dlb"));
  $$("[data-hvp]").forEach(b => b.onclick = () => V.goto(+b.dataset.hvp, true));
  S.cleanup.push(() => { clearTimeout(saveT); if (pend) saveRd(pend); V.destroy(); });   // sayfa değişir değişmez çıkıldıysa da yaz
  // Okudum işareti ve deste testi (sayfaların sonunda)
  const rb = $("#rdok"), drawRd = () => { const ok = (PS.get("rd", {})[it.id] || {}).ok; rb.className = "btn" + (ok ? " done" : " primary"); rb.innerHTML = icon("check") + (ok ? "Okundu" : "Okudum"); };
  if (rb) { drawRd(); rb.onclick = () => { const ok = !(PS.get("rd", {})[it.id] || {}).ok; rdSet(it.id, null, ok); drawRd(); toast(ok ? "Okundu olarak işaretlendi" : "İşaret kaldırıldı"); }; }
  const dq = $("#dq10"); if (dq) dq.onclick = () => { dq.disabled = true; startDeckQuiz(it.id, 10).finally(() => { dq.disabled = false; }); };
  // Ön test bandı 2.3.5'te kaldırıldı (Buğra: gereksiz); "Bu desteden 10 soru" destenin sonunda duruyor
  if (false) {
    $("#doc").insertAdjacentHTML("beforebegin", '<div class="pretest"><span class="txt"><b>Okumadan önce 5 soru?</b><small>Bilmemen normal: önce denemek, okuyunca daha iyi akılda kalmasını sağlar. İsteğe bağlı.</small></span>'
      + '<button class="btn primary sm" id="ptgo">Dene</button><button class="ibtn" id="ptx" aria-label="Kapat">' + icon("close") + "</button></div>");
    $("#ptgo").onclick = () => startDeckQuiz(it.id, 5, true);
    $("#ptx").onclick = () => $(".pretest").remove();
  }
  $("#doc").focus({ preventScroll: true });
  const lb = $("#latb");
  if (lb) lb.onclick = async () => {
    const pg = V.page, { D, terms } = await latPageTerms(it.id, pg);
    if (!terms.length) return toast((it.k === "slayt" ? "Bu slaytta" : "Bu sayfada") + " Latince terim bulunamadı");
    latSheet((it.k === "slayt" ? "Slayt " : "Sayfa ") + pg + " · Latince terimler", terms.map(t => latDecodeHTML(D, t)).join(""));
  };
  // Yakınlaştırma (2.4.1, Efe: 1,6× fazla büyük): büyüteç sürgü açar, 1×–3× arası serbest; çift dokunma 1× ile son değer arasında gider
  const zoomTo = (z, quiet) => {
    z = Math.round(Math.min(3, Math.max(1, z)) * 100) / 100;
    const d = $("#doc"); if (!d) return; const keep = fsAnchor();
    S.zoom = z; d.style.setProperty("--z", z); d.classList.toggle("zoomed", z > 1); keep();
    if (z > 1) LS.set("ml.zl", z);
    const v = $("#zmv"), r = $("#zmr"); if (v) v.textContent = String(z.toFixed(2)).replace(/0$/, "").replace(".", ",") + "×"; if (r && +r.value !== z) r.value = z;
    if (!quiet) toast(z > 1 ? "Yakınlaştırma " + String(z).replace(".", ",") + "×" : "Normal boyut");
  };
  S.zoom = 1;
  const zmPanel = () => {
    let pn = $("#zmp"); if (pn) { pn.remove(); return; }
    pn = document.createElement("div"); pn.id = "zmp"; pn.className = "zmp";
    pn.innerHTML = '<button class="ibtn sm" data-zd="-0.1" aria-label="Küçült">−</button><input type="range" id="zmr" min="1" max="3" step="0.05" value="' + (S.zoom || 1) + '" aria-label="Yakınlaştırma"><button class="ibtn sm" data-zd="0.1" aria-label="Büyüt">+</button><b id="zmv"></b><button class="btn sm ghost" id="zm1">1×</button>';
    document.body.appendChild(pn);
    $("#zmr", pn).oninput = e => zoomTo(+e.target.value, true);
    $$("[data-zd]", pn).forEach(b => b.onclick = () => zoomTo((S.zoom || 1) + +b.dataset.zd, true));
    $("#zm1", pn).onclick = () => zoomTo(1, true);
    zoomTo(S.zoom || 1, true);
    const off = e => { if (!document.body.contains(pn)) return document.removeEventListener("pointerdown", off, true); if (!pn.contains(e.target) && !e.target.closest("#zmb, .fsz")) { pn.remove(); document.removeEventListener("pointerdown", off, true); } };
    setTimeout(() => document.addEventListener("pointerdown", off, true), 0);
  };
  $("#zmb").onclick = zmPanel;
  $("#doc").addEventListener("dblclick", e => { if (e.target.closest(".pg")) zoomTo((S.zoom || 1) > 1 ? 1 : +LS.get("ml.zl", 1.3) || 1.3); });
  $("#rotb").onclick = () => {
    const rk = it.x + "/" + V.page, R = Object.assign({}, PS.get("rot", {}));
    R[rk] = { a: (((R[rk] || {}).a || 0) + 90) % 360, at: Date.now() };
    PS.set("rot", R); V.reload(V.page);
  };
  $("#bmb").onclick = () => {
    const on = bmToggle(it.id, V.page);
    $("#bmb").innerHTML = icon(on ? "bmf" : "bm");
    toast(on ? (it.k === "slayt" ? "Slayt " : "Sayfa ") + V.page + " işaretlendi" : "İşaret kaldırıldı");
  };
  $("#pgc").onclick = () => {
    const b = $("#pgc");
    const inp = document.createElement("input");
    inp.type = "number"; inp.min = 1; inp.max = it.n; inp.value = V.page; inp.className = "pgjump"; inp.inputMode = "numeric";
    b.replaceWith(inp); inp.select();
    // Enter, Escape ve odak kaybı aynı anda gelebilir: yalnız bir kez geri koy
    let closed = false;
    const close = go => { if (closed) return; closed = true; const p = parseInt(inp.value, 10); if (inp.isConnected) inp.replaceWith(b); if (go && p) V.goto(p); };
    inp.onkeydown = e => { if (e.key === "Enter") close(true); if (e.key === "Escape") close(false); };
    inp.onblur = () => close(true);
  };
}

/* ---------- slide panel (from tests & review) ---------- */
let slideTok = null;
function openSlide(docId, pages, est, start, qid) {
  start = start || pages[0];
  const isEst = p => est instanceof Set ? est.has(p) : !!est;
  const hq = pages.map(p => (isEst(p) && est instanceof Set ? "~" : "") + p).join(",") + (est === true ? "&e=1" : "");
  const it = S.byId[docId];
  if (!it) return toast("Bu kaynak henüz kütüphanede yok.");
  const qk = it.k === "cikmis" && (it.qb || {})[qid], kes = qk && !qk[5] && qk;       // 2.8: çıkmışın aslı yalnız o soru kesilmiş hâlde açılır
  const wasOpen = $("#spane") && !$("#spane").hidden;
  closeSlide(true);
  let pane = $("#spane");
  if (!pane) { pane = document.createElement("aside"); pane.className = "spane"; pane.id = "spane"; pane.dataset.float = "1"; document.body.appendChild(pane); }
  pane.hidden = false;
  pane.innerHTML = '<div class="shead"><button class="ibtn" data-sclose aria-label="Kapat">' + icon(innerWidth < 900 ? "back" : "close") + '</button><div class="t">' + esc(it.t)
    + "<small>" + (est === true ? "Tahmini " : "") + (it.k === "slayt" ? "slayt " : "sayfa ") + esc(pages.length > 6 ? pages.length + " sayfa işaretli" : pages.map(p => (isEst(p) && est instanceof Set ? "~" : "") + p).join(", ")) + " · " + esc(it.c) + '</small></div><button type="button" class="ibtn" data-szoom title="Yakınlaştır" aria-label="Yakınlaştır">' + icon("zoom") + '</button><button type="button" class="ibtn" data-sfull title="Tam ekran">' + icon("expand") + '</button></div><div class="doc"></div>';
  const butun = () => {
    pane._v = mountDoc($(".doc", pane), it, start, { highlight: pages, est });
    paneZoom(pane, start, (it.qb || {})[qid], (PS.get("rot", {})[it.x + "/" + start] || {}).a);
  };
  if (kes) paneCrop(pane, it, start, kes, butun); else butun();
  $("[data-sclose]", pane).onclick = () => closeSlide(false);
  $("[data-sfull]", pane).onclick = () => (pane._full ? spFull(pane, false) : spFull(pane, true));
  if (!wasOpen || !slideTok) slideTok = ovOpen(() => closeSlide(true));   // telefonun geri tuşu paneli kapatsın
  S.cleanup.push(() => { slideTok = null; closeSlide(true); });
}
// 2.8 (Buğra: "hâlâ kocaman sayfada kısa soruyu aramam gerekiyor"): sayfadan yalnız sorunun olduğu yer kesilir; altında "Bütün sayfayı gör".
// qb[6]: soru kâğıda yan basılmışsa okunur hâle getiren döndürme (90/180/270)
function paneCrop(pane, it, page, qb, butun) {
  const d = $(".doc", pane), zb = $("[data-szoom]", pane);
  d.classList.add("qcv");
  d.innerHTML = '<div class="qcrop"><div class="loading"><div class="spin"></div></div></div><button type="button" class="btn ghost" data-qall>Bütün sayfayı gör</button>';
  const hepsi = () => { d.classList.remove("qcv"); d.innerHTML = ""; zb.onclick = null; butun(); };
  $("[data-qall]", d).onclick = hepsi;
  (async () => {
    try {
      const im = new Image(); im.src = await pageURL(it, page); await im.decode();
      if (!d.isConnected || !d.classList.contains("qcv")) return;
      const W = im.naturalWidth, H = im.naturalHeight, m = qb[4] * W / 100, a = qb[6] || 0;
      const x0 = Math.max(0, qb[0] * W / 100 - 1.5 * m), y0 = Math.max(0, qb[1] * H / 100 - m * .9), x1 = Math.min(W, (qb[0] + qb[2]) * W / 100 + 1.5 * m), y1 = Math.min(H, (qb[1] + qb[3]) * H / 100 + 1.3 * m);
      const w = x1 - x0, h = y1 - y0, yan = a % 180, c = document.createElement("canvas");
      c.width = yan ? h : w; c.height = yan ? w : h;
      const g = c.getContext("2d"); g.translate(c.width / 2, c.height / 2); g.rotate(a * Math.PI / 180); g.drawImage(im, x0, y0, w, h, -w / 2, -h / 2, w, h);
      const box = $(".qcrop", d); box.innerHTML = ""; box.append(c);
      let z = 0;
      // satır boyu en az 10,5 px (dar ekranda yana kayar), en çok 24 px
      const boy = () => { const cw = box.clientWidth, k = c.width / m; c.style.width = Math.round(Math.max(Math.min(cw, 24 * k), Math.min(10.5 * k, cw * 2.2)) * [1, 1.5, 2.2][z]) + "px"; };
      boy(); pane._fit = () => { if (box.isConnected) boy(); };
      if (window.ResizeObserver) new ResizeObserver(() => pane._fit()).observe(box);
      zb.onclick = () => { z = (z + 1) % 3; boy(); };
    } catch (e) { hepsi(); }
  })();
}
// 2.8: slayt kısa kalıyorsa konunun anlatıldığı not sayfası. Notlarda her konunun yanında slayt numarası yazar: önce o numara, sonra sorunun kelimeleri.
const notFor = deckId => { const a = docsFor(deckId).filter(i => !i.u && !/el notu/i.test(i.t)); return a.find(i => i.k === "not") || a[0]; };
function notPage(T, pages, q) {
  const kel = s => Array.from(new Set(tnorm(strip(String(s || ""))).split(" ").filter(w => w.length > 4).map(w => w.slice(0, 6))));
  const dogru = kel(q && q.o && q.o[q.a]), kok = kel(q && [q.q].concat(q.l || [], q.q2 || "").join(" "));
  const F = T.map(x => fold(String(x || ""))), idf = w => Math.log((F.length + 1) / (F.filter(f => f.includes(w)).length + .5));
  let best = 1, bs = -1;
  T.forEach((x, i) => {
    let sc = 0;
    for (const m of String(x || "").matchAll(/(?:\bs\.|slayt(?:lar)?)\s*((?:\d+\s*(?:[–-]\s*\d+)?\s*(?:,|ve|\/)?\s*)+)/gi)) for (const y of m[1].matchAll(/(\d+)(?:\s*[–-]\s*(\d+))?/g)) {
      const a = +y[1], b = +(y[2] || a); if (b >= a && b - a < 40 && pages.some(p => p >= a && p <= b)) sc = Math.max(sc, 11 / Math.sqrt(1 + (b - a) / 2));
    }
    dogru.forEach(w => { if (F[i].includes(w)) sc += 1.2 * Math.max(0, idf(w)); }); kok.forEach(w => { if (F[i].includes(w)) sc += .6 * Math.max(0, idf(w)); });
    if (sc > bs) { bs = sc; best = i + 1; }
  });
  return best;
}
async function openNot(deckId, pages, q) {
  const o = notFor(deckId); if (!o) return;
  let T; try { T = await loadTexts(o); } catch (e) { return toast("Not açılamadı; internet bağlantını denetle."); }
  const n = o.n - (o.lg || 0); openSlide(o.id, [Math.min(n, notPage(T.slice(0, n), pages, q))], false);
}
// 2.6.3: slayt panelinde yakınlaştırma (büyüteç sürgü açar, çift dokunma 1× ↔ okunur boy). Çıkmışın aslında sorunun
// sayfadaki yeri biliniyorsa (katalogda qb: [sol, üst, en, boy, satır boyu, yok?], tools/cx_yer.py) o soru okunur boyda açılır ve işaretlenir.
function paneZoom(pane, page, qb, rot) {
  const d = $(".doc", pane), fig = d.querySelector('.pg[data-p="' + page + '"]');
  if (rot) qb = null;
  let z = 1, elle = false;
  const set = (v, box) => {
    v = Math.round(Math.min(4, Math.max(1, v)) * 100) / 100;
    const cw = d.clientWidth, ch = d.clientHeight, top = d.getBoundingClientRect().top;
    const f = box ? fig : $$(".pg", d).find(x => x.getBoundingClientRect().bottom > top + ch / 3) || fig;
    const r = f.getBoundingClientRect(), kx = r.width ? (cw / 2 - r.left + d.getBoundingClientRect().left) / r.width : .5, ky = r.height ? (top + ch / 3 - r.top) / r.height : 0;
    z = v; d.style.setProperty("--z", z); d.classList.toggle("zoomed", z > 1);
    const place = () => {
      const w = f.offsetWidth, h = f.querySelector(".pgi").offsetHeight;
      if (box) { d.scrollTop = Math.max(0, f.offsetTop + h * box[1] / 100 - Math.min(ch * .16, 110)); d.scrollLeft = f.offsetLeft + w * box[0] / 100 - Math.max(10, (d.clientWidth - w * box[2] / 100) / 2); }
      else { d.scrollTop += f.getBoundingClientRect().top + ky * f.offsetHeight - (top + ch / 3); d.scrollLeft = f.offsetLeft + kx * w - cw / 2; }
    };
    place();
    const lb = $(".zmp b", pane), rg = $(".zmp input", pane);
    if (lb) lb.textContent = z.toFixed(2).replace(/0$/, "").replace(".", ",") + "×"; if (rg && +rg.value !== z) rg.value = z;
    return place;
  };
  // Okunur boy: geniş panelde satır panele sığar, dar telefonda yazı en az ~13 px olur (yana kaydırılır)
  const boy = b => { const cw = d.clientWidth, sig = 94 / b[2], oku = 13 / (b[4] / 100 * cw); return Math.min(cw < 560 ? Math.max(sig, oku) : sig, Math.max(1, 26 / (b[4] / 100 * cw)), 4); };
  const fit = () => {
    if (!qb || elle || !d.isConnected) return;
    const place = set(boy(qb), qb);
    let dur = false; const st = () => { dur = true; };
    ["pointerdown", "wheel", "touchstart"].forEach(e => d.addEventListener(e, st, { once: true, passive: true }));
    [60, 250, 600, 1000].forEach(t => setTimeout(() => { if (!dur && !elle && d.isConnected) place(); }, t));   // görsel yüklenince ve tam ekran geçişinde yer oturur
  };
  if (qb && !qb[5]) {
    const m = document.createElement("div"); m.className = "qmark";
    m.style.cssText = "left:" + Math.max(0, qb[0] - 1) + "%;top:" + Math.max(0, qb[1] - .5) + "%;width:" + Math.min(100, qb[2] + 2) + "%;height:" + (qb[3] + 1) + "%";
    fig.querySelector(".pgi").append(m);
  }
  pane._fit = fit;
  requestAnimationFrame(() => requestAnimationFrame(fit));
  const go = v => { elle = true; set(v); };
  $("[data-szoom]", pane).onclick = () => {
    const o = $(".zmp", pane); if (o) return o.remove();
    const pn = document.createElement("div"); pn.className = "zmp";
    pn.innerHTML = '<button class="ibtn sm" data-zd="-0.2" aria-label="Küçült">−</button><input type="range" min="1" max="4" step="0.05" value="' + z + '" aria-label="Yakınlaştırma"><button class="ibtn sm" data-zd="0.2" aria-label="Büyüt">+</button><b></b><button class="btn sm ghost" data-z1>1×</button>';
    $(".shead", pane).after(pn);
    $("input", pn).oninput = e => go(+e.target.value);
    $$("[data-zd]", pn).forEach(b => b.onclick = () => go(z + +b.dataset.zd));
    $("[data-z1]", pn).onclick = () => go(1);
    $("b", pn).textContent = z.toFixed(2).replace(/0$/, "").replace(".", ",") + "×";
  };
  d.addEventListener("dblclick", e => { if (e.target.closest(".pg")) go(z > 1 ? 1 : qb ? boy(qb) : 1.8); });
}
// 2.5.3: testteki slayt panelinde tam ekran. Eskiden slaytın kendi sayfasına gidiyordu; geri dönünce test yeniden açılıp
// sonuç/açıklama ekranı kayboluyordu (Buğra). Artık panel yerinde büyür; geri tuşu ya da düğme yalnız tam ekrandan çıkarır.
function spFull(pane, on, fromPop) {
  if (on) {
    if (pane._full) return;
    const keep = fsAnchor();
    pane.classList.add("sfull"); keep(); if (pane._fit) pane._fit();
    const b = $("[data-sfull]", pane); if (b) { b.innerHTML = icon("unfull"); b.title = "Tam ekrandan çık"; }
    fsReq();
    pane._full = ovOpen(() => spFull(pane, false, true));
    return;
  }
  if (!pane._full) return;
  const tok = pane._full; pane._full = null;
  const keep = fsAnchor();
  pane.classList.remove("sfull"); keep(); if (pane._fit) pane._fit();
  const b = $("[data-sfull]", pane); if (b) { b.innerHTML = icon("expand"); b.title = "Tam ekran"; }
  if (document.fullscreenElement && !FS) { try { const p = document.exitFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  if (!fromPop) ovDone(tok); else { const i = OV.indexOf(tok); if (i >= 0) OV.splice(i, 1); }
}
// fromPop: geri tuşuyla ya da başka bir slayt açılırken kapandı; false: kapat düğmesi (geçmiş kaydı da geri alınır)
function closeSlide(fromPop) {
  const p = $("#spane");
  if (!p || p.hidden) return;
  if (p._full) spFull(p, false, fromPop === true);
  if (p._v) { p._v.destroy(); p._v = null; }
  if (p.dataset.float) p.remove(); else { p.hidden = true; p.innerHTML = ""; }
  if (fromPop !== true && slideTok) { const t = slideTok; slideTok = null; ovDone(t); }
}
const pagesLabel = (it, pages) => (it && it.k === "slayt" ? "slayt " : "sayfa ") + pages.join(", ");

/* ---------- tests (engine in iframe) ---------- */
/* ---------- tam ekran (slayt ve test) ----------
   Üst çubuk, alt sekmeler ve yan menü gizlenir; sağ üstte çıkış düğmesi. Geri tuşu önce tam ekrandan çıkar (ovOpen). */
let FS = null;
function fsBind() { const b = $("#fsb"); if (b) b.onclick = fsEnter; S.cleanup.push(() => fsExit(true)); }
// 2.3.4: tam ekrana girip çıkınca slayt boyu değişir; açık sayfa yerinde kalsın
function fsAnchor() {
  const d = $(".doc"); if (!d) return () => {};
  const top = d.getBoundingClientRect().top, pg = Array.from(d.querySelectorAll(".pg")).find(x => x.getBoundingClientRect().bottom > top + 2);
  if (!pg) return () => {};
  const r = pg.getBoundingClientRect(), f = r.height ? (top - r.top) / r.height : 0;
  const go = () => { const t2 = d.getBoundingClientRect().top, r2 = pg.getBoundingClientRect(); d.scrollTop += (r2.top + f * r2.height) - t2; };
  return () => { go(); requestAnimationFrame(go); setTimeout(go, 350); setTimeout(go, 800); };
}
function fsFrame(on) { const fr = $(".tpane iframe"); try { if (fr && fr.contentDocument) fr.contentDocument.documentElement.classList.toggle("mlfs", on); } catch (e) {} }
function fsEnter() {
  if (FS) return;
  const sh = $("#shell"); if (!sh) return;
  const keep = fsAnchor();
  sh.classList.add("fs"); keep();
  const x = document.createElement("button");
  x.type = "button"; x.className = "fsx"; x.title = "Tam ekrandan çık"; x.setAttribute("aria-label", "Tam ekrandan çık"); x.innerHTML = icon("unfull");
  x.onclick = () => fsExit(false);
  document.body.appendChild(x);
  // 2.4.2: slayt/notta tam ekranda da yakınlaştırma sürgüsü (Buğra: köşeye düğme)
  let z = null;
  if ($("#zmb")) {
    z = document.createElement("button"); z.type = "button"; z.className = "fsx fsz"; z.title = "Yakınlaştır"; z.setAttribute("aria-label", "Yakınlaştır"); z.innerHTML = icon("zoom");
    z.onclick = () => { const b = $("#zmb"); if (b) b.click(); };
    document.body.appendChild(z);
  }
  fsFrame(true);
  fsReq();
  FS = { x, z, tok: null, h0: curHash(), h: null };
  FS.tok = ovOpen(() => fsExit(true));
}
function fsExit(fromPop) {
  if (!FS) return;
  const f = FS; FS = null;
  fsDisarm(f);
  if (f.h && f.h !== f.h0) { FSKEEP = f.h; setTimeout(() => { FSKEEP = null; }, 1500); }   // geri dönülen kayıtta eski sayfa var: adresi koru, yeniden çizme
  const keep = fsAnchor();
  const sh = $("#shell"); if (sh) sh.classList.remove("fs");
  keep();
  f.x.remove(); if (f.z) f.z.remove(); { const zp = document.getElementById("zmp"); if (zp) zp.remove(); } fsFrame(false);
  if (document.fullscreenElement) { try { const p = document.exitFullscreen(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  if (!fromPop) ovDone(f.tok); else { const i = OV.indexOf(f.tok); if (i >= 0) OV.splice(i, 1); }
}
function fsReq() { try { const de = document.documentElement, p = de.requestFullscreen && de.requestFullscreen({ navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
// Başka uygulamaya geçince Android tam ekranı kendisi kapatır. Bu bir "çıkış" değil: görünüm tam ekran kalır,
// sistem tam ekranı da yalnız dokunuşla açılabildiği için dönünce ilk dokunuşta yeniden istenir.
let FSKEEP = null, visAt = 0;
function fsDisarm(f) { if (f && f.arm) { f.arm.forEach(([d, g]) => { try { d.removeEventListener("pointerup", g, true); d.removeEventListener("click", g, true); } catch (e) {} }); f.arm = null; } }
function fsRearm() {
  if (!FS || FS.arm || document.fullscreenElement) return;
  const f = FS, g = () => { fsDisarm(f); if (FS === f && !document.fullscreenElement) fsReq(); };
  const fr = $(".tpane iframe"), docs = [document];
  try { if (fr && fr.contentDocument) docs.push(fr.contentDocument); } catch (e) {}
  f.arm = docs.map(d => { d.addEventListener("pointerup", g, true); d.addEventListener("click", g, true); return [d, g]; });
}
document.addEventListener("visibilitychange", () => { visAt = Date.now(); if (document.visibilityState === "visible" && FS && FS.lost) fsRearm(); });
// 2.6.3: tam ekrandayken yanda Gemini açılıp kapanınca Android üstte (durum çubuğunun yerinde) gri şerit bırakıyor; pencere eski
// boyuna dönmüyor (Buğra'nın videosu). Tam ekrandan çıkıp girince düzeliyor, bunu ilk dokunuşta kendimiz yapıyoruz.
// 2.6.4: Buğra dokunmuyor, yalnız kaydırıyor; tarayıcı kaydırmayı "dokunuş" saymadığı için ilk hareketi biz kaydırıyoruz
// (touchmove engellenir, pointerup gelir). Ondan önce dokunuş istemeyen yollar denenir (fwDurt).
let FW = null, FWR = false;                                      // FW: tam ekranın asıl ölçüsü, FWR: tazeleme sürüyor
function fwArm() {
  if (!FW || FW.arm || FWR) return;
  const w = FW, docs = [document], fr = $(".tpane iframe");
  try { if (fr && fr.contentDocument) docs.push(fr.contentDocument); } catch (e) {}
  let tx = 0, ty = 0, el = null;
  const ts = e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; el = null; };
  const tm = e => {
    if (e.touches.length !== 1 || !e.cancelable || e.defaultPrevented) return;
    const t = e.touches[0], dx = tx - t.clientX, dy = ty - t.clientY;
    if (!el) {
      const D = e.target.ownerDocument || document, W = D.defaultView;
      for (el = e.target; el && el !== D.body && el !== D.documentElement; el = el.parentElement) { if (el.matches && el.matches("input,canvas")) return (el = null); if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(W.getComputedStyle(el).overflowY)) break; }
      if (!el || el === D.body || el === D.documentElement) el = D.scrollingElement;
    }
    e.preventDefault(); tx = t.clientX; ty = t.clientY;
    if (el) { el.scrollTop += dy; el.scrollLeft += dx; }
  };
  const off = () => { (w.arm || []).forEach(d => { ["pointerup", "click"].forEach(e => d.removeEventListener(e, g, true)); d.removeEventListener("touchstart", ts, true); d.removeEventListener("touchmove", tm, true); }); w.arm = null; };
  const g = async e => {
    if (e.type === "pointerup" && e.pointerType === "mouse") return;   // farede click gelir
    off();
    if (FW !== w || !document.fullscreenElement || !fwEksik(w)) return;
    if (e.target.closest && e.target.closest(".fsx,[data-sfull]")) return;   // zaten tam ekrandan çıkıyor
    FWR = true;
    try { await document.exitFullscreen(); if (FS || $("#spane.sfull")) await document.documentElement.requestFullscreen({ navigationUI: "hide" }); } catch (x) {}
    FWR = false;
    if (!document.fullscreenElement) { if (FS) { FS.lost = true; fsRearm(); } }
    else { w.dene = (w.dene || 0) + 1; setTimeout(() => { if (FW === w && document.fullscreenElement && fwEksik(Object.assign({}, w, { dene: 0 }))) logErr("Gri şerit tazelemeyle gitmedi: " + innerHeight + "/" + w.h + ", ekran " + screen.height, "tam ekran"); }, 1200); }
  };
  w.arm = docs; docs.forEach(d => { ["pointerup", "click"].forEach(e => d.addEventListener(e, g, true)); d.addEventListener("touchstart", ts, { capture: true, passive: true }); d.addEventListener("touchmove", tm, { capture: true, passive: false }); });
}
// Dokunmadan: pencere özelliğini değiştirip Android'e yeniden ölçtürür (çentik ayarı, sonra yön kilidini bulunduğu yönde açıp kapama)
async function fwDurt(w) {
  const bek = ms => new Promise(r => setTimeout(r, ms)), hala = () => FW === w && !FWR && document.fullscreenElement && fwEksik(w);
  const m = document.querySelector('meta[name="viewport"]');
  if (m && hala()) { const c = m.content; m.content = c.replace("viewport-fit=cover", "viewport-fit=auto"); await bek(150); m.content = c; await bek(350); }
  if (hala() && screen.orientation && screen.orientation.lock) {
    try { await screen.orientation.lock(screen.orientation.type); await bek(250); } catch (e) {}
    try { screen.orientation.unlock(); } catch (e) {}
  }
}
// Aynı ende ama biraz kısa: şerit kalmış (klavye çok daha fazla kısaltır). İki denemede düzelmezse bırakılır.
const fwEksik = w => innerWidth === w.w && w.h - innerHeight > 8 && w.h - innerHeight < 100 && (w.dene || 0) < 2;
window.addEventListener("resize", () => setTimeout(() => {
  if (!FW || FWR || !document.fullscreenElement) return;
  if (innerWidth === FW.w && innerHeight > FW.h) FW.h = innerHeight;
  if (innerWidth === FW.w && innerHeight === FW.h) FW.dene = 0;
  if (fwEksik(FW) && !FW.arm) { fwArm(); fwDurt(FW); }
}, 500));
document.addEventListener("fullscreenchange", () => {
  if (FWR) return;
  if (document.fullscreenElement) setTimeout(() => { if (document.fullscreenElement && !FW) FW = { w: innerWidth, h: innerHeight }; }, 700);
  else FW = null;
});
document.addEventListener("fullscreenchange", () => {
  if (FWR) return;
  const sp = $("#spane");
  if (!document.fullscreenElement && !FS && sp && sp._full) {      // panel tam ekranındayken sistem tam ekranı kapandı (geri hareketi)
    setTimeout(() => { if (!document.fullscreenElement && !document.hidden && Date.now() - visAt > 2000 && sp._full) spFull(sp, false); }, 400);
    return;
  }
  if (document.fullscreenElement || !FS) return;
  const f = FS;
  setTimeout(() => {                                             // önce mi gizlendi sonra mı, ikisi de olabiliyor: biraz bekle
    if (FS !== f || document.fullscreenElement) return;
    if (document.hidden || Date.now() - visAt < 2000) { f.lost = true; if (!document.hidden) fsRearm(); }
    else fsExit(false);
  }, 400);
});
window.MLBridge = function (win) {
  const C = S.cur;
  if (!C) return null;
  win.addEventListener("error", e => logErr(e.error || e.message, "test"));
  try { actListen(win.document); } catch (e) {}
  win.addEventListener("click", e => {
    const fz = e.target.closest && e.target.closest("[data-mlfz],[data-mlfs],[data-mlfsave],[data-mlfedit],[data-mlfgz]");
    if (fz) { e.preventDefault(); return fbClick(C, fz); }
    const rb = e.target.closest && e.target.closest("[data-mlr]");
    if (rb) { e.preventDefault(); return reportQ(C, rb.dataset.mlr); }
    const gb = e.target.closest && e.target.closest("[data-mlg]");
    if (gb) { e.preventDefault(); guessAdd(C, gb.dataset.mlg); gb.outerHTML = '<span class="ml-rep ml-gsd">Tekrar listesine eklendi · yarın sorulacak</span>'; return; }
    const ob = e.target.closest && e.target.closest("[data-mlo]");
    if (ob) { e.preventDefault(); return navTo("#/d/" + ob.dataset.mlo + "/" + (ob.dataset.mlp || 1) + "?h=" + (ob.dataset.mlp || 1)); }
    const b = e.target.closest && e.target.closest("[data-ml],[data-mld]");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.mln) { const r = C.blob.refs[b.dataset.ml]; if (r) openNot(r[0], r[1], C.byQ[b.dataset.ml]); }
    else if (b.dataset.ml) { const r = C.blob.refs[b.dataset.ml]; if (r) openSlide(r[0], r[1], r[2]); }
    else if (b.dataset.mlh) {
      const h = b.dataset.mlh.split(",");
      openSlide(b.dataset.mld, h.map(x => +x.replace("~", "")), new Set(h.filter(x => x[0] === "~").map(x => +x.slice(1))), +b.dataset.mlp);
    } else openSlide(b.dataset.mld, b.dataset.mlp.split(",").map(Number), b.dataset.est === "1", 0, b.dataset.mlq);
  });
  return {
    // 2.0: testte "Ara ver": ara süresi çalışma süresine sayılmaz
    pause(on) { if (on) { actNow(); TRK.paused = 1; } else { TRK.paused = 0; TRK.t = Date.now(); } clkTest(on); },
    btn(qid) {
      const r = C.blob.refs[qid], d = r && S.byId[r[0]];
      if (!d) return cxOrig(C.byQ[qid]);
      return '<div style="display:flex;gap:8px"><button type="button" class="ml-go" data-ml="' + esc(qid) + '">' + icon("slide", "ml-ic") + '<span class="ml-t">Slayta git<small>' + esc(d.t) + " · " + (r[2] ? "tahmini " : "") + pagesLabel(d, r[1]) + '</small></span><span class="ml-arrow">→</span></button>'
        + (notFor(d.id) ? '<button type="button" class="ml-go" style="flex:none;width:auto" data-mln="1" data-ml="' + esc(qid) + '"><span class="ml-t">Notta oku<small>konu anlatımı</small></span></button>' : "") + "</div>" + cxOrig(C.byQ[qid]);
    },
    guess(qid) { return (C.guessed || (C.guessed = new Set())).has(qid) ? '<span class="ml-rep ml-gsd">Tekrar listesine eklendi · yarın sorulacak</span>' : '<button type="button" class="ml-rep ml-gss" data-mlg="' + esc(qid) + '" title="Doğru ama emin değildim">Tahmin ettim · tekrara ekle</button>'; },
    ozet(ids, t) { return ozetLink(C, ids, t); },
    panel(ids) {
      const g = new Map();
      ids.forEach(id => {
        const r = C.blob.refs[id]; if (!r || !S.byId[r[0]]) return;
        if (!g.has(r[0])) g.set(r[0], { n: 0, pages: new Map() });
        const o = g.get(r[0]); o.n++;
        r[1].forEach(p => { if (!o.pages.has(p) || !r[2]) o.pages.set(p, !!r[2]); });
      });
      if (!g.size) return "";
      const rows = Array.from(g.entries()).sort((a, b) => b[1].n - a[1].n).map(([id, o]) => {
        const d = S.byId[id];
        const ps = Array.from(o.pages.entries()).sort((a, b) => a[0] - b[0]);
        const all = ps.map(([p, est]) => (est ? "~" : "") + p).join(",");
        const chips = ps.map(([p, est]) =>
          '<button type="button" class="ml-chip' + (est ? " est" : "") + '" data-mld="' + id + '" data-mlp="' + p + '" data-mlh="' + all + '">' + (est ? "~" : "") + p + "</button>").join("");
        return '<div class="ml-deck"><b>' + esc(d.t) + '<span class="ml-n">' + o.n + " soru</span></b><div class=\"ml-chips\">" + chips
          + (ps.length > 1 ? '<button type="button" class="ml-chip ml-all" data-mld="' + id + '" data-mlp="' + ps[0][0] + '" data-mlh="' + all + '">Hepsi · ' + ps.length + " sayfa →</button>" : "") + "</div></div>";
      }).join("");
      return '<div class="panel"><h2>Bakman gereken slaytlar</h2><div class="ml-decks">' + rows + '</div><p class="ml-note">Numaraya dokununca deste o sayfada açılır; bu destedeki bütün işaretli sayfalar vurgulu olur, üstteki ‹ › ile aralarında geçersin. Kesikli çerçeveli (~) numaralar tahminidir.</p></div>';
    },
    rep(qid) { return '<button type="button" class="ml-rep" data-mlr="' + esc(qid) + '">⚑ Hata bildir</button>'; },
    fb(run, ok, n) { return fbPanel(C, run, ok, n); },
    save(state) { onEngineSave(C, state); },
  };
};
// Çıkmış sorusunun açıklamasındaki "Çıkmışın aslı: <PDF adı>, sayfa N" dokunulabilir olsun
function cxRef(q) {
  const m = q && String(q.e || "").replace(/<\/?[a-z!][^>]*>/gi, " ").match(/Çıkmışın asl[ıi]\s*:\s*([^,]+?),\s*(?:sayfa|s\.)\s*(\d+)(?:\s*·\s*([^\n]+?))?\s*$/m);
  if (!m) return "";
  const t = fold(m[1].trim()), d = S.cat.items.find(i => i.k === "cikmis" && fold(i.t) === t) || S.cat.items.find(i => i.k === "cikmis" && fold(i.t).startsWith(t.slice(0, 18)));
  return d ? { d, m } : "";
}
function cxOrig(q) {
  const x = cxRef(q); if (!x) return "";
  const { d, m } = x;
  return '<button type="button" class="ml-go ml-cx" data-mld="' + d.id + '" data-mlp="' + m[2] + '" data-est="0" data-mlq="' + esc(q.id) + '">' + icon("star", "ml-ic") + '<span class="ml-t">Çıkmışın aslı<small>' + esc(d.t) + " · sayfa " + m[2] + (m[3] ? " · " + esc(m[3]) : "") + '</small></span><span class="ml-arrow">→</span></button>';
}
// Doğru ama tahminle bilinen soru tekrar listesine girer (yarın sorulur, aralık uzamaz)
function guessAdd(C, qid) {
  const key = C.src ? C.src[qid] : C.it.id + "|" + qid, st = srsLoad(), e = Object.assign({ b: 0, w: 0, t: Date.now() }, st[key]);
  e.m = 0; e.due = addDays(today(), 1); e.u = Date.now(); st[key] = e; srsSave(st); updateBadge();
  (C.guessed || (C.guessed = new Set())).add(qid);
}
// Zayıf konunun yanında "özetten oku": konunun sorularının destesine bağlı özet (yoksa not, yoksa deste), konu adının geçtiği sayfa
const docsFor = deckId => S.cat.items.filter(i => (i.k === "ozet" || i.k === "not") && !i.dz && [].concat(i.kn || []).includes(deckId)).sort((a, b) => (a.k === "ozet" ? 0 : 1) - (b.k === "ozet" ? 0 : 1) || (b.d || "").localeCompare(a.d || ""));
function bestPage(it, words) {
  const T = S.texts[it.id]; if (!T || !words.length) return 1;
  // her kelime: geçiyorsa 1 + sıklık payı (giriş sayfası her konuyu bir kez anar; konunun anlatıldığı sayfa öne çıksın)
  let best = 1, bs = 0; T.forEach((x, i) => { const f = fold(String(x || "")); const sc = words.reduce((a, w) => { const c = f.split(w).length - 1; return a + (c ? 1 + Math.min(c, 9) / 3 : 0); }, 0); if (sc > bs) { bs = sc; best = i + 1; } });
  return best;
}
function ozetLink(C, ids, t) {
  const cnt = new Map(); (ids || []).forEach(id => { const r = C.blob.refs[id]; if (r) cnt.set(r[0], (cnt.get(r[0]) || 0) + 1); });
  const deck = Array.from(cnt.entries()).sort((a, b) => b[1] - a[1]).map(x => x[0])[0];
  if (!deck || !S.byId[deck]) return "";
  const o = docsFor(deck)[0], target = o || S.byId[deck];
  const p = bestPage(target, tnorm(t).split(" ").filter(w => w.length > 3).map(w => w.slice(0, 6)));
  return ' <button type="button" class="ml-ozet" data-mlo="' + target.id + '" data-mlp="' + p + '">' + (o ? (o.k === "ozet" ? "özetten oku" : "nottan oku") : "slayttan oku") + " →</button>";
}
// Test açılınca konuların özet/not metinleri arka planda yüklenir ("özetten oku" doğru sayfayı bulsun)
function preloadOzet(it) { (it.dk || []).forEach(([deck]) => { const o = docsFor(deck)[0] || S.byId[deck]; if (o && o.x) loadTexts(o).catch(() => {}); }); }
function onEngineSave(C, st) {
  const r = st && st.run;
  if (!r) return;
  if (!r.mlid) r.mlid = Date.now();
  let ok = 0, done = 0, bad = 0;
  r.ids.forEach(id => { const a = r.ans[id]; if (a !== undefined) { done++; if (C.byQ[id] && a === C.byQ[id].a) ok++; else bad++; } });
  if (!C.mix) {
    // 2.7: "Son" sonuç asıl denemenindir; yanlışları yeniden çözmek ya da eski denemeyi açmak onu değiştirmez
    const res = testRes(), old = res[C.it.id];
    if (!(r.re && old) && !(old && old.r > r.mlid)) {
      res[C.it.id] = { ok, done, n: r.ids.length, fin: !!r.finished, at: Date.now(), r: r.mlid };
      PS.set("tres", res);
    }
    setLast("test", { id: C.it.id });
  }
  if (r.finished) {
    const H = PS.get("hist", []).slice();
    if (!H.some(h => h.r === r.mlid)) {
      H.push({ id: C.it.id, g: C.it.g, t: C.it.t, c: C.it.c, at: Date.now(), ok, bad, n: r.ids.length, r: r.mlid });
      PS.set("hist", H.slice(-400));
    }
  }
  // Her cevap bir kez sayılır: denemede sayılanlar r.mlc'de durur (eskiden soru başına son deneme tutuluyordu;
  // tekrarda çözülen soru, deneme yeniden kaydedilince bir daha sayılıyordu)
  if (!r.mlc) r.mlc = r.mode === "study" || r.finished ? r.ids.filter(id => r.ans[id] !== undefined) : [];   // 1.2'den önce başlamış deneme
  const srs = srsLoad(), qh = Object.assign({}, PS.get("qh", {})), td = today();
  let ch = false, chq = false, nNew = 0;
  if (!r.srsd) r.ids.forEach(id => {                // srsd: bitmiş deneme bir kez işlenir; sonradan açılınca tekrar listesine dokunmaz
    const q = C.byQ[id], a = r.ans[id];
    if (!q || a === undefined || !(r.finished || r.mode === "study")) return;
    const key = C.src ? C.src[id] : C.it.id + "|" + id;
    if (r.mlc.indexOf(id) < 0) {
      r.mlc.push(id); nNew++; chq = true;
      qhRecord(qh, key, a === q.a, { t: q.t, c: C.srcC ? C.srcC[id] : C.it.c });
    }
    if (a === q.a) {                             // doğrular tekrar listesine girmez; "emin değilim" dediysen girer (Tahmin ettim gibi, yarın)
      if ((r.uns && r.uns[id]) || (r.om && r.om[id] && Object.values(r.om[id]).includes("u"))) { const e = srs[key]; if (!(e && e.r === r.mlid)) { srs[key] = Object.assign({ b: 0, w: 0, t: Date.now() }, e, { m: 0, due: addDays(td, 1), u: Date.now(), r: r.mlid }); ch = true; } }
      return;
    }
    const e = srs[key];
    if (e && e.r === r.mlid) return;
    srs[key] = { b: 0, due: addDays(td, 1), w: (e ? e.w : 0) + 1, r: r.mlid, t: Date.now(), u: Date.now() };
    ch = true;
  });
  if (r.finished) r.srsd = 1;
  if (chq) { PS.set("qh", qh); PS.set("days", addDayAnswers(Object.assign({}, PS.get("days", {})), nNew)); }
  if (ch) { srsSave(srs); updateBadge(); }
  const eng = Object.assign({}, PS.get("eng", {}));
  eng[C.ekey] = { at: Date.now(), s: JSON.parse(JSON.stringify(st)) };
  PS.set("eng", eng);
  if (C.mix && done) {
    const M = PS.get("mix", null), x = M && (PS.get("mx", {}))[M.k];
    if (!x || x.del || !(r.re || x.r > r.mlid)) mxKeep(M, { ok, bad, done, n: r.ids.length, fin: !!r.finished, r: r.mlid });
  }
}
/* 1.7: soru bankası, karma ve deste testlerinin sonuçları sen "Kaldır" diyene kadar saklanır (profilde mx) */
const MX_MAX = 40;
function mxKeep(M, o) {
  if (!M || !M.k) return;
  const X = Object.assign({}, PS.get("mx", {}));
  X[M.k] = Object.assign({ k: M.k, M, at: Date.now(), t0: M.at || Date.now() }, o);
  const live = Object.values(X).filter(x => x && !x.del).sort((a, b) => b.t0 - a.t0);
  live.slice(MX_MAX).forEach(x => mxDrop(x.k, X));
  PS.set("mx", X);
}
function mxDrop(k, X0) {
  const X = X0 || Object.assign({}, PS.get("mx", {}));
  X[k] = { del: 1, at: Date.now() };
  const e = Object.assign({}, PS.get("eng", {})); delete e[engKey(k)]; PS.set("eng", e); LS.del(engKey(k));
  if (!X0) PS.set("mx", X);
}
const mxLive = f => Object.values(PS.get("mx", {})).filter(x => x && !x.del && x.M && (!f || f(x.M))).sort((a, b) => b.t0 - a.t0);
// yeni deneme başlarken eskisi: saklandıysa (en az bir cevap) dokunma, değilse sil
function mixReplace(M) {
  const old = PS.get("mix", null);
  if (old && old.k !== M.k && !mxLive(x => x.k === old.k).length) { const e = Object.assign({}, PS.get("eng", {})); delete e[engKey(old.k)]; PS.set("eng", e); LS.del(engKey(old.k)); }
  PS.set("mix", M);
}
// 1.7'den önce çözülen son deneme (yalnız biri saklanıyordu) listeye bir kez eklenir
let mxMig = null;
function mxMigrate() {
  if (!mxMig) mxMig = (async () => {
    const M = PS.get("mix", null), e = M && PS.get("eng", {})[engKey(M.k)], r = e && e.s && e.s.run;
    if (!r || !r.ans || (PS.get("mx", {}))[M.k]) return;
    const b = (await mixBlob(M)).blob, by = {}; b.data.forEach(q => { by[q.id] = q; });
    let ok = 0, bad = 0, done = 0; r.ids.forEach(id => { const a = r.ans[id]; if (a !== undefined) { done++; if (by[id] && a === by[id].a) ok++; else bad++; } });
    if (done) mxKeep(M, { ok, bad, done, n: r.ids.length, fin: !!r.finished });
  })().catch(() => {});
  return mxMig;
}
function mxListHTML(L, title) {
  if (!L.length) return "";
  return '<div class="mxl"><div class="flabel">' + esc(title || "Son çözdüklerin") + '<span class="muted small"> · sen kaldırana kadar durur</span></div>'
    + L.map(x => { const pc = x.done ? Math.round(100 * x.ok / x.done) : 0;
      return '<div class="mxr"><button type="button" class="mxo" data-mxo="' + esc(x.k) + '"><b>' + esc(x.M.t) + '</b><span class="muted small">' + fdate(new Date(x.t0 - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)) + " · "
        + (x.fin ? x.ok + "/" + x.n + " doğru (%" + Math.round(100 * x.ok / x.n) + ")" : "yarım · " + x.done + "/" + x.n + " çözüldü" + (x.done ? ", %" + pc + " doğru" : "")) + "</span></button>"
        + '<button type="button" class="btn ghost small" data-mxo="' + esc(x.k) + '">' + (x.fin ? "Sonucu aç" : "Devam et") + '</button><button type="button" class="ibtn" data-mxd="' + esc(x.k) + '" title="Kaldır">' + icon("close") + "</button></div>"; }).join("") + "</div>";
}
function mxBind(root, redraw, closeFn) {
  $$("[data-mxo]", root).forEach(b => b.onclick = () => { const x = (PS.get("mx", {}))[b.dataset.mxo]; if (!x || !x.M) return; mixReplace(x.M); if (closeFn) closeFn(); navTo("#/t/mix?r=" + Date.now()); });   // ayrı adres: yığındaki eski deneme kaydına geri sarmasın
  $$("[data-mxd]", root).forEach(b => b.onclick = () => { mxDrop(b.dataset.mxd); toast("Kaldırıldı"); redraw(); });
}
const jsLit = o => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
async function mixBlob(M) {
  const tests = {};
  for (const [tid] of M.ids) if (!tests[tid] && S.byId[tid]) tests[tid] = await loadTest(S.byId[tid]);
  const data = [], refs = {}, src = {}, srcC = {}, courses = new Map();
  M.ids.forEach(([tid, qid]) => {
    const b = tests[tid]; if (!b) return;
    const q = b.data.find(x => x.id === qid); if (!q) return;
    const nid = tid + "~" + qid;
    data.push(Object.assign({}, q, { id: nid, t: tname(S.byId[tid].c, q.t) }));
    if (b.refs && b.refs[qid]) refs[nid] = b.refs[qid];
    src[nid] = tid + "|" + qid; srcC[nid] = S.byId[tid].c;
    b.cfg.courses.forEach(c => { if (!courses.has(c.code)) courses.set(c.code, c); });
  });
  const cfg = { key: M.k, title: M.t, sub: data.length + " soru", eyebrow: NAME + " · karma deneme", lede: M.d || "", courses: Array.from(courses.values()), perQuestion: 1, autostart: M.auto ? Object.assign({ label: M.t }, M.auto) : null };
  return { blob: { cfg, data, refs }, src, srcC };
}
async function viewTest(id) {
  let it, blob, extra = {}, back;
  if (id === "mix") {
    const M = PS.get("mix", null);
    if (!M) return notFound();
    it = { id: "mix", k: "test", t: M.t, c: M.c || "Karma", g: M.g || "", n: M.ids.length, h: "", back: M.back, bl: M.bl };
    back = M.back || "#/karma";
  } else {
    it = S.byId[id];
    if (!it || it.k !== "test") return notFound();
    back = "#/lib/" + it.g + "/" + slug(it.c);
  }
  setNav("lib", true);
  main().innerHTML = '<div class="fill">' + bar({
    title: it.t, solid: 1, back, crumb: id === "mix" ? crumbs([[it.bl ? it.bl : it.back ? "Desteye dön" : "Karma deneme", it.back || "#/karma"], [it.c, ""]]) : it.cx ? crumbs([["Tıp", "#/lib"], ["Çıkmışlar", "#/cikmis?g=" + it.g], [it.c, "#/lib/" + it.g + "/" + slug(it.c)]]) : crumbFor(it.g, it.c),
    actions: '<button class="ibtn" id="fsb" title="Tam ekran">' + icon("full") + "</button>" + (id === "mix" ? "" : '<button class="ibtn" id="tinfo" title="Testin kaynakları">' + icon("info") + "</button>"),
  }) + '<div class="tsplit"><div class="tpane"><div class="loading"><div><div class="spin"></div>Test açılıyor…</div></div></div><aside class="spane" id="spane" hidden></aside></div></div>';
  if (id === "mix") { const m = await mixBlob(PS.get("mix", null)); blob = m.blob; extra = { mix: 1, src: m.src, srcC: m.srcC }; }
  else {                                            // konu adları her yerde aynı (tname); önbellekteki test değişmez
    blob = await loadTest(it);
    blob = Object.assign({}, blob, { data: blob.data.map(q => { const t = tname(it.c, q.t); return t === q.t ? q : Object.assign({}, q, { t }); }) });
  }
  const tpl = await engineTpl();
  if (parseHash().parts[1] !== id) return;
  const byQ = {}; blob.data.forEach(q => { byQ[q.id] = q; });
  const ekey = engKey(blob.cfg.key);
  const saved = PS.get("eng", {})[ekey];
  try { if (saved) localStorage.setItem(ekey, JSON.stringify(saved.s)); else localStorage.removeItem(ekey); } catch (e) {}
  S.cur = Object.assign({ it, blob, byQ, ekey }, extra);
  S.cleanup.push(() => { S.cur = null; });
  trkSet(it.c || "Karma"); S.cleanup.push(() => trkSet(""));
  const fr = document.createElement("iframe");
  fr.title = it.t;
  fr.srcdoc = tpl.replace("/*ML_DATA*/", () => "const CFG = " + jsLit(Object.assign({}, blob.cfg, { key: ekey, perQuestion: 1 })) + ";\nconst DATA = " + jsLit(blob.data));
  if (id === "mix") new Set(blob.data.map(q => (blob.refs[q.id] || [])[0]).filter(Boolean)).forEach(d => preloadOzet({ dk: [[d]] })); else preloadOzet(it);
  fr.addEventListener("load", () => { if (FS) fsFrame(true); });
  $(".tpane").replaceChildren(fr);
  const ti = $("#tinfo"); if (ti) ti.onclick = () => testInfo(it);
  fsBind();
  if (id !== "mix") setLast("test", { id: it.id });
}
function sheet(html) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = '<div class="sheet" role="dialog">' + html + "</div>";
  let tok = null;
  // fromPop: telefonun geri tuşu kapattı (geçmiş zaten geri gitti)
  const close = fromPop => { if (!bg.isConnected) return; bg.remove(); if (!fromPop) ovDone(tok); };
  bg.addEventListener("click", e => { if (e.target === bg || e.target.closest("[data-close]")) close(false); });
  document.body.appendChild(bg);
  tok = ovOpen(() => close(true));
  S.cleanup.push(() => bg.remove());
  bg.close = () => close(false);
  return bg;
}
function testInfo(it) {
  const dk = it.dk || [], max = Math.max(1, ...dk.map(d => d[1]));
  const r = testRes()[it.id];
  const tp = it.tp || [];
  sheet('<h3>' + esc(it.t) + '</h3><p class="muted small">' + esc(it.c) + " · " + it.n + " soru" + (it.d ? " · " + fdate(it.d, true) : "") + (r && r.fin ? " · son sonuç " + r.ok + "/" + r.n : "") + "</p>"
    + '<h2 class="sec">Kullanılan dersler</h2><div class="dist">'
    + (dk.length ? dk.map(([id, n]) => { const d = S.byId[id]; return '<a href="#/d/' + id + '" data-close><span>' + esc(d ? d.t : id) + '</span><span class="muted">' + n + ' soru</span><span class="b"><i style="width:' + Math.round(100 * n / max) + '%"></i></span></a>'; }).join("")
      : tp.map(([t, n]) => '<div class="r"><span>' + esc(t) + '</span><span class="muted">' + n + ' soru</span><span class="b"><i style="width:' + Math.round(100 * n / Math.max(...tp.map(x => x[1]))) + '%"></i></span></div>').join(""))
    + '</div><p class="note">Bir derse dokunursan slaytları açılır. Test içinde her açıklamanın altında “Slayta git” düğmesi var; test bitince sonuç sayfasında yanlışlarının slaytları listelenir.</p>'
    + '<div class="row-btns" style="margin-top:12px"><button class="btn" data-close>Kapat</button></div>');
}

/* ---------- test sonu yorumu (hata bildirimleriyle birlikte birikir) ---------- */
const FBZ = ["Kolay", "Uygun", "Zor"];
const FBS = ["Kaynağa uygundu", "Kaynakta olmayan soru vardı", "Fazla ayrıntıcı", "Cevap şıktan belli oluyordu", "Açıklamalar yetersiz"];
const fbKey = (C, run) => (C.it.id || "mix") + "|fb:" + run;
function fbPanel(C, run, ok, n, edit) {
  const cur = PS.get("rep", {})[fbKey(C, run)], old = cur && !cur.x ? cur : null, sc = old && old.sc ? old.sc : ok + "/" + n;
  const gz = !edit && LS.get("ml.fbh", 0);   // Gizle'ye basıldıysa sonraki testlerde de yalnız başlık satırı
  const head = '<div class="panel ml-fb" data-run="' + run + '" data-sc="' + sc + '"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><h2 style="margin:0">Test nasıldı?</h2><button type="button" class="ml-chip ml-all" style="padding:6px 12px" data-mlfgz="1">' + (gz ? "Göster" : "Gizle") + '</button></div><div class="ml-fbb" style="margin-top:14px"' + (gz ? " hidden" : "") + ">";
  if (old && !edit) return head + '<p class="ml-done">Yorumun kaydedildi' + (old.z ? " · " + esc(old.z) : "") + (old.s && old.s.length ? " · " + esc(old.s.join(", ")) : "") + "</p>"
    + (old.n ? '<p class="ml-note">' + esc(old.n) + "</p>" : "") + '<button type="button" class="ml-rep" data-mlfedit="1">Düzenle</button></div></div>';
  const z = old ? old.z : "", ss = old ? old.s || [] : [];
  return head
    + '<div class="ml-fq"><span>Zorluk</span><div class="ml-chips">' + FBZ.map(x => '<button type="button" class="ml-chip' + (z === x ? " on" : "") + '" data-mlfz="' + x + '">' + x + "</button>").join("") + "</div></div>"
    + '<div class="ml-fq"><span>Sorular</span><div class="ml-chips">' + FBS.map(x => '<button type="button" class="ml-chip' + (ss.includes(x) ? " on" : "") + '" data-mlfs="' + x + '">' + x + "</button>").join("") + "</div></div>"
    + '<textarea rows="2" maxlength="800" placeholder="İstersen kısaca yaz: neyi beğendin, ne eksikti?">' + esc(old ? old.n || "" : "") + "</textarea>"
    + '<button type="button" class="btn ml-fsave" data-mlfsave="1">Kaydet</button>'
    + '<p class="ml-note">Ayarlar › Hata bildirimleri’nde birikir; oradan kopyalayıp Claude’a yapıştırırsın.</p></div></div>';
}
function fbClick(C, el) {
  const box = el.closest(".ml-fb"); if (!box) return;
  const run = box.dataset.run, [ok, n] = (box.dataset.sc || "0/0").split("/");
  if (el.dataset.mlfgz) { const b = box.querySelector(".ml-fbb"); b.hidden = !b.hidden; LS.set("ml.fbh", b.hidden ? 1 : 0); el.textContent = b.hidden ? "Göster" : "Gizle"; return; }
  if (el.dataset.mlfz) { box.querySelectorAll("[data-mlfz]").forEach(b => b.classList.toggle("on", b === el && !el.classList.contains("on"))); return; }
  if (el.dataset.mlfs) { el.classList.toggle("on"); return; }
  if (el.dataset.mlfedit) { box.outerHTML = fbPanel(C, run, ok, n, true); return; }
  const z = (box.querySelector("[data-mlfz].on") || {}).textContent || "", s = Array.from(box.querySelectorAll("[data-mlfs].on")).map(b => b.textContent), note = box.querySelector("textarea").value.trim();
  if (!z && !s.length && !note) return toast("Bir şey seç ya da yaz");
  const M = Object.assign({}, PS.get("rep", {}));
  M[fbKey(C, run)] = { k: "fb", tid: C.it.id || "mix", qid: "fb:" + run, t: C.it.t, c: C.it.c, sc: box.dataset.sc, z, s, n: note, at: Date.now(), x: 0 };
  PS.set("rep", M);
  box.outerHTML = fbPanel(C, run, ok, n);
  toast("Yorum kaydedildi");
}

/* ---------- hata bildirimleri ---------- */
const REASONS = [["key", "Cevap anahtarı yanlış"], ["q", "Soru ya da şıklar hatalı / eksik"], ["e", "Açıklama yanlış ya da eksik"], ["s", "Slayt bağlantısı yanlış"], ["x", "Başka bir şey"]];
const reasonLabel = k => (REASONS.find(r => r[0] === k) || REASONS[4])[1];
function reportQ(C, qid) {
  let tid = C.it.id, oq = qid;
  if (C.src && C.src[qid]) [tid, oq] = C.src[qid].split("|");
  const it = S.byId[tid] || C.it, blob = S.tests[tid] || C.blob, qq = C.byQ[qid] || {};
  reportSheet({ tid, qid: oq, t: it.t, c: it.c, no: (blob.data || []).findIndex(x => x.id === oq) + 1, q: strip(qq.q) });
}
function reportSheet(R) {
  const key = R.tid + "|" + R.qid, old = PS.get("rep", {})[key], cur = old && !old.x ? old : null;
  const bg = sheet('<h3>Hata bildir</h3><p class="muted small">' + esc(R.c + " · " + R.t + (R.no > 0 ? " · " + R.no + ". soru" : "")) + '</p><p class="rq">' + esc((R.q || "").slice(0, 220)) + "</p>"
    + '<div class="card rreasons">' + REASONS.map(([k, l], i) => '<label class="tl"><input type="radio" name="rr" value="' + k + '"' + ((cur ? cur.r === k : i === 0) ? " checked" : "") + '><span class="tn">' + l + "</span></label>").join("") + "</div>"
    + '<textarea id="rnote" class="rnote" rows="3" maxlength="600" placeholder="İstersen kısaca yaz: doğru cevap ne olmalı, neresi yanlış?">' + esc(cur ? cur.n || "" : "") + "</textarea>"
    + '<div class="row-btns" style="margin-top:12px"><button class="btn primary" id="rsend">Kaydet</button><button class="btn" data-close>Vazgeç</button></div>'
    + '<p class="note">Bildirimler Ayarlar › Hata bildirimleri’nde birikir. Oradan “Kopyala”ya dokunup Claude’a yapıştırırsın.</p>');
  $("#rsend", bg).onclick = () => {
    const M = Object.assign({}, PS.get("rep", {}));
    M[key] = { tid: R.tid, qid: R.qid, t: R.t, c: R.c, no: R.no, q: (R.q || "").slice(0, 220), r: ($("input[name=rr]:checked", bg) || {}).value || "x", n: $("#rnote", bg).value.trim(), at: Date.now(), x: 0 };
    PS.set("rep", M); bg.close(); toast("Kaydedildi · Ayarlar › Hata bildirimleri");
  };
}
const openReps = () => Object.values(PS.get("rep", {})).filter(r => r && !r.x).sort((a, b) => b.at - a.at);
function reportText() {
  const reps = openReps(), errs = LS.get("ml.errs", []);
  const L = ["MedLock hata bildirimleri · " + (P.name || "") + " · " + fdate(today(), true) + " · sürüm " + (APPV || "?"), ""];
  reps.forEach((r, i) => {
    if (r.k === "fb") {
      L.push((i + 1) + ") Test yorumu · " + r.c + " · " + r.t + " [" + r.tid + "]" + (r.sc ? " · sonuç " + r.sc : ""));
      if (r.z) L.push("   Zorluk: " + r.z); if (r.s && r.s.length) L.push("   Sorular: " + r.s.join(", ")); if (r.n) L.push("   Not: " + r.n); L.push(""); return;
    }
    L.push((i + 1) + ") " + r.c + " · " + r.t + " [" + r.tid + " / " + r.qid + (r.no > 0 ? ", " + r.no + ". soru" : "") + "]");
    L.push("   Neden: " + reasonLabel(r.r)); if (r.n) L.push("   Not: " + r.n); if (r.q) L.push("   Soru: " + r.q); L.push("");
  });
  if (errs.length) { L.push("Uygulama hataları:"); errs.forEach(e => L.push("- " + new Date(e.at).toLocaleString("tr") + " · " + e.h + " · " + e.m + (e.n > 1 ? " (" + e.n + " kez)" : "") + " · " + (e.v || "?"))); L.push(""); }
  L.push("Cihaz: " + navigator.userAgent.replace(/\s+/g, " ").slice(0, 160));
  return L.join("\n");
}
function logErr(err, where) {
  try {
    if (err && err.name === "AbortError") return;
    const msg = String(err && (err.stack || err.message) || err).split("\n").slice(0, 3).map(x => x.trim()).join(" | ").slice(0, 300);
    const L = LS.get("ml.errs", []), last = L[L.length - 1];
    if (last && last.m === msg) { last.n = (last.n || 1) + 1; last.at = Date.now(); }
    else L.push({ at: Date.now(), m: msg, h: location.hash.slice(0, 60), v: APPV, w: where || "" });
    LS.set("ml.errs", L.slice(-25));
  } catch (e) {}
}
window.addEventListener("error", e => logErr(e.error || e.message, "js"));
window.addEventListener("unhandledrejection", e => logErr(e.reason, "promise"));

/* ---------- Kartlar (1.5) ----------
   Desteler: hazır (katalogda k:"kart", Claude slayttan hazırlar), benim (profilde cd, gizli/açık), arkadaşın açık desteleri (senkrondan, ml.ocd).
   Kart tekrarı soru tekrarından ayrı: profilde cs {anahtar: {b, due, u, n}}; aralıklar soru tekrarıyla aynı. */
const CIV = [1, 3, 7, 14, 30];
const csLoad = () => Object.assign({}, PS.get("cs", {}));
const csSave = s => PS.set("cs", s);
const cdLoad = () => Object.assign({}, PS.get("cd", {}));
const cdSave = d => PS.set("cd", d);
const rich = s => esc(s || "").replace(/&lt;(\/?)(b|i|sub|sup|br)&gt;/g, "<$1$2>").replace(/\n/g, "<br>");
const cardNorm = (c, i) => Array.isArray(c) ? { t: c[0], f: c[1], b: c[2], i } : Object.assign({ i }, c);
function ocdLoad() { return LS.get("ml.ocd", {}) || {}; }
// bütün desteler: {key, kind: h|u|o, t, c, g, owner, n, item, vis}
function cardDecks() {
  const L = [];
  S.cat.items.filter(it => it.k === "kart").forEach(it => L.push({ key: "h:" + it.id, kind: "h", t: it.t, c: it.c, g: it.g, n: it.n, item: it }));
  Object.values(cdLoad()).filter(d => d && !d.del).forEach(d => L.push({ key: "u:" + d.id, kind: "u", t: d.n, c: d.c, n: Object.values(d.cards || {}).filter(x => !x.del).length, vis: d.vis, deck: d }));
  Object.entries(ocdLoad()).forEach(([pid, o]) => Object.values(o.cd || {}).filter(d => d && !d.del && d.vis === "acik").forEach(d => L.push({ key: "o:" + pid + ":" + d.id, kind: "o", owner: o.name || pid, t: d.n, c: d.c, n: Object.values(d.cards || {}).filter(x => !x.del).length, deck: d })));
  return L;
}
const deckByKey = k => cardDecks().find(d => d.key === k);
// destenin kartları: {key, t, f, b, z, s (slayt destesi id), p, c}
async function deckCards(D) {
  if (D.kind === "h") {
    const blob = await loadTest(D.item), dk = [].concat(D.item.kn || [])[0] || "";
    return (blob.cards || []).map(cardNorm).map(c => Object.assign(c, { key: D.item.id + "|" + c.i, c: D.c, s: c.s || dk, dk: D.key }));
  }
  const pre = D.kind === "u" ? "u|" + D.deck.id + "|" : "o|" + D.key.split(":")[1] + "|" + D.deck.id + "|";
  return Object.entries(D.deck.cards || {}).filter(([, x]) => x && !x.del).sort((a, b) => (a[1].o || 0) - (b[1].o || 0)).map(([id, x]) => ({ key: pre + id, id, t: D.t, f: x.f, b: x.b, c: D.c, dk: D.key }));
}
function cardsDueKeys() { const s = csLoad(), t = today(); return Object.keys(s).filter(k => !s[k].x && s[k].due <= t && !asleep(S.byId[k.split("|")[0]])); }
function cardBadge() { const n = cardsDueKeys().length; $$("[data-cbadge]").forEach(b => { b.hidden = !n; b.textContent = n > 99 ? "99+" : n; }); }
function cardGrade(c, g) {          // g: 0 bilemedim, 1 zorlandım, 2 bildim
  const s = csLoad(), e = s[c.key] || { b: -1, n: 0 };
  let b = e.b;
  if (g === 0) b = Math.max(0, b - 1); else if (g === 2) b = Math.min(CIV.length - 1, b + 1); else b = Math.max(0, b);
  const days = g === 0 ? 1 : g === 1 ? Math.max(1, Math.round(CIV[b] / 2)) : CIV[b];
  s[c.key] = { b, due: addDays(today(), days), u: Date.now(), n: (e.n || 0) + 1, dk: c.dk };
  csSave(s); cardBadge();
}
const cardFold = s => fold(String(s || "").replace(/<\/?[a-z!][^>]*>/gi, " ").replace(/['’]/g, "").toLocaleLowerCase("tr")).replace(/[^a-z0-9]+/g, " ").trim();
function clozeOf(c) {           // [[...]] işaretli yer; yoksa arka yüzün en uzun kelimesi
  const src = c.z || c.b || "";
  let m = /\[\[(.+?)\]\]/.exec(src);
  if (m) return { txt: src.replace(/\[\[(.+?)\]\]/, "§"), ans: m[1], rest: src.replace(/\[\[(.+?)\]\]/g, "$1") };
  const plain = String(src).replace(/<\/?[a-z!][^>]*>/gi, " ");
  const w = plain.split(/[\s,.;:()\/]+/).filter(x => x.length >= 4).sort((a, b) => b.length - a.length)[0];
  if (!w) return null;
  return { txt: plain.replace(w, "§"), ans: w, rest: plain };
}
function cardSim(a, b) {
  const A = cardFold(a).split(" ").filter(Boolean), B = cardFold(b).split(" ").filter(Boolean);
  if (!A.length || !B.length) return 0;
  if (A.join(" ") === B.join(" ")) return 1;
  const sw = new Set(["ve", "ile", "bir", "bu", "da", "de", "olarak", "icin", "olan", "en", "veya"]);
  const A2 = A.filter(x => !sw.has(x)), B2 = B.filter(x => !sw.has(x)), sb = new Set(B2.map(x => x.slice(0, 5)));
  if (!A2.length || !B2.length) return 0;
  const hit = A2.filter(x => sb.has(x.slice(0, 5))).length;
  return Math.min(hit / A2.length, hit / Math.min(B2.length, Math.max(A2.length, 2)));
}
const CMODES = [["cevir", "Çevir"], ["yaz", "Yazarak"], ["bosluk", "Boşluk doldur"]];

function viewCards(id) { replaceHash("#/kartlar/deste/h:" + id); route(); }

function viewKartlar(parts, q) {
  if (parts[1] === "deste") return viewDeck(decodeURIComponent(parts[2] || ""));
  if (parts[1] === "calis") return cardStudy(q);
  if (parts[1] === "yeni") return deckEdit(null);
  setNav("kartlar");
  const D = cardDecks(), s = csLoad(), t = today(), due = cardsDueKeys();
  const tom = Object.values(s).filter(e => e.due === addDays(t, 1)).length;
  const row = d => {
    const keys = Object.keys(s).filter(k => s[k].dk === d.key), dn = keys.filter(k => s[k].due <= t).length, seen = keys.length;
    return '<a class="it" href="#/kartlar/deste/' + encodeURIComponent(d.key) + '">' + kindBox("kart") + '<div class="txt"><div class="t">' + esc(d.t) + '</div><div class="m"><span><i class="cdot" style="background:' + ccol(d.c) + '"></i>' + esc(d.c) + "</span><span>" + d.n + " kart</span>"
      + (seen ? "<span>" + seen + " çalışıldı</span>" : "") + (d.kind === "u" ? "<span>" + (d.vis === "acik" ? "Açık" : "Gizli") + "</span>" : "") + (d.kind === "o" ? "<span>" + esc(d.owner) + "</span>" : "") + "</div></div>"
      + (dn ? '<span class="kdue">' + dn + "</span>" : "") + icon("chev", "chev") + "</a>";
  };
  const hz = D.filter(d => d.kind === "h"), byG = new Map();
  hz.forEach(d => { const k = d.g + "|" + d.c; if (!byG.has(k)) byG.set(k, []); byG.get(k).push(d); });
  const kl = S.cat.kurullar || [];
  const gName = g => { const k = kl.find(x => x.id === g); return k ? "Kurul " + k.no : "Ortak dersler"; };
  const groups = Array.from(byG.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const mine = D.filter(d => d.kind === "u"), oth = D.filter(d => d.kind === "o");
  main().innerHTML = bar({ title: "Kartlar", crumb: "Çevir, yaz ya da boşluk doldur" }) + '<div class="page narrow">'
    + '<div class="card ksum"><div><b>' + (due.length ? due.length + " kart tekrar bekliyor" : "Bugün tekrar bekleyen kart yok") + '</b><div class="muted small">' + (tom ? "Yarın " + tom + " kart" : "Yeni kart çalışmak için bir deste seç") + "</div></div>"
    + (due.length ? '<a class="btn primary" href="#/kartlar/calis?due=1">' + icon("rep") + "Tekrara başla</a>" : "") + "</div>"
    + '<h2 class="sec sec-a">Benim destelerim<a href="#/kartlar/yeni">' + icon("plus") + "Yeni deste</a></h2>"
    + (mine.length ? '<div class="card list">' + mine.map(row).join("") + "</div>" : '<div class="card empty">Kendi kartlarını yazmak için “Yeni deste”ye dokun. Desteyi gizli (yalnız sen) ya da açık (Efe de görür) yapabilirsin.</div>')
    + (oth.length ? '<h2 class="sec">Arkadaşının açık desteleri</h2><div class="card list">' + oth.map(row).join("") + "</div>" : "")
    + groups.map(([k, L]) => '<h2 class="sec">' + esc(gName(L[0].g)) + " · " + esc(L[0].c) + '</h2><div class="card list">' + L.sort((a, b) => a.t.localeCompare(b.t, "tr")).map(row).join("") + "</div>").join("")
    + '<p class="note">Hazır kartlar slayttan hazırlandı; arka yüzdeki “Slayta git” kartın geldiği sayfayı açar. Kart tekrarı soru tekrarından ayrıdır.</p></div>';
}

async function viewDeck(key) {
  const D = deckByKey(key);
  if (!D) return notFound();
  setNav("kartlar");
  main().innerHTML = bar({ title: D.t, back: "#/kartlar", crumb: crumbs([["Kartlar", "#/kartlar"], [D.c, ""]]), actions: D.kind === "u" ? '<button class="ibtn" id="dedit" title="Desteyi düzenle">' + icon("edit") + "</button>" : "" }) + '<div class="page narrow"><div class="loading"><div class="spin"></div></div></div>';
  const C = await deckCards(D);
  if (parseHash().parts[2] !== encodeURIComponent(key) && decodeURIComponent(parseHash().parts[2] || "") !== key) return;
  const s = csLoad(), t = today(), dn = C.filter(c => s[c.key] && s[c.key].due <= t).length, nw = C.filter(c => !s[c.key]).length;
  const topics = Array.from(new Set(C.map(c => c.t).filter(Boolean)));
  const src = D.kind === "h" ? S.byId[[].concat(D.item.kn || [])[0]] : null;
  const ek = "#/kartlar/calis?d=" + encodeURIComponent(key);
  $(".page").innerHTML = '<div class="card ksum"><div><b>' + C.length + " kart</b>"
    + '<div class="muted small">' + [dn ? dn + " tekrar bekliyor" : "", nw ? nw + " yeni" : "", C.length - nw - dn > 0 ? (C.length - nw - dn) + " ileri tarihli" : ""].filter(Boolean).join(" · ") + "</div>"
    + (D.kind === "o" ? '<div class="muted small">' + esc(D.owner) + "’in destesi</div>" : D.kind === "u" ? '<div class="muted small">' + (D.vis === "acik" ? "Açık: Efe de görür" : "Gizli: yalnız sen görürsün") + "</div>" : src ? '<div class="muted small">Kaynak: <a href="#/d/' + src.id + '">' + esc(src.t) + "</a></div>" : "") + "</div></div>"
    + (C.length ? '<div class="row-btns" style="margin:12px 0"><a class="btn primary" href="' + ek + '">' + icon("cards") + "Çalış" + (dn + Math.min(nw, 20) ? " · " + (dn + Math.min(nw, 20)) : "") + '</a><a class="btn" href="' + ek + '&all=1">Hepsini sırayla</a><a class="btn" href="' + ek + '&all=1&mix=1">Karışık</a></div>' : "")
    + (topics.length > 1 ? '<h2 class="sec">Konular</h2><div class="chips">' + topics.map(tp => '<a class="chip" href="' + ek + "&all=1&t=" + encodeURIComponent(tp) + '">' + esc(tp) + '<span class="n">' + C.filter(c => c.t === tp).length + "</span></a>").join("") + "</div>" : "")
    + '<h2 class="sec">Kartlar</h2>' + (C.length ? '<div class="card list kl">' + C.map(c => '<div class="krow"><div class="kf">' + rich(c.f) + '</div><div class="kb muted">' + rich(String(c.b || "").replace(/\[\[|\]\]/g, "")) + "</div></div>").join("") + "</div>" : '<div class="card empty">Bu destede kart yok.' + (D.kind === "u" ? " Sağ üstten düzenleyip kart ekle." : "") + "</div>")
    + "</div>";
  const de = $("#dedit"); if (de) de.onclick = () => navTo("#/kartlar/yeni?id=" + encodeURIComponent(D.deck.id));
}

function deckEdit() {
  const q = parseHash().q, id = q.get("id");
  setNav("kartlar");
  const all = cdLoad(), d0 = id && all[id] ? JSON.parse(JSON.stringify(all[id])) : { id: "d" + Date.now().toString(36), n: "", c: "", vis: "gizli", cards: {} };
  const courses = Array.from(new Set(S.cat.items.filter(i => i.g === currentKurul().id || SPECIAL[i.g]).map(i => i.c))).sort((a, b) => a.localeCompare(b, "tr"));
  if (d0.c && !courses.includes(d0.c)) courses.unshift(d0.c);
  const back = id ? "#/kartlar/deste/" + encodeURIComponent("u:" + id) : "#/kartlar";
  const save = (msg) => { d0.at = Date.now(); const A = cdLoad(); A[d0.id] = d0; cdSave(A); if (msg) toast(msg); };
  const list = () => Object.entries(d0.cards).filter(([, x]) => !x.del).sort((a, b) => (a[1].o || 0) - (b[1].o || 0));
  const draw = () => {
    main().innerHTML = bar({ title: id ? "Desteyi düzenle" : "Yeni deste", back }) + '<div class="page narrow">'
      + '<div class="card form"><label>Deste adı<input id="dn" maxlength="80" value="' + esc(d0.n) + '" placeholder="ör. Transkripsiyon terimleri"></label>'
      + '<label>Ders<select id="dc"><option value="">Seç</option>' + courses.map(c => "<option" + (c === d0.c ? " selected" : "") + ">" + esc(c) + "</option>").join("") + '<option value="Genel"' + (d0.c === "Genel" ? " selected" : "") + ">Genel</option></select></label>"
      + '<div class="lbl">Kimler görsün?</div><div class="seg" id="dv"><button type="button" data-v="gizli" class="' + (d0.vis !== "acik" ? "on" : "") + '">' + icon("lock") + "Gizli<small>Yalnız sen</small></button>"
      + '<button type="button" data-v="acik" class="' + (d0.vis === "acik" ? "on" : "") + '">' + icon("duel") + "Açık<small>Efe de görür ve çalışır</small></button></div></div>"
      + '<h2 class="sec">Kartlar · ' + list().length + "</h2>"
      + '<div class="card form" id="kadd"><label>Ön yüz (soru)<textarea id="kf" rows="2" placeholder="ör. Prokaryotlarda transkripsiyonu başlatan alt birim?"></textarea></label>'
      + '<label>Arka yüz (cevap)<textarea id="kb" rows="2" placeholder="ör. [[Sigma]] faktörü — boşluk doldurmada gizlenecek yeri [[ ]] içine yazabilirsin"></textarea></label>'
      + '<div class="row-btns"><button class="btn primary" id="ka">' + icon("plus") + 'Kartı ekle</button><button class="btn" id="kx" hidden>Vazgeç</button></div></div>'
      + (list().length ? '<div class="card list kl">' + list().map(([k, x]) => '<div class="krow"><div class="kf">' + rich(x.f) + '</div><div class="kb muted">' + rich(x.b) + '</div><div class="kact"><button class="lnk" data-ke="' + k + '">Düzenle</button><button class="lnk dng" data-kd="' + k + '">Sil</button></div></div>').join("") + "</div>" : "")
      + '<div class="row-btns" style="margin-top:16px"><button class="btn primary" id="dsv">Kaydet</button>' + (id ? '<button class="btn dng" id="ddel">Desteyi sil</button>' : "") + "</div></div>";
    let editing = null;
    $$("#dv button").forEach(b => b.onclick = () => { d0.vis = b.dataset.v; $$("#dv button").forEach(x => x.classList.toggle("on", x === b)); });
    const meta = () => { d0.n = $("#dn").value.trim(); d0.c = $("#dc").value; };
    $("#ka").onclick = () => {
      meta();
      const f = $("#kf").value.trim(), b = $("#kb").value.trim();
      if (!f || !b) return toast("Ön ve arka yüzü doldur");
      if (!d0.n || !d0.c) return toast("Önce deste adını ve dersi yaz");
      const k = editing || "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      d0.cards[k] = { f, b, at: Date.now(), o: editing ? d0.cards[k].o : Date.now() };
      save(editing ? "Kart güncellendi" : "Kart eklendi"); draw(); $("#kf").focus();
    };
    $("#kx").onclick = () => draw();
    $$("[data-ke]").forEach(b => b.onclick = () => { const x = d0.cards[b.dataset.ke]; editing = b.dataset.ke; $("#kf").value = x.f; $("#kb").value = x.b; $("#ka").innerHTML = icon("check") + "Kaydet"; $("#kx").hidden = false; $("#kadd").scrollIntoView({ block: "center" }); });
    $$("[data-kd]").forEach(b => b.onclick = () => { d0.cards[b.dataset.kd] = Object.assign({}, d0.cards[b.dataset.kd], { del: 1, at: Date.now() }); save("Kart silindi"); draw(); });
    $("#dsv").onclick = () => { meta(); if (!d0.n || !d0.c) return toast("Deste adını ve dersi yaz"); save("Deste kaydedildi"); navTo("#/kartlar/deste/" + encodeURIComponent("u:" + d0.id)); };
    const dd = $("#ddel"); if (dd) dd.onclick = () => {
      const bg = sheet('<h3>Desteyi sil?</h3><p class="muted small">“' + esc(d0.n) + '” ve kartları silinir' + (d0.vis === "acik" ? "; Efe de artık göremez" : "") + '.</p><div class="row-btns"><button class="btn dng" id="dy">Sil</button><button class="btn" data-close>Vazgeç</button></div>');
      $("#dy", bg).onclick = () => { d0.del = 1; save("Deste silindi"); bg.close(); navTo("#/kartlar"); };
    };
  };
  draw();
}

/* 2.7.1: bilgisayarda kart tuşları (Buğra): → Bildim, ← Bilemedim (kart çevrilmeden de geçer), Boşluk çevirir.
   Kartı çizen yer #fl öğesine kk = { flip, yes, no } koyar; cevap kutusu doluyken tuşlar yazıya aittir. */
const KEYH = '<p class="keyh"><kbd>←</kbd> Bilemedim <kbd>Boşluk</kbd> Çevir <kbd>→</kbd> Bildim</p>';
document.addEventListener("keydown", e => {
  const right = e.key === "ArrowRight", left = e.key === "ArrowLeft", sp = e.key === " ";
  if (!(right || left || sp) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const fl = $("#fl"), kk = fl && fl.kk, t = e.target;
  if (!kk || $(".sheet-bg")) return;
  if (t && t.closest && t.closest("input, textarea, select, [contenteditable]") && !(t.id === "kt" && !t.value)) return;
  e.preventDefault();
  if (e.repeat) return;
  if (sp) kk.flip(); else if (right) kk.yes(); else kk.no();
});

async function cardStudy(q) {
  setNav("kartlar");
  const s0 = csLoad(), t = today();
  let C = [], title = "Kart tekrarı", back = "#/kartlar";
  if (q.get("due")) {
    const due = cardsDueKeys(), dks = new Set(due.map(k => s0[k].dk).filter(Boolean));
    for (const D of cardDecks().filter(d => dks.has(d.key))) C = C.concat((await deckCards(D)).filter(c => due.includes(c.key)));
    const X = upcomingExams(7);
    const pri = c => { const D = deckByKey(c.dk); return X.some(x => x.has(D && D.item ? D.item : { c: c.c, g: currentKurul().id })) ? 0 : 1; };
    C.sort((a, b) => pri(a) - pri(b) || (s0[a.key].due < s0[b.key].due ? -1 : 1));
  } else {
    const D = deckByKey(q.get("d") || "");
    if (!D) return notFound();
    title = D.t; back = "#/kartlar/deste/" + encodeURIComponent(D.key);
    C = await deckCards(D);
    if (q.get("t")) C = C.filter(c => c.t === q.get("t"));
    if (!q.get("all")) C = C.filter(c => s0[c.key] && s0[c.key].due <= t).concat(C.filter(c => !s0[c.key]).slice(0, 20));
    if (q.get("mix")) C = C.sort(() => Math.random() - .5);
  }
  const st = { i: 0, back: false, typed: "", mode: LS.get("ml.cmode", "cevir"), n: [0, 0, 0], again: new Set() };
  main().innerHTML = '<div class="fill">' + bar({ title, solid: 1, back, crumb: crumbs([["Kartlar", "#/kartlar"], [q.get("due") ? "Tekrar" : "Çalış", ""]]) }) + '<div class="doc" style="padding:16px"><div class="page narrow" id="cv"></div></div></div>';
  const cv = $("#cv");
  if (!C.length) { cv.innerHTML = '<div class="card empty">Şu an çalışılacak kart yok.<div class="row-btns" style="justify-content:center;margin-top:12px"><a class="btn" href="' + back + '">Geri dön</a></div></div>'; return; }
  let curC = "";
  S.cleanup.push(() => trkSet(""));
  const slideBtn = c => { const it = c.s && S.byId[c.s]; return it ? '<a class="btn" href="#/d/' + it.id + "/" + (c.p || 1) + (c.p ? "?h=" + c.p : "") + '">' + icon("slide") + "Slayta git" + (c.p ? " · " + c.p : "") + "</a>" : ""; };
  const hvB = c => { const it = c.s && S.byId[c.s]; if (!it || !c.p) return ""; const L = hvList(it, c.p); return L.length ? '<div class="hvb" style="margin:10px auto 0">' + icon("star") + hvLabel(L, "Hoca derste vurguladı") + "</div>" : ""; };
  const done = () => {
    cv.innerHTML = '<div class="card empty"><h3 style="margin-bottom:6px">Bitti</h3>' + (st.n[0] + st.n[1] + st.n[2]) + " kart · Bildim " + st.n[2] + " · Zorlandım " + st.n[1] + " · Bilemedim " + st.n[0]
      + '<div class="muted small" style="margin-top:6px">Bilemediklerin yarın yeniden gelir.</div><div class="row-btns" style="justify-content:center;margin-top:14px"><a class="btn primary" href="' + back + '">Tamam</a></div></div>';
    cardBadge();
  };
  const draw = () => {
    if (st.i >= C.length) return done();
    const c = C[st.i], cl = st.mode === "bosluk" ? clozeOf(c) : null;
    if (c.c !== curC) { curC = c.c; trkSet(c.c); }
    const front = st.mode === "bosluk" && cl ? '<div class="muted small" style="margin-bottom:8px">' + rich(c.f) + "</div>" + esc(cl.txt).replace("§", '<span class="gap">' + (st.back ? esc(cl.ans) : "_____") + "</span>") : rich(c.f);
    const ask = !st.back && (st.mode === "yaz" || (st.mode === "bosluk" && cl));
    let res = "";
    if (st.back && st.typed !== "" && (st.mode === "yaz" || (st.mode === "bosluk" && cl))) {
      const ans = st.mode === "yaz" ? c.b : cl.ans, sim = cardSim(st.typed, ans);
      res = '<div class="kres ' + (sim >= .8 ? "ok" : sim >= .4 ? "mid" : "no") + '"><span>Senin cevabın</span><b>' + esc(st.typed) + "</b><small>" + (sim >= .8 ? "Doğru görünüyor" : sim >= .4 ? "Kısmen tutuyor" : "Tutmuyor") + " · kararı sen ver</small></div>";
    }
    cv.innerHTML = '<div class="chips cmode">' + CMODES.map(([k, l]) => '<button class="chip' + (st.mode === k ? " on" : "") + '" data-m="' + k + '">' + l + "</button>").join("") + "</div>"
      + '<div class="qprog"><span>' + (st.i + 1) + " / " + C.length + '</span><div class="prog"><i style="width:' + Math.round(100 * st.i / C.length) + '%;background:var(--accent)"></i></div></div>'
      + '<div class="card flash' + (st.back ? " back" : "") + '" id="fl"><div><div class="side-l">' + esc(c.t || c.c) + (st.back ? " · cevap" : "") + "</div>"
      + '<div class="fx" style="margin-top:10px">' + front + "</div>"
      + (st.back ? (st.mode === "bosluk" && cl ? "" : '<div class="kans">' + rich(String(c.b).replace(/\[\[|\]\]/g, "")) + "</div>") + res + hvB(c) : "")
      + (!st.back && st.mode === "cevir" ? '<div class="muted small" style="margin-top:14px">Cevabı görmek için dokun</div>' : "") + "</div></div>"
      + (ask ? '<div class="kin"><input id="kt" autocomplete="off" placeholder="' + (st.mode === "yaz" ? "Cevabını yaz" : "Boşluğa geleni yaz") + '"><button class="btn primary" id="kc">Kontrol</button></div><div class="qnav"><button class="btn" id="kskip">Bilmiyorum, göster</button></div>' : "")
      + (st.back ? '<div class="qnav kgr"><button class="btn" data-g="0">Bilemedim</button><button class="btn" data-g="1">Zorlandım</button><button class="btn primary" data-g="2">Bildim</button></div><div class="row-btns" style="justify-content:center;margin-top:10px">' + slideBtn(c) + "</div>"
        : st.mode === "cevir" || !ask ? '<div class="qnav"><button class="btn primary" id="flip">Çevir</button></div>' : "") + KEYH;
    const flip = () => { st.back = true; draw(); };
    $("#fl").onclick = e => { if (e.target.closest("a,button")) return; if (!st.back && !ask) flip(); };
    const fb = $("#flip"); if (fb) fb.onclick = flip;
    const kt = $("#kt");
    if (kt) { kt.focus(); const go = () => { st.typed = kt.value.trim(); flip(); }; $("#kc").onclick = go; kt.onkeydown = e => { if (e.key === "Enter") go(); }; $("#kskip").onclick = () => { st.typed = ""; flip(); }; }
    const grade = g => {
      if (!st.again.has(c.key) || g) cardGrade(c, g);
      st.n[g]++;
      if (g === 0 && !st.again.has(c.key)) { st.again.add(c.key); C.push(c); }
      st.i++; st.back = false; st.typed = ""; draw();
    };
    $$("[data-g]", cv).forEach(b => b.onclick = () => grade(+b.dataset.g));
    $("#fl").kk = { flip: () => { st.back = !st.back; st.typed = ""; draw(); }, yes: () => grade(2), no: () => grade(0) };
    $$("[data-m]", cv).forEach(b => b.onclick = () => { st.mode = b.dataset.m; LS.set("ml.cmode", st.mode); st.back = false; st.typed = ""; draw(); });
  };
  draw();
}

/* ---------- review (Leitner) ---------- */
function viewReview() {
  setNav("tekrar");
  trkSet("Tekrar"); S.cleanup.push(() => trkSet(""));
  const s = srsLoad(), t = today(), keys = Object.keys(s), X = upcomingExams(EXW), X7 = upcomingExams(7);
  const back = k => finalBack(s[k]) || !!examBackKey(k, s[k], X);
  const active = keys.filter(k => (!s[k].m || back(k)) && srsKeyItem(k) && !asleep(srsKeyItem(k)));
  const due = active.filter(k => s[k].due <= t || back(k));
  const fb = active.filter(k => finalBack(s[k])).length, xb = active.filter(k => !finalBack(s[k]) && examBackKey(k, s[k], X)).length;
  const tomorrow = active.filter(k => !back(k) && s[k].due === addDays(t, 1)).length;
  const week = active.filter(k => !back(k) && s[k].due > t && s[k].due <= addDays(t, 7)).length;
  const learned = keys.filter(k => s[k].m).length;
  const exDue = X7.map(x => ({ x, n: due.filter(k => x.has(srsKeyItem(k))).length })).filter(o => o.n);
  const byC = new Map();
  active.forEach(k => { const it = srsKeyItem(k); const key = it.c; if (!byC.has(key)) byC.set(key, { due: 0, all: 0 }); const o = byC.get(key); o.all++; if (s[k].due <= t || back(k)) o.due++; });
  main().innerHTML = bar({ title: "Tekrar", crumb: "Yanlış yaptığın ve tahmin ettiğin sorular" }) + '<div class="page narrow">'
    + (fb ? '<div class="card fnote"><b>Final dönemi</b> · Daha önce öğrendiğin ' + fb + " soru bir kez daha soruluyor. Doğru bilirsen yine öğrenildi sayılır.</div>" : "")
    + (xb ? '<div class="card fnote"><b>Sınav öncesi son tur</b> · ' + X.map(x => esc(x.label) + " (" + fdate(x.d) + ")").join(", ") + ": öğrendiğin " + xb + " soru bir kez daha soruluyor. Doğru bilirsen yine öğrenildi sayılır.</div>" : "")
    + (exDue.length ? '<div class="card fnote">' + exDue.map(o => "<b>" + esc(o.x.label) + "</b> · " + fdate(o.x.d) + " · " + o.n + " sorusu önce gelir").join("<br>") + "</div>" : "")
    + '<div class="stat3"><div class="card"><b style="color:var(--flame)">' + due.length + '</b><span>bugün</span></div><div class="card"><b>' + tomorrow + '</b><span>yarın</span></div><div class="card"><b>' + week + "</b><span>bu hafta</span></div></div>"
    + '<div class="row-btns" style="margin:14px 0 4px">' + (due.length ? '<a class="btn flame" href="#/tekrar?s=1">' + icon("rep") + "Tekrara başla (" + due.length + ")</a>" : "")
    + (active.length ? '<a class="btn' + (due.length ? "" : " primary") + '" href="#/tekrar?s=1&all=1">Hepsini çalış (' + active.length + ")</a>" : "") + "</div>"
    + cardRevBlock()
    + (byC.size ? '<h2 class="sec">Derslere göre</h2><div class="card">' + Array.from(byC.entries()).sort((a, b) => b[1].due - a[1].due || b[1].all - a[1].all).map(([c, o]) =>
      '<div class="crow"><i class="cdot" style="background:' + ccol(c) + '"></i><div class="txt"><b>' + esc(c) + '</b></div><span class="n">' + o.due + " / " + o.all + '</span><a class="btn" href="#/tekrar?s=1&c=' + encodeURIComponent(c) + (o.due ? "" : "&all=1") + '">Çalış</a><button type="button" class="ibtn" data-ux="' + esc(c) + '" title="Tekrardan çıkar" aria-label="' + esc(c) + ' tekrardan çıkar">' + icon("close") + "</button></div>").join("") + "</div>" : "")
    + offRevHTML(s)
    + resultsHTML()
    + '<h2 class="sec">Nasıl çalışır</h2><p class="note">Testte yanlış yaptığın her soru buraya düşer ve ertesi gün sorulur. Doğru bildikçe aralık uzar: 1, 3, 7, 14, 30 gün. 30 günlük aralıktan sonra da doğru bilirsen soru öğrenildi sayılır'
    + (learned ? " (şimdiye kadar " + learned + ")" : "") + ". Yanlış yaparsan aralık bir basamak geri iner, soru ertesi gün yine gelir. Doğru ama tahminle bildiğin soruda “Tahmin ettim”e dokun; o da listeye girer. "
    + "Yaklaşan sınavın soruları önce gelir; sınavdan önceki " + EXW + " gün o sınavın öğrendiğin soruları bir kez daha sorulur. Şıkların yeri her seferinde karışır (“hepsi”, “I ve II” gibi şıklı sorular hariç). Kart tekrarı ayrı tutulur; aşağıdaki Kartlar bölümünden ya da Kartlar sayfasından çalışılır."
    + (finalInfo() ? " Final döneminde (" + fdate(finalInfo().start) + " – " + fdate(finalInfo().end, true) + ") öğrenilmiş sorular bir kez daha gelir." : "") + "</p>"
    + (active.length ? "" : '<div class="card empty" style="margin-top:14px">Listen boş. Bir test çöz; yanlışların burada birikir.</div>')
    + "</div>";
  $$("[data-ux]").forEach(b => b.onclick = () => {
    const c = b.dataset.ux;
    const bg = sheet("<h3>" + esc(c) + " tekrardan çıkarılsın mı?</h3><p>Bu dersin soruları ve kartları Tekrar'a gelmez. Kayıtların silinmez; bu sayfanın altındaki “Tekrara gelmeyen dersler”den istediğin zaman geri alırsın.</p>"
      + '<div class="row-btns" style="margin-top:12px"><button class="btn primary" id="uxok">Tekrardan çıkar</button><button class="btn" data-close>Vazgeç</button></div>');
    $("#uxok", bg).onclick = () => { uxSet(c, 1); bg.close(); toast(c + " tekrardan çıkarıldı", "Geri al", () => { uxSet(c, 0); if (parseHash().parts[0] === "tekrar") viewReview(); }); viewReview(); updateBadge(); };
  });
  $$("[data-uxr]").forEach(b => b.onclick = () => { uxSet(b.dataset.uxr, 0); toast(b.dataset.uxr + " yeniden tekrarda"); viewReview(); updateBadge(); });
}
// Tekrara gelmeyen dersler: kullanıcının çıkardıkları (geri alınabilir) ve sınavı geçmiş/uyuyan dersler (sınavına yakın kendiliğinden döner)
function offRevHTML(s) {
  const own = new Map(), sl = new Map();
  Object.keys(s).forEach(k => { const it = srsKeyItem(k); if (!it || !it.c || !asleep(it)) return; const M = uxOn(it.c) ? own : sl; M.set(it.c, (M.get(it.c) || 0) + 1); });
  Object.entries(PS.get("ux", {})).forEach(([c, e]) => { if (e && e.on && !own.has(c)) own.set(c, 0); });
  if (!own.size && !sl.size) return "";
  return '<h2 class="sec">Tekrara gelmeyen dersler</h2><div class="card">'
    + Array.from(own.entries()).map(([c, n]) => '<div class="crow"><i class="cdot" style="background:' + ccol(c) + '"></i><div class="txt"><b>' + esc(c) + '</b><div class="muted small">Sen çıkardın' + (n ? " · " + n + " soru bekliyor" : "") + '</div></div><button type="button" class="btn" data-uxr="' + esc(c) + '">Geri al</button></div>').join("")
    + Array.from(sl.entries()).map(([c, n]) => '<div class="crow"><i class="cdot" style="background:' + ccol(c) + '"></i><div class="txt"><b>' + esc(c) + '</b><div class="muted small">Sınavı geçti · ' + n + " soru · sonraki sınavına " + UYW + " gün kala kendiliğinden geri gelir</div></div></div>").join("")
    + "</div>";
}
// Tekrar sayfasında kart tekrarı: soru tekrarından bağımsız, yalnız özeti ve kısayolu
function cardRevBlock() {
  const s = csLoad(), t = today(), dn = cardsDueKeys().length;
  const tom = Object.values(s).filter(e => !e.x && e.due === addDays(t, 1)).length, all = Object.keys(s).length;
  return '<h2 class="sec sec-a">Kartlar<a href="#/kartlar">Kartlar sayfası' + icon("chev") + '</a></h2><div class="card ksum"><div><b>'
    + (dn ? dn + " kart tekrar bekliyor" : "Bugün tekrar bekleyen kart yok") + '</b><div class="muted small">'
    + (all ? [tom ? "Yarın " + tom + " kart" : "", all + " kart takipte"].filter(Boolean).join(" · ") : "Kart çalıştıkça tekrarları burada görünür") + "</div></div>"
    + (dn ? '<a class="btn primary" href="#/kartlar/calis?due=1">' + icon("cards") + "Kart tekrarına başla</a>" : '<a class="btn" href="#/kartlar">' + icon("cards") + "Deste seç</a>") + "</div>";
}
function resultsHTML() {
  const R = testRes();
  const rows = Object.entries(R).filter(([id]) => S.byId[id]).sort((a, b) => b[1].at - a[1].at);
  if (!rows.length) return "";
  return '<h2 class="sec">Test sonuçların</h2><div class="card">' + rows.map(([id, r]) => {
    const it = S.byId[id], pc = r.n ? Math.round(100 * r.ok / r.n) : 0;
    return '<a class="crow" href="#/t/' + id + '"><i class="cdot" style="background:' + ccol(it.c) + '"></i><div class="txt"><b>' + esc(ct(it.c, it.t)) + '</b><div class="muted small">'
      + (r.fin ? "Bitti" : "Devam ediyor") + " · " + fdate(isoDay(new Date(r.at))) + '</div></div><span class="n">' + (r.fin ? r.ok + "/" + r.n + " · %" + pc : r.done + "/" + r.n) + "</span></a>";
  }).join("") + "</div>";
}
function qHTML(q) {
  return (q.p ? '<div class="passage">' + q.p + "</div>" : "") + '<p class="stem">' + q.q + "</p>"
    + (q.l ? '<ol class="roman">' + q.l.map((x, i) => "<li><b>" + ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][i] + ".</b><span>" + x + "</span></li>").join("") + "</ol>" : "")
    + (q.q2 ? '<p class="stem">' + q.q2 + "</p>" : "");
}
function slideBtn(blob, qid) {
  const r = blob.refs && blob.refs[qid], d = r && S.byId[r[0]], q = (blob.data || []).find(x => x.id === qid), cx = cxRef(q);
  GNQ.set(qid, { r, q });
  const cb = cx ? '<button class="goslide" data-gc="' + esc(qid) + '">' + icon("star") + "<span>Çıkmışın aslı<small>" + esc(cx.d.t) + " · sayfa " + cx.m[2] + "</small></span>→</button>" : "";
  if (!d) return cb;
  return '<div class="gsrow"><button class="goslide" data-gs="' + esc(r[0]) + '" data-p="' + r[1].join(",") + '" data-e="' + (r[2] ? 1 : 0) + '">' + icon("slide") + "<span>Slayta git<small>" + esc(d.t) + " · " + (r[2] ? "tahmini " : "") + pagesLabel(d, r[1]) + "</small></span>→</button>"
    + (notFor(d.id) ? '<button class="goslide gsn" data-gn="' + esc(qid) + '"><span>Notta oku<small>konu anlatımı</small></span></button>' : "") + "</div>" + cb;
}
const GNQ = new Map();
document.addEventListener("click", e => {
  const n = e.target.closest("[data-gn]"), c = e.target.closest("[data-gc]");
  if (n) { const g = GNQ.get(n.dataset.gn); if (g && g.r) openNot(g.r[0], g.r[1], g.q); return; }
  if (c) { const g = GNQ.get(c.dataset.gc), x = g && cxRef(g.q); if (x) openSlide(x.d.id, [+x.m[2]], false, 0, c.dataset.gc); return; }
  const b = e.target.closest("[data-gs]");
  if (b) openSlide(b.dataset.gs, b.dataset.p.split(",").map(Number), b.dataset.e === "1");
});
// Şıkları birbirine dayanan sorular karıştırılmaz ("hepsi", "I ve II", "A ve B"...)
const NOSHUF = /(hepsi|hiçbiri|hicbiri|tümü|tumu|yukarıdaki|yukaridaki|^\s*[IVX]+(\s*(,|ve|-|–)\s*[IVX]+)+\s*$|\b[A-E] ve [A-E]\b)/i;
const optOrder = qq => qq.o.some(o => NOSHUF.test(strip(o))) ? qq.o.map((_, i) => i) : shuffled(qq.o.map((_, i) => i));
// İşlem alanı (tekrar ekranı; motordaki scrHTML/scrMount'un sadeleşmiş hâli): kalem/fare yazar, parmak kaydırır ("Parmakla da yaz" seçilirse yazar),
// silgi (kalemin silgi tuşu da), geri al, temizle, büyüt; çizim soru başına bu oturumda (SCRR) durur; hesaplı sorularda kendiliğinden açık
const SCRR = {}, scrRU = { tool: "pen", finger: false, big: false, open: {} };
const isCalcQ = q => { const t = strip((q.p || "") + " " + q.q + " " + (q.q2 || "") + " " + (q.l || []).join(" ") + " " + (q.o || []).join(" "));
  return /\d/.test(t) && /hesapla|kaçtır|kaç olur|kaç olarak|kaç bulunur|değeri nedir|değeri kaç|ortalama|standart sapma|varyans|medyan|ortanca|yüzde/i.test(t) && (t.match(/\d+(?:[.,]\d+)?/g) || []).length >= 2; };
function scrRv(host, key, q) {
  const d = SCRR[key] || (SCRR[key] = { w: 0, s: [] });
  const open = scrRU.open[key] !== undefined ? scrRU.open[key] : (d.s.length > 0 || isCalcQ(q));
  if (!open) { host.innerHTML = '<button type="button" class="scr-open">✎ İşlem alanı</button>'; host.firstChild.onclick = () => { scrRU.open[key] = true; scrRv(host, key, q); }; return; }
  const b = (t, l, on) => '<button type="button" class="stb' + (on ? " on" : "") + '" data-t="' + t + '">' + l + "</button>";
  host.innerHTML = '<div class="scr"><div class="scr-bar"><b>İşlem alanı</b>' + b("pen", "Kalem", scrRU.tool === "pen") + b("er", "Silgi", scrRU.tool === "er") + b("undo", "Geri al") + b("clr", "Temizle")
    + b("fin", "Parmakla da yaz", scrRU.finger) + b("big", scrRU.big ? "Küçült" : "Büyüt") + b("close", "Kapat") + '</div><canvas class="scrc' + (scrRU.big ? " big" : "") + '"></canvas>'
    + '<p class="scr-n">' + (scrRU.finger ? "Parmak da yazıyor; sayfayı alanın dışından kaydır." : "Kalem yazar, parmak sayfayı kaydırır.") + "</p></div>";
  const cv = host.querySelector("canvas"), ctx = cv.getContext("2d", { willReadFrequently: true }) || cv.getContext("2d");   // yüzey bellekte: ekran kartı yüzeyi düşünce çizgi kaybolmasın
  let W = 0, H = 0, cur = null, er = false, pid = null, typ = "", kop = false, pb = false;   // pb: S Pen yan tuşu havada basılı (buttons=1, basınç 0)
  const k = () => W / (d.w || W || 1);
  const line = (st, from) => { const f = k(); ctx.strokeStyle = ctx.fillStyle = getComputedStyle(cv).color; ctx.lineCap = ctx.lineJoin = "round";
    if (st.length === 1) { ctx.beginPath(); ctx.arc(st[0][0] * f, st[0][1] * f, 1.5, 0, 7); ctx.fill(); return; }
    for (let i = Math.max(1, from || 1); i < st.length; i++) { const a = st[i - 1], c = st[i]; ctx.lineWidth = (1.3 + 2.4 * c[2] / 100) * Math.max(.6, f); ctx.beginPath(); ctx.moveTo(a[0] * f, a[1] * f); ctx.lineTo(c[0] * f, c[1] * f); ctx.stroke(); } };
  const redraw = () => { ctx.clearRect(0, 0, W, H); d.s.forEach(st => line(st)); };
  const size = () => { const rc = cv.getBoundingClientRect(), r = window.devicePixelRatio || 1; W = rc.width; H = rc.height; if (!W) return; cv.width = Math.round(W * r); cv.height = Math.round(H * r); ctx.setTransform(r, 0, 0, r, 0, 0); if (!d.w) d.w = W; redraw(); };
  const pos = e => { const rc = cv.getBoundingClientRect(), f = k(); return [Math.round((e.clientX - rc.left) / f * 10) / 10, Math.round((e.clientY - rc.top) / f * 10) / 10, Math.round(Math.min(1, e.pressure > 0 ? e.pressure : e.force > 0 ? e.force : .5) * 100)]; };
  const can = e => e.pointerType === "pen" || e.pointerType === "mouse" || scrRU.finger;
  const ta = e => { cv.style.touchAction = (e.pointerType === "pen" || scrRU.finger) ? "none" : "pan-y"; };
  const erase = p => { const R = 12 / k(), n = d.s.length; d.s = d.s.filter(st => !st.some(x => Math.abs(x[0] - p[0]) < R && Math.abs(x[1] - p[1]) < R)); if (d.s.length !== n) redraw(); };
  cv.style.touchAction = scrRU.finger ? "none" : "pan-y";
  cv.addEventListener("pointerover", e => { ta(e); hov(e); });
  const hov = e => { if (e.pointerType === "pen" && pid === null) pb = !e.pressure && (e.buttons & 1) === 1; };
  // S Pen yan tuşu yalnız kalem havadayken görünür (buttons=1, basınç 0); ekrana değerken tarayıcıya hiçbir şey gelmez.
  // contextmenu uzun basmadan da gelir, silgiye çevirmek için kullanılamaz.
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => { typ = e.pointerType; ta(e); if (!can(e) || (pid !== null && e.pointerId !== pid && !e.isPrimary)) return; if (!W) size(); e.preventDefault(); pid = e.pointerId; kop = false; try { cv.setPointerCapture(pid); } catch (_) {}
    er = scrRU.tool === "er" || (e.pointerType === "pen" && (pb || (e.buttons & 34) !== 0 || e.button === 2)) || e.button === 5; pb = false; const p = pos(e); if (er) erase(p); else { cur = [p]; d.s.push(cur); line(cur); } });
  cv.addEventListener("pointermove", e => { if (e.pointerId !== pid) { if (pid === null) { ta(e); hov(e); } return; } e.preventDefault();
    if (!er && e.pointerType === "pen" && (e.buttons & 34)) { er = true; if (cur && cur.length < 3) { d.s.pop(); redraw(); } cur = null; }
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || []; (evs.length ? evs : [e]).forEach(ev => { const p = pos(ev); if (er) erase(p); else if (cur) { cur.push(p); line(cur, cur.length - 1); } }); });
  const end = () => { pid = null; kop = false; cur = null; er = false; };
  cv.addEventListener("pointerup", e => { if (e.pointerId === pid) end(); });
  // tarayıcı dokunuşu kaydırmaya çevirirse çizgi dokunma olaylarıyla sürer (motordaki scrMount1 ile aynı)
  cv.addEventListener("pointercancel", e => { if (e.pointerId === pid) { pid = null; kop = true; } });
  const tut = e => { if ((typ === "pen" || scrRU.finger) && e.cancelable) e.preventDefault(); };
  cv.addEventListener("touchstart", tut, { passive: false });
  cv.addEventListener("touchmove", e => { tut(e); if (!kop || !e.touches[0]) return; const p = pos(e.touches[0]); if (er) erase(p); else if (cur) { cur.push(p); line(cur, cur.length - 1); } }, { passive: false });
  ["touchend", "touchcancel"].forEach(t => cv.addEventListener(t, () => { if (kop) end(); }));
  host.querySelectorAll(".stb").forEach(x => x.onclick = () => { const t = x.dataset.t;
    if (t === "pen" || t === "er") scrRU.tool = t; else if (t === "undo") d.s.pop(); else if (t === "clr") d.s = []; else if (t === "fin") scrRU.finger = !scrRU.finger;
    else if (t === "big") scrRU.big = !scrRU.big; else if (t === "close") scrRU.open[key] = false;
    scrRv(host, key, q); });
  requestAnimationFrame(size);
}
async function viewSession(q) {
  setNav("tekrar", true);
  trkSet("Tekrar"); S.cleanup.push(() => trkSet(""));   // 2.2: tekrar oturumundaki süre de sayılır (eskiden yalnız liste sayfası sayılıyordu)
  const s = srsLoad(), t = today(), all = q.get("all") === "1", cf = q.get("c"), X = upcomingExams(EXW), X7 = upcomingExams(7);
  let keys = Object.keys(s).filter(k => (finalBack(s[k]) || examBackKey(k, s[k], X) || (!s[k].m && (all || s[k].due <= t))) && srsKeyItem(k) && (!cf || srsKeyItem(k).c === cf));
  // yaklaşan sınavın (7 gün içinde) soruları önce, en yakın sınav en önde; gerisi karışık
  const rank = k => { const i = X7.findIndex(x => x.has(srsKeyItem(k))); return i < 0 ? 99 : i; };
  keys = shuffled(keys).sort((a, b) => rank(a) - rank(b));
  main().innerHTML = '<div class="fill">' + bar({ title: "Tekrar", solid: 1, back: "#/tekrar", crumb: cf ? esc(cf) : all ? "Bütün liste" : "Bugünün soruları", actions: '<button class="ibtn fzx" data-d="-1" aria-label="Yazıyı küçült">A−</button><button class="ibtn fzx" data-d="1" aria-label="Yazıyı büyüt">A+</button><button class="ibtn" id="fsb" title="Tam ekran" aria-label="Tam ekran">' + icon("full") + "</button>" })
    + '<div class="doc" style="padding:16px 12px 60px"><div class="page narrow rvpage" id="rv" style="padding:0"><div class="loading"><div class="spin"></div></div></div></div></div>';
  fsBind();
  // 2.3: yazı boyutu (A−/A+), testle ortak (cihazda ml.fz)
  const fzGet = () => Math.max(-3, Math.min(5, +(localStorage.getItem("ml.fz") || 0)));
  const fzSet = v => { v = Math.max(-3, Math.min(5, v)); try { localStorage.setItem("ml.fz", String(v)); } catch (e) {} document.documentElement.style.setProperty("--fzk", String(1 + v * 0.07)); };
  fzSet(fzGet()); $$(".fzx").forEach(b => b.onclick = () => fzSet(fzGet() + (+b.dataset.d)));
  const items = Array.from(new Set(keys.map(k => k.split("|")[0]))).map(id => id === "lex" ? LEXITEM : id === "lat" ? LATITEM : S.byId[id]);
  await Promise.all(items.map(loadTest));
  if (items.some(i => i.k === "lex")) S.lex = await loadLex();
  if (items.some(i => i.k === "lat")) S.lat = await loadLat();
  const queue = keys.map(k => ({ k, again: false }));
  let pos = 0, nOk = 0, nBad = 0;
  const draw = () => {
    const box = $("#rv");
    if (!box) return;
    if (pos >= queue.length) {
      const st2 = srsLoad(), tm1 = addDays(today(), 1), nTom = Object.keys(st2).filter(k => !st2[k].m && st2[k].due === tm1 && srsKeyItem(k)).length;
      box.innerHTML = '<div class="card empty"><div style="font:700 26px var(--f-cond);color:var(--ink)">Bitti</div><p>' + nOk + " doğru · " + nBad + " yanlış</p>"
        + '<p class="muted small">Bugün ' + dayN(PS.get("days", {}), today()) + " soru · seri " + myStreak() + " gün · yarın " + nTom + " soru</p>"
        + '<div class="row-btns" style="justify-content:center"><a class="btn primary" href="#/tekrar">Tekrar sayfası</a><a class="btn" href="#/">Ana sayfa</a></div></div>';
      updateBadge(); return;
    }
    const cur = queue[pos], [tid, qid] = cur.k.split("|"), it = srsKeyItem(cur.k), blob = tid === "lex" ? S.lex : tid === "lat" ? S.lat : S.tests[tid];
    const head = '<div class="qprog"><span>' + (pos + 1) + " / " + queue.length + '</span><div class="prog"><i style="width:' + Math.round(100 * pos / queue.length) + '%;background:var(--flame)"></i></div></div>';
    if (it.k === "kart" || it.k === "lex" || it.k === "lat") {
      const c = it.k === "lat" ? blob.card(qid) : blob.cards[+qid];
      if (!c) { pos++; return draw(); }
      let back = false;
      const dc = () => {
        box.innerHTML = head + '<div class="card flash' + (back ? " back" : "") + '" id="fl"><div><div class="side-l">' + esc(it.c) + " · " + esc(c[0]) + '</div><div class="fx" style="margin-top:10px">' + (back ? c[2] : c[1]) + "</div></div></div>"
          + '<div class="qnav">' + (back ? '<button class="btn" id="no">Bilemedim</button><button class="btn primary" id="yes">Bildim</button>' : '<button class="btn primary" id="flip">Cevabı göster</button>') + "</div>" + KEYH;
        $("#fl").kk = { flip: () => { back = !back; dc(); }, yes: () => grade(true), no: () => grade(false) };
        $("#fl").onclick = () => { back = true; dc(); };
        if (!back) $("#flip").onclick = () => { back = true; dc(); };
        else { $("#yes").onclick = () => grade(true); $("#no").onclick = () => grade(false); }
      };
      dc(); return;
    }
    const qq = blob.data.find(x => x.id === qid);
    if (!qq) { pos++; return draw(); }
    const L = ["A", "B", "C", "D", "E"], ord = optOrder(qq), ca = ord.indexOf(qq.a);
    box.innerHTML = head + '<div class="card qcard"><div class="crumb"><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(ct(it.c, it.t)) + " · " + esc(tname(it.c, qq.t)) + (s[cur.k] && s[cur.k].w > 1 ? " · " + s[cur.k].w + ". kez" : "") + "</div>"
      + qHTML(qq) + '<ul class="opts rvopts">' + ord.map((oi, i) => '<li class="rvrow hast"><button class="opt" data-i="' + i + '"><span class="bub">' + L[i] + "</span><span>" + qq.o[oi] + '</span></button><span class="rvt"><button class="otool u" data-t="u" data-i="' + i + '" aria-label="' + L[i] + ' şıkkından emin değilim">?</button><button class="otool x" data-t="x" data-i="' + i + '" aria-label="' + L[i] + ' şıkkını ele">✕</button></span></li>').join("")
      + '</ul><div id="fbx"></div></div><div id="rvscr"></div><div class="qnav rvpre"><button class="btn" id="rvskip" title="Bu soruyu oturumun sonuna at">Sona at</button><button class="btn" id="rvidk">Bilmiyorum</button></div>';
    // 2.5 (14 Ara, Buğra): tekrarda da şık başına ? (emin değilim) ve ✕ (ele); elenen şık seçilemez; Bilmiyorum; Sona at
    const om = {};
    scrRv($("#rvscr", box), cur.k, qq);
    const paint = () => $$(".rvrow", box).forEach(li => { const i = +li.querySelector(".opt").dataset.i, m = om[i];
      li.querySelector(".opt").classList.toggle("elim", m === "x"); li.querySelector(".opt").classList.toggle("ounsure", m === "u");
      li.querySelector(".otool.u").classList.toggle("on", m === "u"); li.querySelector(".otool.x").classList.toggle("on", m === "x"); });
    $$(".otool", box).forEach(b => b.onclick = () => { const i = +b.dataset.i, m = b.dataset.t; if (om[i] === m) delete om[i]; else om[i] = m; paint(); });
    $("#rvskip").onclick = () => { if (pos >= queue.length - 1) return toast("Bu zaten son soru."); queue.push(queue.splice(pos, 1)[0]); draw(); $("#rv").parentNode.scrollTop = 0; };
    $("#rvidk").onclick = () => answer(-1);
    $$(".opt", box).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (om[i] === "x") return toast("Bu şıkkı elemiştin; önce ✕'i kaldır."); answer(i); });
    const answer = i => {
      const ok = i === ca, unsure = ok && Object.values(om).includes("u");
      $$(".rvt", box).forEach(x => x.remove()); $$(".rvrow", box).forEach(x => x.classList.remove("hast"));
      const pre = $(".rvpre", box); if (pre) pre.innerHTML = '<button class="btn primary" id="nx">Sonraki</button>';
      $$(".opt", box).forEach((x, j) => { x.disabled = true; if (j === ca) x.classList.add("ok"); else if (j === i) x.classList.add("bad"); else x.classList.add("dim"); });
      $("#fbx").innerHTML = '<div class="fb ' + (ok ? "ok" : "bad") + '"><h4>' + (ok ? (unsure ? "Doğru, ama bir şıktan emin değildin: yarın yeniden sorulacak." : "Doğru.") : (i < 0 ? "Doğru cevap: " : "Yanlış. Doğru cevap: ") + L[ca]) + "</h4><p>" + exE(qq.e, i < 0 ? -1 : ord[i], ok) + '</p><div class="src">Kaynak: ' + esc(qq.s) + "</div></div>"
        + slideBtn(blob, qid) + '<div class="qnav"><button class="ml-rep" id="rqb">⚑ Hata bildir</button>' + (ok ? '<button class="btn ghost" id="gss" title="Doğru ama emin değildim: yarın yeniden sorulsun">Tahmin ettim</button>' : "") + '</div>';
      $("#rqb").onclick = () => reportSheet({ tid, qid, t: it.t, c: it.c, no: blob.data.findIndex(x => x.id === qid) + 1, q: strip(qq.q) });
      gradeOnly(ok, { t: qq.t, c: it.c });
      const g = $("#gss"); if (g) { if (unsure) { guessed(); g.outerHTML = '<span class="muted small gsd">Yarın yeniden sorulacak</span>'; } else g.onclick = () => { guessed(); g.outerHTML = '<span class="muted small gsd">Yarın yeniden sorulacak</span>'; }; }
      $("#nx").onclick = () => { pos++; draw(); $("#rv").parentNode.scrollTop = 0; };
    };
  };
  const gradeOnly = (ok, meta) => {
    const cur = queue[pos], st = srsLoad(), e = Object.assign({ b: 0, w: 0 }, st[cur.k]);
    cur.prev = st[cur.k] ? JSON.parse(JSON.stringify(st[cur.k])) : null;
    if (meta && !cur.again) {                     // aynı oturumda yeniden sorulan (cevabı az önce görülmüş) soru sayılmaz
      const qh = Object.assign({}, PS.get("qh", {})); qhRecord(qh, cur.k, ok, meta); PS.set("qh", qh);
      PS.set("days", addDayAnswers(Object.assign({}, PS.get("days", {})), 1));
    }
    const F = finalInfo(), fb = finalBack(e), xk = !fb && examBackKey(cur.k, e, X);
    if (fb || xk) {                               // öğrenilmiş soru: final dönemi ya da sınav öncesi son tur
      if (fb) e.fr = F.key; else e.xr = xk;
      if (ok) { nOk++; e.u = Date.now(); st[cur.k] = e; srsSave(st); return; }
      e.m = 0;
    }
    if (ok) { nOk++; if (!cur.again) { e.b = (e.b || 0) + 1; if (e.b >= INT.length) e.m = 1; e.due = addDays(today(), INT[Math.min(e.b, INT.length - 1)]); } }
    else { nBad++; e.due = addDays(today(), 1); if (!cur.again) { e.b = Math.max(0, (e.b || 0) - 1); e.w = (e.w || 0) + 1; queue.push({ k: cur.k, again: true }); } }
    e.u = Date.now(); st[cur.k] = e; srsSave(st);
  };
  const guessed = () => {                         // doğru ama tahmin: aralık uzamaz, yarın yeniden sorulur
    const cur = queue[pos], st = srsLoad(), e = Object.assign({ b: 0, w: 0 }, cur.prev || st[cur.k]);
    e.m = 0; e.due = addDays(today(), 1); e.u = Date.now(); st[cur.k] = e; srsSave(st); updateBadge();
  };
  const grade = ok => {                           // kart: bir kez sayılır (seri için)
    if (!queue[pos].again) PS.set("days", addDayAnswers(Object.assign({}, PS.get("days", {})), 1));
    gradeOnly(ok); pos++; draw();
  };
  if (!queue.length) { $("#rv").innerHTML = '<div class="card empty">Şu an tekrar edilecek soru yok.</div>'; return; }
  draw();
}

/* ---------- progress ---------- */
// 1.7: konular slayt destesine göre gruplanır (S.cat.tdk, medlock.py refs yazar); aynı destenin konuları tek parçadır
let TDc = null, TD = null;
function tdeck(c, t) {
  if (TDc !== S.cat) {
    TDc = S.cat; TD = new Map();
    Object.entries(S.cat.tdk || {}).forEach(([cc, m]) => Object.entries(m || {}).forEach(([t0, d]) => { const k = cc + "|" + tname(cc, t0); if (!TD.has(k)) TD.set(k, d); }));
  }
  return TD.get(c + "|" + t) || "";
}
function topicGroups(c, items, key) {
  const G = new Map();
  items.forEach(x => { const d = tdeck(c, key ? key(x) : x); if (!G.has(d)) G.set(d, []); G.get(d).push(x); });
  const it = d => S.byId[d] || null;
  return Array.from(G.entries()).map(([d, L]) => ({ d, t: it(d) ? it(d).t : "Diğer", items: L }))
    .sort((a, b) => (!it(a.d)) - (!it(b.d)) || ((it(b.d) || {}).g || "").localeCompare((it(a.d) || {}).g || "") || ((it(a.d) || {}).d || "").localeCompare((it(b.d) || {}).d || ""));
}
function topicTotals(gs) {
  const T = new Map();
  S.cat.items.filter(i => i.k === "test" && !i.nb && (!gs || gs.has(i.g))).forEach(it => {
    if (!T.has(it.c)) T.set(it.c, new Map());
    const m = T.get(it.c);
    (it.tp || []).forEach(([t, n]) => { const x = tname(it.c, t); m.set(x, (m.get(x) || 0) + n); });
  });
  return T;
}
function mastery(gs) {
  const M = new Map();
  Object.entries(PS.get("qh", {})).forEach(([k, h]) => {
    if (!h || !h.c || !h.t) return;
    if (gs) { const it = S.byId[k.split("|")[0]]; if (!it || !gs.has(it.g)) return; }
    if (!M.has(h.c)) M.set(h.c, new Map());
    const m = M.get(h.c), t = tname(h.c, h.t), o = m.get(t) || { seen: 0, ok: 0, n: 0, k: 0 };
    o.seen++; o.ok += h.l ? 1 : 0; o.n += h.n; o.k += h.k; m.set(t, o);
  });
  return M;
}
const weakTopics = gs => { const W = []; mastery(gs).forEach((m, c) => m.forEach((o, t) => { if (o.seen >= 3 && o.ok / o.seen < 0.6) W.push([c, t]); })); return W; };
// İlk denemede doğru: son N günde her sorunun o günkü ilk cevabı (tekrarda aynı oturumda yeniden sorulan sayılmaz)
function firstTry(nDays) {
  const from = addDays(today(), -(nDays - 1)); let n = 0, k = 0;
  Object.values(PS.get("qh", {})).forEach(h => ((h && h.hh) || []).forEach(([d, ok]) => { if (d >= from) { n++; k += ok; } }));
  return { n, k };
}
// Kurul seçici (Karma ve İlerleme): testi olan kurullar, ortak dersler ve "Hepsi"
function kurulChoices() {
  const has = g => S.cat.items.some(i => i.g === g && i.k === "test");
  const L = S.cat.kurullar.filter(k => has(k.id)).map(k => ({ id: k.id, l: "Kurul " + k.no }));
  specialGs().filter(has).forEach(g => L.push({ id: g, l: SPECIAL[g] }));
  return L;
}
function kurulDefault() { const L = kurulChoices(), c = currentKurul(); return L.some(x => x.id === c.id) ? c.id : "all"; }
const kchips = (sel, attr) => '<div class="chips kchips">' + kurulChoices().concat([{ id: "all", l: "Hepsi" }]).map(x => '<button class="chip' + (sel === x.id ? " on" : "") + '" ' + attr + '="' + x.id + '">' + esc(x.l) + "</button>").join("") + "</div>";
// Sınav puanları: kurul sınavı ve ortak ders sınavları geçince ana sayfada bir kez sorulur (real[anahtar] = {p, x})
function pastExams() {
  const t = today(), out = [];
  S.cat.kurullar.forEach(k => { if (k.end && k.end < t && S.cat.items.some(i => i.g === k.id)) out.push({ key: k.id, d: k.end, label: "Kurul " + k.no + " sınavı", g: k.id }); });
  (S.cat.sinavlar || []).forEach(x => { if (x.d < t && !donemler().some(d => d.name === x.c)) out.push({ key: "s:" + x.d + ":" + x.c, d: x.d, label: x.c + " " + (x.t || "sınavı").toLocaleLowerCase("tr"), c: x.c, t: x.t || "Sınav" }); });
  return out.sort((a, b) => b.d.localeCompare(a.d));
}
function scoreSheet(x, done) {
  const r = PS.get("real", {})[x.key] || {};
  const bg = sheet("<h3>" + esc(x.label) + '</h3><p class="muted small">' + fdate(x.d, true) + ' · 100 üzerinden puanın</p><div class="row-btns"><input id="scv" class="realin" type="number" min="0" max="100" step="0.5" inputmode="decimal" placeholder="Puan" value="' + (r.p ?? "") + '"><button class="btn primary" id="scs">Kaydet</button><button class="btn" data-close>Vazgeç</button></div>');
  const inp = $("#scv", bg); setTimeout(() => inp.focus(), 50);
  $("#scs", bg).onclick = () => {
    const v = parseFloat(String(inp.value).replace(",", ".")); if (isNaN(v) || v < 0 || v > 100) { toast("0 ile 100 arasında bir puan yaz"); return; }
    const R = Object.assign({}, PS.get("real", {})); R[x.key] = { p: v, at: Date.now() }; PS.set("real", R); bg.close();
    const nt = x.c && needTxt(x.c); toast(nt ? "Kaydedildi. " + nt : "Kaydedildi", null, null, nt ? 9000 : 0); done && done();
  };
}
// 2.6.5: vize ve final ayrı kutu değil, her ders tek kutu (Buğra)
const scoreAsk = () => { const R = PS.get("real", {}); return pastExams().filter(x => dayDiff(x.d, today()) <= 30 && !(R[x.key] && (R[x.key].p != null || R[x.key].x))); };
function scoreCard() {
  const A = scoreAsk(), x = A[0]; if (!x) return "";
  const L = x.c ? A.filter(y => y.c === x.c).sort((a, b) => a.d.localeCompare(b.d)) : [x], k = L.map(y => y.key).join("|");
  return '<div class="card scorec" data-sk="' + esc(k) + '"><div class="txt"><b>' + esc(L.length > 1 ? x.c + " nasıl geçti?" : x.label + " nasıl geçti?") + '</b><span class="muted small">Puanını yaz; İlerleme’de denemelerdeki başarınla yan yana durur.</span></div>'
    + '<div class="row-btns">' + L.map(y => '<button class="btn primary" data-sc="' + esc(y.key) + '">' + (L.length > 1 ? esc(exName(y)) + " puanı" : "Puanı yaz") + "</button>").join("") + '<button class="btn ghost" data-sc="">Geç</button></div></div>';
}
const exName = x => String(x.t || "Sınav").replace(/\s*\(.*\)\s*$/, "");      // "Final (14:00)" → "Final"
function bindScoreCard() {
  const c = $(".scorec"); if (!c) return;
  $$("[data-sc]", c).forEach(b => b.onclick = () => {
    if (b.dataset.sc) return scoreSheet(pastExams().find(x => x.key === b.dataset.sc), () => route());
    const R = Object.assign({}, PS.get("real", {}));
    c.dataset.sk.split("|").forEach(k => { R[k] = Object.assign({}, R[k], { x: 1, at: Date.now() }); });
    PS.set("real", R); route();
  });
}
// İlerleme › Sınav puanların: her ders kendi kutusunda (vize, final, ortalama); kurul sınavları bir kutuda
function scoreBoxes() {
  const R = PS.get("real", {}), P0 = pastExams().filter(x => (R[x.key] && R[x.key].p != null) || dayDiff(x.d, today()) <= 120);
  const pt = x => R[x.key] && R[x.key].p != null ? R[x.key].p : null, say = v => String(Math.round(v * 10) / 10).replace(".", ",");
  const den = f => { const hs = PS.get("hist", []).filter(f); return hs.length ? "denemelerde %" + Math.round(100 * hs.reduce((a, h) => a + h.ok / h.n, 0) / hs.length) + " (" + hs.length + ")" : ""; };
  const row = (x, ad, alt) => '<div class="crow"><div class="txt"><b>' + esc(ad) + '</b><div class="muted small">' + fdate(x.d, true) + (alt ? " · " + alt : "") + "</div></div>"
    + (x.ileri ? '<span class="muted small">' + dayDiff(today(), x.d) + " gün kaldı</span>" : pt(x) != null ? '<span class="n">' + say(pt(x)) + ' puan</span><button class="btn ghost" data-sx="' + esc(x.key) + '">Değiştir</button>' : '<button class="btn" data-sx="' + esc(x.key) + '">Puanı yaz</button>') + "</div>";
  const K = P0.filter(x => !x.c), C = new Map();
  P0.filter(x => x.c).forEach(x => { if (!C.has(x.c)) C.set(x.c, []); C.get(x.c).push(x); });
  (S.cat.sinavlar || []).forEach(x => { if (C.has(x.c) && x.d >= today()) C.get(x.c).push({ d: x.d, c: x.c, t: x.t, key: "", ileri: 1 }); });
  const kutu = Array.from(C.entries()).map(([c, L]) => {
    L.sort((a, b) => a.d.localeCompare(b.d));
    const W = (S.cat.dersnot || {})[c], al = re => { const x = L.find(y => re.test(y.t || "")); return x && !x.ileri ? pt(x) : null; }, v = al(/vize|ara/i), f = al(/final/i), d = den(h => cMatch(h.c, c));
    const alt = W && v != null && f != null ? "Ortalama <b>" + say((v * W.vize + f * W.final) / 100) + "</b> · vize %" + W.vize + ", final %" + W.final + " · geçme " + (W.gec || 50) : v != null && needTxt(c) ? esc(needTxt(c)) : "";
    return '<div class="card scbox"><div class="sch"><i class="cdot" style="background:' + ccol(c) + '"></i><b>' + esc(c) + "</b>" + (d ? '<span class="muted small">' + d + "</span>" : "") + "</div>" + L.map(x => row(x, exName(x), "")).join("") + (alt ? '<p class="scf">' + alt + "</p>" : "") + "</div>";
  });
  if (!K.length && !kutu.length) return "";
  return '<h2 class="sec">Sınav puanların</h2><div class="scgrid">' + (K.length ? '<div class="card scbox"><div class="sch"><b>Kurul sınavları</b></div>' + K.map(x => row(x, x.label, x.g ? den(h => h.g === x.g) : "")).join("") + "</div>" : "") + kutu.join("") + "</div>";
}
function viewProgress() {
  setNav("ilerleme");
  const days = PS.get("days", {}), t = today(), tm = PS.get("tm", {});
  const sel = S.pk || (S.pk = kurulDefault()), gs = sel === "all" ? null : new Set([sel]);
  const arr = []; for (let i = 13; i >= 0; i--) { const x = addDays(t, -i); arr.push([x, dayN(days, x)]); }
  const max = Math.max(10, ...arr.map(x => x[1]));
  let wkQ = 0, wkT = 0; for (let x = weekStart(t); x <= t; x = addDays(x, 1)) { wkQ += dayN(days, x); wkT += tmTot(P, x); }
  const ft = firstTry(7);
  const T = topicTotals(gs), M = mastery(gs);
  const courseBlocks = Array.from(T.entries()).sort((a, b) => (M.get(b[0]) || new Map()).size - (M.get(a[0]) || new Map()).size).map(([c, tm2]) => {
    const mm = M.get(c) || new Map();
    const rows = Array.from(tm2.entries()).map(([tp, n]) => ({ tp, n, o: mm.get(tp) })).sort((a, b) => {
      const pa = a.o && a.o.seen >= 3 ? a.o.ok / a.o.seen : a.o ? 1.5 : 2, pb = b.o && b.o.seen >= 3 ? b.o.ok / b.o.seen : b.o ? 1.5 : 2; return pa - pb || b.n - a.n; });
    const seenC = rows.reduce((x, r) => x + (r.o ? r.o.seen : 0), 0), totC = rows.reduce((x, r) => x + r.n, 0);
    const shown = rows.filter(r => r.o), rest = rows.length - shown.length;
    const mrow = r => {
      const pc = r.o && r.o.seen ? Math.round(100 * r.o.ok / r.o.seen) : null, weak = r.o && r.o.seen >= 3 && pc < 60;
      return '<div class="mrow' + (weak ? " weak" : "") + (r.sub ? " sub" : "") + '"><span class="tn">' + esc(r.tp) + (weak ? ' <span class="wtag">zayıf</span>' : "") + '</span><span class="mb"><i style="width:' + (pc || 0) + '%"></i></span><span class="pc">' + (pc == null ? "–" : "%" + pc) + '</span><span class="cv">' + (r.o ? r.o.seen : 0) + "/" + r.n + "</span></div>";
    };
    return '<details class="card mcard"' + (mm.size ? " open" : "") + '><summary><i class="cdot" style="background:' + ccol(c) + '"></i><b>' + esc(c) + '</b><span class="muted small">' + seenC + " / " + totC + " soru görüldü</span></summary>"
      + topicGroups(c, mm.size ? shown : rows, r => r.tp).map(g => {
        if (g.items.length < 2) return g.items.map(mrow).join("");
        const sn = g.items.reduce((a, r) => a + (r.o ? r.o.seen : 0), 0), ok = g.items.reduce((a, r) => a + (r.o ? r.o.ok : 0), 0);
        return mrow({ tp: g.t, n: g.items.reduce((a, r) => a + r.n, 0), o: sn ? { seen: sn, ok } : null }).replace('class="mrow', 'class="mrow grp') + g.items.map(r => mrow(Object.assign({ sub: 1 }, r))).join("");
      }).join("") + (mm.size && rest ? '<div class="mrow more"><span class="tn muted">' + rest + " konudan henüz soru çözmedin</span></div>" : "") + "</details>";
  }).join("");
  const H = PS.get("hist", []).slice().reverse().filter(h => !gs || gs.has(h.g));
  const W = weakTopics(gs);
  main().innerHTML = bar({ title: "İlerleme", crumb: syncOn() ? "Bütün cihazlarındaki çalışman" : "Bu cihazdaki çalışman" }) + '<div class="page narrow">'
    + '<div class="stat4"><div class="card"><b>' + myStreak() + '</b><span>günlük seri</span></div><div class="card"><b>' + dayN(days, t) + '</b><span>bugün soru</span></div>'
    + '<div class="card"><b>' + (wkT ? fmtDur(wkT) : wkQ) + "</b><span>" + (wkT ? "bu hafta çalışma" : "bu hafta soru") + '</span></div><div class="card"><b>' + (ft.n ? "%" + Math.round(100 * ft.k / ft.n) : "–") + "</b><span>ilk denemede doğru · 7 gün</span></div></div>"
    + '<p class="note">' + STREAK_TXT + " “İlk denemede doğru”, bir sorunun o günkü ilk cevabıdır; tekrarda cevabını az önce gördüğün soru sayılmaz.</p>"
    + '<h2 class="sec">Son 14 gün</h2><div class="card bars">' + arr.map(([x, n]) => '<div class="bcol" title="' + fdate(x) + ": " + n + ' soru"><span class="bn">' + (n || "") + '</span><i style="height:' + Math.round(100 * n / max) + '%"></i><span class="bd">' + (+x.slice(8)) + "</span></div>").join("") + "</div>"
    + '<h2 class="sec">Konu hakimiyeti</h2>' + kchips(sel, "data-pk")
    + '<p class="note" style="margin-top:6px">Her konuda soruların ilk denemedeki son sonucuna göre. En az 3 soru çözülen ve %60’ın altında kalan konular zayıf sayılır.</p>'
    + (W.length ? '<div class="row-btns" style="margin-bottom:10px"><a class="btn flame" href="#/karma?w=1' + (gs ? "&g=" + sel : "") + '">' + icon("mix") + "Zayıf " + W.length + " konudan karma deneme</a></div>" : "")
    + (courseBlocks || '<div class="card empty">Bu seçimde henüz test yok.</div>')
    + scoreBoxes()
    + '<h2 class="sec">Deneme geçmişi</h2>' + (H.length ? '<div class="card">' + H.slice(0, 40).map(h => {
      return '<div class="crow"><i class="cdot" style="background:' + ccol(h.c) + '"></i><div class="txt"><b>' + esc(ct(h.c, h.t)) + '</b><div class="muted small">' + fdate(isoDay(new Date(h.at)), true) + " · " + h.ok + "D " + h.bad + "Y " + (h.n - h.ok - h.bad) + 'B</div></div><span class="n">' + h.ok + "/" + h.n + " · %" + Math.round(100 * h.ok / h.n) + "</span></div>";
    }).join("") + "</div>" : '<div class="card empty">Bitirdiğin denemeler burada listelenir.</div>')
    + "</div>";
  $$("[data-pk]").forEach(b => b.onclick = () => { S.pk = b.dataset.pk; const y = main().scrollTop; viewProgress(); main().scrollTop = y; });
  $$("[data-sx]").forEach(b => b.onclick = () => scoreSheet(pastExams().find(x => x.key === b.dataset.sx), () => viewProgress()));
}
// Toplam soruyu derslere ağırlığa göre böler; havuzu yetmeyen dersin payı diğerlerine geçer
function allocate(total, weights, caps) {
  const res = new Map(); let left = total, act = Array.from(caps.keys()).filter(c => caps.get(c) > 0);
  while (left > 0 && act.length) {
    const W = act.reduce((a, c) => a + Math.max(weights.get(c) || 0, 0.01), 0);
    const fl = act.map(c => { const x = left * Math.max(weights.get(c) || 0, 0.01) / W; return [c, Math.floor(x), x - Math.floor(x)]; });
    let rem = left - fl.reduce((a, x) => a + x[1], 0), given = 0;
    fl.sort((a, b) => b[2] - a[2]).forEach(x => { if (rem > 0) { x[1]++; rem--; } });
    fl.forEach(([c, k]) => { const g = Math.min(k, caps.get(c) - (res.get(c) || 0)); res.set(c, (res.get(c) || 0) + g); given += g; });
    left -= given; act = act.filter(c => (res.get(c) || 0) < caps.get(c));
    if (!given) break;
  }
  return res;
}
// Kurul provası / final denemesi: gerçek biçimde 100 soru, 100 dk; dersler arası dağılım ders saatine göre (katalogda kurullar[].saat)
// 2.4: aynı bilgiyi soran "kardeş" sorulardan (katalogda sib, tools/kardes.py) bir denemeye yalnız biri girer;
// n yoksa (Hepsi) kardeşler atlanmaz, sona eklenir
function sibTake(L, n) {
  const sib = (S.cat && S.cat.sib) || {}, seen = new Set(), out = [], rest = [];
  for (const x of L) {
    const g = sib[x[0] + "|" + x[1]];
    if (g && seen.has(g)) { rest.push(x); continue; }
    if (g) seen.add(g);
    out.push(x);
    if (n && out.length >= n) break;
  }
  return n ? out : out.concat(rest);
}
async function buildProva(gids, isFinal) {
  const tests = S.cat.items.filter(i => i.k === "test" && !i.nb && gids.includes(i.g));
  await Promise.all(tests.map(it => loadTest(it).catch(() => null)));
  const qh = PS.get("qh", {}), pool = new Map(), w = new Map();
  tests.forEach(it => (S.tests[it.id] ? S.tests[it.id].data : []).forEach(q => { if (!pool.has(it.c)) pool.set(it.c, []); pool.get(it.c).push([it.id, q.id]); }));
  gids.forEach(g => { const k = kurulById(g) || {}, sa = k.saat || {}, dg = k.dag; pool.forEach((_, c) => {
    // Kurulun gerçek sınav dağılımı (dag) varsa o; yoksa ders saati, o da yoksa deste sayısı
    const h = dg ? (dg[c] || 0) : sa[c] != null ? sa[c] : S.cat.items.filter(i => i.g === g && i.c === c && i.k === "slayt").length;
    w.set(c, (w.get(c) || 0) + h); }); });
  const caps = new Map(Array.from(pool.entries()).map(([c, L]) => [c, L.length]));
  const total = Math.min(100, Array.from(caps.values()).reduce((a, b) => a + b, 0));
  const al = allocate(total, w, caps), ids = [];
  Array.from(al.entries()).sort((a, b) => b[1] - a[1]).forEach(([c, n]) => {
    const L = shuffled(pool.get(c)).sort((a, b) => (qh[a[0] + "|" + a[1]] ? 1 : 0) - (qh[b[0] + "|" + b[1]] ? 1 : 0));   // önce hiç çözülmemişler
    shuffled(sibTake(L, n)).forEach(x => ids.push(x));
  });
  const ks = gids.map(kurulById).filter(Boolean), lab = isFinal ? "Final denemesi" : ks.length === 1 ? (ks[0].no ? "Kurul " + ks[0].no + " provası" : ks[0].name + " provası") : "Prova";
  return { at: Date.now(), k: "mix:" + Date.now(), t: lab + " · " + ids.length + " soru", c: al.size > 2 ? al.size + " ders" : Array.from(al.keys()).join(" + "), ids,
    d: "Gerçek sınav biçiminde: " + ids.length + " soru, " + ids.length + " dakika; dersler arası dağılım " + (ks.some(k => k.dag) ? "gerçek sınavdaki gibi." : "ders saatine göre."), auto: { mode: "timed", minutes: ids.length } };
}
// Bir destenin soruları (testlerdeki "Slayta git" bağlantılarından): deste sonu testi ve okumadan önce ön test
async function deckQs(deckId) {
  const tests = S.cat.items.filter(t => t.k === "test" && !t.nb && (t.dk || []).some(d => d[0] === deckId));
  const out = [];
  for (const t of tests) { const b = await loadTest(t).catch(() => null); if (b) Object.entries(b.refs || {}).forEach(([qid, r]) => { if (r[0] === deckId) out.push([t.id, qid]); }); }
  return out;
}
const deckQn = deckId => S.cat.items.filter(t => t.k === "test" && !t.nb).reduce((a, t) => a + ((t.dk || []).find(d => d[0] === deckId) || [0, 0])[1], 0);
async function startDeckQuiz(deckId, n, pre) {
  const d = S.byId[deckId], qh = PS.get("qh", {});
  let L = shuffled(await deckQs(deckId));
  if (!L.length) return toast("Bu desteden henüz soru yok.");
  L = sibTake(L.sort((a, b) => (qh[a[0] + "|" + a[1]] ? 1 : 0) - (qh[b[0] + "|" + b[1]] ? 1 : 0)), n);
  mixReplace({ at: Date.now(), k: "mix:" + Date.now(), t: (pre ? "Ön test · " : "Deste testi · ") + L.length + " soru", c: d.c, ids: shuffled(L), back: "#/d/" + deckId,
    d: pre ? "Okumadan önce dene: bilmemen normal; cevabı görüp sonra okuyunca daha iyi aklında kalır." : d.t + " destesinden sorular.", auto: { mode: "study" } });
  navTo("#/t/mix");
}
// Soru bankası (1.6): bir dersin bütün testlerindeki sorular konu (slayt destesi) konu tek havuzda
async function bankPool(g, c) {
  // başka kuruldaki testler (ör. geçen kurulun çıkmışı) yalnız bu kurulun destelerine bağlı sorularıyla girer
  const tests = S.cat.items.filter(t => t.k === "test" && !t.nb && t.c === c && (t.g === g || (t.dk || []).some(d => S.byId[d[0]] && S.byId[d[0]].g === g)));
  const by = new Map();
  for (const t of tests) {
    const b = await loadTest(t).catch(() => null); if (!b) continue;
    (b.data || []).forEach(q => {
      const r = b.refs && b.refs[q.id], dk = r && S.byId[r[0]] ? r[0] : "_";
      if (t.g !== g && (dk === "_" || S.byId[dk].g !== g)) return;
      if (!by.has(dk)) by.set(dk, []); by.get(dk).push([t.id, q.id]);
    });
  }
  return by;
}
function bankStat(L) {
  const qh = PS.get("qh", {}); let done = 0, ok = 0, wrong = 0;
  L.forEach(x => { const h = qh[x[0] + "|" + x[1]]; if (h) { done++; if (h.l) ok++; else wrong++; } });
  return { n: L.length, done, ok, wrong, fresh: L.length - done };
}
function bankSheet(title, L, ctx) {
  const st = Object.assign({ n: 20, f: "new", mode: "study" }, S.bankPref || {});
  const bg = sheet('<div class="bks"><h3>' + esc(title) + '</h3><div id="bkb"></div></div>');
  const draw = () => {
    const S0 = bankStat(L);
    if (st.f === "new" && !S0.fresh) st.f = "all";
    if (st.f === "wrong" && !S0.wrong) st.f = "all";
    const ch = (k, v, l, n, dis) => '<button class="chip' + (st[k] === v ? " on" : "") + '" data-' + k + '="' + v + '"' + (dis ? " disabled" : "") + ">" + l + (n != null ? '<span class="n">' + n + "</span>" : "") + "</button>";
    $("#bkb", bg).innerHTML = '<p class="muted small">' + S0.n + " soru · çözdüğün " + S0.done + (S0.done ? " (" + S0.ok + " doğru)" : "") + "</p>"
      + mxListHTML(mxLive(M => (M.bk || M.c + "|" + (M.t || "").replace(/ · \d+ soru$/, "")) === ctx.c + "|" + title))
      + '<div class="flabel">Hangileri</div><div class="chips">' + ch("f", "new", "Yeni", S0.fresh, !S0.fresh) + ch("f", "wrong", "Yanlışlarım", S0.wrong, !S0.wrong) + ch("f", "all", "Hepsi", S0.n) + "</div>"
      + '<div class="flabel">Kaç soru</div><div class="chips">' + ch("n", 10, "10") + ch("n", 20, "20") + ch("n", 40, "40") + ch("n", 0, "Hepsi") + "</div>"
      + '<div class="flabel">Nasıl çözeceksin</div><div class="chips">' + ch("mode", "study", "Çalışma") + ch("mode", "exam", "Sınav") + ch("mode", "timed", "Zamana karşı") + "</div>"
      + '<p class="note">' + (st.mode === "study" ? "Her cevaptan sonra doğru şık ve açıklama görünür." : st.mode === "exam" ? "Cevaplar en sonda değerlendirilir." : "Soru başına 1 dakika; süre bitince biter.") + "</p>"
      + '<div class="row-btns"><button class="btn primary" id="bkgo">' + icon("test") + "Başla</button><button class=\"btn\" data-close>Kapat</button></div>";
    $$("[data-f]", bg).forEach(b => b.onclick = () => { st.f = b.dataset.f; draw(); });
    $$("[data-n]", bg).forEach(b => b.onclick = () => { st.n = +b.dataset.n; draw(); });
    $$("[data-mode]", bg).forEach(b => b.onclick = () => { st.mode = b.dataset.mode; draw(); });
    mxBind(bg, draw, () => bg.close());
    $("#bkgo", bg).onclick = () => {
      const qh = PS.get("qh", {});
      let P = L.filter(x => { const h = qh[x[0] + "|" + x[1]]; return st.f === "new" ? !h : st.f === "wrong" ? h && !h.l : true; });
      if (!P.length) return toast("Bu seçimde soru kalmadı.");
      P = shuffled(P); if (st.f === "all") P.sort((a, b) => (qh[a[0] + "|" + a[1]] ? 1 : 0) - (qh[b[0] + "|" + b[1]] ? 1 : 0));
      P = sibTake(P, st.n);
      S.bankPref = { n: st.n, f: st.f, mode: st.mode };
      mixReplace({ at: Date.now(), k: "mix:" + Date.now(), t: title + " · " + P.length + " soru", c: ctx.c, ids: shuffled(P), back: ctx.back, bl: ctx.bl, bk: ctx.c + "|" + title,
        d: (st.f === "new" ? "Hiç çözmediğin" : st.f === "wrong" ? "Yanlış yaptığın" : "Önce çözmediklerin olmak üzere") + " sorular; bütün testlerden.", auto: { mode: st.mode, minutes: st.mode === "timed" ? P.length : 0 } });
      bg.close(); navTo("#/t/mix");
    };
  };
  draw(); mxMigrate().then(() => { if (bg.isConnected) draw(); });
}
async function viewMix(q) {
  setNav("karma");
  const tests = S.cat.items.filter(i => i.k === "test" && !i.nb);
  const fin = q.get("final") === "1", F = finalInfo();
  const st = { k: q.get("g") || (fin ? "all" : kurulDefault()), c: new Set(), t: new Set(), n: 20, f: "all", mode: "study", min: 0 };
  const inK = it => st.k === "all" || it.g === st.k;
  const T = () => topicTotals(st.k === "all" ? null : new Set([st.k]));
  const courses = () => Array.from(new Set(tests.filter(inK).map(i => i.c)));
  const resetSel = () => { st.c = new Set(courses()); st.t = new Set(); Array.from(st.c).forEach(c => (T().get(c) || new Map()).forEach((n, t) => st.t.add(c + "|" + t))); };
  resetSel();
  if (q.get("w") === "1") {
    const W = weakTopics(st.k === "all" ? null : new Set([st.k]));
    if (W.length) { st.c = new Set(W.map(x => x[0])); st.t = new Set(W.map(([c, t]) => c + "|" + t)); }
  }
  let loaded = false;
  const qh = PS.get("qh", {});
  const pool = () => {
    const out = [];
    tests.filter(i => inK(i) && st.c.has(i.c)).forEach(it => (S.tests[it.id] ? S.tests[it.id].data : []).forEach(qq => {
      if (!st.t.has(it.c + "|" + tname(it.c, qq.t))) return;
      const h = qh[it.id + "|" + qq.id];
      if (st.f === "new" && h) return;
      if (st.f === "wrong" && !(h && !h.l)) return;
      out.push([it.id, qq.id]);
    }));
    return out;
  };
  const go = (M, rep) => {
    mixReplace(M);
    if (rep) { replaceHash("#/t/mix"); route(); } else navTo("#/t/mix");   // rep: "Prova" bağlantısıyla gelindi; geri tuşu provayı yeniden başlatmasın
  };
  const ks = st.k !== "all" && kurulById(st.k);
  const GK = new Map();
  const draw = () => {
    const sc = main().scrollTop, TT = T(), M2 = mastery(st.k === "all" ? null : new Set([st.k]));
    GK.clear();
    const avail = loaded ? pool().length : 0, take = st.n ? Math.min(st.n, avail) : avail;
    const k = st.k !== "all" && kurulById(st.k);
    const pn = k && k.no ? Math.min(100, kurulPrep(k.id).nQ) : 0;
    const presets = (pn ? '<button class="card tile preset" id="prova"><span class="big">' + icon("test") + '</span><span class="txt"><b>Kurul ' + k.no + ' provası</b><span class="muted small">'
      + (pn >= 100 ? "Gerçek biçimde 100 soru, 100 dakika" : "Sınav gibi soru başına 1 dakika; şimdilik " + pn + " soru (gerçeği 100)") + "; dersler " + (k.dag ? "gerçek sınavdaki soru sayılarına göre" : "ders saatine göre") + "</span></span>" + icon("chev", "chev") + "</button>" : "")
      + (fin || (F && F.on) ? '<button class="card tile preset" id="finp"><span class="big">' + icon("mix") + '</span><span class="txt"><b>Final denemesi</b><span class="muted small">Bütün kurullardan 100 soru, 100 dakika</span></span>' + icon("chev", "chev") + "</button>" : "");
    main().innerHTML = bar({ title: fin ? "Final denemesi" : "Karma deneme", crumb: "Testlerdeki sorulardan yeni bir deneme" }) + '<div class="page narrow mixp">'
      + (presets ? '<div class="presets">' + presets + "</div>" : "")
      + mxListHTML(mxLive(), "Son denemelerin")
      + '<div class="flabel">Kurul</div>' + kchips(st.k, "data-k")
      + '<div class="flabel" style="margin-top:14px">Dersler</div><div class="chips" style="flex-wrap:wrap">' + courses().map(c => '<button class="chip' + (st.c.has(c) ? " on" : "") + '" data-c="' + esc(c) + '"><i class="cdot" style="background:' + ccol(c) + '"></i>' + esc(c) + "</button>").join("") + "</div>"
      + '<div class="flabel" style="margin-top:14px">Konular</div>'
      + Array.from(st.c).map(c => { const tm = TT.get(c) || new Map(), mm = M2.get(c) || new Map();
        return '<details class="card tlist"' + (st.c.size <= 2 ? " open" : "") + '><summary class="th"><b>' + esc(c) + '</b><span class="muted small">' + Array.from(tm.keys()).filter(t => st.t.has(c + "|" + t)).length + " / " + tm.size + ' konu</span><button class="btn ghost" data-all="' + esc(c) + '">Hepsi</button><button class="btn ghost" data-none="' + esc(c) + '">Hiçbiri</button></summary>'
          + topicGroups(c, Array.from(tm.entries()), x => x[0]).map(g => {
            const rows = g.items.map(([t, n]) => { const o = mm.get(t), pc = o && o.seen ? Math.round(100 * o.ok / o.seen) : null, key = c + "|" + t;
              return '<label class="tl"><input type="checkbox" data-t="' + esc(key) + '"' + (st.t.has(key) ? " checked" : "") + '><span class="tn">' + esc(t) + (o && o.seen >= 3 && pc < 60 ? ' <span class="wtag">zayıf</span>' : "") + '</span><span class="muted small">' + n + " soru" + (pc != null ? " · %" + pc : "") + "</span></label>"; }).join("");
            if (g.items.length < 2) return rows;
            const keys = g.items.map(([t]) => c + "|" + t), on = keys.filter(k => st.t.has(k)).length, gk = c + "|" + g.d;
            GK.set(gk, keys);
            return '<div class="tg"><label class="tl tgh"><input type="checkbox" data-tg="' + esc(gk) + '"' + (on === keys.length ? " checked" : "") + (on && on < keys.length ? ' data-ind="1"' : "") + '><span class="tn"><b>' + esc(g.t) + '</b></span><span class="muted small">' + keys.length + " konu · " + g.items.reduce((a, x) => a + x[1], 0) + " soru</span></label>" + rows + "</div>";
          }).join("") + "</details>"; }).join("")
      + '<div class="flabel" style="margin-top:14px">Hangi sorular</div><div class="chips" style="flex-wrap:wrap">'
      + [["all", "Hepsi"], ["new", "Hiç çözmediklerim"], ["wrong", "Yanlış yaptıklarım"]].map(([v, l]) => '<button class="chip' + (st.f === v ? " on" : "") + '" data-f="' + v + '">' + l + "</button>").join("") + "</div>"
      + '<div class="flabel" style="margin-top:14px">Soru sayısı</div><div class="chips">' + [10, 20, 40, 80, 0].map(n => '<button class="chip' + (st.n === n ? " on" : "") + '" data-n="' + n + '">' + (n || "Hepsi") + "</button>").join("") + "</div>"
      + '<div class="flabel" style="margin-top:14px">Nasıl çözeceksin</div><div class="chips">' + [["study", "Çalışma"], ["exam", "Sınav"], ["timed", "Zamana karşı"]].map(([v, l]) => '<button class="chip' + (st.mode === v ? " on" : "") + '" data-m="' + v + '">' + l + "</button>").join("") + "</div>"
      + (st.mode === "timed" ? '<div class="minrow2"><input id="mmin" type="number" min="1" max="600" inputmode="numeric" value="' + (st.min || take || 20) + '"><span>dakika · sınavdaki gibi soru başına 1 dakika</span></div>' : "")
      + '<p class="note">' + (st.mode === "study" ? "Çalışma: her cevaptan sonra doğru şık ve açıklama görünür." : st.mode === "exam" ? "Sınav: cevaplar en sonda değerlendirilir; işaretini değiştirebilirsin." : "Zamana karşı: süre bitince deneme kendiliğinden biter.") + " Kaynak, “Slayta git” ve tekrar listesi aynen çalışır.</p>"
      + '<div class="gobar"><span class="muted small">' + (loaded ? "Seçimde " + avail + " soru" : "Sorular hazırlanıyor…") + '</span><button class="btn primary go" id="mk"' + (take ? "" : " disabled") + ">" + icon("mix") + "Başla · " + take + " soru</button></div></div>";
    main().scrollTop = sc;
    $$("[data-k]").forEach(b => b.onclick = () => { st.k = b.dataset.k; resetSel(); draw(); });
    $$("[data-c]").forEach(b => b.onclick = () => { const c = b.dataset.c; if (st.c.has(c)) st.c.delete(c); else { st.c.add(c); (TT.get(c) || new Map()).forEach((n, t) => st.t.add(c + "|" + t)); } draw(); });
    $$("[data-t]").forEach(i => i.onchange = () => { if (i.checked) st.t.add(i.dataset.t); else st.t.delete(i.dataset.t); draw(); });
    $$("[data-tg]").forEach(i => { if (i.dataset.ind) i.indeterminate = true; i.onchange = () => { const L = GK.get(i.dataset.tg) || [], all = L.every(k => st.t.has(k)); L.forEach(k => all ? st.t.delete(k) : st.t.add(k)); draw(); }; });
    $$("[data-all]").forEach(b => b.onclick = e => { e.preventDefault(); const c = b.dataset.all; (TT.get(c) || new Map()).forEach((n, t) => st.t.add(c + "|" + t)); draw(); });
    $$("[data-none]").forEach(b => b.onclick = e => { e.preventDefault(); const c = b.dataset.none; Array.from(st.t).forEach(k => { if (k.split("|")[0] === c) st.t.delete(k); }); draw(); });
    $$("[data-f]").forEach(b => b.onclick = () => { st.f = b.dataset.f; draw(); });
    $$("[data-n]").forEach(b => b.onclick = () => { st.n = +b.dataset.n; st.min = 0; draw(); });
    $$("[data-m]").forEach(b => b.onclick = () => { st.mode = b.dataset.m; draw(); });
    mxBind(main(), draw);
    const mi = $("#mmin"); if (mi) mi.onchange = () => { st.min = Math.max(1, Math.min(600, parseInt(mi.value, 10) || 0)); };
    const pv = $("#prova"); if (pv) pv.onclick = async () => { pv.disabled = true; const M = await buildProva([st.k]); if (!M.ids.length) { pv.disabled = false; return toast("Bu kurulda henüz soru yok."); } go(M); };
    const fp = $("#finp"); if (fp) fp.onclick = async () => { fp.disabled = true; const dn = donemOf(currentKurul().id).id; const M = await buildProva(S.cat.kurullar.filter(k => (k.dn || "d1") === dn).map(k => k.id).concat(specialGs().filter(g => (kurulById(g).dn || "d1") === dn)), true); go(M); };
    $("#mk").onclick = () => {
      let P2 = pool();
      if (!P2.length) { toast("Bu seçimde soru kalmadı."); return; }
      P2 = sibTake(shuffled(P2), st.n);
      const cs = Array.from(new Set(P2.map(x => S.byId[x[0]].c)));
      go({ at: Date.now(), k: "mix:" + Date.now(), t: (fin ? "Final denemesi · " : "Karma deneme · ") + P2.length + " soru", c: cs.length > 2 ? cs.length + " ders" : cs.join(" + "), ids: P2,
        d: (st.f === "new" ? "Hiç çözmediğin" : st.f === "wrong" ? "Yanlış yaptığın" : "Seçtiğin konulardan") + " sorular, karışık sırayla.", auto: { mode: st.mode, minutes: st.mode === "timed" ? (st.min || P2.length) : 0 } });
    };
  };
  draw(); mxMigrate().then(() => { if (parseHash().parts[0] === "karma") draw(); });
  await Promise.all(tests.map(it => loadTest(it).catch(() => null)));
  if (parseHash().parts[0] !== "karma") return;
  loaded = true; draw();
  if (q.get("prova") === "1" && ks && ks.no) {
    const M = await buildProva([st.k]);
    if (parseHash().parts[0] !== "karma") return;
    if (M.ids.length) go(M, true); else toast("Bu kurulda henüz soru yok.");
  }
}

/* ---------- anatomi Latincesi ---------- */
const LATITEM = { id: "lat", k: "lat", c: "Anatomi Latincesi", t: "Kelime ve terimler", g: "" };
const GR = { ns: "tekil", gs: "tekil, -in hâli", np: "çoğul", gp: "çoğul, -in hâli" };
const GN = { m: "eril", f: "dişil", n: "nötr" };
let latP = null;
function loadLat() {
  if (!latP) latP = fetchJSON("d/" + S.cat.lat.x, S.cat.lat.v).then(D => {
    D.byL = {}; D.w.forEach((e, i) => { if (!(e.l in D.byL)) D.byL[e.l] = i; });
    D.exBy = {}; D.ex.forEach((e, i) => { D.exBy[e[0]] = i; });
    D.catName = Object.fromEntries(D.cats);
    D.card = qid => latCard(D, qid);
    return D;
  });
  return latP;
}
const lastVowel = s => { const m = s.match(/[aıoueiöü](?=[^aıoueiöü]*$)/); return m ? m[0] : "e"; };
const trPlPos = s => s + ("aıou".includes(lastVowel(s)) ? "ı" : "i");
function latDecode(D, input) {
  const raw = input.toLowerCase().replace(/[(),;:]/g, " ").split(/\s+/).filter(Boolean);
  const toks = raw.map(r => {
    const w0 = r.replace(/\.+$/, ""), ab = r.endsWith(".") && D.ab[w0];
    const w = ab || w0;
    return { raw: r, w, abbr: !!ab, c: D.f[w] || [] };
  });
  const W = c => D.w[c[0]], isGen = g => g === "gs" || g === "gp";
  let head = null;
  toks.forEach((t, i) => {
    const C = t.c;
    if (!C.length) { t.pick = null; return; }
    let p = null;
    if (i === 0 || !head) p = C.find(c => W(c).k === "n" && (c[1] === "ns" || c[1] === "np")) || C[0];
    else {
      const hg = D.w[head[0]].g + head[1];
      p = C.find(c => W(c).k === "s" && c[1] === hg);
      for (let j = i - 1; j > 0 && !p; j--) {
        const q = toks[j].pick;
        if (q && W(q).k === "n" && isGen(q[1])) p = C.find(c => W(c).k === "s" && c[1] === W(q).g + q[1]);
      }
      if (!p) p = C.find(c => W(c).k === "n" && isGen(c[1]) && t.w !== W(c).l) || C.find(c => W(c).k === "n" && isGen(c[1]));
      if (!p) p = C.find(c => W(c).c === "islev") || C.find(c => W(c).k === "s") || C[0];
    }
    t.pick = p;
    if (!head && p && W(p).k === "n") head = p;
  });
  return { toks, head };
}
function latReading(D, dec) {
  const T = dec.toks;
  if (!T.length || !T[0].pick || D.w[T[0].pick[0]].k !== "n" || T.some(t => !t.pick)) return "";
  const h = T[0].pick, hw = D.w[h[0]], plural = h[1] === "np", gens = [], mods = [];
  let last = null;
  T.slice(1).forEach(t => {
    const w = D.w[t.pick[0]], g = t.pick[1];
    if (w.k === "n" && (g === "gs" || g === "gp")) { last = { tr: g === "gs" ? w.tg : w.tgp, adj: [] }; gens.push(last); }
    else if (w.k === "s" && last && (g.slice(1) === "gs" || g.slice(1) === "gp")) last.adj.push(w.s);
    else mods.push(w.s);
  });
  const genPart = gens.slice().reverse().map(g => g.adj.slice().reverse().concat(g.tr).join(" ")).join(" ");
  const headTr = gens.length ? (plural ? trPlPos(hw.tpl) : hw.tp) : (plural ? hw.tpl : hw.s);
  return [genPart, mods.slice().reverse().join(" "), headTr].filter(Boolean).join(" ");
}
function latGloss(D, t) {
  if (!t.pick) {
    const af = D.af.find(a => a[2].some(p => t.w.startsWith(p) && t.w.length > p.length + 3));
    return { lat: t.raw, lem: "", gram: "", tr: af ? '<span class="muted">Sözlükte yok. Ön ek: <b>' + esc(af[0]) + "</b> " + esc(af[1]) + "</span>" : '<span class="muted">Sözlükte yok</span>', miss: 1 };
  }
  const w = D.w[t.pick[0]], g = t.pick[1];
  let tr;
  if (w.k === "n") tr = g === "gs" ? "“" + w.tg + "”" : g === "gp" ? "“" + w.tgp + "”" : g === "np" ? w.tpl : w.s;
  else tr = w.s;
  const gram = w.k === "n" ? GR[g] : GN[g[0]] + " · " + GR[g.slice(1)];
  const full = w.tr;
  if (w.k === "s" || (w.k === "n" && g === "ns")) {          // kısa ad tam anlamın başıysa tek satır yeter
    if (full.startsWith(tr)) return { lat: t.abbr ? t.raw + " (" + t.w + ")" : t.w, lem: w.l, gram, tr: esc(full), note: w.n };
  }
  return { lat: t.abbr ? t.raw + " (" + t.w + ")" : t.w, lem: w.l, gram, tr: esc(tr), full, note: w.n };
}
function latDecodeHTML(D, input, opts) {
  opts = opts || {};
  const dec = latDecode(D, input);
  if (!dec.toks.length) return "";
  const norm = dec.toks.map(t => t.w).join(" "), ei = D.exBy[norm];
  const read = ei != null ? D.ex[ei][1] : latReading(D, dec);
  const rows = dec.toks.map(t => latGloss(D, t));
  return '<div class="card lxdec">' + (opts.title === false ? "" : '<div class="lxterm">' + esc(norm) + "</div>")
    + (read ? '<div class="lxread">' + (ei != null ? "" : '<span class="tag">kabaca</span>') + esc(read) + "</div>" : "")
    + '<div class="lxw">' + rows.map(r => '<div class="lxwr' + (r.miss ? " miss" : "") + '"><div class="a"><b>' + esc(r.lat) + "</b>"
      + (r.lem && r.lem !== r.lat ? '<span class="muted"> ← ' + esc(r.lem) + "</span>" : "") + (r.gram ? '<span class="gr">' + esc(r.gram) + "</span>" : "") + "</div>"
      + '<div class="b">' + r.tr + (r.full && r.full !== r.tr ? '<span class="muted small"> · ' + esc(r.full) + "</span>" : "") + (r.note ? '<div class="muted small">' + esc(r.note) + "</div>" : "") + "</div></div>").join("") + "</div></div>";
}
function latCard(D, qid) {
  const [t, key] = [qid.slice(0, 1), qid.slice(2)];
  if (t === "w") {
    const i = D.byL[key]; if (i == null) return null;
    const w = D.w[i];
    return [D.catName[w.c] || "Kelime", "<b>" + esc(w.l) + '</b><div class="muted small" style="margin-top:8px">' + esc(w.d) + "</div>", esc(w.tr) + (w.n ? '<div class="muted small" style="margin-top:6px">' + esc(w.n) + "</div>" : "")];
  }
  const i = D.exBy[key]; if (i == null) return null;
  const e = D.ex[i];
  return [e[2], "<b>" + esc(e[0]) + "</b>", esc(e[1]) + '<div class="small" style="margin-top:10px;text-align:left">' + latDecodeHTML(D, e[0], { title: false }) + "</div>"];
}
function srsMarkWrong(key) {
  const S2 = srsLoad(), e = S2[key];
  S2[key] = { b: 0, due: addDays(today(), 1), w: (e ? e.w : 0) + 1, t: Date.now(), u: Date.now() };
  srsSave(S2); updateBadge();
}
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
function latQuestion(D, mode) {
  const mk = (stem, right, wrong, exp, key, sub) => {
    const o = shuf([right].concat(wrong.slice(0, 4)));
    return { stem, sub, o, a: o.indexOf(right), exp, key };
  };
  if (mode === "lt" || mode === "tl") {
    const i = Math.floor(Math.random() * D.ex.length), me = new Set(D.ex[i][0].split(" "));
    const near = D.ex.map((e, j) => [j, e[0].split(" ").filter(x => me.has(x)).length + (e[2] === D.ex[i][2] ? 0.6 : 0) + Math.random() * 0.5])
      .filter(([j]) => j !== i && D.ex[j][1] !== D.ex[i][1] && D.ex[j][0] !== D.ex[i][0]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const plain = t => t.replace(/\s*\([^)]*\)/g, "");
    const seen = new Set([plain(D.ex[i][1])]), pick = [];
    near.forEach(j => { const v = mode === "lt" ? plain(D.ex[j][1]) : D.ex[j][0]; if (!seen.has(v) && pick.length < 4) { seen.add(v); pick.push(v); } });
    const e = D.ex[i];
    return mode === "lt" ? mk("<i>" + esc(e[0]) + "</i>", plain(e[1]), pick, latDecodeHTML(D, e[0], { title: false }), "t:" + e[0], "Bu terim ne demek?")
      : mk(esc(e[1]), e[0], pick, latDecodeHTML(D, e[0]), "t:" + e[0], "Latincesi hangisi?");
  }
  if (mode === "kel") {
    // aynı anlama gelen ya da çok yakın kelimeler aynı soruda şık olmasın
    const SYN = [["fibularis", "peroneus"], ["pectoralis", "thoracicus", "pectus", "thorax"], ["frontalis", "coronalis"], ["ventralis", "anterior"], ["dorsalis", "posterior", "dorsum"],
      ["cranialis", "superior"], ["caudalis", "inferior"], ["internus", "medialis"], ["externus", "lateralis"], ["magnus", "major", "maximus"], ["minor", "minimus"],
      ["vastus", "latus", "latissimus"], ["teres", "rotundus"], ["medius", "medianus", "intermedius"], ["cavus", "cavitas", "cavum"], ["os", "ossa"], ["cervix", "collum", "cervicalis"],
      ["venter", "abdomen", "abdominalis"], ["calx", "calcaneus", "malleolus"], ["tempus", "temporalis"], ["spina", "spinosus", "columna", "vertebra"], ["coxa", "gluteus"]];
    const syn = l => new Set([].concat(...SYN.filter(g => g.includes(l))));
    // "zigomatik", "deltoid" gibi Latinceden gelen ad soruyu ele verir: parantezin içi ya da dışından Latinceye benzemeyeni seç
    const mean = w => {
      const t = w.tr.replace(/:.*$/, "").trim(), m = t.match(/^(.*?)\s*\((.*)\)\s*$/), parts = m ? [m[1], m[2]] : [t];
      const like = x => fold(x).replace(/[^a-z]/g, "").slice(0, 4) === fold(w.l).replace(/[^a-z]/g, "").slice(0, 4);
      return (parts.find(x => !like(x)) || parts[0]).replace(/[;,].*$/, "").trim();
    };
    for (let k = 0; k < 20; k++) {
      const w = rnd(D.w), bad = syn(w.l), same = shuf(D.w.filter(x => x !== w && x.c === w.c)), other = shuf(D.w.filter(x => x !== w && x.c !== w.c && x.k === w.k));
      const right = mean(w), used = new Set([right, w.s]), wr = [];
      same.concat(other).forEach(x => { const v = mean(x); if (wr.length < 4 && !used.has(v) && !used.has(x.s) && !bad.has(x.l) && x.tr.split(/[ (;,]/)[0] !== w.tr.split(/[ (;,]/)[0]) { used.add(v); used.add(x.s); wr.push(v); } });
      if (wr.length === 4) return mk("<i>" + esc(w.l) + "</i>", right, wr, "<b>" + esc(w.l) + "</b> (" + esc(w.d) + "): " + esc(w.tr) + (w.n ? " · " + esc(w.n) : ""), "w:" + w.l, "Anlamı hangisi?");
    }
  }
  // dilbilgisi: çoğul / -in hâli
  const nouns = D.w.filter(w => w.k === "n" && w.c !== "hareket");
  for (let k = 0; k < 30; k++) {
    const w = rnd(nouns), ask = rnd(["gs", "np", "gp"]), right = w.f[ask];
    if (ask !== "np" && right === w.l) continue;
    const ns = w.l, gs = w.f.gs;
    const nstem = ns.replace(/(us|um|on|a|is|en|ex|ix|er|or|as|es|u|os|ys)$/, ""), gstem = gs.replace(/(ae|is|i|us|ei)$/, "");
    const END = { gs: ["ae", "i", "is", "us", "ei", "orum"], np: ["ae", "i", "a", "es", "us", "ina", "ia"], gp: ["arum", "orum", "um", "ium", "uum", "is"] }[ask];
    const cand = new Set();
    [nstem, gstem].forEach(st => END.forEach(e => cand.add(st + e)));
    cand.delete(right);
    const wr = shuf(Array.from(cand).filter(x => x.length >= 4 && x[0] === ns[0]));
    if (wr.length < 4) continue;
    const q = { gs: "-in hâli (tekil)", np: "çoğulu", gp: "çoğul -in hâli" }[ask];
    return mk("<i>" + esc(ns) + "</i> (" + esc(w.s) + ")", right, wr,
      "<b>" + esc(ns) + "</b>: tekil -in hâli <b>" + esc(w.f.gs) + "</b> (" + esc(w.tg) + "), çoğul <b>" + esc(w.f.np) + "</b>, çoğul -in hâli <b>" + esc(w.f.gp) + "</b> (" + esc(w.tgp) + ").", "w:" + w.l, "Bu ismin " + q + " hangisi?");
  }
}
const LATMODES = [["lt", "Terimi çöz", "Latince terim → Türkçesi"], ["tl", "Terimi bul", "Türkçe → Latince terim"], ["kel", "Kelimeler", "Latince kelime → anlamı"], ["dil", "Çoğul ve -in hâli", "fossa → fossae, foramen → foramina"]];

/* ---------- terimler sayfası ---------- */
async function viewLexicon(q) {
  if (!S.cat.lex && !S.cat.lat) return notFound();
  setNav("sozluk");
  const OLD = ["dt", "kok", "kk"];
  let tab = q.get("t") || (S.cat.lat ? "coz" : "dt");
  if (tab === "terim") tab = "dt";
  if (!S.cat.lat && !OLD.includes(tab)) tab = "dt";
  main().innerHTML = bar({ title: "Anatomi Latincesi", crumb: "Terim çözücü, kelimeler, kökler" }) + '<div class="page narrow" id="lx"><div class="loading"><div class="spin"></div></div></div>';
  const TABS = [["coz", "Çözücü"], ["kel", "Kelimeler"], ["dil", "Dilbilgisi"], ["alis", "Alıştır"], ["kart", "Kartlar"], ["sl", "Slaytlarda"], ["dt", "Kökler"]].filter(([k]) => S.cat.lat || k === "dt");
  const cur = OLD.includes(tab) ? "dt" : tab;
  const top = TABS.length > 1 ? '<div class="seg scroll">' + TABS.map(([k, l]) => '<a class="' + (cur === k ? "on" : "") + '" href="#/sozluk?t=' + k + '">' + l + "</a>").join("") + "</div>" : "";
  if (OLD.includes(tab)) return viewRoots(q, tab, top);
  const D = await loadLat();
  if (parseHash().parts[0] !== "sozluk") return;
  const box = $("#lx"), NOTE = '<p class="note">Bu bölüm ders kaynaklarından değil; standart anatomi Latincesinden (Terminologia Anatomica) Claude hazırladı. Anatomi slaytları geldikçe slaytlardaki terimler de eklenir.</p>';
  if (tab === "coz") {
    const v0 = q.get("q") || "";
    const groups = [];
    D.ex.forEach(e => { let g = groups.find(x => x[0] === e[2]); if (!g) groups.push(g = [e[2], []]); g[1].push(e); });
    box.innerHTML = top + '<div class="sbox">' + icon("search") + '<input id="lq" type="search" placeholder="Örn. m. flexor digitorum profundus" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(v0) + '"></div><div id="lxo"></div>'
      + '<h2 class="sec">Örnek terimler · ' + D.ex.length + "</h2>"
      + groups.map(([g, es]) => '<details class="card lxgrp"><summary>' + esc(g) + ' <span class="muted">' + es.length + "</span></summary>" + es.map(e => '<a class="lxr lxa" href="#/sozluk?t=coz&q=' + encodeURIComponent(e[0]) + '"><b>' + esc(e[0]) + '</b><span class="muted">' + esc(e[1]) + "</span></a>").join("") + "</details>").join("") + NOTE;
    const inp = $("#lq"), out = $("#lxo");
    const run = () => {
      const v = inp.value.trim();
      replaceHash("#/sozluk?t=coz" + (v ? "&q=" + encodeURIComponent(v) : ""));
      out.innerHTML = v ? latDecodeHTML(D, v) : '<p class="note">Bir terim yaz ya da aşağıdan bir örneğe dokun. Kısaltmalar da olur: m., n., a., v., lig.</p>';
    };
    inp.oninput = run; run();
    if (v0) $("#lxo").scrollIntoView({ block: "nearest" });
    return;
  }
  if (tab === "kel") {
    const st = { q: q.get("q") || "", c: q.get("c") || "" };
    const draw = () => {
      const f = fold(st.q.trim());
      const list = D.w.filter(w => (!st.c || w.c === st.c) && (!f || fold(w.l).includes(f) || fold(w.tr).includes(f) || Object.values(w.k === "n" ? w.f : w.f.m).some(x => fold(x).includes(f))));
      box.innerHTML = top + '<div class="sbox">' + icon("search") + '<input id="lq" type="search" placeholder="Latince ya da Türkçe: fossa, delik, kısa" autocomplete="off" autocapitalize="off" value="' + esc(st.q) + '"></div>'
        + '<div class="chips" style="margin-bottom:12px"><button class="chip' + (st.c ? "" : " on") + '" data-c="">Hepsi</button>' + D.cats.map(([k, l]) => '<button class="chip' + (st.c === k ? " on" : "") + '" data-c="' + k + '">' + esc(l) + "</button>").join("") + "</div>"
        + (list.length ? '<div class="card">' + list.map(w => '<div class="lxr"><div class="lxt"><b>' + esc(w.l) + '</b><span class="muted small">' + esc(w.d) + '</span></div><div class="lxg">' + esc(w.tr) + "</div>" + (w.n ? '<div class="muted small">' + esc(w.n) + "</div>" : "") + "</div>").join("") + "</div>" : '<div class="card empty">Bu aramaya uyan kelime yok.</div>') + NOTE;
      const lq = $("#lq");
      lq.oninput = () => { st.q = lq.value; const pos = lq.selectionStart; draw(); const l2 = $("#lq"); l2.focus(); l2.setSelectionRange(pos, pos); };
      $$(".chip", box).forEach(b => b.onclick = () => { st.c = b.dataset.c; draw(); });
    };
    draw(); return;
  }
  if (tab === "dil") {
    box.innerHTML = top + D.ls.map(([t, h], i) => '<details class="card lxles"' + (i === 0 ? " open" : "") + "><summary>" + esc(t) + '</summary><div class="lxbody">' + h + "</div></details>").join("") + NOTE;
    return;
  }
  if (tab === "sl") {
    const refLink = r => { const it = S.byId[r[0]]; return it ? '<a href="#/d/' + r[0] + "/" + r[1] + "?h=" + r[1] + '">' + esc(it.t) + " · " + (it.k === "slayt" ? "slayt " : "s. ") + r[1] + "</a>" : ""; };
    box.innerHTML = top + (D.sl.length ? '<p class="note">Slaytlarında ve notlarında geçen ' + D.sl.length + ' Latince terim. Terime dokununca çözülür.</p><div class="card">'
      + D.sl.map(s => '<div class="lxr"><div class="lxt"><a href="#/sozluk?t=coz&q=' + encodeURIComponent(s[0]) + '"><b>' + esc(s[0]) + "</b></a>" + (s[1] > 1 ? '<span class="muted small">' + s[1] + " kez</span>" : "") + '</div><div class="lxref">' + s[2].slice(0, 4).map(refLink).join("") + "</div></div>").join("") + "</div>"
      : '<div class="card empty"><b>Henüz yok</b><p>Anatomi ve Histoloji slaytları eklendikçe, slaytlarda geçen Latince terimler burada listelenir; her biri çözülür ve geçtiği slayta bağlanır. Slaytı açtığında da sayfadaki terimleri gösteren bir düğme çıkar.</p></div>');
    return;
  }
  if (tab === "kart") {
    const decks = [["kel", "Bütün kelimeler"]].concat(D.cats.map(([k, l]) => [k, l])).concat([["ter", "Örnek terimler"]]);
    const st = { d: q.get("d") || "kel", i: 0, back: false };
    const deck = () => st.d === "ter" ? D.ex.map(e => "t:" + e[0]) : D.w.filter(w => st.d === "kel" || w.c === st.d).map(w => "w:" + w.l);
    let order = shuf(deck());
    const draw = () => {
      const k = order[st.i % order.length], c = latCard(D, k);
      box.innerHTML = top + '<div class="chips" style="margin-bottom:12px">' + decks.map(([k2, l]) => '<button class="chip' + (st.d === k2 ? " on" : "") + '" data-d="' + k2 + '">' + esc(l) + "</button>").join("") + "</div>"
        + '<div class="qprog"><span>' + (st.i % order.length + 1) + " / " + order.length + '</span><div class="prog"><i style="width:' + Math.round(100 * ((st.i % order.length) + 1) / order.length) + '%;background:var(--accent)"></i></div></div>'
        + '<div class="card flash' + (st.back ? " back" : "") + '" id="fl"><div><div class="side-l">' + esc(c[0]) + '</div><div class="fx" style="margin-top:10px">' + (st.back ? c[2] : c[1]) + "</div>" + (st.back ? "" : '<div class="muted small" style="margin-top:14px">Anlamını görmek için dokun</div>') + "</div></div>"
        + '<div class="qnav">' + (st.back ? '<button class="btn" id="no">Bilemedim</button><button class="btn primary" id="yes">Bildim</button>' : '<button class="btn primary" id="flip">Çevir</button>') + "</div>"
        + '<p class="note">“Bilemedim” dediklerin Tekrar listesine düşer.</p>' + KEYH;
      const nx = () => { st.i++; st.back = false; draw(); };
      $("#fl").onclick = () => { st.back = !st.back; draw(); };
      const fl = $("#flip"); if (fl) fl.onclick = () => { st.back = true; draw(); };
      const y = $("#yes"); if (y) y.onclick = nx;
      const wr = () => { srsMarkWrong("lat|" + k); toast("Tekrar listesine eklendi"); nx(); };
      const n = $("#no"); if (n) n.onclick = wr;
      $("#fl").kk = { flip: () => { st.back = !st.back; draw(); }, yes: nx, no: wr };
      $$(".chip", box).forEach(b => b.onclick = () => { st.d = b.dataset.d; st.i = 0; st.back = false; order = shuf(deck()); draw(); });
    };
    draw(); return;
  }
  // alıştır
  const mode = q.get("m");
  if (!mode) {
    box.innerHTML = top + '<p class="note">10 soruluk kısa turlar, her soru 5 şıklı. Yanlış yaptığın kelime ve terimler Tekrar listesine düşer.</p>'
      + LATMODES.map(([k, l, d]) => '<a class="card tile" href="#/sozluk?t=alis&m=' + k + '" style="margin-bottom:10px"><span class="txt"><b>' + l + '</b><span class="muted small">' + d + "</span></span>" + icon("chev", "chev") + "</a>").join("") + NOTE;
    return;
  }
  const R = { n: 10, i: 0, ok: 0, qs: [] };
  for (let k = 0; k < R.n; k++) { const qq = latQuestion(D, mode); if (qq) R.qs.push(qq); }
  const L5 = ["A", "B", "C", "D", "E"], title = (LATMODES.find(m => m[0] === mode) || [])[1] || "";
  const draw = () => {
    if (R.i >= R.qs.length) {
      box.innerHTML = top + '<div class="card empty"><div style="font:700 26px var(--f-cond);color:var(--ink)">' + R.ok + " / " + R.qs.length + "</div><p>" + esc(title) + '</p><div class="row-btns" style="justify-content:center"><a class="btn primary" href="#/sozluk?t=alis&m=' + mode + "&r=" + Date.now() + '">Yeni tur</a><a class="btn" href="#/sozluk?t=alis">Başka alıştırma</a></div></div>';
      return;
    }
    const qq = R.qs[R.i];
    box.innerHTML = top + '<div class="qprog"><span>' + (R.i + 1) + " / " + R.qs.length + '</span><div class="prog"><i style="width:' + Math.round(100 * R.i / R.qs.length) + '%;background:var(--accent)"></i></div></div>'
      + '<div class="card qcard"><div class="crumb">' + esc(title) + " · " + esc(qq.sub) + '</div><p class="stem lxstem">' + qq.stem + '</p><ul class="opts">'
      + qq.o.map((o, i) => '<li><button class="opt" data-i="' + i + '"><span class="bub">' + L5[i] + "</span><span>" + esc(o) + "</span></button></li>").join("") + '</ul><div id="fbx"></div></div>';
    $$(".opt", box).forEach(b => b.onclick = () => {
      const i = +b.dataset.i, ok = i === qq.a;
      $$(".opt", box).forEach((x, j) => { x.disabled = true; x.classList.add(j === qq.a ? "ok" : j === i ? "bad" : "dim"); });
      if (ok) R.ok++; else srsMarkWrong("lat|" + qq.key);
      PS.set("days", addDayAnswers(Object.assign({}, PS.get("days", {})), 1));
      $("#fbx").innerHTML = '<div class="fb ' + (ok ? "ok" : "bad") + '"><h4>' + (ok ? "Doğru." : "Yanlış. Doğru cevap: " + L5[qq.a]) + '</h4><div class="lxfb">' + qq.exp + '</div></div><div class="qnav"><button class="btn primary" id="nx">Devam →</button></div>';
      $("#nx").onclick = () => { R.i++; draw(); window.scrollTo(0, 0); const m = main(); if (m) m.scrollTop = 0; };
    });
  };
  draw();
}
function latSheet(title, html) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = '<div class="sheet" role="dialog" aria-label="' + esc(title) + '"><div class="sheet-h"><b>' + esc(title) + '</b><button class="ibtn" data-x title="Kapat">' + icon("close") + '</button></div><div class="sheet-b">' + html + '<p class="note">Terime dokunup ayrıntısını Anatomi Latincesi › Çözücü\'de görebilirsin.</p></div></div>';
  let tok = null;
  const close = fromPop => { if (!bg.isConnected) return; bg.remove(); if (!fromPop) ovDone(tok); };
  bg.onclick = e => { if (e.target === bg || e.target.closest("[data-x]")) close(false); };
  document.body.appendChild(bg);
  tok = ovOpen(() => close(true));
  S.cleanup.push(() => bg.remove());
}
// Yalnız yerel denetimde (tools/check_site.sh, 127.0.0.1) testlerin erişebilmesi için
if (location.hostname === "127.0.0.1") window.__ml = { loadLat: () => loadLat(), latQuestion: (D, m) => latQuestion(D, m), latDecodeHTML: (D, t) => latDecodeHTML(D, t), latSheet: (t, h) => latSheet(t, h), srs: () => srsLoad(), prune: () => pruneCache(), mergeP: (a, b) => mergeP(a, b), nav: () => S.nav };
async function latPageTerms(itId, page) {
  const D = await loadLat(), pg = (D.pg[itId] || {})[String(page)] || [];
  return { D, terms: pg.map(i => D.sl[i][0]) };
}

async function viewRoots(q, tab, top) {
  if (!S.cat.lex) { $("#lx").innerHTML = top + '<div class="card empty">Kök sözlüğü henüz yok.</div>'; return; }
  const L = await loadLex();
  if (parseHash().parts[0] !== "sozluk") return;
  const st = { q: q.get("q") || "", n: 60 };
  const seg = t => t[1].filter(p => p[1] != null).map(p => '<span class="mp mp-' + L.roots[p[1]][0] + '" title="' + esc(L.roots[p[1]][2]) + '">' + esc(p[0]) + "</span>").join("");
  const gloss = t => t[1].filter(p => p[1] != null).map(p => esc(L.roots[p[1]][2].split(/[;(]/)[0].trim())).join(" + ");
  const refLink = r => { const it = S.byId[r[0]]; return it ? '<a href="#/d/' + r[0] + "/" + r[1] + "?h=" + r[1] + '">' + esc(it.t) + " · " + (it.k === "slayt" ? "slayt " : "s. ") + r[1] + "</a>" : ""; };
  const draw = () => {
    const f = fold(st.q.trim());
    const tabs = top + '<div class="seg sub">' + [["dt", "Ders terimleri"], ["kok", "Kökler"], ["kk", "Kök kartları"]].map(([k, l]) => '<a class="' + (tab === k ? "on" : "") + '" href="#/sozluk?t=' + k + '">' + l + "</a>").join("") + "</div>";
    let body = "";
    if (tab === "dt") {
      const list = L.terms.filter(t => !f || fold(t[0]).includes(f) || t[1].some(p => p[1] != null && fold(L.roots[p[1]][2]).includes(f)));
      body = '<p class="note">Biyokimya, Tıbbi Biyoloji gibi derslerin slaytlarında geçen ' + L.terms.length + ' terim, köklerine ayrılmış hâlde: <span class="mp mp-on">ön ek</span> <span class="mp mp-kok">kök</span> <span class="mp mp-son">son ek</span>. Ayrıştırma otomatik; nadiren yanlış olabilir.</p>'
        + (list.length ? '<div class="card">' + list.slice(0, st.n).map(t => '<div class="lxr"><div class="lxt"><b>' + esc(t[0]) + '</b><span class="lxs">' + seg(t) + '</span></div><div class="lxg">' + gloss(t) + '</div><div class="lxref">' + t[3].slice(0, 3).map(refLink).join("") + (t[2] > 1 ? '<span class="muted">' + t[2] + " kez geçiyor</span>" : "") + "</div></div>").join("") + "</div>"
          + (list.length > st.n ? '<div class="row-btns" style="justify-content:center;margin-top:12px"><button class="btn" id="more">Daha fazla (' + (list.length - st.n) + ")</button></div>" : "")
          : '<div class="card empty">Bu aramaya uyan terim yok.</div>');
    } else if (tab === "kok") {
      const groups = ["on", "kok", "son"].map(tp => {
        const rows = L.roots.map((r, i) => [r, i]).filter(([r, i]) => r[0] === tp && (!f || fold(r[1]).includes(f) || fold(r[2]).includes(f) || L.ex[i].some(ti => fold(L.terms[ti][0]).includes(f))))
          .sort((a, b) => L.ex[b[1]].length - L.ex[a[1]].length || a[0][1].localeCompare(b[0][1], "tr"));
        return rows.length ? '<h2 class="sec">' + { on: "Ön ekler", kok: "Kökler", son: "Son ekler" }[tp] + " · " + rows.length + '</h2><div class="card">' + rows.map(([r, i]) => '<div class="lxr"><div class="lxt"><b class="mp mp-' + r[0] + '">' + esc(r[1]) + "</b><span>" + esc(r[2]) + '</span></div><div class="lxg muted">' + esc(r[3]) + "</div>"
          + (L.ex[i].length ? '<div class="lxref">' + L.ex[i].slice(0, 4).map(ti => '<a href="#/sozluk?t=dt&q=' + encodeURIComponent(L.terms[ti][0]) + '">' + esc(L.terms[ti][0]) + "</a>").join("") + "</div>" : "") + "</div>").join("") + "</div>" : "";
      }).join("");
      body = groups || '<div class="card empty">Bu aramaya uyan kök yok.</div>';
    } else {
      const used = L.roots.map((r, i) => i).filter(i => L.ex[i].length).sort((a, b) => L.ex[b].length - L.ex[a].length);
      const s2 = st.k || (st.k = { order: used, i: 0, back: false });
      const ri = s2.order[s2.i % s2.order.length], c = L.cards[ri];
      body = '<div class="qprog"><span>' + (s2.i % s2.order.length + 1) + " / " + s2.order.length + '</span><div class="prog"><i style="width:' + Math.round(100 * ((s2.i % s2.order.length) + 1) / s2.order.length) + '%;background:var(--accent)"></i></div><button class="ibtn" id="shf" title="Karıştır">' + icon("shuffle") + "</button></div>"
        + '<div class="card flash' + (s2.back ? " back" : "") + '" id="fl"><div><div class="side-l">' + esc(c[0]) + (s2.back ? " · anlamı" : "") + '</div><div class="fx" style="margin-top:10px">' + (s2.back ? c[2] : c[1]) + "</div>" + (s2.back ? "" : '<div class="muted small" style="margin-top:14px">Anlamını görmek için dokun</div>') + "</div></div>"
        + '<div class="qnav">' + (s2.back ? '<button class="btn" id="no">Bilemedim</button><button class="btn primary" id="yes">Bildim</button>' : '<button class="btn primary" id="flip">Çevir</button>') + "</div>"
        + '<p class="note">Slaytlarında en sık geçen kökler önce gelir. “Bilemedim” dediklerin Tekrar listesine düşer.</p>' + KEYH;
    }
    $("#lx").innerHTML = (tab !== "kk" ? '<div class="sbox">' + icon("search") + '<input id="lq" type="search" placeholder="Terim, kök ya da anlam: hepat, kan, emi" autocomplete="off" value="' + esc(st.q) + '"></div>' : "") + tabs + body;
    const lq = $("#lq");
    if (lq) lq.oninput = () => { st.q = lq.value; st.n = 60; const pos = lq.selectionStart; draw(); const l2 = $("#lq"); l2.focus(); l2.setSelectionRange(pos, pos); };
    const mb = $("#more"); if (mb) mb.onclick = () => { st.n += 120; draw(); };
    if (tab === "kk") {
      const s2 = st.k, nx = () => { s2.i++; s2.back = false; draw(); };
      $("#fl").onclick = () => { s2.back = !s2.back; draw(); };
      const fl = $("#flip"); if (fl) fl.onclick = () => { s2.back = true; draw(); };
      const y = $("#yes"); if (y) y.onclick = nx;
      const wr = () => {
        const S2 = srsLoad(), key = "lex|" + s2.order[s2.i % s2.order.length], e = S2[key];
        S2[key] = { b: 0, due: addDays(today(), 1), w: (e ? e.w : 0) + 1, t: Date.now(), u: Date.now() }; srsSave(S2); updateBadge();
        toast("Tekrar listesine eklendi"); nx();
      };
      const n = $("#no"); if (n) n.onclick = wr;
      $("#fl").kk = { flip: () => { s2.back = !s2.back; draw(); }, yes: nx, no: wr };
      $("#shf").onclick = () => { s2.order = s2.order.slice().sort(() => Math.random() - .5); s2.i = 0; s2.back = false; draw(); };
    }
  };
  draw();
}

/* ---------- search ---------- */
async function loadIndex() {
  if (S.index) return S.index;
  const raw = await fetchJSON("d/s", S.cat.v);
  const ws = t => String(t).replace(/\s+/g, " ");
  const pages = [];
  Object.entries(raw.d).forEach(([id, arr]) => { if (S.byId[id]) arr.forEach((t, i) => { if (t) { const tt = ws(t); pages.push({ id, p: i + 1, t: tt, f: fold(tt) }); } }); });
  const qs = raw.q.filter(x => S.byId[x[0]]).map(([id, qid, t]) => { const tt = ws(t); return { id, qid, t: tt, f: fold(tt) }; });
  return (S.index = { pages, qs });
}
// "sodyum pompası" → yalnız yan yana geçenler (ekler serbest); tırnaksız kelimeler sayfanın herhangi bir yerinde olabilir
const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function parseQuery(qv) {
  const phrases = [], rest = [];
  const re = /"([^"]*)("|$)/g;
  let last = 0, m;
  while ((m = re.exec(qv))) { rest.push(qv.slice(last, m.index)); const w = fold(m[1]).split(/[\s\-–]+/).filter(Boolean); if (w.length) phrases.push(w); last = re.lastIndex; if (!m[2]) break; }
  rest.push(qv.slice(last));
  const terms = fold(rest.join(" ")).split(/[\s"]+/).filter(x => x.length >= 2 || /[α-ωΑ-Ω]/.test(x));   // tek harf yalnız Yunan harfiyse (ω, σ, τ)
  const P = phrases.filter(w => w.join("").length >= 2).map(w => new RegExp("(^|[^a-z0-9])(" + w.map(reEsc).join("[ \\-–]+") + ")", "g"));
  // tırnaksız iki-üç kelime yan yana geçiyorsa o sayfa öne çıksın
  const adj = !P.length && terms.length > 1 ? new RegExp("(^|[^a-z0-9])(" + terms.map(reEsc).join("[a-z0-9]*[ \\-–]+") + ")", "g") : null;
  return { P, terms, adj, ok: P.length || terms.length };
}
function countRe(re, f) { re.lastIndex = 0; let n = 0; while (re.exec(f)) { n++; if (n > 50) break; } return n; }
function scoreQ(Q, f) {
  let n = 0;
  for (const re of Q.P) { const c = countRe(re, f); if (!c) return -1; n += 3 * c; }
  for (const t of Q.terms) { const c = f.split(t).length - 1; if (!c) return -1; n += c; }
  if (Q.adj) n += 5 * countRe(Q.adj, f);
  return n;
}
function snippet(o, Q) {
  const spans = [];
  Q.P.concat(Q.adj ? [Q.adj] : []).forEach(re => { re.lastIndex = 0; let m; while ((m = re.exec(o.f))) { const x = m.index + m[1].length; spans.push([x, x + m[2].length]); if (spans.length > 40) break; } });
  Q.terms.forEach(t => { let j = o.f.indexOf(t); while (j >= 0) { spans.push([j, j + t.length]); j = o.f.indexOf(t, j + t.length); } });
  spans.sort((x, y) => x[0] - y[0]);
  const i = spans.length ? spans[0][0] : 0;
  const a = Math.max(0, i - 70), b = Math.min(o.t.length, i + 170);
  let out = (a ? "…" : ""), k = a;
  spans.forEach(([x, y]) => { if (x < k || y > b) return; out += esc(o.t.slice(k, x)) + "<mark>" + esc(o.t.slice(x, y)) + "</mark>"; k = y; });
  return out + esc(o.t.slice(k, b)) + (b < o.t.length ? "…" : "");
}
// Türkçe ek: "kültürünün", "dondurulması" gibi ekli kelime sonuç vermezse ilk 5 harfiyle (köküyle) de aranır
function stemQ(Q) {
  const T = Q.terms.map(t => t.length > 5 ? t.slice(0, 5) : t);
  return T.some((x, i) => x !== Q.terms[i]) ? Object.assign({}, Q, { terms: T, adj: null }) : null;
}
function searchHits(I, qv, keep) {
  const Q = parseQuery(qv);
  if (!Q.ok) return { Q, docs: [], qs: [], np: 0 };
  const run = (QQ, list) => { const out = []; list.forEach(o => { if (keep && !keep(o)) return; const sc = scoreQ(QQ, o.f); if (sc > 0) out.push([sc, o, QQ === Q ? 0 : 1]); }); return out; };
  const ph = run(Q, I.pages), qh = run(Q, I.qs), Q2 = stemQ(Q);
  const add = (L, list) => { if (L.length >= 3 || !Q2) return; const seen = new Set(L.map(x => x[1])); run(Q2, list).forEach(x => { if (!seen.has(x[1])) L.push([x[0] / 10, x[1], 1]); }); };
  add(ph, I.pages); add(qh, I.qs);
  ph.sort((a, b) => b[0] - a[0]); qh.sort((a, b) => b[0] - a[0]);
  const D = new Map();                              // sayfalar belgeye göre toplanır: bir deste bir satır
  ph.forEach(([sc, o, st]) => { if (!D.has(o.id)) D.set(o.id, { id: o.id, sc, pages: [], o, st }); D.get(o.id).pages.push(o.p); });
  return { Q, Q2, docs: Array.from(D.values()).sort((a, b) => b.sc - a.sc), qs: qh, np: ph.length };
}
function docHitsHTML(H, max) {
  return '<div class="card list">' + H.docs.slice(0, max || 30).map(d => {
    const it = S.byId[d.id], Q = d.st ? H.Q2 : H.Q, top = d.pages.slice(0, 8), more = d.pages.length - top.length;
    return '<div class="hit dhit"><a class="h" href="#/d/' + d.id + "/" + d.o.p + "?h=" + top.join(",") + '"><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(it.t) + '<span class="pg-n">' + d.pages.length + (it.k === "slayt" ? " slayt" : " sayfa") + "</span></a>"
      + '<a class="s" href="#/d/' + d.id + "/" + d.o.p + "?h=" + d.o.p + '">' + snippet(d.o, Q) + "</a>"
      + (d.pages.length > 1 ? '<div class="pchips">' + top.slice().sort((a, b) => a - b).map(p => '<a class="pchip" href="#/d/' + d.id + "/" + p + "?h=" + p + '">' + p + "</a>").join("") + (more > 0 ? '<span class="muted small">+' + more + "</span>" : "") + "</div>" : "")
      + "</div>";
  }).join("") + "</div>";
}
function viewSearch(q0) {
  setNav("ara");
  main().innerHTML = bar({ title: "Ara", crumb: "Slaytlar, notlar, sorular ve kartlar" }) + '<div class="page narrow">'
    + '<div class="sbox">' + icon("search") + '<input id="sq" type="search" placeholder="Örn. Henderson, peptid bağı, &quot;sodyum pompası&quot;" autocomplete="off" value="' + esc(q0) + '"></div><div id="sr"></div></div>';
  const inp = $("#sq"), out = $("#sr");
  let tm = 0;
  const run = async () => {
    const qv = inp.value.trim();
    replaceHash("#/ara" + (qv ? "?q=" + encodeURIComponent(qv) : ""));
    if (!parseQuery(qv).ok) { out.innerHTML = '<p class="note">En az iki harf yaz. Türkçe karakterler fark etmez: “ozellik” de “özellik”i bulur; ekli kelime sonuç vermezse kökü de aranır. Tırnak içine yazdığın kelimeler yalnız yan yana geçtiği yerlerde aranır: <b>"sodyum pompası"</b>.</p>'; return; }
    if (!S.index) out.innerHTML = '<div class="loading"><div><div class="spin"></div>Arama dizini hazırlanıyor…</div></div>';
    const I = await loadIndex();
    if (inp.value.trim() !== qv) return;
    const H = searchHits(I, qv);
    const qr = H.qs.slice(0, 40).map(([, o, st]) => { const it = S.byId[o.id]; return '<div class="hit" data-qi="' + esc(o.id) + '" data-qq="' + esc(o.qid) + '"><div class="h"><i class="cdot" style="background:' + ccol(it.c) + '"></i>' + esc(ct(it.c, it.t)) + '</div><div class="s">' + snippet(o, st ? H.Q2 : H.Q) + "</div></div>"; }).join("");
    out.innerHTML = (H.docs.length ? '<h2 class="sec">Slayt ve notlar · ' + H.docs.length + " belge, " + H.np + " sayfa</h2>" + docHitsHTML(H, 30) : "")
      + (qr ? '<h2 class="sec">Sorular ve kartlar · ' + H.qs.length + '</h2><div class="card list">' + qr + "</div>" : "")
      + (!H.docs.length && !qr ? '<div class="card empty">“' + esc(qv.replace(/"/g, "")) + "” için sonuç yok." + (H.Q.P.length ? " Tırnağı kaldırırsan kelimeler ayrı ayrı da aranır." : "") + "</div>" : "");
  };
  inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(run, 220); });
  out.addEventListener("click", async e => {
    const h = e.target.closest("[data-qi]");
    if (!h) return;
    const it = S.byId[h.dataset.qi], blob = await loadTest(it);
    if (it.k === "kart") { const c0 = blob.cards[+h.dataset.qq], c = Array.isArray(c0) ? c0 : [c0.t, c0.f, c0.b]; sheet('<p class="muted small">' + esc(it.c) + " · " + esc(c[0]) + '</p><h3 style="font-family:var(--f-ui);font-size:18px">' + c[1] + '</h3><div class="fb ok"><p>' + c[2] + '</p></div><div class="row-btns" style="margin-top:14px"><a class="btn" href="#/c/' + it.id + '" data-close>Kartlara git</a><button class="btn" data-close>Kapat</button></div>'); return; }
    const qq = blob.data.find(x => x.id === h.dataset.qq), L = ["A", "B", "C", "D", "E"];
    const sh = sheet('<p class="muted small">' + esc(ct(it.c, it.t)) + " · " + esc(qq.t) + '</p><div class="qcard" style="padding:0">' + qHTML(qq) + '<ul class="opts">' + qq.o.map((o, i) => '<li><div class="opt' + (i === qq.a ? " ok" : " dim") + '"><span class="bub">' + L[i] + "</span><span>" + o + "</span></div></li>").join("")
      + '</ul><div class="fb"><p>' + exE(qq.e, null, true) + '</p><div class="src">Kaynak: ' + esc(qq.s) + "</div></div>" + slideBtn(blob, qq.id) + '</div><div class="row-btns" style="margin-top:14px"><a class="btn" href="#/t/' + it.id + '" data-close>Teste git</a><button class="btn" data-close>Kapat</button><button class="ml-rep" id="srq">⚑ Hata bildir</button></div>');
    $("#srq", sh).onclick = () => { sh.close(); reportSheet({ tid: it.id, qid: qq.id, t: it.t, c: it.c, no: blob.data.findIndex(x => x.id === qq.id) + 1, q: strip(qq.q) }); };
  });
  run();
  if (innerWidth >= 900 || !q0) inp.focus();
}

/* ---------- Saat: kronometre ve çalışma turu ----------
   Süre zaman damgasından hesaplanır (uygulama arka plana geçse de doğru kalır); çalışma süresi derse göre tm'ye yazılır.
   Ekran açık kalır (Saat ekranındayken), aşama değişince telefon titrer; ses yok (kütüphane). */
const TECH = {
  sw: { l: "Kronometre", d: "Başlat, dilediğin kadar çalış, bitir." },
  p25: { l: "Pomodoro 25/5", d: "25 dk çalışma, 5 dk mola; her 4 turda 15 dk uzun mola.", w: 25, b: 5, lb: 15 },
  p50: { l: "50/10", d: "50 dk çalışma, 10 dk mola.", w: 50, b: 10 },
  flow: { l: "Serbest", d: "Odağın dağılana kadar çalış, “Mola”ya dokun: çalıştığın sürenin beşte biri kadar mola." },
};
const clkGet = () => LS.get("ml.clk", null) || { tech: "p25", course: "", run: false, phase: "idle", acc: 0, t0: 0, len: 0, cyc: 0, fl: 0 };
const clkSet = c => LS.set("ml.clk", c);
const clkEl = c => c.acc + (c.run ? (Date.now() - c.t0) / 1000 : 0);
const fmtClock = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + pad(m) : pad(m)) + ":" + pad(x); };
let wakeL = null;
async function wake(on) {
  try {
    if (on && !wakeL && "wakeLock" in navigator && document.visibilityState === "visible") { wakeL = await navigator.wakeLock.request("screen"); wakeL.addEventListener("release", () => { wakeL = null; }); }
    if (!on && wakeL) { const w = wakeL; wakeL = null; await w.release(); }
  } catch (e) { wakeL = null; }
}
const buzz = () => { try { navigator.vibrate && navigator.vibrate([280, 140, 280]); } catch (e) {} };
// Saat açık unutulursa: son dokunuştan 45 dk sonrası kendiliğinden sayılmaz; dönünce "çalıştın mı?" diye sorulur (clkIdle)
const IDLE_C = 45 * 60e3;
const elAt = (c, ts) => c.acc + (c.run ? Math.max(0, ts - c.t0) / 1000 : 0);
function clkFlush(c) {                           // çalışma süresinin yazılmamış kısmını derse ekle
  if (c.phase !== "work") return;
  const d = Math.floor(Math.min(clkEl(c), elAt(c, LA + IDLE_C)) - (c.fl || 0));
  if (d >= 1) { tmAdd(c.course || "Genel", d); c.fl = (c.fl || 0) + d; }
}
function clkStartPhase(c, phase, len, at) { c.phase = phase; c.len = len; c.acc = 0; c.fl = 0; c.t0 = at || Date.now(); c.run = true; }
// Geri sayımlı aşama bittiyse sonrakine geç (uygulama arka plandaysa kaçırılan geçişler de işlenir)
function clkAdvance(c) {
  let moved = false;
  for (let i = 0; i < 50 && c.run && c.len > 0 && clkEl(c) >= c.len; i++) {
    const T = TECH[c.tech] || TECH.sw, end = c.t0 + (c.len - c.acc) * 1000;
    if (c.phase === "work") {
      const lim = Math.min(c.len, elAt(c, LA + IDLE_C)), d = Math.floor(lim - (c.fl || 0));
      if (d >= 1) tmAdd(c.course || "Genel", d);
      c.pend = (c.pend || 0) + Math.max(0, c.len - Math.max(lim, c.fl || 0));   // dokunulmadan geçen, sayılmayan kısım
      c.cyc = (c.cyc || 0) + 1;
      const lb = T.lb && c.cyc % 4 === 0;
      clkStartPhase(c, "break", (lb ? T.lb : T.b || 5) * 60, end);
    } else {
      if (c.tech === "flow") { clkStartPhase(c, "work", 0, end); }
      else clkStartPhase(c, "work", (T.w || 25) * 60, end);
    }
    moved = true;
  }
  return moved;
}
function clkAction(a) {
  const c = clkGet(), T = TECH[c.tech] || TECH.sw;
  delete c.tp;
  if (a === "start") {
    if (c.phase === "idle") { c.cyc = 0; clkStartPhase(c, "work", T.w ? T.w * 60 : 0); }
    else if (!c.run) { c.t0 = Date.now(); c.run = true; }
  } else if (a === "pause") { if (c.run) { clkFlush(c); c.acc = clkEl(c); c.run = false; } }
  else if (a === "stop") { clkFlush(c); const w = c.phase === "work" ? clkEl(c) : 0; Object.assign(c, { run: false, phase: "idle", acc: 0, t0: 0, len: 0, cyc: 0, fl: 0, pend: 0, pg: 0 }); if (w >= 60) toast("Kaydedildi: " + fmtDur(w) + " · " + (c.course || "Genel")); }
  else if (a === "break" && c.phase === "work") { clkFlush(c); const w = clkEl(c); c.cyc = (c.cyc || 0) + 1; clkStartPhase(c, "break", Math.min(30, Math.max(3, Math.round(w / 60 / 5))) * 60); }
  else if (a === "skip" && c.phase === "break") { clkStartPhase(c, "work", T.w ? T.w * 60 : 0); }
  clkSet(c); clockTick(true);
}
// 2.6.2: testte "Ara ver" Saat'i de duraklatır; "Devam et" yalnız testin duraklattığını (tp) sürdürür, elle duraklatılana dokunmaz
function clkTest(on) {
  const c = clkGet();
  if (on ? !c.run || c.phase === "idle" : !c.tp) return;
  clkAction(on ? "pause" : "start");
  if (on) clkSet(Object.assign(clkGet(), { tp: 1 }));
  toast(on ? "Saat de duraklatıldı" : "Saat devam ediyor");
}
let clkI = 0, clkLast = 0;
function clockTick(force) {
  const c = clkGet();
  if (c.run && clkAdvance(c)) { clkSet(c); buzz(); toast(c.phase === "break" ? "Mola: " + Math.round(c.len / 60) + " dk" : "Çalışma başladı", null, null, 5000); }
  if (c.run && c.phase === "work" && (force || Date.now() - clkLast > 15000)) { clkLast = Date.now(); clkFlush(c); clkSet(c); }
  // Saat ekranının dışındayken sayaç şeridi (her saniye yalnız süre yazısı değişir; dokunma kaybolmasın)
  const onClock = parseHash().parts[0] === "saat", show = c.phase !== "idle" && !onClock;
  let vis = false;
  $$(".clockchip").forEach(ch => {
    if (ch.hidden === show) { ch.hidden = !show; vis = true; }
    if (!show) return;
    const sig = c.phase + (c.run ? 1 : 0) + (c.course || "");
    if (ch.dataset.sig !== sig) {
      ch.dataset.sig = sig;
      ch.innerHTML = '<a href="#/saat">' + icon(c.phase === "break" ? "pause" : "clock") + "<b></b><span>" + (c.phase === "break" ? "Mola" : esc(c.course || "Genel")) + (c.run ? "" : " · duraklatıldı") + "</span><i>Saat ›</i></a>";
    }
    ch.querySelector("b").textContent = fmtClock(c.len ? c.len - clkEl(c) : clkEl(c));
  });
  if (vis) tabH();
  if (onClock) drawClock(c);
  if (c.phase !== "idle" && !clkI) clkI = setInterval(() => clockTick(), 1000);
  if (c.phase === "idle" && clkI) { clearInterval(clkI); clkI = 0; }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { if (P) actNow(); clockTick(true); if (parseHash().parts[0] === "saat" && clkGet().run) wake(true); }
  else trkFlush();
});
// Saat uzun süre dokunulmadan açık kaldıysa: sayılmayan süreyi bir kenara ayır ve sor
function clkIdle(now) {
  const c = clkGet();
  if (c.phase === "idle") return;
  if (now - LA > IDLE_C) {
    if (c.run) clkAdvance(c);
    clkFlush(c);
    if (c.phase === "work") { c.pend = (c.pend || 0) + Math.max(0, clkEl(c) - (c.fl || 0)); c.fl = clkEl(c); }
    if (!c.pg) c.pg = LA;
    if (!((c.pend || 0) >= 60)) { c.pend = 0; c.pg = 0; }
    clkSet(c);
  }
  if ((c.pend || 0) >= 60) idleSheet(c);
}
function idleSheet(c) {
  if ($(".idlesh")) return;
  const pend = c.pend, last = new Date(c.pg || Date.now()), gap = (Date.now() - last) / 1000;
  const bg = sheet('<div class="idlesh"><h3>Saat açık kalmış</h3><p>' + fmtDur(gap) + " boyunca uygulamaya dokunmadın (son dokunuş " + (dayDiff(isoDay(last), today()) ? fdate(isoDay(last)) + " " : "") + last.toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }) + ").</p>"
    + '<p class="muted small">Bunun ' + fmtDur(pend) + "’lik çalışma kısmı henüz sayılmadı (" + esc(c.course || "Genel") + "). Bu sürede çalıştın mı?</p>"
    + '<div class="row-btns"><button class="btn primary" id="idy">Evet, say</button><button class="btn" id="idn">Hayır, Saat’i durdur</button></div></div>');
  const done = yes => {
    const x = clkGet();
    if (yes) { tmAdd(x.course || "Genel", x.pend || 0); toast("Eklendi: " + fmtDur(x.pend || 0)); x.pend = 0; x.pg = 0; clkSet(x); }
    else { x.pend = 0; x.pg = 0; clkSet(x); clkAction("stop"); toast("Saat durduruldu; dokunmadığın süre sayılmadı"); }
    bg.close(); clockTick(true);
  };
  $("#idy", bg).onclick = () => done(true);
  $("#idn", bg).onclick = () => done(false);
}
// Süre düzeltme (Saat ekranında Bugün › Düzelt ya da haftanın bir gününe dokun)
function tmFixSheet(d) {
  const raw = tmRaw(P, d), cur = tmC(P, d), live = d === today() && clkGet().phase !== "idle";
  const L = Array.from(new Set(Array.from(raw.keys()).concat(clockCourses()))).filter(c => raw.has(c) || cur.has(c) || clockCourses().includes(c));
  const bg = sheet("<h3>Süreyi düzelt · " + fdate(d, true) + '</h3><p class="muted small">Derslere o gün gerçekten çalıştığın dakikayı yaz. Diğer cihazlarına da böyle geçer.' + (live ? " Açık olan Saat kaydedince durdurulur." : "") + "</p>"
    + '<div class="tfix">' + L.map(c => '<label class="crow"><i class="cdot" style="background:' + ccol(c) + '"></i><span class="txt"><b>' + esc(c) + '</b></span><input class="realin" type="number" min="0" max="1440" step="1" inputmode="numeric" data-c="' + esc(c) + '" value="' + Math.round((cur.get(c) || 0) / 60) + '"> dk</label>').join("") + "</div>"
    + '<div class="row-btns"><button class="btn primary" id="tfs">Kaydet</button><button class="btn" data-close>Vazgeç</button></div>');
  $("#tfs", bg).onclick = () => {
    if (live) clkAction("stop");
    const R = tmRaw(P, d), m = {};
    $$("input[data-c]", bg).forEach(i => { const v = parseInt(i.value, 10); if (!(v >= 0)) return; const c = i.dataset.c; m[c] = (R.get(c) || 0) - v * 60; });
    const TX = Object.assign({}, PS.get("tx", {})); TX[d] = { at: Date.now(), m }; PS.set("tx", TX);
    bg.close(); toast("Kaydedildi: " + fmtDur(tmTot(P, d)));
    if (parseHash().parts[0] === "saat") viewClock();
  };
}

/* ---------- çalışma süresi kendiliğinden: slayt, not, özet, test ve tekrar açıkken ----------
   İki dokunuş (kaydırma, tıklama, tuş) arası en çok 5 dk sayılır; Saat çalışıyorsa çift sayılmasın diye sayılmaz. */
const GAP_T = 5 * 60e3;
let LA = +LS.get("ml.la", 0) || Date.now(), laSaved = 0;
const TRK = { c: "", t: 0, acc: 0 };
function trkFlush() { const a = Math.floor(TRK.acc); if (a >= 1 && TRK.c) { tmAdd(TRK.c, a); TRK.acc -= a; } }
function trkSet(c) { trkFlush(); TRK.c = c || ""; TRK.t = Date.now(); TRK.acc = 0; TRK.paused = 0; }
function actNow() {
  const now = Date.now();
  if (!P) return;
  clkIdle(now);
  if (TRK.paused) { LA = now; return; }
  if (TRK.c && document.visibilityState === "visible") {
    const c = clkGet();
    if (!(c.run && c.phase !== "idle")) TRK.acc += Math.min(now - TRK.t, GAP_T) / 1000;
    TRK.t = now;
    if (TRK.acc >= 60) trkFlush();
  }
  LA = now;
  if (now - laSaved > 20000) { laSaved = now; LS.set("ml.la", now); }
}
window.addEventListener("pagehide", () => { trkFlush(); if (P) saveProfile(); });
function actListen(doc) { ["pointerdown", "keydown", "wheel", "touchstart"].forEach(e => doc.addEventListener(e, actNow, { passive: true, capture: true })); doc.addEventListener("scroll", actNow, { passive: true, capture: true }); }
function clockCourses() {
  const k = currentKurul(), L = Array.from(new Set(S.cat.items.filter(i => i.g === k.id || SPECIAL[i.g]).map(i => i.c)));
  return L.concat(["Genel"]);
}
function drawClock(c) {
  const big = $("#cbig"); if (!big) return;
  const T = TECH[c.tech] || TECH.sw, el = clkEl(c), cd = c.len > 0;
  big.textContent = fmtClock(cd ? c.len - el : el);
  $("#cph").textContent = c.phase === "idle" ? "Hazır" : c.phase === "break" ? "Mola" + (c.run ? "" : " · duraklatıldı") : "Çalışma" + (c.tech !== "sw" ? " · " + ((c.cyc || 0) + 1) + ". tur" : "") + (c.run ? "" : " · duraklatıldı");
  const bar = $("#cbar"); if (bar) bar.style.width = cd ? Math.min(100, 100 * el / c.len) + "%" : "0%";
  $("#ccard").className = "card clock " + c.phase + (c.run ? " run" : "");
  $("#cbtns").innerHTML = c.phase === "idle" ? '<button class="btn primary big" data-ca="start">' + icon("play") + "Başlat</button>"
    : (c.run ? '<button class="btn big" data-ca="pause">' + icon("pause") + "Duraklat</button>" : '<button class="btn primary big" data-ca="start">' + icon("play") + "Devam</button>")
      + (c.tech === "flow" && c.phase === "work" ? '<button class="btn big" data-ca="break">Mola ver</button>' : "")
      + (c.phase === "break" ? '<button class="btn big" data-ca="skip">Molayı geç</button>' : "")
      + '<button class="btn ghost big" data-ca="stop">' + icon("stop") + "Bitir</button>";
  $$("[data-ca]").forEach(b => b.onclick = () => { clkAction(b.dataset.ca); const c2 = clkGet(); wake(c2.run); });
  $$("[data-tech]").forEach(b => { b.disabled = c.phase !== "idle"; });
  const cs = $("#ccourse"); if (cs) cs.disabled = c.phase !== "idle" && c.run;
  const sm = $("#csum"), k = String(tmTot(P, today())) + JSON.stringify(PS.get("tx", {})[today()] || 0);
  if (sm && sm.dataset.k !== k) { sm.dataset.k = k; sm.innerHTML = clockSum(); }
}
// Bugün ve bu hafta (Saat ekranının altı; süre yazıldıkça yenilenir)
function clockSum() {
  const t = today(), byC = tmC(P, t);
  const wk = []; for (let x = weekStart(t), i = 0; i < 7; i++, x = addDays(x, 1)) wk.push([x, tmTot(P, x)]);
  const max = Math.max(3600, ...wk.map(x => x[1]));
  return '<h2 class="sec sec-a">Bugün · ' + fmtDur(tmTot(P, t)) + '<button type="button" class="lnk" data-tfix="' + t + '">Düzelt</button></h2>' + (byC.size ? '<div class="card">' + Array.from(byC.entries()).sort((a, b) => b[1] - a[1]).map(([k, s]) => '<div class="crow"><i class="cdot" style="background:' + ccol(k) + '"></i><div class="txt"><b>' + esc(k) + '</b></div><span class="n">' + fmtDur(s) + "</span></div>").join("") + "</div>" : '<div class="card empty">Bugün çalışma kaydı yok.</div>')
    + '<h2 class="sec">Bu hafta · ' + fmtDur(wk.reduce((a, x) => a + x[1], 0)) + '</h2><div class="card bars">' + wk.map(([x, s]) => '<div class="bcol" role="button" tabindex="0" data-tfix="' + x + '" title="' + fdate(x) + ": " + fmtDur(s) + '"><span class="bn">' + (s >= 60 ? Math.round(s / 60) : "") + '</span><i style="height:' + Math.round(100 * s / max) + '%"></i><span class="bd">' + ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"][dayDiff(weekStart(t), x)] + "</span></div>").join("") + "</div>";
}
function viewClock() {
  setNav("saat");
  const c = clkGet(), courses = clockCourses();
  if (!c.course || !courses.includes(c.course)) { c.course = courses[0]; clkSet(c); }
  main().innerHTML = bar({ title: "Saat", crumb: "Kronometre ve çalışma turu" }) + '<div class="page narrow">'
    + '<div class="card clock" id="ccard"><div class="chips tchips">' + Object.entries(TECH).map(([k, x]) => '<button class="chip' + (c.tech === k ? " on" : "") + '" data-tech="' + k + '">' + x.l + "</button>").join("") + "</div>"
    + '<p class="muted small tdesc">' + esc((TECH[c.tech] || TECH.sw).d) + "</p>"
    + '<label class="csel"><span>Ders</span><select id="ccourse">' + courses.map(x => "<option" + (x === c.course ? " selected" : "") + ">" + esc(x) + "</option>").join("") + "</select></label>"
    + '<div class="cbig" id="cbig">00:00</div><div class="cph" id="cph"></div><div class="cprog"><i id="cbar"></i></div><div class="row-btns cbtns" id="cbtns"></div>'
    + '<p class="note">Saat ekranı açıkken ekran kararmaz; aşama değişince telefon titrer, ses çıkmaz. Uygulamadan çıksan da süre doğru sayılır.</p></div>'
    + '<div id="csum">' + clockSum() + "</div>"
    + '<p class="note">Sütunlardaki sayılar dakika. ' + STREAK_TXT + '</p><div class="row-btns"><a class="btn" href="#/duello">' + icon("duel") + "Düello</a></div></div>";
  $$("[data-tech]").forEach(b => b.onclick = () => { const x = clkGet(); if (x.phase !== "idle") return; x.tech = b.dataset.tech; clkSet(x); viewClock(); });
  $("#csum").onclick = e => { const b = e.target.closest("[data-tfix]"); if (b) tmFixSheet(b.dataset.tfix); };
  $("#ccourse").onchange = e => { const x = clkGet(); clkFlush(x); x.course = e.target.value; x.fl = Math.floor(clkEl(x)); clkSet(x); };
  clockTick(true);
  if (c.run) wake(true);
  S.cleanup.push(() => wake(false));
}

/* ---------- Düello: senkrondaki diğer profille yan yana (aynı senkron anahtarı) ---------- */
function weekSum(prof, f) { let a = 0; for (let x = weekStart(today()); x <= today(); x = addDays(x, 1)) a += f(prof, x); return a; }
const qOf = (prof, d) => dayN((prof && prof.days) || {}, d), tOf = (prof, d) => tmTot(prof, d);
function duelSyncBtn() {
  const b = $("#dsyn"); if (!b) return;
  b.onclick = async () => {
    b.disabled = true; b.textContent = "Eşitleniyor…";
    await syncNow({ quiet: true });
    if (parseHash().parts[0] !== "duello") return;   // bu arada başka ekrana geçildiyse o ekranı bozma
    viewDuel();
    toast(SY.err ? "Eşitlenemedi: " + SY.err : "Eşitlendi");
  };
}
function viewDuel() {
  setNav("duello");
  const t = today(), O = SY.others || [];
  const head = bar({ title: "Düello", crumb: "Bugün kim ne kadar çalıştı" }) + '<div class="page narrow">';
  if (!syncOn()) { main().innerHTML = head + '<div class="card empty">Düello için senkron gerekli: ikiniz de aynı senkron anahtarını kendi cihazınızda girin, profilleriniz yan yana görünür.<div class="row-btns" style="justify-content:center;margin-top:12px"><a class="btn primary" href="#/ayarlar">Ayarlar</a></div></div></div>'; return; }
  if (!O.length) {
    const wait = !SY.last && !SY.err;
    main().innerHTML = head + '<div class="card empty">' + (SY.last ? "Senkronda başka profil yok. Arkadaşın aynı anahtarla senkronu açınca burada görünür." : SY.err ? "Eşitlenemedi: " + esc(SY.err) : "Senkron bekleniyor…") + '<div class="row-btns" style="justify-content:center;margin-top:12px"><button class="btn" id="dsyn">Eşitle</button></div></div></div>';
    duelSyncBtn();
    // ilk açılışta bir kez eşitle (sonuç ne olursa olsun yeniden denemez; denemek için Eşitle)
    if (wait && !SY.dt) { SY.dt = 1; syncNow({ quiet: true }).then(() => { if (parseHash().parts[0] === "duello") viewDuel(); }); }
    return;
  }
  // ortak hedef: kim en son değiştirdiyse onunki
  const people = [P].concat(O), goal = (people.map(p => p === P ? PS.get("dz", null) : p.dz).filter(x => x && x.goal).sort((a, b) => (b.at || 0) - (a.at || 0))[0] || {}).goal || 500;
  const col = (pr, i) => {
    const tq = qOf(pr, t), tt = tOf(pr, t);
    return '<div class="dcol' + (i === 0 ? " me" : "") + '"><span class="av">' + esc((pr.name || "?").slice(0, 1).toLocaleUpperCase("tr")) + '</span><b>' + esc(i === 0 ? "Sen" : pr.name) + "</b>"
      + '<div class="dv"><span class="dt">' + fmtDur(tt) + '</span><small>çalışma</small></div><div class="dv"><span class="dt">' + tq + '</span><small>soru</small></div>'
      + '<div class="dw muted small">Bu hafta ' + fmtDur(weekSum(pr, tOf)) + " · " + weekSum(pr, qOf) + " soru</div>"
      + '<div class="muted small">' + icon("flame") + streakOf(d => dayActive(pr, d)) + " gün seri</div></div>";
  };
  const lead = people.slice().sort((a, b) => tOf(b, t) - tOf(a, t) || qOf(b, t) - qOf(a, t))[0];
  const tie = people.every(p => tOf(p, t) === tOf(lead, t) && qOf(p, t) === qOf(lead, t));
  const o = O[0], joint = streakOf(d => dayActive(P, d) && dayActive(o, d)), wq = people.reduce((a, p) => a + weekSum(p, qOf), 0);
  main().innerHTML = head
    + '<div class="card duel"><div class="dlead">' + (tie ? "Bugün berabersiniz" : (lead === P ? "Bugün öndesin" : "Bugün " + esc(lead.name) + " önde")) + "</div>"
    + '<div class="dcols">' + people.map(col).join("") + "</div></div>"
    + '<h2 class="sec">Ortak</h2><div class="card set"><div class="row"><div class="txt"><b>' + icon("flame") + " Ortak seri · " + joint + " gün</b><span>İkiniz de çalıştığınız her gün 1 artar; haftada 1 gün ara serbest.</span></div></div>"
    + '<div class="row"><div class="txt"><b>Haftalık ortak hedef · ' + wq + " / " + goal + ' soru</b><div class="prog" style="margin-top:6px"><i style="width:' + Math.min(100, Math.round(100 * wq / goal)) + '%"></i></div><span>Pazartesi sıfırlanır. İkinizin bu hafta çözdüğü sorular toplanır.</span></div>'
    + '<button class="btn" id="dgoal">Değiştir</button></div></div>'
    + '<p class="note">Süre Saat’ten ve slayt, özet, test başında geçen süreden sayılır; sorular testler ve tekrardan. Son eşitleme ' + (SY.last ? new Date(SY.last).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }) : "–") + '.</p>'
    + '<div class="row-btns"><button class="btn" id="dsyn">' + icon("rep") + 'Eşitle</button><a class="btn" href="#/saat">' + icon("clock") + "Saat</a></div></div>";
  duelSyncBtn();
  $("#dgoal").onclick = () => {
    const bg = sheet('<h3>Haftalık ortak hedef</h3><p class="muted small">İkinizin bir haftada birlikte çözeceği soru sayısı</p><div class="row-btns"><input id="gv" class="realin" type="number" min="10" max="5000" step="10" inputmode="numeric" value="' + goal + '"><button class="btn primary" id="gs">Kaydet</button><button class="btn" data-close>Vazgeç</button></div>');
    $("#gs", bg).onclick = () => { const v = parseInt($("#gv", bg).value, 10); if (!(v >= 10)) return; PS.set("dz", { goal: v, at: Date.now() }); bg.close(); viewDuel(); };
  };
}

/* ---------- settings ---------- */
let installEvt = null;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
/* ---------- 1.9: Dosya ekle (gelen kutusu) ----------
   Seçilen dosya cihazda uygulama anahtarıyla şifrelenir ve depoya d/in/<id> (dosya) + d/in/<id>.j (bilgi) olarak tek commit'le gider.
   Claude bekleyenleri işler (medlock.py inbox): sayfalar, ders/hoca, kartlar, vurgular; sonra gelen kutusundan siler.
   Yazma anahtarı (yalnız MedLock deposuna Contents: Read and write) yalnız bu cihazda durur: ml.ghw. */
const GH_REPO = "Tixdinakar/MedLock", GHW = () => LS.get("ml.ghw", "") || "";
async function ghApi(path, opt) {
  opt = opt || {};
  const r = await fetchT("https://api.github.com/repos/" + GH_REPO + path, { method: opt.method || "GET", cache: "no-store",
    headers: Object.assign({ Authorization: "Bearer " + (opt.tok || GHW()), Accept: "application/vnd.github+json" }, opt.body ? { "Content-Type": "application/json" } : {}),
    body: opt.body ? JSON.stringify(opt.body) : undefined }, opt.ms || 120000);
  if (!r.ok) { const e = new Error(r.status === 401 ? "Anahtar geçersiz ya da süresi dolmuş." : r.status === 403 || r.status === 404 ? "Anahtarın MedLock deposuna yazma izni yok." : "GitHub " + r.status); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
}
async function encBytes(u8) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, KEY, u8)); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return o; }
function b64big(u8) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
// dosyaları ve silinecekleri tek commit'te yazar; dal arada ilerlediyse yeniden dener
async function ghCommit(files, del, msg, prog) {
  const blobs = [];
  for (const f of files) { prog && prog("Yükleniyor · " + f.label); const b = await ghApi("/git/blobs", { method: "POST", body: { content: b64big(f.data), encoding: "base64" }, ms: 600000 }); blobs.push({ path: f.path, mode: "100644", type: "blob", sha: b.sha }); }
  for (let k = 0; k < 4; k++) {
    const ref = await ghApi("/git/ref/heads/main"), head = ref.object.sha, cm = await ghApi("/git/commits/" + head);
    const tree = await ghApi("/git/trees", { method: "POST", body: { base_tree: cm.tree.sha, tree: blobs.concat((del || []).map(p => ({ path: p, mode: "100644", type: "blob", sha: null }))) } });
    const nc = await ghApi("/git/commits", { method: "POST", body: { message: msg, tree: tree.sha, parents: [head] } });
    try { await ghApi("/git/refs/heads/main", { method: "PATCH", body: { sha: nc.sha } }); return nc.sha; }
    catch (e) { if (e.status !== 422 && e.status !== 409) throw e; await new Promise(r => setTimeout(r, 1500 * (k + 1))); }
  }
  throw new Error("Depo o sırada güncelleniyordu; biraz sonra yeniden dene.");
}
async function inboxList() {
  const L = await ghApi("/contents/d/in?ref=main").catch(e => { if (e.status === 404) return []; throw e; });
  const js = L.filter(f => /\.j$/.test(f.name));
  return (await Promise.all(js.map(async f => {
    try { const r = await ghApi("/contents/" + f.path + "?ref=main"); const m = JSON.parse(new TextDecoder().decode(await decrypt(b64d(r.content.replace(/\s/g, "")).buffer))); return Object.assign({ id: f.name.slice(0, -2) }, m); } catch (e) { return null; }
  }))).filter(Boolean).sort((a, b) => b.at - a.at);
}
const INK = { slayt: "Slayt", not: "Not", ozet: "Özet", cikmis: "Çıkmış", diger: "Diğer" };
function uploadSheet(pre) {
  pre = pre || {};
  if (!GHW()) {
    const bg = sheet('<h3>Dosya ekle</h3><p class="muted">Bu cihazdan dosya eklemek için bir kez MedLock deposuna yazma anahtarı girilmeli (Ayarlar › Dosya ekleme).</p><div class="row-btns"><button class="btn primary" id="ugo">Ayarlara git</button><button class="btn ghost" data-close>Kapat</button></div>');
    $("#ugo", bg).onclick = () => { bg.close(); navTo("#/ayarlar"); setTimeout(() => { const x = $("#ghw"); if (x) x.scrollIntoView({ block: "center" }); }, 400); };
    return;
  }
  const ks = S.cat.kurullar.filter(k => k.start <= today()).concat(specialGs().map(kurulById));
  const cur = pre.g || currentKurul().id, cs = g => Array.from(new Set(S.cat.items.filter(i => i.g === g).map(i => i.c))).sort((a, b) => a.localeCompare(b, "tr"));
  const bg = sheet('<h3>Dosya ekle</h3><p class="muted small">Dosya şifrelenip MedLock’a gönderilir; Claude işleyince kütüphanede görünür (sayfalar, kartlar, hoca vurguları). Ekleyen: ' + esc(P.name) + "</p>"
    + '<label class="btn" style="margin:6px 0 10px">' + icon("plus") + '<span id="ufn">Dosya seç (PDF)</span><input type="file" id="uf" accept="application/pdf,.pdf,image/*,.pptx,.docx" hidden></label>'
    + '<div class="ufm"><label>Kurul<select id="ug">' + ks.map(k => '<option value="' + k.id + '"' + (k.id === cur ? " selected" : "") + ">" + esc(k.no ? "Kurul " + k.no : k.name) + "</option>").join("") + '<option value="">Bilmiyorum</option></select></label>'
    + '<label>Ders<input id="uc" list="ucl" value="' + esc(pre.c || "") + '" placeholder="ör. Biyokimya (boş bırakılabilir)"><datalist id="ucl"></datalist></label>'
    + '<label>Tür<select id="uk">' + Object.entries(INK).map(([k, v]) => '<option value="' + k + '">' + v + "</option>").join("") + '</select></label>'
    + '<label>Not (isteğe bağlı)<input id="un" placeholder="ör. hocanın 2. dersi, eksik slayt"></label></div>'
    + '<div class="row-btns"><button class="btn primary" id="uok" disabled>' + icon("check") + "Gönder</button><button class=\"btn ghost\" data-close>Vazgeç</button></div>"
    + '<div id="upl"></div>');
  const fill = () => { $("#ucl", bg).innerHTML = cs($("#ug", bg).value).map(c => '<option value="' + esc(c) + '">').join(""); };
  fill(); $("#ug", bg).onchange = fill;
  let file = null;
  $("#uf", bg).onchange = e => { file = e.target.files[0] || null; $("#ufn", bg).textContent = file ? file.name + " · " + fmtMB(file.size) : "Dosya seç (PDF)"; $("#uok", bg).disabled = !file;
    if (file && /\.pdf$/i.test(file.name)) { const n = file.name.toLowerCase(); if (/özet|ozet/.test(n)) $("#uk", bg).value = "ozet"; else if (/çıkmış|cikmis/.test(n)) $("#uk", bg).value = "cikmis"; else if (/not/.test(n)) $("#uk", bg).value = "not"; } };
  $("#uok", bg).onclick = async () => {
    const b = $("#uok", bg); if (!file) return;
    if (file.size > 95 * 1048576) return toast("Dosya 95 MB'tan büyük; Drive'a koyup Claude'a söyle.");
    b.disabled = true;
    const st = t => { b.innerHTML = esc(t); };
    try {
      st("Şifreleniyor…");
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const meta = { name: file.name, type: file.type, size: file.size, g: $("#ug", bg).value, c: $("#uc", bg).value.trim(), k: $("#uk", bg).value, note: $("#un", bg).value.trim(), by: P.name, at: Date.now() };
      const data = await encBytes(new Uint8Array(await file.arrayBuffer())), mj = await encBytes(new TextEncoder().encode(JSON.stringify(meta)));
      await ghCommit([{ path: "d/in/" + id, data, label: fmtMB(file.size) }, { path: "d/in/" + id + ".j", data: mj, label: "bilgi" }], [], "Gelen kutusu: yeni dosya", st);
      bg.close(); toast("Gönderildi · Claude işleyince kütüphanede görünecek");
    } catch (e) { logErr(e, "upload"); toast(netMsg(String(e.message || e))); b.disabled = false; b.innerHTML = icon("check") + "Gönder"; }
  };
}
function inboxRowsHTML(L) {
  if (!L.length) return '<div class="row"><div class="txt"><span>Bekleyen dosya yok.</span></div></div>';
  return L.map(m => '<div class="row"><div class="txt"><b>' + esc(m.name) + "</b><span>" + esc([m.by, new Date(m.at).toLocaleDateString("tr", { day: "numeric", month: "short" }), m.g ? (kurulById(m.g) || {}).name : "", m.c, INK[m.k]].filter(Boolean).join(" · ")) + " · işlenmeyi bekliyor</span></div>"
    + (m.by === P.name ? '<button class="ibtn" data-ixd="' + esc(m.id) + '" title="Geri al">' + icon("close") + "</button>" : "") + "</div>").join("");
}
async function viewSettings() {
  setNav("ayarlar");
  const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => null) : null;
  const ks = S.cat.kurullar.filter(k => S.cat.items.some(i => i.g === k.id)).concat(specialGs().map(kurulById));
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const syncTxt = !syncOn() ? "Senkron kapalı: ilerleme yalnız bu cihazda." : SY.err ? "Senkron hatası: " + SY.err : SY.last ? "Senkron açık · son eşitleme " + new Date(SY.last).toLocaleTimeString("tr", { hour: "2-digit", minute: "2-digit" }) : "Senkron açık";
  main().innerHTML = bar({ title: "Ayarlar" }) + '<div class="page narrow">'
    + '<h2 class="sec">Profil</h2><div class="card set"><div class="row"><span class="av">' + esc((P.name || "?").slice(0, 1).toLocaleUpperCase("tr")) + '</span><div class="txt"><b>' + esc(P.name) + "</b><span>" + esc(syncTxt) + "</span></div>"
    + (syncOn() ? '<button class="btn" id="syn">Eşitle</button>' : "") + '<button class="btn" id="psw">Değiştir</button></div>'
    + (syncOn() && wUrl() ? '<div class="row"><div class="txt"><b>Ana ekran widget’ı</b><span>Widget serini ve bugünkü çalışmanı bu adresten okur. Adreste şifresiz yalnız birkaç sayı durur (seri, bugünkü soru ve dakika); not, soru ya da şifre yok.</span></div><button class="btn" id="wcp">Adresi kopyala</button></div>' : "")
    + (syncOn() ? '<div class="row"><div class="txt"><b>Senkron anahtarı</b><span>Bu cihazda kayıtlı. Kaldırırsan ilerleme yalnız bu cihazda kalır.</span></div><button class="btn danger" id="stdel">Kaldır</button></div>'
      : '<form class="row" id="stf"><div class="txt"><b>Cihazlar arası senkron</b><span>GitHub anahtarını (yalnız “gist” yetkili) bu cihazda bir kez gir; aynı profil adıyla her cihazda aynı ilerleme.</span>'
        + '<input id="stin" type="password" autocomplete="off" placeholder="ghp_…" class="stin"></div><button class="btn primary">Kaydet</button></form>')
    + "</div>"
    + '<h2 class="sec">Uygulama</h2><div class="card set">'
    + '<div class="row"><img src="icons/64.png" width="40" height="40" style="border-radius:10px" alt=""><div class="txt"><b>' + NAME + " " + VERSION + '</b><span>İçerik ' + fdate(stampIso(S.cat.v), true) + " tarihinde güncellendi · " + S.cat.items.length + " öğe</span></div>"
    + '<button class="btn" id="chk">Denetle</button></div>'
    + '<a class="row" href="#/yenilikler"><div class="txt"><b>Yenilikler</b><span>Sürüm ' + VERSION + " · neler değişti</span></div>" + icon("chev", "chev") + "</a>"
    + (standalone ? "" : '<div class="row"><div class="txt"><b>Ana ekrana yükle</b><span>Uygulama gibi açılır, çevrimdışı da çalışır.</span></div>' + (installEvt ? '<button class="btn primary" id="inst">Yükle</button>' : '<a class="btn" href="#/kurulum">Nasıl?</a>') + "</div>")
    + "</div>"
    + '<h2 class="sec">Çevrimdışı</h2><div class="card set">'
    + ks.map(k => { const its = S.cat.items.filter(i => i.g === k.id && i.k !== "video"); const sz = its.reduce((n, i) => n + (i.sz || 0), 0);
      return '<div class="row"><div class="txt"><b>' + esc(k.no ? "Kurul " + k.no : k.name) + "</b><span>" + its.length + " öğe · yaklaşık " + fmtMB(sz) + '</span></div><button class="btn" data-off="' + k.id + '">' + icon("dl") + "İndir</button></div>"; }).join("")
    + '<div class="row"><div class="txt"><span>' + (est ? "Bu cihazda kullanılan: " + fmtMB(est.usage || 0) + ". " : "") + "Açtığın slaytlar zaten kendiliğinden saklanır; “İndir” bütün kurulu önceden indirir.</span></div></div></div>"
    + '<h2 class="sec">İlerleme</h2><div class="card set">'
    + '<div class="row"><div class="txt"><b>Yedek al</b><span>' + (syncOn() ? "İlerlemen zaten senkronda; yine de dosya olarak saklayabilirsin." : "Senkron kapalıyken ilerleme bu cihazda durur; cihaz değiştirirken yedeği taşı.") + '</span></div><button class="btn" id="bk">İndir</button></div>'
    + '<div class="row"><div class="txt"><b>Yedekten yükle</b><span>Başka cihazdan aldığın yedek dosyasını seç.</span></div><label class="btn">Seç<input type="file" accept="application/json,.json" id="rs" hidden></label></div>'
    + "</div>"
    + '<h2 class="sec">Dosya ekleme</h2><div class="card set" id="ghw">'
    + (GHW() ? '<div class="row"><div class="txt"><b>Dosya ekleme açık</b><span>Kütüphane’de ve ders sayfalarında “Dosya ekle”. Yazma anahtarı bu cihazda kayıtlı.</span></div><button class="btn primary" id="upn">' + icon("plus") + 'Dosya ekle</button><button class="btn danger" id="ghdel">Kaldır</button></div><div id="inbx"><div class="row"><div class="txt"><span>Bekleyenler yükleniyor…</span></div></div></div>'
      : '<form class="row" id="ghf"><div class="txt"><b>Bu cihazdan dosya ekle</b><span>GitHub’da yalnız MedLock deposu için “Contents: Read and write” izinli bir anahtar (fine-grained token) oluşturup bir kez gir. Anahtar yalnız bu cihazda durur.</span>'
        + '<input id="ghin" type="password" autocomplete="off" placeholder="github_pat_…" class="stin"></div><button class="btn primary">Kaydet</button></form>')
    + "</div>"
    + repSection()
    + '<h2 class="sec">Cihaz</h2><div class="card set"><div class="row"><div class="txt"><b>Bu cihazdan çıkış yap</b><span>Anahtar ve indirilen içerik silinir; profiller ve ilerleme kalır.</span></div><button class="btn danger" id="lo">' + icon("out") + "Çıkış</button></div></div>"
    + "</div>";
  $("#chk").onclick = async () => { await checkUpdate(true); };
  bindRepSection();
  const ib = $("#inst"); if (ib) ib.onclick = async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; viewSettings(); };
  bindOff();
  $("#psw").onclick = () => { saveProfile(); LS.del("ml.prof"); location.hash = ""; location.reload(); };
  const stf = $("#stf");
  if (stf) stf.onsubmit = async e => {
    e.preventDefault();
    const tok = $("#stin").value.trim(), btn = stf.querySelector("button");
    if (!tok) return;
    btn.disabled = true; btn.textContent = "Deneniyor…";
    try {
      const r = await fetch("https://api.github.com/gists?per_page=1", { cache: "no-store", headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(r.status === 401 ? "Anahtar geçersiz." : "GitHub " + r.status);
      LS.set("ml.st", tok); SY.gist = null;
      await syncNow({ quiet: true });
      toast(SY.err ? "Kaydedildi ama eşitlenemedi: " + SY.err : "Senkron açıldı");
      shell(); viewSettings();
    } catch (err) { btn.disabled = false; btn.textContent = "Kaydet"; toast(netMsg(String(err.message || err))); }
  };
  const ghf = $("#ghf");
  if (ghf) ghf.onsubmit = async e => {
    e.preventDefault();
    const tok = $("#ghin").value.trim(), btn = ghf.querySelector("button"); if (!tok) return;
    btn.disabled = true; btn.textContent = "Deneniyor…";
    try { const r = await ghApi("", { tok, ms: 20000 }); if (!r.permissions || !r.permissions.push) throw new Error("Anahtarın MedLock deposuna yazma izni yok."); LS.set("ml.ghw", tok); toast("Dosya ekleme açıldı"); viewSettings(); }
    catch (err) { btn.disabled = false; btn.textContent = "Kaydet"; toast(netMsg(String(err.message || err))); }
  };
  const ghd = $("#ghdel"); if (ghd) ghd.onclick = () => { LS.del("ml.ghw"); toast("Dosya ekleme bu cihazda kapatıldı"); viewSettings(); };
  const upn = $("#upn"); if (upn) upn.onclick = () => uploadSheet();
  const ibx = $("#inbx");
  if (ibx) {
    const drawI = () => inboxList().then(L => { if (!ibx.isConnected) return; ibx.innerHTML = inboxRowsHTML(L);
      $$("[data-ixd]", ibx).forEach(b => b.onclick = async () => { b.disabled = true; try { await ghCommit([], ["d/in/" + b.dataset.ixd, "d/in/" + b.dataset.ixd + ".j"], "Gelen kutusu: geri alındı"); toast("Geri alındı"); drawI(); } catch (e) { b.disabled = false; toast(netMsg(String(e.message || e))); } }); })
      .catch(e => { if (ibx.isConnected) ibx.innerHTML = '<div class="row"><div class="txt"><span>Bekleyenler alınamadı: ' + esc(netMsg(String(e.message || e))) + "</span></div></div>"; });
    drawI();
  }
  const sd = $("#stdel"); if (sd) sd.onclick = () => { LS.del("ml.st"); LS.del("ml.gist"); SY.gist = null; viewSettings(); toast("Senkron bu cihazda kapatıldı"); };
  const wc = $("#wcp"); if (wc) wc.onclick = async () => { const u = wUrl(); try { await navigator.clipboard.writeText(u); toast("Kopyalandı · Claude’a yapıştırabilirsin"); } catch (e) { const bg = sheet('<h3>Widget adresi</h3><textarea class="rnote" rows="4" readonly>' + esc(u) + '</textarea><div class="row-btns" style="margin-top:10px"><button class="btn" data-close>Kapat</button></div>'); const ta = $("textarea", bg); ta.focus(); ta.select(); } };
  const sb = $("#syn"); if (sb) sb.onclick = async () => { sb.disabled = true; sb.textContent = "…"; await syncNow({ quiet: true, force: true }); viewSettings(); toast(SY.err ? "Eşitlenemedi: " + SY.err : "Eşitlendi"); };
  $("#bk").onclick = () => {
    saveProfile();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ medlock: 2, at: new Date().toISOString(), profile: P })], { type: "application/json" }));
    a.download = "medlock-" + slug(P.name || "profil") + "-" + today() + ".json"; a.click();
  };
  $("#rs").onchange = async e => {
    try {
      const j = JSON.parse(await e.target.files[0].text());
      if (j.medlock !== 2 || !j.profile) throw 0;
      P = mergeP(P, Object.assign({}, j.profile, { id: P.id, name: P.name }));
      saveProfile(); syncSoon(); toast("Yedek bu profile eklendi"); updateBadge();
    } catch (err) { toast("Bu dosya bir MedLock yedeği değil."); }
  };
  let sure = false;
  $("#lo").onclick = async () => {
    if (!sure) { sure = true; $("#lo").textContent = "Emin misin? Tekrar dokun"; return; }
    LS.del("ml.k");
    try { const ns = await caches.keys(); await Promise.all(ns.map(n => caches.delete(n))); } catch (e) {}
    location.hash = ""; location.reload();
  };
}
function repSection() {
  const reps = openReps(), errs = LS.get("ml.errs", []);
  return '<h2 class="sec" id="hb">Hata bildirimleri</h2><div class="card set">'
    + (reps.length ? reps.map(r => '<div class="row"><div class="txt"><b>' + esc((r.k === "fb" ? "Test yorumu · " : "") + r.c + " · " + r.t + (r.no > 0 ? " · " + r.no + ". soru" : "")) + "</b><span>" + esc(r.k === "fb" ? [r.z].concat(r.s || []).filter(Boolean).join(", ") : reasonLabel(r.r)) + (r.n ? " · " + esc(r.n) : "") + '</span></div><button class="ibtn" data-rdel="' + esc(r.tid + "|" + r.qid) + '" aria-label="Sil">' + icon("close") + "</button></div>").join("")
      : '<div class="row"><div class="txt"><span>Bir sorunun açıklamasındaki “Hata bildir”e dokunduğunda ya da test sonundaki “Test nasıldı?”yı doldurduğunda burada birikir.</span></div></div>')
    + (errs.length ? '<div class="row"><div class="txt"><b>Uygulama hataları · ' + errs.length + "</b><span>" + esc(errs[errs.length - 1].m.slice(0, 90)) + "</span></div></div>" : "")
    + (reps.length || errs.length ? '<div class="row" style="justify-content:flex-end"><button class="btn primary" id="rcopy">' + icon("copy") + 'Kopyala</button><button class="btn" id="rclr">Temizle</button></div>' : "")
    + "</div>" + (reps.length || errs.length ? '<p class="note">“Kopyala”ya dokunup Claude’a yapıştır. Düzeltildikten sonra “Temizle”.</p>' : "");
}
function bindRepSection() {
  $$("[data-rdel]").forEach(b => b.onclick = () => {
    const M = Object.assign({}, PS.get("rep", {})), r = M[b.dataset.rdel];
    if (r) { M[b.dataset.rdel] = Object.assign({}, r, { x: 1, at: Date.now() }); PS.set("rep", M); }
    viewSettings();
  });
  const cp = $("#rcopy");
  if (cp) cp.onclick = async () => {
    const txt = reportText();
    try { await navigator.clipboard.writeText(txt); toast("Kopyalandı · Claude’a yapıştırabilirsin"); }
    catch (e) {
      const bg = sheet('<h3>Hata bildirimleri</h3><p class="muted small">Metni seçip kopyala.</p><textarea class="rnote" rows="12" readonly>' + esc(txt) + '</textarea><div class="row-btns" style="margin-top:10px"><button class="btn" data-close>Kapat</button></div>');
      const ta = $("textarea", bg); ta.focus(); ta.select();
    }
  };
  let sure = false;
  const cl = $("#rclr");
  if (cl) cl.onclick = () => {
    if (!sure) { sure = true; cl.textContent = "Emin misin?"; return; }
    const M = Object.assign({}, PS.get("rep", {}));
    Object.keys(M).forEach(k => { if (!M[k].x) M[k] = Object.assign({}, M[k], { x: 1, at: Date.now() }); });
    PS.set("rep", M); LS.del("ml.errs"); viewSettings(); toast("Temizlendi");
  };
}
// Çevrimdışı: bir kurulun (ya da ortak derslerin) bütün dosyaları cihaz önbelleğine (ml-data-1) iner
function offUrls(g) {
  const urls = [];
  S.cat.items.filter(i => i.g === g && i.k !== "video").forEach(it => {
    if (it.k === "test" || it.k === "kart") urls.push("d/" + it.x + "?v=" + it.v);
    else { urls.push("d/" + it.x + "/t?v=" + it.v); for (let p = 1; p <= it.n; p++) urls.push("d/" + it.x + "/" + p + "?v=" + it.v); }
  });
  urls.push("d/s?v=" + S.cat.v);                         // arama ve Anatomi Latincesi de çevrimdışı çalışsın
  ["lat", "lex"].forEach(k => { if (S.cat[k]) urls.push("d/" + S.cat[k].x + "?v=" + S.cat[k].v); });
  return urls;
}
const offSize = g => S.cat.items.filter(i => i.g === g && i.k !== "video").reduce((n, i) => n + (i.sz || 0), 0);
let OFFK = null;                                          // önbellekteki adresler (bir kez okunur, indirince yenilenir)
async function offKeys(fresh) {
  if (!("caches" in window)) return new Set();
  if (!OFFK || fresh) { try { OFFK = new Set((await (await caches.open("ml-data-1")).keys()).map(r => r.url)); } catch (e) { OFFK = new Set(); } }
  return OFFK;
}
async function offMiss(g) { const K = await offKeys(); return offUrls(g).filter(u => !K.has(new URL(u, location.href).href)).length; }
// data-off düğmeleri: indirildiyse "İndirildi", eksik varsa "Güncelle", hiç yoksa "İndir · boyut"
async function bindOff() {
  const bs = $$("[data-off]"); if (!bs.length) return;
  for (const b of bs) {
    b.onclick = () => offline(b, b.dataset.off);
    if (b.dataset.busy) continue;
    const g = b.dataset.off, miss = await offMiss(g), all = offUrls(g).length;
    b.classList.toggle("done", !miss);
    b.innerHTML = !miss ? icon("check") + "İndirildi" : icon("dl") + (miss < all ? "Güncelle" : "İndir" + (b.dataset.sz ? " · " + fmtMB(offSize(g)) : ""));
  }
}
async function offline(btn, g) {
  const urls = offUrls(g);
  if (btn.dataset.busy) return;
  btn.dataset.busy = 1; btn.disabled = true;
  let done = 0, fail = 0, i = 0;
  const worker = async () => { while (i < urls.length) { const u = urls[i++]; try { const r = await fetch(u); if (!r.ok) fail++; await r.arrayBuffer(); } catch (e) { fail++; } done++; if (done % 10 === 0 || done === urls.length) btn.textContent = Math.round(100 * done / urls.length) + "%"; } };
  await Promise.all(Array.from({ length: 6 }, worker));
  delete btn.dataset.busy; btn.disabled = false;
  await offKeys(true);
  if (btn.isConnected) bindOff();
  toast(fail ? fail + " dosya indirilemedi; bağlantıyı kontrol edip tekrar dene." : (g === "ortak" ? "Ortak dersler" : "Kurul") + " çevrimdışı kullanıma hazır.");
}

/* ---------- install guide (public) ---------- */
function installHTML() {
  return '<div class="card inst"><h3>' + icon("dl") + "Android tablet ve telefon (Chrome)</h3><ol class=\"steps\"><li>Bu sayfayı Chrome’da aç.</li><li>Sağ üstteki <span class=\"key\">⋮</span> menüsüne dokun.</li><li><b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle → Yükle</b>’yi seç.</li></ol></div>"
    + '<div class="card inst"><h3>' + icon("dl") + "iPad ve iPhone (Safari)</h3><ol class=\"steps\"><li>Bu sayfayı Safari’de aç.</li><li>Paylaş düğmesine dokun (kare ve yukarı ok).</li><li><b>Ana Ekrana Ekle</b> → <b>Ekle</b>.</li></ol></div>"
    + '<div class="card inst"><h3>' + icon("dl") + "Bilgisayar (Chrome ya da Edge)</h3><ol class=\"steps\"><li>Adres çubuğunun sağındaki yükle simgesine tıkla.</li><li><b>Yükle</b>’yi seç.</li></ol></div>"
    + '<div class="card inst"><h3>Sonra</h3><ol class="steps"><li>Ana ekrandaki MedLock simgesinden aç.</li><li>Şifreyi bir kez gir; o cihaz hatırlar.</li><li>Yeni içerik ve güncellemeler kendiliğinden gelir, bir şey yapman gerekmez.</li></ol></div>';
}
function viewInstall(inShell) {
  if (inShell && S.cat) {
    setNav("ayarlar");
    main().innerHTML = bar({ title: "Nasıl kurulur", back: "#/ayarlar" }) + '<div class="page narrow" style="display:grid;gap:12px">' + installHTML() + "</div>";
    return;
  }
  app().innerHTML = '<div class="gate" style="place-items:start center"><div style="width:100%;max-width:560px;display:grid;gap:12px;color:var(--ink)"><div style="color:#e9ecf7;display:flex;align-items:center;gap:12px;margin-bottom:6px"><img src="icons/64.png" width="44" height="44" style="border-radius:12px" alt=""><h1 style="margin:0;font:700 26px var(--f-cond)">MedLock nasıl kurulur</h1></div>'
    + installHTML() + '<a class="btn primary" href="#" style="justify-content:center">Girişe dön</a></div></div>';
}

/* ---------- login screen ---------- */
function viewLogin(msg) {
  if (location.hash === "#/kurulum") return viewInstall(false);
  app().innerHTML = '<div class="gate"><div class="gate-card"><img src="icons/192.png" alt=""><h1>' + NAME + '</h1><p>Kişisel ders arşivi</p>'
    + '<form id="lf" autocomplete="on"><input type="text" name="username" value="medlock" autocomplete="username" hidden><input id="pw" type="password" name="password" autocomplete="current-password" placeholder="Şifre" required>'
    + '<button class="btn primary" id="lb">Giriş</button><div class="err" id="le">' + esc(msg || "") + "</div></form>"
    + '<div class="links"><a href="#/kurulum">Ana ekrana nasıl kurulur?</a></div></div></div>';
  $("#pw").focus();
  $("#lf").onsubmit = async e => {
    e.preventDefault();
    const b = $("#lb"); b.disabled = true; b.textContent = "Anahtar hazırlanıyor…"; $("#le").textContent = "";
    let ok = false;
    try { ok = await login($("#pw").value); } catch (err) { $("#le").textContent = "Bağlantı yok. İlk giriş için internet gerekir."; b.disabled = false; b.textContent = "Giriş"; return; }
    if (!ok) { b.disabled = false; b.textContent = "Giriş"; $("#le").textContent = "Şifre yanlış."; $("#pw").select(); return; }
    start();
  };
}

/* ---------- updates ---------- */
const passive = () => { const a = parseHash().parts[0]; return !a || a === "lib" || a === "ayarlar" || a === "kurulum" || a === "cikmis" || a === "yeni" || a === "yenilikler" || (a === "tekrar" && !parseHash().q.get("s")); };
// Kabuk (index, app.js, css, motor) önbellekten açılır; yeni sürüm çıkınca hepsi birlikte yenilenir.
async function updateShell(target) {
  if (!("caches" in window)) return true;
  try {
    const files = ["./", "index.html", "app.js", "app.css", "engine.html", "manifest.webmanifest"];
    const rs = await Promise.all(files.map(f => fetch(f, { cache: "reload" })));
    if (rs.some(r => !r.ok)) return false;
    if (!(await rs[2].clone().text()).includes('const APPV = "' + target + '"')) return false;   // sunucu henüz eski dosyayı veriyor
    const c = await caches.open("ml-shell-1");
    await Promise.all(rs.map((r, i) => c.put(files[i], r)));
    return true;
  } catch (e) { return false; }
}
// Cihazdaki önbellekten eski sürüm blobları silinir (her içerik güncellemesinde arama dizini ve değişen dosyalar
// yeniden indiriliyor; silinmezse aylar içinde yüzlerce MB birikir).
async function pruneCache() {
  if (!("caches" in window) || !S.cat) return;
  try {
    const c = await caches.open("ml-data-1"), keys = await c.keys();
    const want = new Map([["d/c", S.ver.c], ["d/s", S.cat.v]]);
    S.cat.items.forEach(it => { if (it.x) want.set("d/" + it.x, it.v); });
    ["lat", "lex"].forEach(k => { if (S.cat[k]) want.set("d/" + S.cat[k].x, S.cat[k].v); });
    let n = 0;
    for (const req of keys) {
      const u = new URL(req.url), m = u.pathname.match(/\/(d\/[^/]+)(\/[^/]+)?$/);
      if (!m) continue;
      if (want.get(m[1]) !== u.searchParams.get("v")) { await c.delete(req); n++; }
    }
    return n;
  } catch (e) { return 0; }
}
let updBusy = false;
async function checkUpdate(manual) {
  if (updBusy) return;
  updBusy = true;
  try { await checkUpdate2(manual); } finally { updBusy = false; }
}
async function checkUpdate2(manual) {
  let j;
  try { j = await fetchV(manual ? 10000 : 6000); } catch (e) { if (manual) toast("Bağlantı yok."); return; }
  LS.set("ml.v", Object.assign({}, j, { c: S.ver.c }));     // katalog aşağıda gerçekten yüklenince güncellenir
  let changed = false;
  if (j.c !== S.ver.c) {
    const old = new Set(S.cat.items.map(i => i.id));
    try {
      const cat = await fetchJSON("d/c", j.c);
      S.ver = Object.assign({}, S.ver, { c: j.c }); setCatalog(cat); S.index = null; S.tests = {}; S.texts = {}; latP = null; lexP = null; changed = true;
      LS.set("ml.v", j);
      const added = cat.items.filter(i => !old.has(i.id));
      toast(added.length ? "Yeni: " + added.slice(0, 2).map(i => i.t).join(", ") + (added.length > 2 ? " ve " + (added.length - 2) + " öğe daha" : "") : "İçerik güncellendi", null, null, 5000);
      footNote();
      setTimeout(pruneCache, 3000);
      if (passive()) { shell(); route(); }
    } catch (e) {}
  }
  if (APPV && j.app !== APPV) {
    let tried = ""; try { tried = sessionStorage.getItem("ml.updt") || ""; } catch (e) {}
    if (tried === j.app && !manual) return;                  // bu oturumda denendi; döngüye girme
    try { sessionStorage.setItem("ml.updt", j.app); } catch (e) {}
    if (!(await updateShell(j.app))) { if (manual) toast("Yeni sürüm sunucuda henüz hazır değil; birkaç dakika sonra tekrar dene."); return; }
    if (passive()) { try { sessionStorage.setItem("ml.upd", "1"); } catch (e) {} location.reload(); return; }
    toast("Yeni sürüm hazır", "Yenile", () => location.reload());
    return;
  }
  if (manual && !changed) toast("Her şey güncel.");
}

/* ---------- start ---------- */
async function start() {
  try { await loadCatalog(); }
  catch (e) {
    if (e && e.name === "OperationError") { LS.del("ml.k"); KEY = null; return viewLogin("Şifre değişmiş; yeniden giriş yap."); }
    app().innerHTML = '<div class="gate"><div class="gate-card"><img src="icons/192.png" alt=""><h1>' + NAME + "</h1><p>Bağlantı yok ve bu cihazda kayıtlı içerik bulunamadı.</p><button class=\"btn primary\" onclick=\"location.reload()\">Tekrar dene</button></div></div>";
    return;
  }
  if (!PID || !LS.get(PKEY(PID), null)) await viewProfiles(); else useProfile(PID);
  shell();
  if (location.hash === "#/kurulum" && S.cat) location.hash = "#/ayarlar";
  if (history.state && history.state.ov) { ovSkip = 1; history.go(-history.state.ov); }   // yenilemeden kalan katman kaydı
  navDepth();
  actListen(document);
  route();
  setTimeout(actNow, 500);   // açılışta: Saat dokunulmadan açık kaldıysa sor
  // ağ işleri ekranı bekletmez: senkron ve sürüm denetimi arka planda (senkron değişiklik getirirse ekran yenilenir)
  if (syncOn()) syncNow();
  setTimeout(() => checkUpdate(false), 300);
  setTimeout(pruneCache, 8000);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); } catch (e) {}
  try { if (sessionStorage.getItem("ml.upd")) { sessionStorage.removeItem("ml.upd"); toast("Güncellendi"); } } catch (e) {}
  setInterval(() => checkUpdate(false), 15 * 60e3);
  setInterval(() => syncNow(), 5 * 60e3);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { checkUpdate(false); syncNow(); }
    else { saveProfile(); clearTimeout(syncT); syncNow({ quiet: true }); }
  });
  window.addEventListener("pagehide", saveProfile);
}
function viewProfiles() {
  return new Promise(resolve => {
    const list = profilesLocal().slice();
    const draw = note => {
      app().innerHTML = '<div class="gate"><div class="gate-card"><img src="icons/192.png" alt=""><h1>Kim çalışıyor?</h1><p>İlerlemen, tekrar listen ve işaretlerin profiline kaydedilir'
        + (syncOn() ? "; bütün cihazlarında aynı görünür." : ".") + '</p><div class="plist">'
        + list.map(x => '<button class="pbtn" data-id="' + esc(x.id) + '"><span class="av">' + esc((x.name || "?").slice(0, 1).toLocaleUpperCase("tr")) + "</span>" + esc(x.name) + "</button>").join("")
        + '</div><form id="pf" class="pnew"><input id="pn" placeholder="' + (list.length ? "Yeni profil: adın" : "Adın") + '" maxlength="24" autocomplete="off" required><button class="btn primary">' + (list.length ? "Ekle" : "Başla") + "</button></form>"
        + '<div class="err">' + esc(note || "") + "</div></div></div>";
      $$(".pbtn").forEach(b => b.onclick = () => { const x = list.find(y => y.id === b.dataset.id); useProfile(x.id, x.name); resolve(); });
      $("#pf").onsubmit = e => { e.preventDefault(); const name = $("#pn").value.trim(); if (!name) return; useProfile(slug(name) || "p" + Date.now().toString(36), name); resolve(); };
    };
    draw();
    if (syncOn()) remoteAll().then(all => {
      let add = false;
      Object.values(all).forEach(d => { if (d && d.id && !list.some(x => x.id === d.id)) { list.push({ id: d.id, name: d.name }); add = true; } });
      if (add && $("#pf")) draw();
    }).catch(() => { if ($("#pf")) draw("Senkrona ulaşılamadı; bu cihazdaki profiller gösteriliyor."); });
  });
}
window.addEventListener("hashchange", ev => {
  { const m = main(), prev = S.nav, oh = "#" + (String(ev.oldURL || "").split("#")[1] || "/"); if (m && prev) SCRY[prev] = { h: oh, y: m.scrollTop }; }
  if (FSKEEP) {                                                  // tam ekrandan çıkış eski sayfanın kaydına döndü: aynı belgedeysek yerinde kal
    const h = FSKEEP, k = x => String(x).split("?")[0].split("/").slice(0, 3).join("/"); FSKEEP = null;
    if (location.hash !== h && k(location.hash) === k(h)) { replaceHash(h); return; }
  }
  { const prev = S.nav; navDepth(); S.back = !!prev && S.nav < prev; }
  OV.length = 0; if (S.cat) route(); else if (!KEY) viewLogin(); });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
(async () => {
  if (!window.crypto || !crypto.subtle) { app().innerHTML = '<div class="gate"><div class="gate-card"><h1>' + NAME + "</h1><p>Bu tarayıcı desteklenmiyor. Güncel Chrome ya da Safari kullan.</p></div></div>"; return; }
  if (await unlockSaved()) start(); else viewLogin();
})();
})();
