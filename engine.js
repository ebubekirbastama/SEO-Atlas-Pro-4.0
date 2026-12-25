/* SEO Atlas Pro: local editorial heuristics, not Google ranking metrics. */
(() => {
  'use strict';
  const fold = (s='') => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  const words = (s='') => fold(s).match(/[\p{L}\p{N}]+/gu) || [];
  const length = s => [...String(s||'')].length;
  const norm = s => words(s).join(' ');
  const slugify = s => fold(s).replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
  const stop = new Set('bir ve ile için bu da de olan olarak daha çok en ne mı mi mu mü gibi kadar ise her aynı sonra önce ama ancak veya yeni ilgili hakkında tarafından yaptı dedi söyledi açıkladı açıklama haber haberler son dakika'.split(' ').map(fold));
  const meaningful = s => words(s).filter(w => w.length>2 && !stop.has(w));
  const contains = (s,p) => {
    const a = ' '+norm(s)+' ', b = norm(p);
    if (!b) return false;
    if(a.includes(' '+b+' ')) return true;
    const pp=meaningful(p), sw=words(s);
    return pp.length>0 && pp.every(w=>sw.some(x=>x===w || (w.length>=4 && x.startsWith(w))));
  };
  const truncate = (s,n) => {
    s=String(s||'').replace(/\s+/g,' ').trim();
    if(length(s)<=n) return s;
    const cut=s.slice(0,n+1), last=cut.lastIndexOf(' ');
    return (last>n*.65 ? cut.slice(0,last) : cut.slice(0,n)).replace(/[,:;\- ]+$/,'')+'…';
  };
  const topics = [
    {name:'Bakanlıklar',aliases:['bakanliklar','bakanlik'],terms:['bakanligi','bakanlik','bakanliklar','bakan tarafindan','bakanliginin','bakan yardimcisi']},
    {name:'Siber Güvenlik',aliases:['siber guvenlik'],terms:['siber guvenlik','siber saldiri','veri ihlali','oltalama','siber suc','zararli yazilim']},
    {name:'Türk Dünyası',aliases:['turk dunyasi'],terms:['turk devletleri','azerbaycan','kazakistan','kirgizistan','ozbekistan','turkmenistan']},
    {name:'Magazin',aliases:['magazin'],terms:['magazin','unlu oyuncu','unlu sarkici','dizi oyuncusu','sarkici','unlu isim']},
    {name:'Astroloji',aliases:['astroloji'],terms:['astroloji','burc','burclar','gezegen','yukselen burc']},
    {name:'Siyaset',aliases:['siyaset','politika','tbmm'],terms:['milletvekili','tbmm','meclis','parti','mhp','chp','ak parti','iyi parti','deva','genel baskan','il baskanligi','teskilat','bakan','cumhurbaskan','siyasi','secim','vekili','genel kurul','partili']},
    {name:'Yerel',aliases:['yerel','belediye','yerel yonetim','ilce'],terms:['belediye','mahalle','ilce','muhtar','kaymakam','baskanligi','altyapi','park','asfalt','imar']},
    {name:'Ekonomi',aliases:['ekonomi','finans','is dunyasi'],terms:['ekonomi','enflasyon','faiz','banka','asgari ucret','emekli','borsa','ihracat','sanayi','yatirim','vergi','istihdam','ticaret']},
    {name:'Spor',aliases:['spor'],terms:['futbol','basketbol','voleybol','mac','lig','takim','sporcu','teknik direktor','gol','turnuva','sampiyon']},
    {name:'Eğitim',aliases:['egitim'],terms:['okul','universite','ogrenci','ogretmen','egitim','sinav','fakulte','akademik','ogretim']},
    {name:'Sağlık',aliases:['saglik'],terms:['hastane','saglik','hekim','doktor','tedavi','hastalik','ilac','asi','hasta','ameliyat']},
    {name:'Asayiş',aliases:['asayis','guvenlik','adliye','polis'],terms:['polis','jandarma','gozalti','tutuklu','supheli','sorusturma','uyusturucu','yakalandi','operasyon','kacakcilik','dolandiricilik']},
    {name:'Kültür Sanat',aliases:['kultur','sanat','kultur sanat','kultur ve sanat'],terms:['sergi','konser','tiyatro','kitap','festival','sanatci','kultur','sinema','muzik','muze']},
    {name:'Teknoloji',aliases:['teknoloji','bilim','bilim teknoloji'],terms:['yapay zeka','yazilim','teknoloji','dijital','robot','siber','bilisim','uydu','bilim']},
    {name:'Dünya',aliases:['dunya','uluslararasi','dis haberler'],terms:['uluslararasi','birlesmis milletler','avrupa birligi','disisleri','buyukelci','nato','yurt disi','dunya']},
    {name:'Çevre',aliases:['cevre','iklim'],terms:['cevre','iklim','geri donusum','atik','orman','kuraklik','dogal yasam','surdurulebilir','karbon']},
    {name:'Yaşam',aliases:['yasam','hayat'],terms:['yasam','sosyal','aile','etkinlik','gonullu','dayanisma','yardim','hayvan','yasli']}
  ];
  function categoryGuess(title, body) {
    const scored=topics.map(t=>({...t,score:t.terms.reduce((sum,w)=>sum+(contains(title,w)?3:0)+(contains(body,w)?1:0),0)+(t.name==='Siyaset'&&['mhp','chp','ak parti','iyi parti','deva partisi','saadet partisi','dem parti'].some(p=>(' '+norm(title)+' ').includes(' '+norm(p)+' '))?6:0)})).sort((a,b)=>b.score-a.score);
    const first=scored[0], second=scored[1];
    return first.score>=3 && first.score-second.score>=2 ? first : null;
  }
  function analyze(data={}, manualFocus='') {
    const title=(data.title||'').trim(), desc=(data.description||'').trim(), slug=(data.slug||'').trim(), body=(data.body||'').trim();
    const terms=(data.keywords||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
    const tags=(data.tags||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
    const phrases=[...terms,...tags].flatMap(t=>{const w=t.split(/\s+/);return [t,...[3,2].filter(n=>w.length>=n).map(n=>w.slice(0,n).join(' '))]});
    const focus=manualFocus.trim() || phrases.find(t=>t.length<=55&&meaningful(t).length>=2&&contains(title,t)&&contains(body,t)) || meaningful(title).slice(0,3).join(' ');
    const n=length(title), d=length(desc), wc=words(body).length, sc=(slug.split('-').filter(Boolean).length);
    const exists=data.detected||{};const news=data.newsMode===true;
    const items=[];
    const add=(group,label,points,state,detail,action)=>items.push({group,label,points,earned:state==='pass'?points:state==='warn'?Math.round(points/2):0,state,detail,action});
    const check=(group,label,pts,available,state,detail,action)=>add(group,label,pts,available?state:'unknown',available?detail:(group==='Slug'&&exists.slug&&!slug?'Slug boş bırakıldı; CMS otomatik oluşturacak. Tahmini URL Önizleme sekmesinde.':'Alan bulunamadı veya kontrol yapılamadı; Alanlar sekmesini kontrol edin.'),available?action:null);
    const range=(v,min,max,outerMin,outerMax)=>v>=min&&v<=max?'pass':v>=outerMin&&v<=outerMax?'warn':'fail';
    check('Başlık','Başlık uzunluğu',10,exists.title,range(n,40,75,25,100),n? n+' karakter · Okunabilirlik için yaklaşık hedef: 40–75; kesin Google sınırı değildir.':'Başlık girin.');
    check('Başlık','Odak ifade başlıkta',7,exists.title&&!!focus,title?(contains(title,focus)?'pass':'warn'):'fail',focus?'Odak: '+focus:'Odak ifade tanımlayın.');
    check('Başlık','Okunabilir başlık',3,exists.title,!title?'fail':(title.length>8&&title===title.toLocaleUpperCase('tr'))||/[!?]{2,}/.test(title)?'warn':'pass',!title?'Başlık eksik.':'Tamamı büyük harf ve aşırı noktalama kullanmayın.');
    check('Açıklama','Meta açıklama uzunluğu',8,exists.description,range(d,140,160,95,180),d?d+' karakter · Editoryal hedef: 140–160.':'Meta açıklamayı girin.');
    const suggestedDesc=globalThis.ATLASSEO_LOCAL?.summaryCandidates(data)?.[0]?.text || '';
    check('Açıklama','Başlık ile konu uyumu',7,exists.description&&exists.title,desc&&title?(contains(desc,focus)||meaningful(title).filter(w=>contains(desc,w)).length>=2?'pass':'warn'):'fail',desc?'Açıklama içeriğin ana konusunu ve temel bilgiyi özetlemeli.':'İçeriği özetleyen açıklama ekleyin.', suggestedDesc?{label:'Metinden özet kopyala',value:suggestedDesc}:null);
    const generatedSlug=slugify(title).split('-').slice(0,10).join('-');
    check('Slug','URL biçimi',7,exists.slug&&!!slug,slug?/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug)&&slug===slug.toLocaleLowerCase('tr')?'pass':'warn':'warn',slug?(/^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug)?'Küçük harf ve tire biçimi uygun.':'Okunabilir sözcükler, küçük harf ve tire önerilir.'):'Boş: CMS otomatik oluşturabilir; yayınlanacak URL doğrulanamadı.',generatedSlug?{label:'Slug önerisini kopyala (yeni haber için)',value:generatedSlug}:null);
    check('Slug','URL konu ve uzunluk',5,exists.slug&&exists.title&&!!slug,slug?(length(slug)<=95&&sc<=12&&contains(slug,focus)?'pass':'warn'):'warn',slug?length(slug)+' karakter, '+sc+' parça. Kısa ve konuya özgü tutun.':'Oluşacak slugı kontrol edin.');
    check('Haber metni','İçerik yeterliliği',8,exists.body,wc?'unknown':'fail',wc+' kelime · Sabit bir SEO kelime sayısı hedefi yoktur; kapsamı editör değerlendirmelidir.');
    check('Haber metni','İlk paragraf ve odak',6,exists.body&&!!focus,body?(contains(data.firstParagraph||body.split(/\n/)[0].slice(0,450),focus)?'pass':'warn'):'fail','Girişte ana kişi, olay veya yer açıkça belirtilmeli.');
    const paras=data.paragraphs||0, heads=data.headings||0, sentences=body.split(/[.!?]+/).filter(s=>words(s).length), long=sentences.filter(s=>words(s).length>32).length;
    check('Haber metni','Paragraf yapısı',5,exists.body,wc<60?'unknown':wc<150||paras>=3?'pass':'warn',paras+' paragraf · Uzun metinleri okunabilir bölümlere ayırın.');
    check('Haber metni','Ara başlıklar',3,exists.body,wc<350||heads>=1?'pass':'warn',heads+' ara başlık · Uzun haberlerde anlamlı H2/H3 kullanın.');
    check('Haber metni','Cümle okunabilirliği',3,exists.body,sentences.length===0?'fail':long/sentences.length>.45?'warn':'pass',sentences.length?long+' uzun cümle / '+sentences.length+' cümle.':'İçerik ekleyin.');
    check('Anahtar ifade','Odak ifade içerikte',6,exists.body&&!!focus,body?(contains(body,focus)?'pass':'warn'):'fail',focus?'Odak ifade: '+focus:'Bir odak ifade seçin.');
    check('Anahtar ifade','Odak ifade ara başlıklarda',3,exists.body&&!!focus&&(data.headings||0)>0,(data.headingTexts||[]).some(h=>contains(h,focus))?'pass':'warn','Uygun olduğunda bir ara başlıkta ana konuyu doğal biçimde belirtin.');
    check('Açıklama','Başlığı aynen tekrar etmiyor',3,exists.description&&exists.title,desc&&norm(desc)!==norm(title)?'pass':'warn','Meta açıklama başlığı tekrarlamak yerine içeriğin değerini tamamlamalı.');
    check('Anahtar ifade','Odak tutarlılığı',2,!!focus&&exists.title&&exists.description&&exists.body,[title,desc,body].every(s=>contains(s,focus))?'pass':'warn','Ana ifadeyi doğal biçimde kullanın; tekrar doldurmayın.');
    check('Anahtar ifade','Etiketler',2,exists.tags,tags.length>=2&&tags.length<=8&&new Set(tags.map(fold)).size===tags.length?'pass':tags.length?'warn':'fail',tags.length+' etiket · Az sayıda ilgili ve benzersiz etiket kullanın.');
    const category=(data.category||'').trim(), guess=categoryGuess(title,body);
    const validCat=!!category&&!/^(bir |alt )?kategori (sec|seç)|^seciniz|^seçiniz|^select|^\-+$/.test(fold(category));
    check('Kategori','Kategori seçimi',4,exists.category,validCat?'pass':'fail',validCat?'Seçili: '+category:'Ana kategori seçin.');
    
    const matches=guess&&guess.aliases.some(a=>fold(category).includes(a));
    check('Kategori','Haberle kategori uyumu',4,exists.category&&(!!title||!!body),validCat?(guess?(matches?'pass':'warn'):'pass'):'fail',guess?'Tahmini konu: '+guess.name+(matches?' · Uyumlu.':'. Seçili kategoriyi gözden geçirin.'):'Belirgin bir alternatif konu saptanmadı; editör kararı gerekli.');
    check('Kategori','Alt kategori',2,exists.subcategory,data.subcategoryAvailable?(data.subcategory?'pass':'warn'):'pass',data.subcategory?'Seçili: '+data.subcategory:data.subcategoryAvailable?'Uygun alt kategori varsa seçin.':'Bu kategori için alt kategori seçeneği yok.');
    check('Görsel','Kapak görseli',4,exists.image,data.image?'pass':'fail',data.image?'Kapak görseli algılandı.':'Kapak görseli ekleyin.');
    check('Görsel','Görsel açıklaması',4,exists.alt,!data.alt?'warn':length(data.alt)>=12?'pass':'warn',data.alt?'Görsel açıklaması: '+truncate(data.alt,90):'Görseli doğru tanımlayan alt metin yazın.');
    if(!news){
 for(let i=items.length-1;i>=0;i--)if(['Kategori','Görsel'].includes(items[i].group)||items[i].label==='Etiketler'||items[i].label==='İçerik yeterliliği')items.splice(i,1);
 for(const item of items){if(item.group==='Haber metni')item.group='İçerik';item.detail=item.detail.replace(/Uzun haberlerde/g,'Uzun içeriklerde').replace(/haber/g,'içerik').replace('Girişte ana kişi, olay veya yer açıkça belirtilmeli.','İlk bölümde sayfanın amacı ve ana konu açıkça belirtilmeli.');if(item.label==='Paragraf yapısı'&&wc<60){item.state='unknown';item.earned=0;item.detail='Kısa açılış sayfalarında uzun metin şart değildir; arama niyetine uygunluğu kontrol edin.';}}
 }
 // Taxonomy hints are editorial, not direct ranking factors.
 for(const item of items)if(item.group==='Kategori'||item.label==='Etiketler'){item.points=0;item.earned=0;}
 const assessed=items.filter(x=>x.state!=='unknown').reduce((s,x)=>s+x.points,0), earned=items.reduce((s,x)=>s+x.earned,0);
    return {score:assessed?Math.round(earned/assessed*100):null,assessed,earned,items,focus,words:wc,titleLength:n,descriptionLength:d,suggestedDesc,generatedSlug,categoryGuess:guess?(data.categoryOptions||[]).find(c=>guess.aliases.some(a=>fold(c).includes(a)))||guess.name:'',category,metaKeywords:terms.length,tagCount:tags.length};
  }
  globalThis.ATLASSEO={analyze,fold,words,slugify,truncate,categoryGuess};
})();
