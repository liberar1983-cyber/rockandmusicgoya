(function(){
function ready(){return window.SUPABASE_CONFIG&&window.SUPABASE_CONFIG.url&&window.SUPABASE_CONFIG.anonKey&&!window.SUPABASE_CONFIG.url.startsWith("PEGAR_");}
if(!ready())return;
const s=document.createElement("script");
s.src="https://cdn.jsdelivr."+"net/npm/@supabase/supabase-js@2";
s.onload=async function(){
const sb=window.supabase.createClient(window.SUPABASE_CONFIG.url,window.SUPABASE_CONFIG.anonKey);
window.RMG_SUPABASE=sb;
try{
const{data:news,error:newsError}=await sb.from("news").select("*").eq("published",true).order("featured",{ascending:false}).order("date",{ascending:false}).limit(8);
if(newsError)throw newsError;
const grid=document.querySelector("#noticias .news-grid");
if(grid&&news&&news.length){
const esc=escapeHtml;
const dateFmt=(value)=>{if(!value)return"";const m=String(value).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[3]+"/"+m[2]+"/"+m[1];const d=new Date(value);return Number.isNaN(d.getTime())?"":new Intl.DateTimeFormat("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"}).format(d);};
const excerpt=(value,max=150)=>{const t=String(value||"").replace(/\s+/g," ").trim();return t.length>max?t.slice(0,max).trim()+"\u2026":t;};
const card=(n,i,featured=false)=>{const img=n.image_url?'<img src="'+safeUrl(n.image_url)+'" alt="'+esc(n.title||"Noticia")+'">':'<div class="rmg-news-placeholder">R&M</div>';const dt=dateFmt(n.date);return '<article class="'+(featured?"news-main":"news-card")+' rmg-news-clickable" data-news-index="'+i+'" tabindex="0" role="button"><div class="'+(featured?"news-image":"rmg-news-card-image")+'">'+img+'<span>'+esc(n.category||"NOTICIAS")+'</span>'+(featured?'<strong>'+esc(n.title||"")+'</strong>':'')+'</div><div class="'+(featured?"news-body":"rmg-news-card-body")+'"><span class="section-index">'+(dt?esc(dt):"")+(featured?" \u00B7 PORTADA":"")+'</span><h3>'+esc(n.title||"")+'</h3><p>'+esc(excerpt(n.content,featured?260:120))+'</p><button type="button" class="rmg-read-news">Leer noticia <span>\u2192</span></button></div></article>';};
const portada=news.find(n=>n.featured===true)||news[0]||null;
const ultimas3=news.slice(1,4);
const anteriores=news.slice(4);
grid.innerHTML=(portada?card(portada,0,true):"")+(ultimas3.length?'<div class="news-list rmg-news-grid-list">'+ultimas3.map((n,i)=>card(n,i+1,false)).join("")+'</div>':"")+(anteriores.length?'<div class="rmg-news-previous-wrap"><button type="button" class="rmg-news-previous-toggle">PUBLICACIONES ANTERIORES <span>+</span></button><div class="rmg-news-previous-list" hidden>'+anteriores.map((n,i)=>card(n,i+4,false)).join("")+'</div></div>':"");
grid.querySelector(".rmg-news-previous-toggle")?.addEventListener("click",e=>{const b=e.currentTarget,l=grid.querySelector(".rmg-news-previous-list");if(!l)return;l.hidden=!l.hidden;b.querySelector("span").textContent=l.hidden?"+":"\u2212";});
if(!document.getElementById("rmg-news-modal")){
const modal=document.createElement("div");modal.id="rmg-news-modal";modal.className="rmg-news-modal";modal.hidden=true;
modal.innerHTML='<div class="rmg-news-backdrop" data-news-close></div><article class="rmg-news-dialog" role="dialog" aria-modal="true"><button type="button" class="rmg-news-close" data-news-close>\u00D7</button><div id="rmg-news-modal-image" class="rmg-news-modal-image"></div><div class="rmg-news-modal-content"><span id="rmg-news-modal-meta" class="section-index"></span><h2 id="rmg-news-modal-title"></h2><p id="rmg-news-modal-text"></p><div class="rmg-news-actions"><button type="button" id="rmg-news-share">Compartir noticia \u2197</button><a id="rmg-news-source" href="#" target="_blank" rel="noopener" hidden>Ver fuente \u2197</a></div></div></article>';
document.body.appendChild(modal);
const close=()=>{modal.hidden=true;document.body.classList.remove("rmg-news-modal-open");};
modal.querySelectorAll("[data-news-close]").forEach(el=>el.addEventListener("click",close));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close();});
document.getElementById("rmg-news-share").addEventListener("click",async()=>{const title=document.getElementById("rmg-news-modal-title").textContent,text=document.getElementById("rmg-news-modal-text").textContent.slice(0,180);try{if(navigator.share)await navigator.share({title,text,url:location.href});else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert("Enlace copiado.");}}catch(_){}});
}
const openNews=(i)=>{const n=news[i];if(!n)return;const m=document.getElementById("rmg-news-modal");document.getElementById("rmg-news-modal-image").innerHTML=n.image_url?'<img src="'+safeUrl(n.image_url)+'" alt="">':'<div class="rmg-news-placeholder">ROCK & MUSIC GOYA</div>';document.getElementById("rmg-news-modal-meta").textContent=(n.category||"NOTICIAS")+(dateFmt(n.date)?" \u00B7 "+dateFmt(n.date):"");document.getElementById("rmg-news-modal-title").textContent=n.title||"";document.getElementById("rmg-news-modal-text").textContent=n.content||"";const src=document.getElementById("rmg-news-source");if(n.link){src.href=safeUrl(n.link);src.hidden=false;}else src.hidden=true;m.hidden=false;document.body.classList.add("rmg-news-modal-open");};
grid.querySelectorAll(".rmg-news-clickable").forEach(el=>{const i=Number(el.dataset.newsIndex);el.addEventListener("click",()=>openNews(i));});
}
const{data:ads,error:adsError}=await sb.from("ads").select("*").eq("active",true).order("created_at",{ascending:false}).limit(8);
if(!adsError&&ads&&ads.length){
const host=document.querySelector("#noticias");
if(host&&!document.querySelector("#rmg-live-ads")){
const wrap=document.createElement("section");wrap.id="rmg-live-ads";wrap.className="section rmg-ads-section";
wrap.innerHTML='<div class="rmg-ads-head"><div><span class="rmg-ads-kicker">05 / PUBLICIDAD \u00B7 CHIVOS \u00B7 ALIADOS</span><h2 class="rmg-ads-title">MARCAS QUE <em>ACOMPA\u00D1AN.</em></h2><p class="rmg-ads-subtitle">Espacio comercial oficial de Rock & Music Goya.</p></div></div><div class="rmg-ads-grid">'+ads.map(a=>'<article class="rmg-ad-card '+(a.image_url?"has-image ":"")+((a.placement||"").toLowerCase().includes("banner")?"rmg-ad-banner":"")+'">'+(a.image_url?'<img class="rmg-ad-bg" src="'+safeUrl(a.image_url)+'" alt="">':'')+(a.image_url?'<div class="rmg-ad-overlay"></div>':'')+'<div class="rmg-ad-content">'+(a.logo_url?'<img class="rmg-ad-logo" src="'+safeUrl(a.logo_url)+'" alt="">':'')+'<span class="rmg-ad-name">'+escapeHtml(a.name||"ALIADO OFICIAL")+'</span><h3 class="rmg-ad-title">'+escapeHtml(a.title||"Publicidad")+'</h3>'+(a.text?'<p class="rmg-ad-text">'+escapeHtml(a.text)+'</p>':'')+(a.link?'<a class="rmg-ad-button" href="'+safeUrl(a.link)+'" target="_blank" rel="noopener">'+escapeHtml(a.button_text||"VER ALIADO")+' <span>\u2192</span></a>':'')+'</div></article>').join("")+'</div>';
host.parentNode.insertBefore(wrap,host.nextSibling);
}
}
}catch(e){console.warn("RMG:",e);}
};
document.head.appendChild(s);
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function safeUrl(v){try{const u=new URL(String(v),window.location.href);if(u.protocol==="http:"||u.protocol==="https:")return u.href;}catch(e){}return"#";}
})();
(function(){
function initRmgAudio(){
const box=document.querySelector(".caster-player");
if(!box||box.dataset.rmgOk==="1")return;
box.dataset.rmgOk="1";
const h1=["uk17freenew","listen2myradio","com"].join(".");
const ip1=["95","154","197","82"].join(".");
const urls=["https://"+h1+":23428/;","https://"+h1+"/23428/;","http://"+ip1+":23428/;","http://"+h1+":23428/;"];
const st=document.createElement("style");
st.textContent='.rmg-ab{background:#0b0b0b;border:1px solid rgba(255,208,0,.35);border-radius:14px;padding:18px 20px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;width:100%}.rmg-pb{width:60px;height:60px;border-radius:50%;border:0;background:#ffd000;color:#080808;font-size:22px;font-weight:900;cursor:pointer;display:grid;place-items:center;flex-shrink:0}.rmg-am{flex:1;min-width:170px}.rmg-as{font-family:"DM Mono",monospace;font-size:11px;letter-spacing:.12em;color:#ffd000}.rmg-at{font-family:"Barlow Condensed",sans-serif;font-size:26px;font-weight:800;color:#fff;margin-top:3px}.rmg-sub{font-size:12px;color:rgba(255,255,255,.68)}.rmg-vw{display:flex;align-items:center;gap:8px}.rmg-vs{width:85px;accent-color:#ffd000}';
document.head.appendChild(st);
const d=document.createElement("div");
d.className="rmg-ab";
d.innerHTML='<button type="button" class="rmg-pb" id="rmg-pb">\u25B6</button><div class="rmg-am"><div class="rmg-as" id="rmg-as">SE\u00D1AL LISTA \u00B7 TOC\u00C1 PLAY</div><div class="rmg-at">ROCK &amp; MUSIC GOYA \u00B7 EN VIVO</div><div class="rmg-sub">128 Kbps Stereo \u00B7 Goya, Corrientes</div></div><div class="rmg-vw"><button type="button" id="rmg-mb" style="background:none;border:0;color:#fff;font-size:16px;cursor:pointer">\uD83D\uDD0A</button><input type="range" class="rmg-vs" id="rmg-vs" min="0" max="1" step="0.02" value="1"></div><audio id="rmg-au" preload="none" playsinline></audio>';
box.innerHTML="";box.appendChild(d);
const au=d.querySelector("#rmg-au"),pb=d.querySelector("#rmg-pb"),as=d.querySelector("#rmg-as"),mb=d.querySelector("#rmg-mb"),vs=d.querySelector("#rmg-vs");
let i=0,on=false;
function go(k){
if(k>=urls.length){as.textContent="SE\u00D1AL EN ESPERA";pb.textContent="\u25B6";on=false;return;}
i=k;au.src=urls[k]+"?t="+Date.now();au.load();
au.play().then(()=>{on=true;as.textContent="EN EL AIRE \u00B7 SONANDO";pb.textContent="\u275A\u275A";}).catch(()=>go(k+1));
}
pb.onclick=()=>{if(on){au.pause();au.removeAttribute("src");au.load();on=false;as.textContent="EN PAUSA \u00B7 TOC\u00C1 PLAY";pb.textContent="\u25B6";}else{as.textContent="CONECTANDO...";pb.textContent="\u23F3";go(0);}};
au.onerror=()=>{if(on)go(i+1);};
vs.oninput=()=>{au.volume=Number(vs.value);au.muted=au.volume===0;mb.textContent=au.muted?"\uD83D\uDD07":"\uD83D\uDD0A";};
mb.onclick=()=>{au.muted=!au.muted;mb.textContent=au.muted?"\uD83D\uDD07":"\uD83D\uDD0A";};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initRmgAudio);else initRmgAudio();
})();
