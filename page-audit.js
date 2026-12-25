(() => {
'use strict';
const E=globalThis.ATLASSEO, L=globalThis.ATLASSEO_LOCAL;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const meta=(n,attr='name')=>document.querySelector('meta['+attr+'="'+n+'" i]')?.content?.trim()||'';
const row=(name,state,detail)=>({name,state,detail});
function types(){
 const found=new Set();let errors=0;
 function walk(x,depth=0){if(!x||typeof x!=='object'||depth>30)return;if(Array.isArray(x)){x.forEach(y=>walk(y,depth+1));return;}for(const t of [].concat(x['@type']||[]))if(typeof t==='string')found.add(t.split('/').pop());Object.values(x).forEach(y=>walk(y,depth+1));}
 for(const s of document.querySelectorAll('script[type="application/ld+json"]'))try{walk(JSON.parse(s.textContent));}catch{errors++;}
 for(const e of document.querySelectorAll('[itemtype]'))for(const t of e.getAttribute('itemtype').split(/\s+/))found.add(t.split('/').pop());
 return {names:[...found],errors};
}
function publicPage(){
 const root=document.querySelector('main article, article')||document.querySelector('main,[role="main"],#main,#content')||document.body;
 const copy=root.cloneNode(true);copy.querySelectorAll('script,style,noscript,svg,nav,footer,header,aside,form,[hidden],[aria-hidden="true"],[data-atlas-seo],.cookie-banner').forEach(x=>x.remove());
 const blocks=[...copy.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote')].filter(x=>!x.querySelector('p,h1,h2,h3,h4,h5,h6,li,blockquote')).map(x=>clean(x.textContent)).filter(Boolean);
 let body=(blocks.length?blocks.join('\n'):clean(copy.textContent)).slice(0,120000);
 const paragraphs=[...copy.querySelectorAll('p')].map(x=>clean(x.textContent)).filter(Boolean);
 const path=location.pathname.split('/').filter(Boolean).pop()||'';
 let slug=path;try{slug=decodeURIComponent(path);}catch{}
 const images=[...root.querySelectorAll('img')];const title=document.title.trim(),desc=meta('description');
 const t=types(), news=t.names.some(n=>/^(NewsArticle|ReportageNewsArticle|AnalysisNewsArticle|OpinionNewsArticle)$/i.test(n))||meta('og:type','property')==='article'&&(/news|haber/i.test(location.pathname)||!!meta('article:published_time','property'));
 const product=t.names.includes('Product'),blog=t.names.some(n=>/^(BlogPosting|Article)$/i.test(n));
 return {title,description:desc,slug,body,firstParagraph:paragraphs[0]||blocks[0]||'',paragraphs:paragraphs.length,headings:copy.querySelectorAll('h2,h3,h4,h5,h6').length,headingTexts:[...copy.querySelectorAll('h2,h3,h4,h5,h6')].map(x=>clean(x.textContent)),keywords:meta('keywords'),tags:'',category:'',subcategory:'',categoryOptions:[],subcategoryOptions:[],alt:images.find(i=>i.alt)?.alt||'',image:images.length>0,detected:{title:true,description:true,slug:!!path,body:true,image:news,alt:news&&images.length>0},news,product,blog,social:{title:meta('og:title','property'),description:meta('og:description','property'),image:meta('og:image','property'),url:meta('og:url','property'),card:meta('twitter:card')},canonical:document.querySelector('link[rel~="canonical"]')?.href||'',url:location.href,page:true};
}
function audit(d){
 const rows=[],add=(n,s,info)=>rows.push(row(n,s,info));
 const root=document.querySelector('main article,article,main,[role="main"]')||document.body;
 const all=(q,r=document)=>[...r.querySelectorAll(q)];
 const links=rel=>all('link[rel]').filter(x=>x.rel.toLowerCase().split(/\s+/).includes(rel));
 const metas=name=>all('meta[name]').filter(x=>x.name.toLowerCase()===name);
 const url=(raw)=>{try{return new URL(raw,location.href)}catch{return null}};
 const same=(a,b)=>{const x=url(a),y=url(b);if(!x||!y)return false;x.hash='';y.hash='';return x.href===y.href};
 const t=types(), h1=all('h1').map(x=>clean(x.textContent)).filter(Boolean);
 const canonicals=links('canonical'),canonical=canonicals[0],raw=canonical?.getAttribute('href')?.trim(),cu=raw?url(raw):null;
 const robots=all('meta[name]').filter(x=>['robots','googlebot'].includes(x.name.toLowerCase())).map(x=>x.content).join(', ');
 const blocked=/\b(?:noindex|none)\b/i.test(robots);
 const nav=performance.getEntriesByType?.('navigation')?.[0];
 const response=Number(nav?.responseStatus)||0;
 const refresh=all('meta[http-equiv]').filter(x=>x.httpEquiv.toLowerCase()==='refresh');
 add('Dizinlenebilirlik sinyali',blocked?'fail':response>=400?'fail':canonicals.length>1?'warn':cu&&!same(cu.href,location.href)?'warn':'unknown',blocked?'noindex / none algılandı. Dizinlenmesi gereken sayfada kaldırın; özel sayfalarda bilinçli olabilir.':response>=400?'Tarayıcı HTTP '+response+' bildirdi.':canonicals.length>1?'Birden fazla canonical sinyali var.':cu&&!same(cu.href,location.href)?'Canonical başka URL’yi gösteriyor.':'DOM’da açık bir engel bulunmadı; dizin durumu, robots.txt ve X-Robots-Tag doğrulanmadı.');
 add('HTTP yanıtı',response?response>=400?'fail':response>=300?'warn':'pass':'unknown',response?'Tarayıcının bildirdiği belge yanıtı: '+response+'. Yönlendirme zinciri ayrıca doğrulanmadı.':'Tarayıcı belge durum kodunu paylaşmadı.');
 add('Robots direktifleri',blocked?'fail':/nofollow/i.test(robots)?'warn':'pass',robots||'DOM’da robots meta kısıtı yok. HTTP X-Robots-Tag ölçülmedi.');
 add('Canonical URL',canonicals.length>1?'fail':!raw?'warn':!cu||!/^https?:$/.test(cu.protocol)||cu.hash?'fail':!same(cu.href,location.href)?'warn':'pass',canonicals.length>1?canonicals.length+' canonical etiketi var; tek tutarlı hedef kullanın.':!raw?'Canonical bulunamadı.':!cu||!/^https?:$/.test(cu.protocol)||cu.hash?'Geçersiz veya fragment içeren hedef.':cu.href+(same(cu.href,location.href)?' · Kendi URL’si.':' · Farklı hedef; bilinçli mi kontrol edin.'));
 add('HTTPS',location.protocol==='https:'?'pass':'warn',location.protocol==='https:'?'HTTPS kullanılıyor.':'HTTPS kullanmayı değerlendirin.');
 add('Meta yönlendirmesi',refresh.length?'warn':'pass',refresh.length?'Meta refresh bulundu; kalıcı yönlendirmelerde sunucu yönlendirmelerini tercih edin.':'Meta refresh bulunmadı.');
 const titles=all('title'),descs=metas('description');
 add('Title etiketi',titles.length!==1||!d.title?'fail':'pass',titles.length+' title etiketi. '+(d.title||'Başlık eksik.'));
 add('Meta açıklama',descs.length>1?'warn':!d.description?'warn':'pass',descs.length+' açıklama etiketi. '+(d.description||'Benzersiz bir açıklama ekleyin.'));
 add('H1 başlığı',h1.length===1?'pass':'warn',h1.length+' dolu H1. '+(h1[0]||'Anlaşılır bir ana başlık kullanın.')+(h1.length>1?' · Birden çok H1 tek başına sıralama hatası değildir.':''));
 const hs=all('h1,h2,h3,h4,h5,h6',root).map(x=>Number(x.tagName[1])),jumps=hs.filter((v,i)=>i&&v-hs[i-1]>1).length;
 add('Başlık hiyerarşisi',jumps?'warn':'pass',jumps?jumps+' seviye atlaması var; anlamlı bir hiyerarşi oluşturun.':'Belirgin seviye atlaması yok.');
 const viewport=meta('viewport');
 add('Mobil viewport',/width\s*=\s*device-width/i.test(viewport)?'pass':'warn',viewport||'Mobil viewport etiketi yok.');
 add('Sayfa dili',document.documentElement.lang?'pass':'warn',document.documentElement.lang||'HTML lang özelliği eksik.');
 const alts=all('link[hreflang]'), badAlts=alts.filter(x=>!x.getAttribute('href')||!url(x.getAttribute('href'))||!/^https?:$/.test(url(x.getAttribute('href'))?.protocol||'')||!/^(x-default|[a-z]{2,3}(?:-[a-z0-9]{2,8})*)$/i.test(x.hreflang));
 const dupeAlts=alts.length-new Set(alts.map(x=>x.hreflang.toLowerCase())).size;
 add('Dil alternatifleri (hreflang)',badAlts.length||dupeAlts?'warn':alts.length?'pass':'unknown',alts.length?alts.length+' alternatif · '+badAlts.length+' biçim sorunu · '+dupeAlts+' yinelenen dil; karşılıklı hedefler ölçülmedi.':'Tek dilde gerekli olmayabilir.');
 const imgs=all('img',root), missing=imgs.filter(x=>!x.hasAttribute('alt')).length, empty=imgs.filter(x=>x.hasAttribute('alt')&&!x.alt.trim()).length;
 const unsized=imgs.filter(x=>!x.hasAttribute('width')||!x.hasAttribute('height')).length;
 const broken=imgs.filter(x=>x.complete&&x.currentSrc&&x.naturalWidth===0).length;
 add('Görsel alt metni',!imgs.length?'unknown':missing?'warn':'pass',imgs.length+' görsel · '+missing+' alt eksik · '+empty+' boş alt (dekoratif görseller için uygun olabilir).');
 add('Görsel boyutları',!imgs.length?'unknown':unsized?'warn':'pass',unsized+' görselde HTML width/height eksik. CSS ile alan ayrılmış olabilir; CLS ölçümlerini inceleyin.');
 add('Görsel yüklenmesi',!imgs.length?'unknown':broken?'warn':'pass',broken+' yüklenememiş görsel algılandı (yalnız tamamlanan istekler).');
 const anchors=all('a[href]',root).filter(a=>/^https?:$/i.test(url(a.href)?.protocol||'')),internal=anchors.filter(a=>url(a.href)?.origin===location.origin),external=anchors.length-internal.length;
 const unlabelled=anchors.filter(a=>!clean(a.textContent)&&!a.getAttribute('aria-label')&&!a.getAttribute('title')&&!a.querySelector('img[alt]:not([alt=""])')).length;
 const vague=anchors.filter(a=>/^(tıkla|buraya tıklayın|devamı|click here|read more)$/i.test(clean(a.textContent))).length;
 add('İç / dış bağlantılar',anchors.length?'pass':'unknown',internal.length+' iç · '+external+' dış. Hedeflerin HTTP durumları ölçülmedi.');
 add('Bağlantı metni',!anchors.length?'unknown':unlabelled||vague?'warn':'pass',unlabelled+' etiketsiz, '+vague+' genel bağlantı metni; açıklayıcı bağlantılar kullanın.');
 const mixed=location.protocol==='https:'?all('script[src],img[src],iframe[src],link[href],source[src]').filter(x=>/^http:/i.test(x.getAttribute('src')||x.getAttribute('href')||'')): [];
 add('Karışık içerik',mixed.length?'warn':'pass',mixed.length?mixed.length+' HTTP kaynak referansı var; yüklenme ve HTTPS alternatifini doğrulayın.':'Belirgin HTTP kaynak referansı yok.');
 add('Yapılandırılmış veri',t.errors?'warn':t.names.length?'pass':'unknown',(t.names.join(', ')||'Algılanmadı')+(t.errors?' · '+t.errors+' geçersiz JSON-LD':'')+'; zengin sonuç uygunluğu doğrulanmadı.');
 const og=['og:title','og:description','og:image','og:url'].filter(n=>meta(n,'property'));
 const tw=['twitter:card','twitter:title','twitter:description','twitter:image'].filter(n=>meta(n)||meta(n,'property'));
 add('Open Graph paylaşımı',og.length===4?'pass':'warn',og.length+'/4 temel alan · '+(['og:title','og:description','og:image','og:url'].filter(n=>!og.includes(n)).join(', ')||'Tamam'));
 add('X / Twitter kartı',tw.includes('twitter:card')?'pass':'unknown',tw.length+'/4 alan. Open Graph yedek olarak kullanılabilir.');
 add('Site simgesi',links('icon').length||links('apple-touch-icon').length?'pass':'unknown','Favicon '+(links('icon').length?'algılandı.':'etiketle algılanmadı; varsayılan favicon olabilir.'));
 if(d.sector==='commerce'){
  add('Ürün yapılandırılmış verisi',t.names.includes('Product')?'pass':'unknown',t.names.includes('Product')?'Product türü var; fiyat ve stok uyumunu doğrulayın.':'Ürün detay sayfasında Product şemasını değerlendirin.');
  add('Ürün güven bilgileri','unknown','Ürün fiyatı, stok, teslimat, iade ve özgün görselleri doğrulayın.');
 }else if(d.sector==='news'||d.sector==='blog'){
  add('Makale yapılandırılmış verisi',t.names.some(x=>/Article|BlogPosting/i.test(x))?'pass':'warn','Article / NewsArticle / BlogPosting uygunluğunu ve yazar, tarih, görsel alanlarını doğrulayın.');
  const date=meta('article:published_time','property')||document.querySelector('time[datetime]')?.getAttribute('datetime');
  add('Yayın tarihi',date?'pass':'unknown',date||'Yayın tarihi DOM meta/time alanında algılanmadı; JSON-LD ayrıca değerlendirilmelidir.');
 }else if(d.sector==='service')add('Kurumsal güven bilgileri','unknown','İletişim, hizmet kapsamı, uzmanlık, konum ve gerçek referansları doğrulayın.');
 const parts=d.slug.split('-').filter(Boolean).length;
 add('URL okunabilirliği',!d.slug?'pass':d.slug.length>75||parts>10?'warn':'pass',d.slug?d.slug.length+' karakter · '+parts+' parça. URL değişikliği için yönlendirme planlayın.':'Ana sayfa URL’si.');
 if(nav){const ttfb=nav.responseStart-nav.requestStart,load=nav.loadEventEnd;
 add('Yerel gezinme ölçümleri','unknown','TTFB: '+(ttfb>0?Math.round(ttfb)+' ms':'—')+' · Yükleme: '+(load>0?Math.round(load)+' ms':'—')+'. Bu oturumun ölçümüdür; Core Web Vitals değildir.');}
 return rows;
}
function slug(d){
 const current=String(d.slug||'').replace(/^https?:\/\/[^/]+\//i,'').split(/[/?#]/).filter(Boolean).pop()||'';
 const source=(d.title||current).replace(/[|–—]/g,' | ').split(' | ')[0];
 const words=E.slugify(source).split('-').filter(Boolean), stop=new Set(['ve','ile','icin','bir','bu','da','de','the','and','a','an','of','to','for']);
 const meaningful=words.filter(w=>!stop.has(w));
 let out=[];for(const w of (meaningful.length?meaningful:words)){if(out.length>=8||[...out,w].join('-').length>65)break;out.push(w);}
 return out.join('-')||E.slugify(source).slice(0,65).replace(/-+$/,'');
}
function generic(d,r){
 const title=clean(d.title), proposed=title.split(/\s+[|–—]\s+/)[0].replace(/[!?]{2,}/g,'').trim();
 const summaries=L.summaryCandidates(d);
 const titleCandidates=[];if(proposed&&proposed!==title)titleCandidates.push({text:proposed,reason:'Site adı ve tekrarlanan işaretler ayrıldı'});
 if(proposed.length>75){const cut=proposed.slice(0,72),last=cut.lastIndexOf(' ');if(last>35)titleCandidates.push({text:cut.slice(0,last).replace(/[,:;\- ]+$/,'').trim(),reason:'Kısaltılmış taslak — anlamı kontrol edin'});}
 const sectorTips={commerce:['Ürün başlığına ürün adı ve ayırt edici özellikleri ekleyin; fiyat/stok bilgisi sayfayla tutarlı olsun.','Teslimat, iade ve güvenilir ödeme bilgilerini görünür kılın. Product şemasını doğrulayın.'],service:['Ana hizmet ve hedef lokasyonu açıkça ifade edin. Gerçek iletişim ve kurumsal kimlik bilgilerini görünür tutun.','İletişim veya teklif isteme adımını anlaşılır kılın; doğrulanabilir referanslar kullanın.'],blog:['Arama sorusuna girişte yanıt verin, bölümleri H2/H3 ile düzenleyin.','Yazar, güncelleme tarihi, uzmanlık ve gerçek bilgi kaynaklarını belirtin.']};
 return {headlines:titleCandidates,summaries,slug:slug(d),keywords:L.keywords(d,r),subcategory:'',five:L.fiveN1K(d),tips:[...(sectorTips[d.sector]||[]),'Sayfanın arama niyetine açık ve tek bir ana konu ile yanıt verin.','Özgün bilgi, anlaşılır alt başlıklar ve kaynaklar kullanın.','Ürün/hizmet sayfalarında fiyat, özellik, kapsam, güven bilgisi ve net eylem çağrısını kontrol edin.','Kurumsal sayfalarda hizmet bölgesi, iletişim ve yetkinlikler; bloglarda uzmanlık ve güncelleme tarihi yararlı olabilir.']};
}
function journalism(d,local){
 const b=d.body||'',all=[d.title,d.description,b].join(' '),w=E.fold(all);
 const honor=(all.match(/\b(?:sayın|kıymetli|değerli)\b|\b(?:bakanımız|başkanımız|belediyemiz|partimiz|ülkemiz|vatandaşlarımız)\b/giu)||[]);
 const risky=(all.match(/\b(?:hain|rezalet|skandal|şok|inanılmaz|mucize|kesinlikle|yalancı)\b/giu)||[]);
 const rows=[row('Kurumsal ve üçüncü şahıs anlatımı',honor.length?'warn':'pass',honor.length?'Kontrol edilecek hitap/kurum dili: '+[...new Set(honor)].slice(0,8).join(', ')+'. Alıntılarda özgün ifadeyi koruyun.':'Belirgin hitap veya birinci çoğul kurum dili bulunmadı.'),
 row('Tarafsızlık ve saygı',risky.length?'warn':'unknown',risky.length?'Değer yüklü ifadeleri bağlamıyla kontrol edin: '+[...new Set(risky)].slice(0,8).join(', '):'Ayrımcı dil, hedef gösterme ve kişisel yorum açısından editör kontrolü gerekir.'),
 row('İddia ve masumiyet karinesi',/iddia|supheli|sorusturma|gozalti|tutuk|dava|suc/is.test(w)?'warn':'unknown','İddiaları söyleyene atfedin; suç isnadını kesin olgu gibi yazmayın. Karşı tarafın görüşü gerekiyorsa belirtin.'),
 row('Alıntı doğruluğu',CQuotes(all)?'warn':'unknown','Tırnak içindeki sözleri kaynakla karşılaştırın, anlamı değiştirmeyin.'),
 row('Kaynak ve doğrulama','unknown','İsim, unvan, kurum, sayı, tarih ve yerleri doğrulayın. Kaynağı belirsiz bilgiyi kesinleştirmeyin.'),
 row('Kişisel veriler ve hassasiyet','unknown','Çocuklar, mağdurlar, sağlık bilgileri, adresler ve kişisel veriler için yayın etiğini gözetin.'),
 row('Güncellik ve bağlam','unknown','Olay tarihi, yayın tarihi ve güncelleme ayrımını kontrol edin; eski haberi yeni gibi sunmayın.')];
 if(d.page){const time=document.querySelector('time[datetime]')?.getAttribute('datetime')||meta('article:published_time','property');const author=meta('author')||meta('article:author','property')||document.querySelector('[rel="author"],[itemprop="author"]')?.textContent;
 rows.push(row('Yayın tarihi',time?'pass':'warn',time||'Makinece okunabilir yayın tarihi bulunamadı.'),row('Yazar / imza',author?'pass':'warn',clean(author)||'Yazar bilgisi DOM’da bulunamadı.'));}
 return rows;
}
function CQuotes(s){const t=String(s||'');return (t.match(/“/g)||[]).length!==(t.match(/”/g)||[]).length||(t.match(/"/g)||[]).length%2!==0;}
globalThis.ATLAS={publicPage,audit,generic,slug,journalism};
})();
