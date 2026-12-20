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
