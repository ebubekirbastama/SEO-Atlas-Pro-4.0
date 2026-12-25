const status=document.querySelector('#status');
const buttons=[...document.querySelectorAll('button')];
async function openPanel(mode){
 try{
  buttons.forEach(b=>b.disabled=true);status.textContent='Panel hazırlanıyor…';
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.id||!/^https?:\/\//i.test(tab.url||''))throw Error('Bir HTTP veya HTTPS web sayfası açın. Tarayıcının özel sayfalarında eklenti kullanılamaz.');
  const message={type:'ATLASSEO_OPEN',mode};
  try{const res=await chrome.tabs.sendMessage(tab.id,message);if(res?.ok){window.close();return;}}catch{}
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['engine.js','editorial.js','position.js','page-audit.js','style.js','content.js']});
  const res=await chrome.tabs.sendMessage(tab.id,message);
  if(!res?.ok)throw Error('Panel yanıt vermedi. Sayfayı yenileyip tekrar deneyin.');
  window.close();
 }catch(e){status.textContent=e.message||'Panel açılamadı. Bu sayfa tarayıcı tarafından kısıtlanmış olabilir.';}
 finally{buttons.forEach(b=>b.disabled=false);}
}
document.querySelector('#open').addEventListener('click',()=>openPanel('page'));
document.querySelector('#editor').addEventListener('click',()=>openPanel('editor'));

const key=document.querySelector('#key'),keyState=document.querySelector('#keyState');
chrome.storage.session.get('atlasGoogleKey').then(x=>{keyState.textContent=x.atlasGoogleKey?'Bu oturumda anahtar kayıtlı.':'Anahtar kayıtlı değil; ücretsiz kota denenir.';}).catch(()=>{keyState.textContent='Oturum depolaması kullanılamıyor.';});
document.querySelector('#saveKey').addEventListener('click',async()=>{try{if(key.value.trim()){await chrome.storage.session.set({atlasGoogleKey:key.value.trim()});keyState.textContent='Anahtar bu oturum için kaydedildi.';}else{await chrome.storage.session.remove('atlasGoogleKey');keyState.textContent='Anahtar silindi.';}key.value='';}catch{keyState.textContent='Anahtar kaydedilemedi.';}});
