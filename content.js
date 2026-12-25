(() => {
'use strict';
if(globalThis.__atlasSeoLoaded) return;
globalThis.__atlasSeoLoaded=true;
const E=globalThis.ATLASSEO,L=globalThis.ATLASSEO_LOCAL,P=globalThis.ATLASSEO_POS,A=globalThis.ATLAS;
const labels={title:'Başlık',slug:'Slug / URL',description:'Özet / meta açıklama',keywords:'Anahtar kelimeler',tags:'Etiketler',body:'İçerik metni',category:'Ana kategori',subcategory:'Alt kategori',alt:'Görsel açıklaması',image:'Kapak görseli'};
const names={
 title:['title','post_title','product_title','page_title','editor-post-title','post-title','article_title','headline','baslik','haber basligi'],
 slug:['slug','title_slug','post_slug','seo_slug','url_slug','permalink','seo url','burayi bos birak'],
 description:['summary','description','meta_description','meta_desc','seo_description','post_summary','ozet','ozet tanim','meta aciklama','spot','altmanset'],
 keywords:['keywords','meta_keywords','seo_keywords','anahtar kelimeler','anahtar kelime'],
 tags:['tags','tag-input','etiketler'],
 body:['content','post_content','product_description','page_content','editor-content','body','post_body','article_content','icerik','haber metni','metin','article'],
 category:['category_id','category','post_category_id','kategori','ana kategori'],
 subcategory:['subcategory_id','sub_category_id','subcategory','sub_category','alt kategori'],
 alt:['image_alt','image_description','image_caption','image_alt_text','alt_text','gorsel aciklamasi','goruntu aciklamasi'],
 image:['image_id','image_url','image','post_image','image_path','featured_image','cover_image','gorsel url','kapak gorseli','ana gonderi resmi']
};
const norm=s=>E.fold(s||'').replace(/[^a-z0-9]+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim();
const visible=el=>!!el&&el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0&&getComputedStyle(el).visibility!=='hidden';
const exact={title:'#title, input[name="title"],input[name="post_title"], .editor-post-title__input, .editor-post-title [contenteditable], [data-type="core/post-title"][contenteditable]',slug:'input[name="slug"],#post_name,input[name="post_name"]',description:'#yoast_wpseo_metadesc,#rank-math-description,textarea[name="meta_description"],input[name="meta_description"],textarea[name="seo_description"],input[name="seo_description"],textarea[name="summary"],textarea[name="excerpt"]',keywords:'input[name="keywords"]',tags:'#tag-input, input[name="tags"]',body:'#content_ifr, textarea[name="content"], textarea[name="post_content"], iframe[name="editor-canvas"], .block-editor-block-list__layout, .editor-styles-wrapper',category:'#categories, select[name="category_id"]',subcategory:'#subcategories, select[name="subcategory_id"]',alt:'input[name="image_description"]',image:'input[name="image_url"]'};
const editorForm=()=>{
 const known=document.querySelector('form#post');
 if(known)return known;
 // Gutenberg uses an application rather than a single form.
 if(document.querySelector('.interface-interface-skeleton,.editor-post-title__input,.block-editor-block-list__layout,iframe[name="editor-canvas"]'))return document.body;
 if(mode==='page')return null;
 const forms=[...document.querySelectorAll('form')].filter(f=>!f.querySelector('input[type=password]'));
 return forms.find(f=>f.querySelector('textarea,[contenteditable=true],iframe')&&f.querySelector('input[name*=title],input[id*=title],input[name*=baslik],input[name*=headline]'))||(mode==='editor'?document.body:null);
};
let mapped={},host=null,shadow=null,tab='checks',focus='',forced=false,lastSig='',fields={},data={},result=null,local=null,lastAction='',ready=false,lastUrl=location.href;
const storageKey='atlasSEO-mapping-'+location.origin,positionKey='atlasSEO-position-'+location.origin;
let savedPosition=null,dragging=null,ignoreLaunchUntil=0;
let mode='auto',profile='auto',isNews=false,techRows=[],googleState={status:'idle'},googleRequest=0,siteRequest=0,siteRows=[],siteBusy=false;
const profileKey='atlas-profile-'+location.origin;
function valid(el){return !/password|token|secret|api.?key|csrf|credit.?card|username/i.test([el.name,el.id,el.autocomplete].join(' '))&&!el.closest('[data-atlas-seo], form:has(input[type=password])')&&!(el.matches('input')&&['password','email','checkbox','radio','submit','button','reset','number','date','datetime-local','time','search'].includes(el.type));}
function selector(el){
 if(el.id)return '#'+CSS.escape(el.id);
 if(el.name){const s=el.tagName.toLowerCase()+'[name='+JSON.stringify(el.name)+']';if(document.querySelectorAll(s).length===1)return s;}
 const path=[];for(let a=el;a&&a!==document.documentElement;a=a.parentElement){if(a.id){path.unshift('#'+CSS.escape(a.id));break;}let siblings=a.parentElement?Array.from(a.parentElement.children).filter(x=>x.tagName===a.tagName):[];path.unshift(a.tagName.toLowerCase()+(siblings.length>1?':nth-of-type('+(siblings.indexOf(a)+1)+')':''));}return path.join(' > ');
}
function info(el){
 const direct=Array.from(el.labels||[]).map(l=>l.innerText).join(' ')||el.getAttribute('aria-label')||'';
 let near='';
 for(let a=el.parentElement,i=0;a&&i<3;a=a.parentElement,i++){
  const l=Array.from(a.children).find(x=>x.matches('label,.control-label,.form-label,legend'));
  if(l){near=l.innerText||'';break;}if(a.previousElementSibling?.matches('label,.control-label,.form-label')){near=a.previousElementSibling.innerText;break;}
 }
 return {label:clean(direct||near),raw:[el.name,el.id,el.placeholder,el.getAttribute('data-name')].filter(Boolean)};
}
function scoreField(el,key){
 const inf=info(el), aliases=names[key].map(norm), ns=inf.raw.map(norm), label=norm(inf.label);let best=0;
 for(const x of aliases){for(const n of ns){if(n===x)best=Math.max(best,100);else if((' '+n+' ').includes(' '+x+' '))best=Math.max(best,64);}if(label===x)best=Math.max(best,93);else if(label&&(' '+label+' ').includes(' '+x+' '))best=Math.max(best,72);}
 if(key==='category'&&/sub.?category|alt kategori/i.test(inf.raw.join(' ')+' '+inf.label))return 0;
 if(key==='subcategory'&&el.tagName!=='SELECT')return 0;
 if((key==='category'||key==='subcategory')&&el.tagName==='SELECT')best+=best?12:0;
 if(['title','slug','description','keywords','alt'].includes(key)&&!el.matches('input:not([type=hidden]),textarea,[contenteditable=true]'))return 0;
 if(key==='body'){
  if(!el.matches('textarea,iframe,[contenteditable=true],[contenteditable=""]'))return 0;
  if(el.tagName==='IFRAME'&&(/_ifr$|tinymce|tox-edit-area/i.test(el.id+' '+el.className)||el.closest('.tox,.mce-container')))best=Math.max(best,120);
  if(el.matches('[contenteditable]')&&(el.matches('.ck-editor__editable,.ql-editor,.note-editable,.ProseMirror')||el.closest('.ck-editor,.note-editor')))best=Math.max(best,115);
  if(el.tagName==='TEXTAREA'&&/summary|description|keyword|ozet|yorum/i.test(inf.raw.join(' ')))return 0;
 }
 if(key!=='image'&&!visible(el)&&!['body','category','subcategory'].includes(key))return 0;
 if(visible(el))best+=best?5:0;
 return best;
}
function candidates(){const root=editorForm();if(!root)return [];return Array.from(root.querySelectorAll('input,textarea,select,iframe,[contenteditable="true"],[contenteditable=""],img')).filter(valid).filter(e=>!e.matches('input[type=hidden]')||e.name==='post_image_id').filter(e=>e.tagName!=='IMG'||visible(e));}
function detect(){
 const cand=candidates(),found={},used=new Set(),root=editorForm();if(!root)return found;
 for(const key of ['title','slug','description','keywords','tags','body','subcategory','category','alt','image']){
  if(mapped[key]==='__none')continue;
  let el;if(mapped[key]){try{el=document.querySelector(mapped[key]);}catch{}if(!el||!valid(el)||!root.contains(el)||used.has(el))el=null;}
  if(!el&&exact[key]){for(const query of exact[key].split(',')){const c=root.querySelector(query.trim());if(c&&valid(c)&&!used.has(c)){el=c;break;}}}
  if(!el)el=cand.filter(e=>!used.has(e)&&e.tagName!=='IMG').map(e=>[e,scoreField(e,key)]).filter(x=>x[1]>=60).sort((a,b)=>b[1]-a[1])[0]?.[0];
  if(el){found[key]=el;used.add(el);}
 }
 if(found.body?.tagName==='TEXTAREA'){const t=found.body,fr=document.getElementById(t.id+'_ifr')||t.parentElement?.querySelector('iframe.tox-edit-area__iframe,iframe[id$="_ifr"]');if(fr&&visible(fr))found.body=fr;}
 if(!found.image&&mapped.image!=='__none')found.image=cand.find(e=>e.tagName==='IMG'&&/post.?image|featured.?image|cover.?image|image.?preview|selected.?image/i.test([e.id,e.className,e.parentElement?.className,e.parentElement?.parentElement?.className].join(' ')));
 return found;
}
function value(el){if(!el)return '';if(el.tagName==='SELECT'){const opt=el.selectedOptions?.[0];return opt&&el.value!==''&&el.value!=='0'?clean(opt.textContent):'';}return clean(el.value??el.textContent);}
function readBody(el){
 if(!el)return null;let root;
 if(el.tagName==='IFRAME'){try{root=el.contentDocument?.body;}catch{}if(!root)return null;}
 else if(el.tagName==='TEXTAREA'){const val=el.value||'';if(/<\/?(?:p|div|h[1-6]|br|strong|span|ul|li)(?:\s|>)/i.test(val))root=new DOMParser().parseFromString(val,'text/html').body;else{const p=val.split(/\n+/).map(clean).filter(Boolean);return {body:clean(val),firstParagraph:p[0]||'',paragraphs:p.length,headings:0};}}
 else root=el;
 const blockNodes=Array.from(root.querySelectorAll('p,div,h1,h2,h3,h4,h5,h6,li,blockquote')).filter(n=>!n.querySelector('p,div,h1,h2,h3,h4,h5,h6,li,blockquote')).filter(n=>clean(n.textContent));const blocks=blockNodes.map(n=>clean(n.textContent));
 const paras=Array.from(root.querySelectorAll('p,div,li,blockquote')).filter(n=>!n.querySelector('p,div,li,blockquote')).map(n=>clean(n.textContent)).filter(Boolean);
 const text=blocks.length?blocks.join('\n'):clean(root.innerText||root.textContent);
 const fmt=n=>n.nodeType===3?n.textContent:n.nodeType===1?(n.tagName==='BR'?'\n':(['B','STRONG'].includes(n.tagName)?'**'+clean(n.textContent)+'**':Array.from(n.childNodes).map(fmt).join(''))):'';
 const formattedBody=blockNodes.length?blockNodes.map(n=>/^H[1-6]$/.test(n.tagName)?'**'+clean(n.textContent)+'**':clean(fmt(n))).join('\n\n'):text;
 return {body:text,formattedBody,firstParagraph:paras[0]||blocks[0]||text.split('\n')[0]||'',paragraphs:paras.length||text.split(/\n+/).filter(Boolean).length,headings:root.querySelectorAll('h1,h2,h3,h4,h5,h6').length,headingTexts:Array.from(root.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(x=>clean(x.textContent)).filter(Boolean)};
}
function read(f){
 const b=readBody(f.body),im=f.image,imVal=im?.tagName==='IMG'?(im.getAttribute('src')||''):value(im);
 let preview=mapped.image!=='__none'?editorForm()?.querySelector('img.featured-image, img.cover-image, img[data-featured-image]'):null;if(!preview&&(f.alt||im)&&mapped.image!=='__none'){for(let p=(f.alt||im).parentElement,i=0;p&&i<5;p=p.parentElement,i++){const imgs=Array.from(p.querySelectorAll('img')).filter(x=>visible(x)&&x.naturalWidth>30&&!/avatar|logo|placeholder|default|no-image|no_image/i.test((x.getAttribute('src')||'')+' '+x.className));if(imgs.length===1){preview=imgs[0];break;}if(imgs.length>1)break;}}
 const otherImage=!!value(editorForm()?.querySelector('input[name="post_image_id"]'));let tags=value(f.tags);try{const t=JSON.parse(tags);if(Array.isArray(t))tags=t.map(x=>x.value||'').join(',');}catch{}
 let titleValue=value(f.title);
 if(!titleValue&&f.body?.tagName==='IFRAME'){try{titleValue=clean(f.body.contentDocument?.querySelector('[data-type="core/post-title"],.editor-post-title__input,.wp-block-post-title')?.textContent||'');}catch{}}
 const detected=Object.fromEntries(Object.keys(labels).map(k=>[k,!!f[k]]));detected.title=!!f.title||!!titleValue;detected.body=!!b;detected.image=!!im||!!preview;
 return {...(b||{}),title:titleValue,slug:value(f.slug),description:value(f.description),keywords:value(f.keywords),tags,category:value(f.category),subcategory:value(f.subcategory),subcategoryAvailable:!!f.subcategory&&Array.from(f.subcategory.options||[]).some(o=>o.value&&o.value!=='0'),categoryOptions:Array.from(f.category?.options||[]).filter(o=>o.value&&o.value!=='0').map(o=>clean(o.textContent)),subcategoryOptions:Array.from(f.subcategory?.options||[]).filter(o=>o.value&&o.value!=='0').map(o=>clean(o.textContent)),alt:value(f.alt),image: mapped.image!=='__none'&&(!!preview||otherImage||!!(imVal&&imVal!=='0'&&!/placeholder|default|no-image|no_image/i.test(imVal))),detected,news:!!f.title&&/haber|news|article_title/i.test([f.title.name,f.title.id,info(f.title).label].join(' ')),product:!!f.title&&/product|ürün/i.test([f.title.name,f.title.id,info(f.title).label].join(' '))};
}
function mount(){
 if(host)return;host=document.createElement('div');host.setAttribute('data-atlas-seo','');host.style.cssText='all:initial;position:fixed!important;z-index:2147483646!important;left:0px!important;top:0px!important;right:auto!important;bottom:auto!important;width:420px!important;max-width:calc(100vw - 16px)!important;margin:0!important;transform:none!important;display:block!important;box-sizing:border-box!important;';document.documentElement.appendChild(host);shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML='<style>'+globalThis.ATLASSEO_CSS+'</style><div class="shell"><header class="head" title="Paneli tutup sürükleyin"><span class="brandmark" aria-hidden="true"><span class="symbol"></span></span><div><div class="headname">SEO Atlas <span class="pro">PRO</span></div><div class="headsub">İçerik & teknik SEO</div></div><span class="spacer"></span><button class="iconbutton" id="refresh" aria-label="Yeniden analiz et" title="Yeniden analiz et">↻</button><button class="iconbutton" id="move" aria-label="Panel konumunu değiştir" title="Paneli diğer yana taşı">⇄</button><button class="iconbutton" id="min" aria-label="Küçült" title="Küçült">−</button><button class="iconbutton" id="close" aria-label="Paneli kapat" title="Kapat">×</button></header><div class="modebar"><select id="mode" aria-label="Analiz türü"><option value="auto">Otomatik</option><option value="page">Web sayfası</option><option value="editor">İçerik editörü</option></select><select id="profile" aria-label="İçerik profili"><option value="auto">Akıllı profil</option><option value="general">Genel SEO</option><option value="commerce">E-ticaret SEO</option><option value="service">Kurumsal / hizmet</option><option value="blog">Blog / içerik</option><option value="news">Haber SEO</option></select></div><div id="score" class="score"></div><nav class="tabs"><button class="tab active" data-tab="checks">Analiz</button><button class="tab" data-tab="suggestions">Öneriler</button><button class="tab" data-tab="technical">Teknik</button><button class="tab" data-tab="google">Google</button><button class="tab news-tab" data-tab="five">5N1K</button><button class="tab news-tab" data-tab="ethics">Editoryal</button><button class="tab" data-tab="preview">Önizleme</button><button class="tab" data-tab="fields">Alanlar</button></nav><div class="main"><section id="focus"><label class="focuslabel" for="focusInput">Odak anahtar ifade</label><div class="focusrow"><input class="focusinput" id="focusInput" placeholder="Otomatik öneri" autocomplete="off"><button class="smallbtn" id="resetFocus">Otomatik</button></div></section><div id="pane"></div></div><div id="actionStatus" class="actionstatus" role="status" hidden></div><div class="foot"><span><span class="dot"></span> Yerel analiz · Google sıralama ölçümü değil</span><span>v4.0</span></div></div><button class="launch" id="launch" hidden>SEO analizi <b id="launchScore">—</b></button>';
 shadow.querySelector('#mode').value=mode;shadow.querySelector('#profile').value=profile;
 shadow.querySelector('#mode').addEventListener('change',e=>{mode=e.target.value;lastSig='';shadow.querySelector('#pane').innerHTML='';googleState={status:'idle'};googleRequest++;siteRequest++;siteRows=[];siteBusy=false;refresh(true);});
 shadow.querySelector('#profile').addEventListener('change',e=>{profile=e.target.value;try{chrome.storage.local.set({[profileKey]:profile});}catch{}lastSig='';refresh(true);});
 shadow.querySelector('#refresh').addEventListener('click',()=>{lastSig='';refresh(true);showStatus('Analiz güncellendi.');});
 shadow.querySelector('#move').addEventListener('click',()=>{const r=host.getBoundingClientRect(),vw=document.documentElement.clientWidth;const left=savedPosition?savedPosition.rx<.5:r.left+r.width/2<vw/2;placePanel(left?vw-r.width-8:8,r.top,true);});
 attachDrag(shadow.querySelector('.head'),false);attachDrag(shadow.querySelector('#launch'),true);
 window.addEventListener('resize',()=>{if(host)restorePosition();});
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(()=>{if(!dragging&&host)restorePosition();});ro.observe(host);}
 shadow.querySelector('#min').addEventListener('click',()=>minimize(true));shadow.querySelector('#close').addEventListener('click',()=>{host.style.setProperty('display','none','important');});shadow.querySelector('#launch').addEventListener('click',()=>{if(Date.now()>=ignoreLaunchUntil)minimize(false);});
 shadow.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{if(tab!==b.dataset.tab)shadow.querySelector('#pane').innerHTML='';tab=b.dataset.tab;shadow.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));render(true);}));
 shadow.querySelector('#focusInput').addEventListener('input',e=>{focus=e.target.value;refresh(true);});
 shadow.querySelector('#resetFocus').addEventListener('click',()=>{focus='';shadow.querySelector('#focusInput').value='';refresh(true);});
 shadow.querySelector('#pane').addEventListener('click',async e=>{if(e.target.closest('[data-site-check]')){await runSiteCheck();return;}if(e.target.closest('[data-google-run]')){await runGoogle();return;}const g=e.target.closest('[data-google-link]');if(g){await googleLink(g.dataset.googleLink);return;}if(e.target.closest('[data-report]')){await copyReport();return;}if(e.target.closest('[data-download]')){downloadReport();return;}if(e.target.closest('[data-open-technical]')){shadow.querySelector('[data-tab=technical]').click();return;}if(e.target.closest('[data-open-five]')){shadow.querySelector('[data-tab="five"]').click();return;}const b=e.target.closest('[data-copy],[data-apply]');if(!b)return;if(b.hasAttribute('data-apply')){const msg=applyValue(b.dataset.apply,b.dataset.value||'');showStatus(msg);refresh(true);return;}try{await copyText(b.dataset.copy);showStatus('Panoya kopyalandı.');}catch{showStatus('Kopyalanamadı; metni elle seçebilirsiniz.');}});
 shadow.querySelector('#pane').addEventListener('change',async e=>{const el=e.target.closest('select[data-field]');if(!el)return;if(!el.value)delete mapped[el.dataset.field];else mapped[el.dataset.field]=el.value;try{await chrome.storage.local.set({[storageKey]:mapped});}catch{}refresh(true);});
 restorePosition();
}

function showStatus(msg){lastAction=msg;const el=shadow.querySelector('#actionStatus');if(el){el.textContent=msg;el.hidden=false;}setTimeout(()=>{if(lastAction===msg&&el)el.hidden=true;},4200);}
function setNative(el,v){
 const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;
 const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;if(setter)setter.call(el,v);else el.value=v;
 el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
}
function applyValue(key,text){
 if(!['title','description','slug','keywords','tags','category','subcategory'].includes(key))return 'Bu alana otomatik uygulama yok.';
 if(data.page)return 'Web sayfası salt okunurdur. İçerik editöründen uygulayın.';
 const f=detect()[key];if(!f||!editorForm()?.contains(f))return 'Alan bulunamadı. Alanlar sekmesinden eşleştirin.';
 if(!text)return 'Boş öneri uygulanmadı.';
 if(!valid(f)||f.readOnly||f.disabled)return 'Bu alan düzenlenemiyor.';
 try{
  if(['title','description','keywords'].includes(key)&&value(f)&&value(f)!==text&&!window.confirm(labels[key]+' alanındaki mevcut metin değiştirilsin mi?'))return 'Değişiklik iptal edildi.';
  if(key==='slug'&&value(f)&&value(f)!==text&&!window.confirm('Mevcut sayfa URL’si değişebilir. Yayınlanmış sayfalarda yönlendirme gerekir. Slug alanına bu öneriyi yazmak istiyor musunuz?'))return 'Slug değişikliği iptal edildi.';
  if(key==='category'||key==='subcategory'){
   if(f.tagName!=='SELECT')return 'Kategori seçimi için gerçek açılır alanı eşleştirin.';
   const option=Array.from(f.options).find(o=>o.value&&o.value!=='0'&&norm(o.textContent)===norm(text));
   if(!option)return 'Bu seçenek mevcut kategori listesinde yok.';
   setNative(f,option.value);return labels[key]+' alanına uygulandı. Henüz kaydedilmedi.';
  }
  if(key==='tags'){
   if(value(f)&&!window.confirm('Mevcut etiketler önerilen etiketlerle değiştirilsin mi?'))return 'Etiket değişikliği iptal edildi.';
   if(f.previousElementSibling?.matches('.tagify')||f.closest('.tagify')||!visible(f)||value(f).startsWith('['))return 'Etiket bileşenine güvenli erişim yok. Kopyala seçeneğini kullanın.';
  }
  if(!f.matches('input,textarea')||f.readOnly||f.disabled)return 'Bu alan düzenlenemiyor.';
  if(f.maxLength>0&&text.length>f.maxLength)return 'Öneri alanın karakter sınırını aşıyor.';
  setNative(f,text);return labels[key]+' alanına uygulandı. Henüz kaydedilmedi.';
 }catch{return 'Alan güncellenemedi. Kopyala seçeneğini kullanın.';}
}
function controls(key,text){return '<div class="actions"><button class="copy" data-copy="'+esc(text)+'">Kopyala</button>'+(!data.page&&fields[key]&&fields[key].matches('input,textarea,select')?'<button class="apply" data-apply="'+esc(key)+'" data-value="'+esc(text)+'">Uygula</button>':'')+'</div>';}
function suggestionCard(key,text,reason){
 return '<div class="suggestion"><div class="suggestiontext">'+esc(text)+'</div><div class="meta">'+esc(reason)+' • '+[...text].length+' karakter</div>'+controls(key,text)+'</div>';
}
function renderSuggestions(r,d){
 const a=local;if(!isNews)return renderGeneralSuggestions(r,d);let html='<div class="subtitle">Manşet önerileri</div><p class="muted">Kaynak metne bağlı alternatifler; editör onayı gereklidir.</p>';
 html+=a.headlines.length?a.headlines.map(h=>suggestionCard('title',h.text,h.reason)).join(''):'<div class="note">Yeterli, tamamlanmış bir alternatif saptanmadı.</div>';
 if(a.headlines.length&&a.headlines.length<5)html+='<div class="meta">Kaynak metin '+a.headlines.length+' güvenli alternatif sağladı; eksik bilgi tamamlanmadı.</div>';
 html+='<div class="subtitle">Meta açıklama</div>'+(a.summaries.length?a.summaries.map(x=>suggestionCard('description',x.text,x.origin+([...x.text].length>=140&&[...x.text].length<=160?' • hedef aralıkta':' • hedef dışında'))).join(''):'<div class="note warning">Uygun tamamlanmış cümle saptanmadı. Açıklamayı editör yazmalı; metin yarıda kesilmedi.</div>');
 html+='<div class="subtitle">Slug</div>'+(a.slug?suggestionCard('slug',a.slug,'Başlıktan düzenlendi'):'<div class="note">Başlık girin.</div>');
 html+='<div class="subtitle">Anahtar kelimeler ve etiketler</div>';
 if(a.keywords.length){const phrase=a.keywords.join(', ');html+='<div class="suggestion"><div class="chips">'+a.keywords.map(k=>'<span>'+esc(k)+'</span>').join('')+'</div><div class="meta">Kaynakta bulunan '+a.keywords.length+' ifade</div><div class="actions"><button class="copy" data-copy="'+esc(phrase)+'">Kopyala</button>'+(!d.page&&fields.keywords?'<button class="apply" data-apply="keywords" data-value="'+esc(phrase)+'">Anahtar kelimeye uygula</button>':'')+(!d.page&&fields.tags?'<button class="apply" data-apply="tags" data-value="'+esc(phrase)+'">Etiketlere uygula</button>':'')+'</div></div>';}
 else html+='<div class="note">İçerik girildikten sonra oluşur.</div>';
 html+='<div class="subtitle">Kategori önerisi</div>';
 const cat=r.categoryGuess,valid=d.categoryOptions.some(x=>norm(x)===norm(cat));
 html+='<div class="suggestion"><div class="suggestiontext">'+esc(cat||'Belirgin kategori saptanmadı')+'</div><div class="meta">Seçili: '+esc(d.category||'Yok')+'</div>'+(valid&&cat?controls('category',cat):cat?'<div class="meta">Bu kategori mevcut listede yok.</div>':'')+'</div>';
 if(a.subcategory)html+=suggestionCard('subcategory',a.subcategory,'Mevcut alt kategori listesine göre');
 else html+='<p class="muted">Uygun alt kategori saptanmadı. Ana kategori değişirse alt seçenekler yeniden okunur.</p>';
 html+='<div class="subtitle">Haber metni önerileri</div><div class="note"><ul>'+a.tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>';
 html+='<div class="note">Öneriler ücretsiz yerel kurallarla oluşturulur. Uygula yalnızca form alanını değiştirir; kaydetmez veya yayınlamaz.</div>';
 return html;
}
function renderFive(){
 const f=local.five;
 if(!f.hasBody)return '<div class="note warning">Haber metni bulunamadı veya boş. TinyMCE alanını eşleştirin.</div>';
 const style={lead:['✓','pass','Girişte ipucu var'],body:['↳','warn','Metinde var; girişte yok'],missing:['!','fail','Belirgin ipucu bulunamadı'],unknown:['—','unknown','Ölçülemedi']};
 return '<div class="five-stats"><div><b>'+f.leadCount+'/6</b><span>Haber girişi</span></div><div><b>'+f.bodyCount+'/6</b><span>Tüm haber</span></div></div><p class="muted">Sözcük ve bağlam ipuçlarına dayanır. Bilginin doğru ve yeterli olduğunu editör doğrulamalıdır.</p>'+f.rows.map(q=>{const st=style[q.state],hit=q.lead||q.body;return '<div class="suggestion"><div class="fivehead"><strong>'+esc(q.name)+'</strong><span class="'+st[1]+'">'+st[0]+' '+st[2]+'</span></div>'+(hit?'<div class="evidence">'+esc(hit.evidence)+'</div>':'')+'<div class="meta">'+esc(q.hint)+'</div></div>';}).join('')+'<div class="note">5N1K değerlendirmesi SEO puanından ayrıdır. Olay tarihi girilmediyse sistem bugünün tarihini eklemez.</div>';
}


function placePanel(x,y,persist=false){
 if(!host)return;const r=host.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
 const pos=P.clamp(x,y,r.width,r.height,vw,vh);
 host.style.setProperty('left',pos.x+'px','important');host.style.setProperty('top',pos.y+'px','important');host.style.setProperty('right','auto','important');host.style.setProperty('bottom','auto','important');
 if(persist){savedPosition=P.ratios(pos);try{chrome.storage.local.set({[positionKey]:savedPosition}).catch(()=>{});}catch{}}
}
function restorePosition(){
 if(!host)return;const r=host.getBoundingClientRect(),vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
 const pos=savedPosition?P.fromRatios(savedPosition,r.width,r.height,vw,vh):P.clamp(vw-r.width-16,68,r.width,r.height,vw,vh);
 placePanel(pos.x,pos.y,false);
}
function attachDrag(handle,launcher){
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||(!launcher&&e.target.closest('button,input,select,textarea,a')))return;
  const r=host.getBoundingClientRect();dragging={handle,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:r.left,y:r.top,moved:false};
  try{handle.setPointerCapture(e.pointerId);}catch{}
  if(!launcher)e.preventDefault();
 });
 window.addEventListener('pointermove',e=>{
  if(!dragging||dragging.handle!==handle||dragging.id!==e.pointerId)return;
  const dx=e.clientX-dragging.sx,dy=e.clientY-dragging.sy;
  if(!dragging.moved&&Math.hypot(dx,dy)<5)return;
  dragging.moved=true;handle.classList.add('dragging');placePanel(dragging.x+dx,dragging.y+dy,false);e.preventDefault();
 },{capture:true,passive:false});
 const finish=e=>{
  if(!dragging||dragging.handle!==handle||dragging.id!==e.pointerId)return;
  const moved=dragging.moved;dragging=null;handle.classList.remove('dragging');
  if(moved){const r=host.getBoundingClientRect();placePanel(r.left,r.top,true);if(launcher)ignoreLaunchUntil=Date.now()+350;}
  try{if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);}catch{}
 };
 window.addEventListener('pointerup',finish,true);window.addEventListener('pointercancel',finish,true);handle.addEventListener('lostpointercapture',finish);
}
function rowsHTML(rows){return rows.map(x=>'<div class="check auditrow"><span class="mark '+esc(x.state)+'">'+({pass:'✓',warn:'!',fail:'×',unknown:'?'})[x.state]+'</span><div class="checkbody"><div class="checkname">'+esc(x.name)+'</div><div class="detail">'+esc(x.detail)+'</div></div></div>').join('');}
function renderGeneralSuggestions(r,d){
 const a=local;let h='<div class="subtitle">İyileştirme önerileri</div>';
 h+=(a.headlines.length?a.headlines.map(x=>suggestionCard('title',x.text,x.reason)).join(''):'<div class="note">Başlığı arama niyetine göre sade ve özgün tutun.</div>');
 h+='<div class="subtitle">Meta açıklama</div>'+(a.summaries.length?a.summaries.map(x=>suggestionCard('description',x.text,x.origin||'Metinden çıkarıldı')).join(''):'<div class="note">Sayfanın benzersiz değerini kısa, tam cümleyle açıklayın.</div>');
 h+='<div class="subtitle">Kısa URL önerisi</div>'+(a.slug?suggestionCard('slug',a.slug,'65 karaktere kadar, tam kelimelerle'):'<div class="note">Başlık bulunamadı.</div>');
 if(d.page||d.slug)h+='<div class="note warning">Yayımlanmış URL’yi değiştirirseniz 301 yönlendirmesi, canonical ve iç bağlantı güncellemesi gerekir. Ana sayfa veya ürün varyantı URL’sini otomatik değiştirmeyin.</div>';
 h+='<div class="subtitle">Anahtar ifade fikirleri</div>'+ (a.keywords.length?'<div class="suggestion"><div class="chips">'+a.keywords.map(k=>'<span>'+esc(k)+'</span>').join('')+'</div>'+controls('keywords',a.keywords.join(', '))+'</div>':'<div class="note">İçerik bulunamadı.</div>');
 return h+'<div class="subtitle">İçerik kalitesi</div><div class="note"><ul>'+a.tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div><div class="note">Öneriler sayfanın metninden çıkarılır; Google arama hacmi veya yapay zekâ çıktısı değildir.</div>';
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return;}catch{}
 const el=document.createElement('textarea');el.value=text;el.style.cssText='position:absolute;left:-9999px;top:0;';shadow.appendChild(el);el.focus();el.select();const ok=document.execCommand('copy');el.remove();if(!ok)throw Error('Kopyalama başarısız');
}
function reportText(){
 return ['SEO Atlas Pro — SEO analiz raporu',new Date().toLocaleString('tr-TR'),data.page?location.href.split(/[?#]/)[0]:location.origin,data.title,'İçerik puanı: '+(result.score??'—')+'/100 (yerel sezgisel değerlendirme)','Profil: '+data.sector,'','İÇERİK',...result.items.map(x=>x.label+' — '+x.state+': '+x.detail),'','TEKNİK SEO',...[...techRows,...siteRows].map(x=>x.name+' — '+x.state+': '+x.detail),...(isNews?A.journalism(data,local).map(x=>x.name+' — '+x.detail):[]),'','URL önerisi: '+local.slug,googleState.data?'Google Lighthouse: '+JSON.stringify(googleState.data.scores):'Google ölçümü yapılmadı.','Not: Dizin ve sıralama garantisi değildir.'].join('\n');
}
async function copyReport(){try{await copyText(reportText());showStatus('Analiz raporu kopyalandı.');}catch{showStatus('Rapor kopyalanamadı.');}}
function downloadReport(){try{const href=URL.createObjectURL(new Blob(['\ufeff'+reportText()],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=href;a.download='seo-atlas-rapor.txt';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);showStatus('Rapor indirme isteği gönderildi.');}catch{showStatus('Rapor indirilemedi; kopyalama seçeneğini kullanın.');}}
function siteCheckHTML(){
 return '<div class="subtitle">Sunucu ve site dosyaları</div><div class="note">İsteğe bağlı, aynı kaynağa robots.txt ve sitemap.xml GET isteği; mevcut sayfa için güvenli bir HEAD isteği. Çerez gönderilmez, dış yönlendirme izlenmez.</div><button class="apply full" data-site-check '+(siteBusy?'disabled':'')+'>'+(siteBusy?'Kontrol ediliyor…':'Site dosyalarını ve HTTP başlığını kontrol et')+'</button><div id="siteResult">'+rowsHTML(siteRows)+'</div>';
}
async function runSiteCheck(){
 if(!data.page||siteBusy)return;
 if(!window.confirm('Bu siteye çerezsiz, salt okunur robots.txt ve sitemap.xml istekleri gönderilecek. Uygun URL için HEAD yanıtı da incelenecek. Devam edilsin mi?'))return;
 const id=++siteRequest,origin=location.origin,url=new URL(location.href);
 siteBusy=true;siteRows=[];render(true);
 const check=async(path,method='GET')=>{
  try{
   const res=await fetch(path,{method,credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
   // Limit the response examined and cancel the remaining data.
   let body='';if(method==='GET'&&res.body){
    const r=res.body.getReader(),decoder=new TextDecoder();let bytes=0;
    try{while(bytes<131072){const v=await r.read();if(v.done)break;bytes+=v.value.byteLength;body+=decoder.decode(v.value.slice(0,Math.max(0,131072-(bytes-v.value.byteLength))),{stream:true});}}finally{try{await r.cancel();}catch{}}
   }
   return {status:res.status,body,robots:res.headers.get('x-robots-tag')||'',type:res.headers.get('content-type')||''};
  }catch{return null;}
 };
 const row=(name,state,detail)=>({name,state,detail});
 const safe=/^https?:$/.test(url.protocol)&&!url.search&&!url.username&&!url.password&&!/\/(?:admin|wp-admin|wp-login\.php|login|dashboard|account|checkout|cart|private)(?:[/?#]|$)/i.test(url.pathname);
 const [robots,sitemap,header]=await Promise.all([check(origin+'/robots.txt'),check(origin+'/sitemap.xml'),safe?check(url.origin+url.pathname,'HEAD'):Promise.resolve(null)]);
 if(id!==siteRequest)return;
 const declared=(robots?.body.match(/^\s*Sitemap\s*:\s*https?:\/\/[^\s#]+/gim)||[]).length;
 const robotsOK=robots?.status===200&&!/text\/html/i.test(robots.type)&&!/^\s*(?:<!doctype|<html)/i.test(robots.body);
 const sitemapOK=sitemap?.status===200&&/<(?:[\w-]+:)?(?:urlset|sitemapindex)(?:\s|>)/i.test(sitemap.body);
 siteRows=[
  row('robots.txt',robotsOK?'pass':robots&&robots.status===404?'unknown':'warn',robotsOK?'Dosya erişilebilir · '+declared+' Sitemap bildirimi var. Tarama kurallarının URL bazında yorumu yapılmadı.':robots?'HTTP '+robots.status+' · Robots içeriği doğrulanamadı; dosya zorunlu değildir.':'Yanıt alınamadı veya yönlendirme engellendi.'),
  row('sitemap.xml',sitemapOK?'pass':declared?'unknown':'warn',sitemapOK?'XML sitemap / sitemap index yapısı algılandı. İçindeki adreslerin geçerliliği ölçülmedi.':declared?'robots.txt içinde '+declared+' sitemap bildirimi var; farklı konumda olabilir.':sitemap?'HTTP '+sitemap.status+' · Standart adreste XML sitemap doğrulanmadı.':'Yanıt alınamadı veya yönlendirme engellendi.'),
  row('X-Robots-Tag',header?.status>=200&&header?.status<300?(/\b(?:noindex|none)\b/i.test(header.robots)?'fail':header.robots?'warn':'pass'):'unknown',header?.status>=200&&header?.status<300?(header.robots||'Çerezsiz HEAD yanıtında X-Robots-Tag yok; GET yanıtı farklı olabilir.'):(safe?'HEAD sonucu doğrulanamadı.':'Yönetim / sorgulu URL için HEAD isteği yapılmadı.'))
 ];
 siteBusy=false;if(tab==='technical')render(true);
}
function defaultGoogleURL(){
 if(!data.page)return '';
 try{const u=new URL(location.href);if(u.search||/\/(wp-admin|wp-login\.php|admin|login|dashboard|private|account|checkout|cart)(\/|$)/i.test(u.pathname))return '';u.hash='';return u.href;}catch{return '';}
}
function googleResult(){
 const g=googleState;if(g.status==='loading')return '<div class="note">Google Lighthouse çalışıyor… Bu işlem biraz sürebilir.</div>';
 if(g.status==='error')return '<div class="note warning">'+esc(g.error)+'</div>';
 if(!g.data)return '';
 const d=g.data,names={seo:'SEO',performance:'Performans',accessibility:'Erişilebilirlik','best-practices':'İyi uygulamalar'},metrics={'largest-contentful-paint':'LCP','cumulative-layout-shift':'CLS','total-blocking-time':'TBT','first-contentful-paint':'FCP','speed-index':'Speed Index'};
 return '<div class="subtitle">Google Lighthouse sonuçları</div><div class="meta">'+esc(d.url)+' · '+(d.strategy==='desktop'?'Masaüstü':'Mobil')+' · '+esc(d.time)+'</div><div class="google-scores">'+Object.entries(names).map(([k,n])=>'<div><strong class="'+(d.scores[k]>=90?'pass':d.scores[k]>=50?'warn':'fail')+'">'+(d.scores[k]??'—')+'</strong><span>'+n+'</span></div>').join('')+'</div><div class="subtitle">Laboratuvar ölçümleri</div>'+Object.entries(d.metrics).map(([k,v])=>'<div class="suggestion metric"><b>'+esc(metrics[k]||k)+'</b><span>'+esc(v)+'</span></div>').join('')+(Object.keys(d.field).length?'<div class="subtitle">Gerçek kullanıcı verileri (CrUX)</div>'+Object.entries(d.field).map(([k,v])=>'<div class="suggestion metric"><b>'+esc(k)+'</b><span>'+esc((v.category||'')+(v.percentile!=null?' · p75: '+(k.includes('LAYOUT_SHIFT')?(v.percentile/100).toFixed(2):v.percentile+' ms'):''))+'</span></div>').join(''):'<div class="note">Bu URL için yeterli gerçek kullanıcı verisi dönmedi.</div>')+'<div class="subtitle">Google önerileri</div>'+ (d.issues.length?d.issues.map(x=>'<div class="suggestion"><b>'+esc(x.title)+'</b><div class="meta">'+(x.score??'—')+'/100 · '+esc(x.display)+'</div><div class="detail">'+esc(x.description)+'</div></div>').join(''):'<div class="note">API düşük puanlı kontrol döndürmedi.</div>')+'<div class="note">Lighthouse puanları ölçüm anına aittir; Google sıralama veya kesin dizin bilgisi değildir.</div>';
}
function renderGoogle(){return '<div class="subtitle">Google ile canlı analiz</div><p class="muted">Google PageSpeed Insights API kullanılır. Yalnızca aşağıdaki herkese açık URL Google’a gönderilir; taslak metin gönderilmez. API anahtarı gerekirse eklenti açılır menüsünden girilebilir.</p><label class="focuslabel" for="googleUrl">Yayımlanmış sayfa URL’si</label><input class="form-input" id="googleUrl" type="url" placeholder="https://ornek.com/sayfa" value="'+esc(googleState.url||defaultGoogleURL())+'"><label class="focuslabel" for="googleStrategy">Cihaz</label><select class="form-input" id="googleStrategy"><option value="mobile" '+(googleState.strategy!=='desktop'?'selected':'')+'>Mobil</option><option value="desktop" '+(googleState.strategy==='desktop'?'selected':'')+'>Masaüstü</option></select><button class="apply full" data-google-run="1" '+(googleState.status==='loading'?'disabled':'')+'>Google SEO ve performans testi</button><div id="googleResult">'+googleResult()+'</div><div class="subtitle">Google araçları</div><div class="toolgrid"><button class="smallbtn" data-google-link="psi">PageSpeed Insights ↗</button><button class="smallbtn" data-google-link="rich">Zengin Sonuç Testi ↗</button><button class="smallbtn" data-google-link="search">Google site: araması ↗</button><button class="smallbtn" data-google-link="console">Search Console ↗</button></div><div class="note">site: araması kesin indeks kontrolü değildir. Search Console gerçek arama ve dizin bilgileri için site sahipliği ve giriş gerektirir.</div>';}
async function runGoogle(){
 const url=shadow.querySelector('#googleUrl')?.value.trim();const strategy=shadow.querySelector('#googleStrategy')?.value;
 if(!url){showStatus('Yayımlanmış URL girin.');return;}
 if(!window.confirm('Bu herkese açık URL Google PageSpeed API’ye gönderilecek. Devam edilsin mi?'))return;
 const id=++googleRequest;googleState={status:'loading',url,strategy};const button=shadow.querySelector('[data-google-run]');button.disabled=true;shadow.querySelector('#googleResult').innerHTML=googleResult();
 try{const r=await chrome.runtime.sendMessage({type:'ATLAS_PSI',url,strategy});if(id!==googleRequest)return;googleState=r?.ok?{status:'done',data:r.data,url,strategy}:{status:'error',error:r?.error||'Google yanıt vermedi.',url,strategy};}catch(e){if(id!==googleRequest)return;googleState={status:'error',error:'Google bağlantısı başarısız. Web aracını deneyin.',url,strategy};}
 if(tab==='google'&&shadow.querySelector('#googleResult')){shadow.querySelector('#googleResult').innerHTML=googleResult();shadow.querySelector('[data-google-run]').disabled=false;}
}
async function googleLink(kind){
 const url=shadow.querySelector('#googleUrl')?.value.trim()||'';
 if(!url&&kind!=='console'){showStatus('Yayımlanmış URL girin.');return;}
 try{const r=await chrome.runtime.sendMessage({type:'ATLAS_GOOGLE_LINK',kind,url:kind==='console'?'https://example.com/':url});if(!r?.ok)showStatus(r?.error||'Araç açılamadı.');}catch{showStatus('Google aracı açılamadı.');}
}

function minimize(v){const r=host.getBoundingClientRect();const old=P.clamp(r.left,r.top,r.width,r.height,document.documentElement.clientWidth,document.documentElement.clientHeight);if(!savedPosition&&r.height>0)savedPosition=P.ratios(old);shadow.querySelector('.shell').hidden=v;shadow.querySelector('#launch').hidden=!v;host.style.setProperty('width',v?'max-content':'420px','important');restorePosition();}
function render(force=false){
 if(!shadow||!result)return;const r=result,d=data,s=r.score;
 shadow.querySelector('#mode').value=mode;shadow.querySelector('#profile').value=profile;
 shadow.querySelectorAll('.news-tab').forEach(b=>b.hidden=!isNews);
 if(!isNews&&['five','ethics'].includes(tab))tab='checks';
 shadow.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 const tone=s===null?'#9aa9a6':s>=80?'#168767':s>=60?'#c69028':'#c74650';
 const status=s===null?'İçerik puanı ölçülemedi':s>=80?'İçerik SEO iyi durumda':s>=60?'İçerik SEO geliştirilebilir':'İçerik SEO iyileştirilmeli';
 shadow.querySelector('#score').innerHTML='<div class="ring" style="--tone:'+tone+';--angle:'+Math.max(0,(s||0))*3.6+'deg"><div class="ringinner">'+(s??'—')+'<small>/100</small></div></div><div class="scoreinfo"><b>'+status+'</b><span>'+r.items.filter(x=>x.state==='pass'&&x.points).length+' uygun · '+r.items.filter(x=>['warn','fail'].includes(x.state)&&x.points).length+' öneri</span><span class="coverage">Ölçülebilen ağırlık: '+r.assessed+'/'+r.items.reduce((sum,x)=>sum+x.points,0)+(r.items.some(x=>x.state==='unknown')?' · Bazı ölçütler ölçülmedi':'')+'</span></div>';
 shadow.querySelector('#launchScore').textContent=s===null?'—':s+'/100';
 shadow.querySelector('#focusInput').placeholder=r.focus||'Odak ifade yazın';shadow.querySelector('#focus').hidden=tab!=='checks';
 const pane=shadow.querySelector('#pane');
 shadow.querySelector('.shell').classList.toggle('readonly',!!d.page);
 if(tab==='checks'){
  const opened=new Set(Array.from(pane.querySelectorAll('details[open]')).map(x=>x.dataset.group)),previous=!!pane.querySelector('details');
  const groups=[...new Set(r.items.map(x=>x.group))];
  let html='<div class="context">'+(d.page?'Web sayfası · Salt okunur':'İçerik editörü · Yalnız onaylı değişiklikler')+'<span>'+({news:'HABER',commerce:'E-TİCARET',service:'KURUMSAL',blog:'BLOG',general:'GENEL'})[d.sector]+'</span></div><div class="stats"><div class="stat"><b>'+r.titleLength+'</b><span>Başlık karakter</span></div><div class="stat"><b>'+r.descriptionLength+'</b><span>Açıklama karakter</span></div><div class="stat"><b>'+r.words+'</b><span>Metin kelime</span></div></div>';
  if(isNews&&local?.five?.hasBody)html+='<button class="fivejump" data-open-five="1">5N1K: '+local.five.bodyCount+'/6 metinde · '+local.five.leadCount+'/6 girişte — İncele</button>';
  
  if(!d.page&&r.items.some(x=>x.state==='unknown'))html+='<div class="note warning">Bazı denetimler ölçülemedi. Puan algılanan kontroller üzerinden hesaplanır; Alanlar sekmesinden eşleştirin.</div>';
  for(const g of groups){const rows=r.items.filter(x=>x.group===g),total=rows.filter(x=>x.state!=='unknown').reduce((a,x)=>a+x.points,0),earned=rows.reduce((a,x)=>a+x.earned,0),open=previous?opened.has(g):rows.some(x=>x.state!=='pass');
   html+='<details class="group" data-group="'+esc(g)+'" '+(open?'open':'')+'><summary>'+esc(g)+'<span class="mini-score">'+(total?earned+'/'+total:'Editoryal')+'</span></summary>'+rows.map(x=>'<div class="check"><span class="mark '+x.state+'">'+({pass:'✓',warn:'!',fail:'×',unknown:'?'})[x.state]+'</span><div class="checkbody"><div class="checkname">'+esc(x.label)+'</div><div class="detail">'+esc(x.detail)+'</div>'+(x.action&&x.state!=='pass'?'<button class="copy" data-copy="'+esc(x.action.value)+'">'+esc(x.action.label)+'</button>':'')+'</div><span class="pts">'+(x.state==='unknown'||!x.points?'—':x.earned+'/'+x.points)+'</span></div>').join('')+'</details>';
  }
  if(d.page)html+='<button class="fivejump" data-open-technical>Teknik SEO · '+techRows.filter(x=>x.state==='fail').length+' kritik, '+techRows.filter(x=>x.state==='warn').length+' uyarı →</button>';
  html+='<div class="toolgrid"><button class="fivejump" data-report>Raporu kopyala</button><button class="fivejump" data-download>Raporu indir</button></div>';
  if(d.subcategory)html+='<div class="note">Alt kategori: <b>'+esc(d.subcategory)+'</b>. Konu ile uyumunu editör kontrol etmelidir.</div>';
  html+='<div class="note">Meta anahtar kelime sayısı: '+r.metaKeywords+' · Etiket: '+r.tagCount+'. Etiketleme ve odak belirlemeye yardımcı olabilir; doğrudan Google sıralama ölçütü olarak puanlanmaz.</div>';
  pane.innerHTML=html;
 }else if(tab==='suggestions'){pane.innerHTML=renderSuggestions(r,d);
 }else if(tab==='five'){pane.innerHTML=renderFive();
 }else if(tab==='ethics'){pane.innerHTML='<div class="subtitle">Haber yayın kontrolü</div><p class="muted">Bağımsız editoryal kontrol; otomatik doğruluk onayı değildir.</p>'+rowsHTML(A.journalism(d,local));
 }else if(tab==='technical'){pane.innerHTML=d.page?'<div class="sectiontop"><div><div class="subtitle">Teknik SEO</div><p class="muted">İşlenmiş sayfa üzerinden denetim</p></div></div><div class="audit-metrics">'+['fail','warn','pass','unknown'].map((k,i)=>'<div><b class="'+k+'">'+techRows.filter(x=>x.state===k).length+'</b><span>'+['Kritik','Uyarı','Uygun','Bilgi'][i]+'</span></div>').join('')+'</div><div class="subtitle">Öncelikli kontroller</div>'+rowsHTML([...techRows].sort((a,b)=>['fail','warn','unknown','pass'].indexOf(a.state)-['fail','warn','unknown','pass'].indexOf(b.state)))+'<div class="note">Tarayıcıdaki işlenmiş DOM incelendi. Kesin dizin durumu ve tüm bağlantı hedefleri yerel analizde doğrulanmaz.</div>'+siteCheckHTML():'<div class="note">Taslakta teknik SEO ölçülemez. Yayımlanmış sayfayı açıp Web sayfası moduna geçin.</div>';
 }else if(tab==='google'){if(!pane.querySelector('#googleUrl'))pane.innerHTML=renderGoogle();
 }else if(tab==='preview'){
  pane.innerHTML='<div class="subtitle">Tahmini arama sonucu</div><div class="preview"><div class="url">'+esc(d.page?location.hostname+location.pathname:location.hostname+' › '+(d.slug||r.generatedSlug||'sayfa'))+'</div><h3>'+esc(d.title||'Sayfa başlığı')+'</h3><p>'+esc(d.description||'Meta açıklamanızı girin.')+'</p></div><p class="muted">Google farklı başlık ve açıklama gösterebilir. Bu bir editoryal önizlemedir. Mevcut yayın URL’sini yönlendirme planı olmadan değiştirmeyin.</p>'+(d.page?'<div class="subtitle">Sosyal paylaşım önizlemesi</div><div class="social-preview"><div class="social-image">'+(d.social?.image?'Paylaşım görseli tanımlı':'Paylaşım görseli eksik')+'</div><div class="social-copy"><div class="meta">'+esc(location.hostname)+'</div><b>'+esc(d.social?.title||d.title||'Başlık eksik')+'</b><p>'+esc(d.social?.description||d.description||'Açıklama eksik')+'</p></div></div>':'')+'<div class="subtitle">Slug önerisi</div><div class="note">'+esc(r.generatedSlug||'Başlığı girin.')+(r.generatedSlug?controls('slug',r.generatedSlug):'')+'</div><div class="subtitle">Metinden açıklama önerisi</div><div class="note">'+esc(r.suggestedDesc||'Uygun tam cümle saptanmadı.')+(r.suggestedDesc?controls('description',r.suggestedDesc):'')+'</div>'+(isNews?'<div class="subtitle">Kategori önerisi</div><div class="note">'+esc(r.categoryGuess||'Belirgin bir konu saptanmadı.')+'<div>Seçilen: '+esc(d.category||'Henüz seçilmedi')+'</div></div>':'');
 }else{
  if(d.page){pane.innerHTML='<div class="note">Web sayfası modu, HTML başlığı, meta verileri ve görünür içerikten salt okunur analiz yapar. CMS alanları için İçerik editörü moduna geçin.</div>';return;}
  if(!force&&pane.querySelector('select')&&pane.matches(':focus-within'))return;
  const cand=candidates().filter(e=>e.tagName==='IMG'||visible(e)||e.matches('textarea,input[type=hidden],select'));
  let html='<div class="subtitle">Panel alanlarını eşleştir</div><p class="muted">Otomatik algılama yanlışsa ilgili menüden gerçek form alanını seçin. Ayarlar yalnızca bu sitede saklanır.</p>';
  for(const [key,label] of Object.entries(labels)){const found=fields[key],chosen=mapped[key]||'';
   const opts=cand.filter(e=>key==='body'?e.matches('textarea,iframe,[contenteditable]'):key==='image'?e.matches('img,input'):['category','subcategory'].includes(key)?e.matches('select,input'):e.matches('input:not([type=hidden]),textarea,[contenteditable]')).slice(0,150).map(el=>{const sel=selector(el),i=info(el);return '<option value="'+esc(sel)+'" '+(sel===chosen?'selected':'')+'>'+esc(E.truncate(i.label||el.name||el.id||el.getAttribute('src')||el.tagName,55))+' · '+esc(E.truncate(el.name||el.id||el.tagName,35))+'</option>';}).join('');
   html+='<div class="field"><div class="fieldhead"><span>'+esc(label)+'</span><span class="'+(found?'pass':'unknown')+'">'+(found?'✓ Algılandı':'— Bulunamadı')+'</span></div><select data-field="'+key+'" aria-label="'+esc(label)+'"><option value="" '+(!chosen?'selected':'')+'>Otomatik algıla</option><option value="__none" '+(chosen==='__none'?'selected':'')+'>Bu alanı ölçme</option>'+opts+'</select><div class="hint">'+esc(found?selector(found):'Eşleşen alan yok')+'</div></div>';
  }pane.innerHTML=html;
 }
}
function refresh(force=false){
 if(!ready)return;
 if(location.href!==lastUrl){force=true;if(shadow)shadow.querySelector('#pane').innerHTML='';googleState={status:'idle'};googleRequest++;siteRequest++;siteRows=[];siteBusy=false;lastUrl=location.href;focus='';if(shadow)shadow.querySelector('#focusInput').value='';lastSig='';}
 const f=mode==='page'?{}:detect(), editor=mode==='editor'||(mode==='auto'&&!!((f.title&&(f.body||f.slug||f.description))||f.body?.matches('iframe[name="editor-canvas"]')));
 if(!host&&!forced&&!editor)return;
 if(!host)mount();fields=editor?f:{};
 data=editor?read(f):A.publicPage();
 isNews=profile==='news'||(profile==='auto'&&data.news);
 data.newsMode=isNews;data.sector=isNews?'news':profile!=='auto'?profile:data.product?'commerce':data.blog?'blog':'general';techRows=data.page?A.audit(data):[];
 const sig=JSON.stringify([data,focus,techRows,Object.entries(fields).map(([k,v])=>[k,selector(v)])]);if(force||sig!==lastSig){lastSig=sig;result=E.analyze(data,focus);local=isNews?L.build(data,result):A.generic(data,result);local.slug=A.slug(data);result.suggestedDesc=local.summaries[0]?.text||'';result.generatedSlug=local.slug;render(force);}
}
try{chrome.runtime.onMessage.addListener((m,_s,reply)=>{if(m?.type==='ATLASSEO_OPEN'){forced=true;if(['auto','page','editor'].includes(m.mode))mode=m.mode;lastSig='';if(shadow)shadow.querySelector('#pane').innerHTML='';mount();host.style.setProperty('display','block','important');minimize(false);refresh(true);reply({ok:true});}});}catch{}
(async()=>{try{const v=await chrome.storage.local.get([storageKey,positionKey,profileKey]);mapped=v[storageKey]||{};profile=['auto','general','commerce','service','blog','news'].includes(v[profileKey])?v[profileKey]:'auto';const pos=v[positionKey];if(pos&&Number.isFinite(pos.rx)&&Number.isFinite(pos.ry))savedPosition={rx:Math.max(0,Math.min(1,pos.rx)),ry:Math.max(0,Math.min(1,pos.ry))};}catch{}ready=true;refresh(true);setInterval(()=>{if(host?.style.display!=='none'&&host&&!shadow.querySelector('.shell').hidden&&(mode!=='page'||location.href!==lastUrl))refresh();},1200);})();
})();
