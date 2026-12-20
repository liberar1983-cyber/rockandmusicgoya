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
const dateFmt=(value)=>{
if(!value)return"";
const raw=String(value).trim();
const m=raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
if(m)return m[3]+"/"+m[2]+"/"+m[1];
const d=new Date(raw);
if(Number.isNaN(d.getTime()))return"";
return new Intl.DateTimeFormat("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"}).format(d);
};
const excerpt=(value,max=150)=>{
const text=String(value||"").replace(/\s+/g," ").trim();
return text.length>max?text.slice(0,max).trim()+"\u2026":text;
};
const card=(n,i,featured=false)=>{
const image=n.image_url?'<img src="'+safeUrl(n.image_url)+'" alt="'+esc(n.title||"Noticia")+'">':'<div class="rmg-news-placeholder">R&M</div>';
const date=dateFmt(n.date);
return '<article class="'+(featured?"news-main":"news-card")+' rmg-news-clickable" data-news-index="'+i+'" tabindex="0" role="button" aria-label="Abrir noticia: '+esc(n.title||"")+'"><div class="'+(featured?"news-image":"rmg-news-card-image")+'">'+image+'<span>'+esc(n.category||"NOTICIAS")+'</span>'+(featured?'<strong>'+esc(n.title||"")+'</strong>':'')+'</div><div class="'+(featured?"news-body":"rmg-news-card-body")+'"><span class="section-index">'+(date?esc(date):"")+(featured?" \u00B7 PORTADA":"")+'</span><h3>'+esc(n.title||"")+'</h3><p>'+esc(excerpt(n.content,featured?260:120))+'</p><button type="button" class="rmg-read-news">Leer noticia <span>\u2192</span></button></div></article>';
};
const portada=news.find(n=>n.featured===true)||news[0]||null;
const ultimas3=news.slice(1,4);
const anteriores=news.slice(4);
const renderNoticias=()=>{
grid.innerHTML=(portada?card(portada,0,true):"")+(ultimas3.length?'<div class="news-list rmg-news-grid-list">'+ultimas3.map((n,i)=>card(n,i+1,false)).join("")+'</div>':"")+(anteriores.length?'<div class="rmg-news-previous-wrap"><button type="button" class="rmg-news-previous-toggle">PUBLICACIONES ANTERIORES <span>+</span></button><div class="rmg-news-previous-list" hidden>'+anteriores.map((n,i)=>card(n,i+4,false)).join("")+'</div></div>':"");
};
renderNoticias();
grid.querySelector(".rmg-news-previous-toggle")?.addEventListener("click",e=>{
const button=e.currentTarget;
const list=grid.querySelector(".rmg-news-previous-list");
if(!list)return;
list.hidden=!list.hidden;
button.querySelector("span").textContent=list.hidden?"+":"\u2212";
});
if(!document.getElementById("rmg-news-modal")){
const modal=document.createElement("div");
modal.id="rmg-news-modal";
modal.className="rmg-news-modal";
modal.hidden=true;
modal.innerHTML='<div class="rmg-news-backdrop" data-news-close></div><article class="rmg-news-dialog" role="dialog" aria-modal="true" aria-labelledby="rmg-news-modal-title"><button type="button" class="rmg-news-close" data-news-close aria-label="Cerrar">\u00D7</button><div id="rmg-news-modal-image" class="rmg-news-modal-image"></div><div class="rmg-news-modal-content"><span id="rmg-news-modal-meta" class="section-index"></span><h2 id="rmg-news-modal-title"></h2><p id="rmg-news-modal-text"></p><div class="rmg-news-actions"><button type="button" id="rmg-news-share">Compartir noticia \u2197</button><a id="rmg-news-source" href="#" target="_blank" rel="noopener" hidden>Ver fuente \u2197</a></div></div></article>';
document.body.appendChild(modal);
const close=()=>{modal.hidden=true;document.body.classList.remove("rmg-news-modal-open");};
modal.querySelectorAll("[data-news-close]").forEach(el=>el.addEventListener("click",close));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close();});
document.getElementById("rmg-news-share").addEventListener("click",async()=>{
const title=document.getElementById("rmg-news-modal-title").textContent;
const text=document.getElementById("rmg-news-modal-text").textContent.slice(0,180);
const payload={title,text,url:location.href};
try{if(navigator.share)await navigator.share(payload);else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert("Enlace copiado para compartir.");}}catch(_){}
});
}
const openNews=(index)=>{
const n=news[index];
if(!n)return;
const modal=document.getElementById("rmg-news-modal");
const imageBox=document.getElementById("rmg-news-modal-image");
imageBox.innerHTML=n.image_url?'<img src="'+safeUrl(n.image_url)+'" alt="'+esc(n.title||"Noticia")+'">':'<div class="rmg-news-placeholder">ROCK & MUSIC GOYA</div>';
document.getElementById("rmg-news-modal-meta").textContent=(n.category||"NOTICIAS")+(dateFmt(n.date)?" \u00B7 "+dateFmt(n.date):"");
document.getElementById("rmg-news-modal-title").textContent=n.title||"";
document.getElementById("rmg-news-modal-text").textContent=n.content||"";
const source=document.getElementById("rmg-news-source");
if(n.link){source.href=safeUrl(n.link);source.hidden=false;}else source.hidden=true;
modal.hidden=false;
document.body.classList.add("rmg-news-modal-open");
};
grid.querySelectorAll(".rmg-news-clickable").forEach(el=>{
const index=Number(el.dataset.newsIndex);
el.addEventListener("click",()=>openNews(index));
el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openNews(index);}});
});
}
const{data:programs,error:programError}=await sb.from("programs").select("*").eq("active",true).order("name",{ascending:true}).limit(6);
if(programError)throw programError;
const pg=document.querySelector("#programacion .program-grid");
if(pg&&programs&&programs.length){
pg.innerHTML=programs.map((p,i)=>'<article class="program-card '+(i===0?"featured":"")+'">'+(p.image_url?'<img src="'+safeUrl(p.image_url)+'" alt="" style="width:100%;height:150px;object-fit:cover">':'')+'<span class="card-num">'+String.fromCharCode(65+i)+' / '+String(i+1).padStart(2,"0")+'</span><div class="program-time">'+escapeHtml(p.days||"PROGRAMACI\u00D3N")+(p.schedule?" \u00B7 "+escapeHtml(p.schedule):"")+'</div><h3>'+escapeHtml(p.name||"")+'</h3><p>'+escapeHtml(p.description||"")+'</p><div class="card-line"></div><small>'+escapeHtml(p.host||"ROCK & MUSIC GOYA")+' <span>\u2192</span></small></article>').join("");
}
const{data:ads,error:adsError}=await sb.from("ads").select("*").eq("active",true).order("created_at",{ascending:false}).limit(8);
if(adsError)throw adsError;
if(ads&&ads.length){
const host=document.querySelector("#noticias");
if(host&&!document.querySelector("#rmg-live-ads")){
const wrap=document.createElement("section");
wrap.id="rmg-live-ads";
wrap.className="section rmg-ads-section";
const cards=ads.map((a)=>{
const image=a.image_url?'<img class="rmg-ad-bg" src="'+safeUrl(a.image_url)+'" alt="">':'';
const overlay=a.image_url?'<div class="rmg-ad-overlay"></div>':'';
const logo=a.logo_url?'<img class="rmg-ad-logo" src="'+safeUrl(a.logo_url)+'" alt="">':'';
const button=a.link?'<a class="rmg-ad-button" href="'+safeUrl(a.link)+'" target="_blank" rel="noopener">'+escapeHtml(a.button_text||"VER ALIADO")+' <span>\u2192</span></a>':'';
const banner=(a.placement||"").toLowerCase().includes("banner");
return '<article class="rmg-ad-card '+(image?"has-image ":"")+(banner?"rmg-ad-banner":"")+'">'+image+overlay+'<div class="rmg-ad-content">'+logo+'<span class="rmg-ad-name">'+escapeHtml(a.name||"ALIADO OFICIAL")+'</span><h3 class="rmg-ad-title">'+escapeHtml(a.title||"Publicidad")+'</h3>'+(a.text?'<p class="rmg-ad-text">'+escapeHtml(a.text)+'</p>':'')+button+'</div></article>';
}).join("");
wrap.innerHTML='<div class="rmg-ads-head"><div><span class="rmg-ads-kicker">05 / PUBLICIDAD \u00B7 CHIVOS \u00B7 ALIADOS</span><h2 class="rmg-ads-title">MARCAS QUE <em>ACOMPA\u00D1AN.</em></h2><p class="rmg-ads-subtitle">Espacio comercial oficial de Rock & Music Goya.</p></div></div><div class="rmg-ads-grid">'+cards+'</div>';
host.parentNode.insertBefore(wrap,host.nextSibling);
}
}
}catch(e){console.warn("RMG contenido din\u00E1mico:",e);}
};
document.head.appendChild(s);
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function safeUrl(v){try{const u=new URL(String(v),window.location.href);if(u.protocol==="http:"||u.protocol==="https:")return u.href;}catch(e){}return"#";}
})();
(function(){
function initCustomRadioPlayer(){
const box=document.querySelector(".caster-player");
if(!box||box.dataset.rmgCustomReady==="1")return;
box.dataset.rmgCustomReady="1";
const originalEmbed=box.querySelector(".cstrEmbed");
const fallbackWrap=document.createElement("div");
fallbackWrap.style.cssText="width:100%;margin-top:10px;";
fallbackWrap.hidden=true;
if(originalEmbed)fallbackWrap.appendChild(originalEmbed);
const style=document.createElement("style");
style.textContent='.rmg-audio-box{background:#0b0b0b;border:1px solid rgba(255,208,0,.35);border-radius:14px;padding:18px 20px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;width:100%;box-shadow:0 12px 30px rgba(0,0,0,.45);}.rmg-play-btn{width:62px;height:62px;border-radius:50%;border:0;background:#ffd000;color:#080808;font-size:24px;font-weight:900;cursor:pointer;display:grid;place-items:center;flex-shrink:0;transition:transform .15s ease,box-shadow .15s ease;box-shadow:0 0 22px rgba(255,208,0,.3);}.rmg-play-btn:hover{transform:scale(1.06);box-shadow:0 0 28px rgba(255,208,0,.5);}.rmg-audio-meta{flex:1;min-width:180px;}.rmg-audio-status{display:inline-flex;align-items:center;gap:7px;font-family:"DM Mono",monospace;font-size:11px;letter-spacing:.12em;color:#ffd000;text-transform:uppercase;}.rmg-audio-status i{width:8px;height:8px;border-radius:50%;background:#666;display:inline-block;}.rmg-audio-status.live i{background:#22c55e;box-shadow:0 0 10px #22c55e;}.rmg-audio-status.loading i{background:#ffd000;}.rmg-audio-title{font-family:"Barlow Condensed",sans-serif;font-size:26px;font-weight:800;letter-spacing:.02em;color:#fff;line-height:1.1;margin-top:4px;}.rmg-audio-sub{font-size:12px;color:rgba(255,255,255,.68);margin-top:3px;}.rmg-vol-wrap{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.05);padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.1);}.rmg-mute-btn{background:transparent;border:0;color:#fff;font-size:16px;cursor:pointer;padding:0 2px;}.rmg-vol-slider{width:88px;accent-color:#ffd000;cursor:pointer;}';
document.head.appendChild(style);
const player=document.createElement("div");
player.className="rmg-audio-box";
player.innerHTML='<button type="button" class="rmg-play-btn" id="rmg-play-btn" aria-label="Reproducir o pausar radio">\u25B6</button><div class="rmg-audio-meta"><div class="rmg-audio-status" id="rmg-audio-status"><i></i><span id="rmg-status-text">SE\u00D1AL LISTA \u00B7 TOC\u00C1 PLAY</span></div><div class="rmg-audio-title">ROCK &amp; MUSIC GOYA \u00B7 EN VIVO</div><div class="rmg-audio-sub">96 Kbps Stereo \u00B7 Goya, Corrientes</div></div><div class="rmg-vol-wrap"><button type="button" class="rmg-mute-btn" id="rmg-mute-btn" aria-label="Silenciar">\uD83D\uDD0A</button><input type="range" class="rmg-vol-slider" id="rmg-vol-slider" min="0" max="1" step="0.02" value="1" aria-label="Volumen"></div><audio id="rmg-audio-el" preload="none" playsinline></audio>';
box.innerHTML="";
box.appendChild(player);
box.appendChild(fallbackWrap);
const host=["morcast","caster","fm"].join(".");
const streams=["https://"+host+":17605/JF2Sw","https://"+host+"/17605/JF2Sw"];
const audio=player.querySelector("#rmg-audio-el");
const playBtn=player.querySelector("#rmg-play-btn");
const statusBox=player.querySelector("#rmg-audio-status");
const statusText=player.querySelector("#rmg-status-text");
const muteBtn=player.querySelector("#rmg-mute-btn");
const volSlider=player.querySelector("#rmg-vol-slider");
let idx=0,playing=false;
function setState(cls,txt,icon){statusBox.className="rmg-audio-status "+cls;statusText.textContent=txt;if(icon)playBtn.textContent=icon;}
function tryStream(i){
if(i>=streams.length){setState("","USANDO REPRODUCTOR ALTERNATIVO","\u25B6");fallbackWrap.hidden=false;playing=false;return;}
idx=i;
audio.src=streams[i]+"?t="+Date.now();
audio.load();
audio.play().then(()=>{playing=true;setState("live","EN EL AIRE \u00B7 SONANDO","\u275A\u275A");}).catch(()=>{tryStream(i+1);});
}
playBtn.addEventListener("click",()=>{
if(playing){audio.pause();audio.removeAttribute("src");audio.load();playing=false;setState("","EN PAUSA \u00B7 TOC\u00C1 PLAY","\u25B6");}
else{setState("loading","CONECTANDO SE\u00D1AL...","\u23F3");tryStream(0);}
});
audio.addEventListener("error",()=>{if(playing)tryStream(idx+1);});
volSlider.addEventListener("input",()=>{audio.volume=Number(volSlider.value);audio.muted=audio.volume===0;muteBtn.textContent=audio.muted?"\uD83D\uDD07":"\uD83D\uDD0A";});
muteBtn.addEventListener("click",()=>{audio.muted=!audio.muted;muteBtn.textContent=audio.muted?"\uD83D\uDD07":"\uD83D\uDD0A";});
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initCustomRadioPlayer);}else{initCustomRadioPlayer();}
})();
