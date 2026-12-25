// Only the explicitly submitted public URL is sent to Google.
function publicURL(raw){
 const u=new URL(raw);const h=u.hostname.toLowerCase().replace(/\.$/,'');
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||!h.includes('.')||h.includes(':')||/^\d+(\.\d+)*$/.test(h)||/\.(local|localhost|internal|lan|test|invalid|example|onion)$/.test(h)||/(^|\.)(localhost|localdomain)$/.test(h)||/\/(wp-admin|wp-login\.php|admin|login|dashboard|private|account|checkout|cart)(\/|$)/i.test(u.pathname))throw Error('Google analizi için herkese açık, yayımlanmış bir sayfanın URL’sini girin.');
 if(u.search||u.hash)throw Error('Gizlilik için sorgu parametresi ve # içermeyen herkese açık URL kullanın.');
 return u.href;
}
async function psi(msg){
 const url=publicURL(msg.url);const strategy=msg.strategy==='desktop'?'desktop':'mobile';
 const u=new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
 u.searchParams.set('url',url);u.searchParams.set('strategy',strategy);u.searchParams.set('locale','tr');
 for(const c of ['seo','performance','accessibility','best-practices'])u.searchParams.append('category',c);
 const {atlasGoogleKey}=await chrome.storage.session.get('atlasGoogleKey');if(typeof atlasGoogleKey==='string'&&atlasGoogleKey.trim())u.searchParams.set('key',atlasGoogleKey.trim());
 const res=await fetch(u.href,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(28000)});
 const data=await res.json();
 if(!res.ok)throw Error(res.status===429?'Google API kotası doldu. Kendi PageSpeed API anahtarınızı deneyin veya Google aracını açın.':res.status===403?'Google API erişimi reddedildi. Anahtarın ve API yetkisinin doğruluğunu kontrol edin.':'Google API hata kodu: '+res.status+'. Google aracını açarak deneyebilirsiniz.');
 const l=data.lighthouseResult;
 if(!l||l.runtimeError)throw Error('Google sayfayı analiz edemedi. URL’nin yayınlandığından ve erişilebilir olduğundan emin olun.');
 const scores=Object.fromEntries(Object.entries(l.categories||{}).map(([id,c])=>[id,typeof c.score==='number'?Math.round(c.score*100):null]));
 const metrics={};for(const id of ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time','first-contentful-paint','speed-index']){const a=l.audits?.[id];if(a)metrics[id]=a.displayValue||'—';}
 const refs=new Set();for(const c of Object.values(l.categories||{}))for(const a of c.auditRefs||[])refs.add(a.id);
 const issues=Array.from(refs).map(id=>l.audits?.[id]).filter(a=>a&&typeof a.score==='number'&&a.score<0.9&&a.scoreDisplayMode!=='notApplicable').sort((a,b)=>a.score-b.score).slice(0,18).map(a=>({title:a.title,score:Math.round(a.score*100),display:a.displayValue||'',description:(a.description||'').slice(0,500)}));
 const field=data.loadingExperience?.metrics||{};
 return {url,strategy,scores,metrics,issues,field:Object.fromEntries(Object.entries(field).map(([id,v])=>[id,{category:v.category,percentile:v.percentile}])),time:l.fetchTime||new Date().toISOString()};
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(sender.id!==chrome.runtime.id)return;
 if(msg?.type==='ATLAS_PSI'){
  psi(msg).then(data=>reply({ok:true,data})).catch(e=>reply({ok:false,error:e.name==='TimeoutError'?'Google yanıt süresi doldu. PageSpeed web aracını deneyin.':e.message||'Google isteği başarısız.'}));return true;
 }
 if(msg?.type==='ATLAS_GOOGLE_LINK'){
  try{
   const url=msg.kind==='console'?'https://example.com/':publicURL(msg.url);const links={
    psi:'https://pagespeed.web.dev/analysis?url='+encodeURIComponent(url),
    rich:'https://search.google.com/test/rich-results?url='+encodeURIComponent(url),
    search:'https://www.google.com/search?q='+encodeURIComponent('site:'+url),
    console:'https://search.google.com/search-console/'
   };
   if(!links[msg.kind])throw Error('Geçersiz araç.');
   chrome.tabs.create({url:links[msg.kind]});reply({ok:true});
  }catch(e){reply({ok:false,error:e.message});}
 }
});
