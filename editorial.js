/* Local Turkish editorial NLP: source-bound extraction and limited, explicit templates. */
(() => {
'use strict';
const E=globalThis.ATLASSEO, fold=E.fold;
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const len=s=>[...s].length;
const low=s=>s? s[0].toLocaleLowerCase('tr')+s.slice(1):s;
const cap=s=>s? s[0].toLocaleUpperCase('tr')+s.slice(1):s;
const key=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
const unique=(xs)=>{const seen=new Set();return xs.filter(x=>{const k=key(x);if(!k||seen.has(k))return false;seen.add(k);return true;});};
const tokens=s=>String(s||'').match(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)?/gu)||[];
const stop=new Set('bir ve ile için bu da de olan olarak daha çok en ne mı mi mu mü gibi kadar ise her aynı sonra önce ama ancak veya yeni ilgili hakkında tarafından yönelik ilişkin üzere kapsamında düzenlenen gerçekleştirilen yaptığı yapıldı yaptı dedi söyledi açıkladı açıklama haber haberler son dakika olan oldu olmak üzere devam etti ederek ederek birlikte hem tüm kendi ise sadece karşı arasında yer aldı bulundu belirtti vurguladı ifade ettik etti açıklamasında toplantıda toplantısı toplantı'.split(' ').map(fold));
const term=t=>fold(t).split(/[’']/)[0];
const contentTokens=s=>tokens(s).filter(t=>t.length>2&&!stop.has(term(t))&&!/^\d+$/.test(t));
const count=s=>tokens(s).length;
const overlap=(a,b)=>{const A=new Set(contentTokens(a).map(term)),B=new Set(contentTokens(b).map(term));return [...A].filter(x=>B.has(x)||[...B].some(y=>x.length>=5&&y.startsWith(x))).length;};
const sentenceEnd=/[.!?]["”’»)]*$/u;
const incomplete=/…|\.{3}|[:;,–-]$/u;
function sentences(text){
 const lines=String(text||'').split(/\n+/).map(clean).filter(Boolean);
 const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('tr',{granularity:'sentence'}):null;
 return lines.flatMap(line=>seg?[...seg.segment(line)].map(x=>clean(x.segment)):line.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(clean)||[]).filter(Boolean);
}
function finished(s){
 return !!s&&sentenceEnd.test(s)&&!incomplete.test(s)&&count(s)>=5;
}
function noFinal(s){return clean(s).replace(/[.!?]+$/,'').trim();}
function headline(s){return noFinal(s).replace(/^[“”"']+|[“”"']+$/g,'').trim();}
function addPeriod(s){return sentenceEnd.test(s)?s:s+'.';}
function titleCaseIfShouting(s){return s===s.toLocaleUpperCase('tr')&&s.length>20?cap(s.toLocaleLowerCase('tr')):s;}
// Only shorten predictable passive meeting patterns and retain the supplied facts.
function meeting(text){
 const src=clean(text);
 const m=src.match(/(?:^|[.!?]\s+)([^.!?]{5,185}?) tarafından ([^.!?]{0,140}?)\b(?:düzenlenen|gerçekleştirilen)\s+(?:[a-zçğıöşü]+\s+){0,3}toplantıda\s+([^.!?]{3,110}?)\s+bir araya geldi[.!]/iu);
 if(!m)return null;
 let actor=clean(m[1]),place=clean(m[2]),att=clean(m[3]);
 if(!actor||!att)return null;
 // A long organizational unit may be shortened only to an already named parent institution.
 const parent=actor.match(/^(.{2,95}?\s(?:İl Başkanlığı|İlçe Başkanlığı|Belediyesi|Valiliği|Kaymakamlığı|Üniversitesi|Bakanlığı))(?=\s|$)/u);
 const actorShort=parent?parent[1]:actor;
 const topicMatch=src.match(/(?:^|[.!?]\s+)([^.!?]{8,180}?)\s+(?:güçlendirilmesine|geliştirilmesine|artırılmasına)\s+yönelik kararlar alındı[.!]/iu);
 const topicDirect=src.match(/(?:^|[.!?]\s+)([^.!?]{7,150}?)\s+(?:ele alındı|görüşüldü|değerlendirildi)[.!]/iu);
 let topic=clean(topicMatch?.[1]||topicDirect?.[1]||'');
 if(topicMatch)topic=topic.replace(/\b(koordinasyon|iletişim|iş birliği|yönetim|güvenlik|dayanışma|eğitim|altyapı)(?:un|ün|ın|in|nın|nin|nun|nün)$/iu,'$1');
 // Preserve the topic wording; use a neutral "gündem" construction.
 const subject=actorShort+' toplantısında '+att+' bir araya geldi.';
 const venue=place?place.replace(/[,;]$/,''):'';
 return {actor:actorShort,originalActor:actor,att,venue,topic,subject,hasTopic:!!topic};
}
function summaryCandidates(data){
 const body=clean(data.body),meta=clean(data.description),lead=clean(data.firstParagraph),title=clean(data.title);
 const source=[lead,data.body,meta].filter(Boolean).join('\n');
 const sourceSent=unique(sentences(source)).filter(finished);
 const options=[];
 const add=(s,origin,bonus=0)=>{s=clean(s);if(!finished(s)||len(s)>175||len(s)<35)return;options.push({text:s,origin,rank:bonus+overlap(s,title)*4+overlap(s,lead)*1.1-Math.abs(150-len(s))*.34});};
 // Favor complete, verb-ending sentences and two complete short sentences.
 sourceSent.forEach((s,i)=>{add(s,'Haberdeki tam cümle',i===0?12:0);if(sourceSent[i+1])add(s+' '+sourceSent[i+1],'Haberdeki iki tam cümle',i===0?12:0);});
 for(const ss of sentences(meta))add(ss,'Mevcut açıklamadan tam cümle',-2);
 const m=meeting(source);
 if(m){
  const x=m.actor+' toplantısında '+m.att+' bir araya geldi.';
  if(m.topic){
   const t=low(m.topic);
   add(x+' '+cap(t)+' gündeme geldi.','Toplantı özeti • kaynak bilgileri',30);
   // "Gündem" is supported by supplied topic discussion/decisions.
   add(m.actor+' toplantısında '+m.att+' bir araya geldi; '+t+' gündeme geldi.','Toplantı özeti • kaynak bilgileri',35);
   add(m.actor+', '+(/i$/u.test(m.att)?m.att+'yle':m.att+' ile')+' '+t+' konulu toplantı düzenledi.','Toplantı özeti • kaynak bilgileri',33);
  }
  if(m.venue)add(m.venue+' düzenlenen '+m.actor+' toplantısında '+m.att+' bir araya geldi.','Toplantı özeti • kaynak bilgileri',12);
  add(x,'Toplantı özeti • kaynak bilgileri',4);
 }
 // Conservative compression: delete only redundant, explicitly marked parenthetical acronym expansions.
 sourceSent.filter(s=>len(s)>175).forEach(s=>{
   const x=s.replace(/\s*\([A-ZÇĞİÖŞÜ]{2,8}\)\s*/g,' ').replace(/tarafından yapılan açıklamada/giu,'açıklamasında').replace(/konuya ilişkin olarak/giu,'konuyla ilgili').replace(/\bsöz konusu\s+/giu,'').replace(/\s+/g,' ').trim();
   if(x!==s)add(x,'Haberdeki sadeleştirilmiş cümle',0);
   for(const clause of s.split(/;\s*/u)){if(clause!==s&&finished(addPeriod(clause))&&/\b(?:açıkladı|belirtti|söyledi|duyurdu|başladı|tamamlandı|düzenlendi|gerçekleştirildi|bir araya geldi|karar alındı|hizmete açıldı|imzalandı|yapıldı|anlaştı)\b[.!]?$/iu.test(clause.trim()))add(addPeriod(cap(clause.trim())),'Haberdeki bağımsız cümle',-3);}
 });
 const seen=new Set();
 const inTarget=o=>len(o.text)>=140&&len(o.text)<=160?1:0;
 options.sort((a,b)=>inTarget(b)-inTarget(a)||b.rank-a.rank);
 return options.filter(o=>{const k=key(o.text);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,3);
}
function headlineCandidates(data,sm){
 const all=[data.firstParagraph,data.body,data.description].filter(Boolean).join('\n'), title=clean(data.title);
 const ss=unique(sentences(all)), out=[];
 const add=(s,why,rank=0)=>{s=headline(s);if(!s||len(s)<23||len(s)>150||count(s)<4||incomplete.test(s)||key(s)===key(title))return;out.push({text:s,reason:why,rank:rank+overlap(s,title)*2-Math.abs(65-len(s))*.18});};
 const m=meeting(all);
 if(m){
   add(m.actor+' toplantısında '+m.att+' bir araya geldi','Kurum ve katılım',35);
   add(m.actor+': '+cap(m.att)+' bir araya geldi','Kurumsal toplantı',30);
   if(m.venue)add(m.venue+' '+m.att+' bir araya geldi','Yer ve katılım',28);
   if(m.topic){
      add(m.actor+' toplantısında '+low(m.topic)+' gündeme geldi','Toplantı gündemi',34);
      add(cap(m.att)+' '+low(m.topic)+' gündemli toplantıda bir araya geldi','Katılım ve gündem',32);
      add(m.actor+' toplantısının gündemi: '+low(m.topic),'Konu ve kurum',28);
   }
 }
 for(const h of data.headingTexts||[])add(h,'Haberdeki ara başlık',22);
 for(const s of ss.filter(finished)){add(s,'Haberdeki tam cümle',12);}
 for(const a of sm)add(a.text,'Haberdeki bilgilerden özet',8);
 // With an overly long, compound title, offer meaningful whole clauses, not cut fragments.
 for(const part of title.split(/\s*[:;|–—]\s*/)){if(part!==title&&count(part)>=5)add(titleCaseIfShouting(part),'Mevcut başlıktaki anlamlı bölüm',4);}
 const seen=new Set();
 return out.sort((a,b)=>b.rank-a.rank).filter(o=>{const k=key(o.text);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,5);
}
function keywords(data,r){
 const title=clean(data.title),body=clean(data.body),desc=clean(data.description),source=[title,desc,body].join('\n');
 const candidates=new Map();
 const add=(text,score)=>{text=clean(text).replace(/[.,;:!?]+$/,'');if(len(text)<3||len(text)>55||!contentTokens(text).length)return;const k=key(text);if(!k)return;const prev=candidates.get(k);if(!prev||prev.score<score)candidates.set(k,{text,score});};
 const m=meeting(source);
 if(m){add(m.actor,90);add(m.att,60);if(m.topic)m.topic.split(/,\s*|\s+ve\s+/u).forEach(x=>add(x,58));}
 // Named entities and repeated phrases retrieved from the text itself.
 const named=source.match(/(?:\b[A-ZÇĞİÖŞÜ]{2,8}\b(?:\s+|$))?(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,})(?:\s+(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]{2,}|[A-ZÇĞİÖŞÜ]{2,8})){1,5}/gu)||[];
 for(const n of named)add(n,36+overlap(n,title)*7);
 for(const x of [data.keywords,data.tags].join(',').split(/[,;\n]+/)){if(x&&overlap(x,source)>=Math.min(2,contentTokens(x).length))add(x,35+overlap(x,title)*3);}
 const freq=new Map();for(const t of contentTokens(body+' '+desc)){const k=term(t);const o=freq.get(k)||{text:t,n:0};o.n++;freq.set(k,o);}
 for(const [k,o] of freq)if(o.n>=2||contentTokens(title).map(term).includes(k))add(o.text,10+Math.min(o.n,6)*3+(contentTokens(title).map(term).includes(k)?14:0));
 for(const line of [title,desc,...sentences(body).slice(0,12)]){const ts=tokens(line);for(let i=0;i<ts.length-1;i++){const a=ts[i],b=ts[i+1];if(!stop.has(term(a))&&!stop.has(term(b))&&a.length>=3&&b.length>=3&&!/^\d+$/.test(a+b)){const p=a+' '+b;add(p,13+overlap(p,title)*5+(freq.get(term(a))?.n||0)+(freq.get(term(b))?.n||0));}}}
 if(r?.focus&&overlap(r.focus,source))add(r.focus,50);
 const result=[];
 for(const {text} of [...candidates.values()].sort((a,b)=>b.score-a.score)){const k=key(text),nt=contentTokens(text).map(term);if(result.some(x=>key(x)===k||(' '+key(x)+' ').includes(' '+k+' ')||(' '+k+' ').includes(' '+key(x)+' ')||(nt.length>=2&&nt.every(w=>contentTokens(x).map(term).includes(w)))))continue;result.push(text);if(result.length>=6)break;}
 return result;
}
const months='ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık';
const cities='İstanbul|Ankara|İzmir|Ümraniye|Çekmeköy|Aksaray|Manisa|Denizli|Hatay|Bursa|Mersin|Isparta|Antalya|Adana|Samsun|Erzurum|Eskişehir|Kırıkkale|Diyarbakır|Van|Kars|Konya|Trabzon|Türkiye|Akhisar|Milas|Marmaris|Tarsus|Esenyurt|Kartal|Kadıköy|Pendik|Üsküdar|Maltepe|Sarıyer|Çatalca|Silivri|Tuzla|Şile|Fatih|Beşiktaş|Gaziosmanpaşa|Sultangazi|Eyüpsultan|Kocaeli|Gaziantep|Balıkesir|Aydın|Tekirdağ|Elazığ|Malatya|Çorum|Bolu|Muğla|Sivas|Tokat|Adıyaman|Kahramanmaraş|Şanlıurfa|Mardin';
const questions=[
 {id:'who',name:'Kim?',hint:'Kişi, kurum, ekip veya tarafı açıkça belirtin.',rules:[/\b[A-ZÇĞİÖŞÜ]{2,8}\b(?:\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+){1,5}/u,/(?:[A-ZÇĞİÖŞÜ][a-zçğıöşü]+\s+){1,6}(?:Başkanlığı|Belediyesi|Valiliği|Bakanlığı|Üniversitesi|Federasyonu|Derneği|Müdürlüğü|Kulübü|Başkanı|Milletvekili|Bakanı)\b/u,/(?:Başkan|Bakan|Milletvekili|Vali|Kaymakam|Prof\. Dr\.|Doç\. Dr\.)\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+(?:\s+[A-ZÇĞİÖŞÜ][a-zçğıöşü]+){1,3}/u,/\b(?:\d+\s+)?(?:ilçenin temsilcileri|öğrenciler|vatandaşlar|ekipler|sporcular|yetkililer|işçiler|katılımcılar|temsilciler)\b/iu]},
 {id:'what',name:'Ne?',hint:'Gerçekleşen olay, karar veya açıklamayı yazın.',rules:[/(?:bir araya geldi|toplandı|düzenlendi|gerçekleştirildi|karar alındı|açıklandı|duyuruldu|imzalandı|başladı|tamamlandı|sona erdi|ziyaret etti|ziyaretinde bulundu|göreve başladı|istifa etti|kabul edildi|reddedildi|hayata geçirildi|hizmete açıldı|kazandı|kaybetti|teslim edildi|ele alındı|değerlendirildi|görüşüldü|açıklamada bulundu|açıkladı|bildirdi|belirtti|tepki gösterdi|uyarıda bulundu|çağrıda bulundu|meydana geldi|yaşandı|yakalandı|tutuklandı|yapıldı|yayımlandı|katıldı|devam ediyor|açtı|bulundu)/iu]},
 {id:'where',name:'Nerede?',hint:'Şehir, ilçe, mahalle, kurum veya etkinlik mekânını belirtin.',rules:[new RegExp("(?:"+cities+")[’'](?:da|de|ta|te|nda|nde)\\b","iu"),/(?:[A-ZÇĞİÖŞÜ][\p{L}’'-]+(?:\s+|$)){1,5}(?:Salonu|Merkezi|Binası|Meydanı|Parkı|Stadı|Okulu|Mahallesi|İlçesi|Yerleşkesi)\s*[’']?(?:nda|nde|da|de|ta|te)\b/u,/(?:mahalle|ilçe|salon|merkez|stadyum|meydan|kampüs|kongre merkezi)(?:sinde|inde|ında|da|de)\b/iu]},
 {id:'when',name:'Ne zaman?',hint:'Olayın tarihi, günü veya zaman aralığını yazın; yayın tarihi tek başına yeterli değil.',rules:[new RegExp('\\b\\d{1,2}\\s*(?:'+months+')(?:\\s+\\d{4})?\\b','iu'),/\b\d{1,2}[./-]\d{1,2}[./-]\d{2,4}\b/u,/\b(?:saat\s+\d{1,2}(?:[.:]\d{2})?|bugün|dün|yarın|bu sabah|bu akşam|geçen hafta|geçen ay|geçtiğimiz günlerde|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar günü)\b/iu,/\b(?:19|20)\d{2}\s+(?:yılında|yılı içinde|yılının)\b/u]},
 {id:'why',name:'Neden?',hint:'Neden, amaç veya gerekçeyi açıkça belirtin.',rules:[/(?:amacıyla|amacını taşıyor|nedeniyle|sebebiyle|dolayısıyla|gerekçesiyle|hedefiyle|hedefleniyor|güçlendirilmesine yönelik|geliştirilmesine yönelik|artırılmasına yönelik|önlemek için|sağlamak için|güçlendirmek için|desteklemek için|artırmak için|amacı ile)/iu]},
 {id:'how',name:'Nasıl?',hint:'Yöntemi, işleyişi, araçları veya süreci açıklayın.',rules:[/(?:iş birliğiyle|işbirliğiyle|aracılığıyla|vasıtasıyla|yoluyla|oy birliğiyle|oy çokluğuyla|oylamayla|saha çalışmalarıyla|denetimlerle|eğitimlerle|protokolle|ziyaretler kapsamında|toplantıda[^.!?]{0,100}(?:karar|görüş|değerlendirme)|(?:istişarelerde bulunuldu|istişare edildi|görüş alışverişinde bulunuldu|sunum yapıldı|oylamaya sunuldu|toplantı düzenlendi))/iu]}
];
function fiveN1K(data){
 const body=clean(data.body), lead=clean(data.firstParagraph||sentences(data.body)[0]||'');
 // The summary is deliberately not treated as the article's lead.
 const find=(text,rules)=>{for(const s of sentences(text)){for(const rule of rules){const match=s.match(rule);if(match){let part=s;if(len(s)>190){const i=match.index||0;const start=Math.max(0,i-55),end=Math.min(s.length,i+match[0].length+65);part=(start?'…':'')+s.slice(start,end).trim()+(end<s.length?'…':'');}return {match:match[0],evidence:part};}}}return null;};
 const rows=questions.map(q=>{const l=find(lead,q.rules),b=l||find(data.body||'',q.rules);return {id:q.id,name:q.name,hint:q.hint,lead:l,body:b,state:l?'lead':b?'body':body?'missing':'unknown'};});
 return {rows,leadCount:rows.filter(q=>q.lead).length,bodyCount:rows.filter(q=>q.body).length,hasBody:!!body,leadText:lead};
}
function subcategory(data){const opts=data.subcategoryOptions||[],src=clean([data.title,data.description,data.body].join(' '));let ranked=opts.map(text=>({text,score:overlap(text,data.title)*4+overlap(text,src)})).sort((a,b)=>b.score-a.score);return ranked[0]?.score>=2&&ranked[0].score>(ranked[1]?.score||0)?ranked[0].text:'';}
function smartSlug(data,heads,kws){
 const current=clean(data.title)||heads[0]?.text||kws[0]||'';
 const raw=E.slugify(current).split('-').filter(x=>x&&!['ve','ile','icin','olarak','hakkinda','bir','bu','da','de','olan','tarafindan'].includes(x));
 // Keep whole words; do not change dates or names by truncating individual words.
 return raw.slice(0,11).join('-');
}
function articleTips(data,r){
 const out=[], body=clean(data.body),wc=count(body),sent=sentences(data.body).filter(finished);
 const freq={};for(const x of contentTokens(body)){const k=term(x);freq[k]=(freq[k]||0)+1;}
 const repeats=Object.entries(freq).filter(([k,n])=>n>=5&&n/wc>=.038).sort((a,b)=>b[1]-a[1]).slice(0,5);
 if(repeats.length)out.push('Sık tekrar edilen sözcükler: '+repeats.map(([k,n])=>k+' ('+n+')').join(', ')+'. Gereksiz tekrarları kontrol edin; özel isimleri değiştirmeyin.');
 const long=sent.filter(x=>count(x)>32);if(long.length)out.push(long.length+' uzun cümle saptandı. Gerekirse anlamı koruyarak bölün.');
 if(wc>300&&(data.headings||0)===0)out.push('Uzun haber: anlamlı ara başlıklar ekleyin.');
 if((data.paragraphs||0)<2&&wc>140)out.push('Haber metnini birkaç okunabilir paragrafa ayırın.');
 if(r?.items?.find(x=>x.label==='Görsel açıklaması')?.state==='warn')out.push('Kapak görseli için açıklayıcı ve doğru bir alt metin ekleyin.');
 if(!out.length)out.push(body?'Belirgin yapısal sorun saptanmadı. Haber doğruluğunu ve kaynakları ayrıca kontrol edin.':'Haber metni girildikten sonra öneriler oluşur.');
 return out;
}
function build(data,r){
 const sums=summaryCandidates(data),heads=headlineCandidates(data,sums),kw=keywords(data,r);
 return {summaries:sums,headlines:heads,keywords:kw,slug:smartSlug(data,heads,kw),five:fiveN1K(data),subcategory:subcategory(data),tips:articleTips(data,r)};
}
globalThis.ATLASSEO_LOCAL={build,summaryCandidates,headlineCandidates,keywords,fiveN1K,subcategory,smartSlug,articleTips,sentences};
})();
