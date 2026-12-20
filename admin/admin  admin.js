let sb = null, records = { news: [], programs: [], ads: [] };
const $ = id => document.getElementById(id),
esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&', '<': '<', '>': '>', '"': '"', "'": ''' }[m]));
function configured() {
return window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url && !window.SUPABASE_CONFIG.url.startsWith("PEGAR_") && window.supabase;
}
async function boot() {
if (!configured()) {
if (\(('loginMsg'))\)('loginMsg').textContent = 'Falta configurar Supabase.';
return;
}
sb = window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey);
const { data: { session } } = await sb.auth.getSession();
if (session) showApp();
}
$('loginForm').onsubmit = async e => {
e.preventDefault();
if (!sb) {
$('loginMsg').textContent = 'Primero configurá Supabase.';
return;
}
$('loginMsg').textContent = 'Ingresando...';
const { error } = await sb.auth.signInWithPassword({
email: $('loginEmail').value.trim(),
password: $('loginPassword').value
});
if (error) {
$('loginMsg').textContent = error.message;
return;
}
$('loginMsg').textContent = '';
showApp();
};
$('logoutBtn').onclick = async () => {
await sb.auth.signOut();
location.reload();
};
function showApp() {
\(('loginScreen').classList.add('hidden');\)('app').classList.remove('hidden');
loadAll();
}
document.querySelectorAll('.nav').forEach(b => b.onclick = () => {
document.querySelectorAll('.nav').forEach(x => x.classList.remove('active'));
document.querySelectorAll('.section').forEach(x => x.classList.remove('active'));
b.classList.add('active');
$(b.dataset.section).classList.add('active');
if (b.dataset.section === 'carousel') renderCarousel();
});
async function loadAll() {
for (const t of ['news', 'programs', 'ads']) {
const { data, error } = await sb.from(t).select('*').order('created_at', { ascending: false });
if (error) {
console.error(error);
continue;
}
records[t] = data || [];
if ($(t + 'List')) render(t);
}
if (\(('countNews'))\)('countNews').textContent = records.news.length;
if (\(('countPrograms'))\)('countPrograms').textContent = records.programs.length;
if (\(('countAds'))\)('countAds').textContent = records.ads.length;
renderCarousel();
}
function render(t) {
const el = $(t + 'List');
if (!el) return;
if (!records[t].length) {
el.innerHTML = 'Todavía no hay registros.';
return;
}
el.innerHTML = records[t].map(r => {
const title = r.title || r.name || r.description || r.advertiser || 'Sin título';
const status = r.published === true ? 'Publicado' : r.active === true ? 'Activo' : 'Borrador / Inactivo';
return <div class="row"><div><h3>${esc(title)}</h3><div class="muted">${status}</div></div><div class="row-actions"><button class="ghost" onclick="editRecord('${t}','${r.id}')">Editar</button><button class="ghost" onclick="deleteRecord('${t}','${r.id}')">Eliminar</button></div></div>;
}).join('');
}
function fields(type, r = {}) {
if (type === 'news') {
return `Título
Texto${esc(r.content)}
Fecha
Categoría
Imagen principal
Enlace
Estado<option value="true" \({r.published ? 'selected' : ''}>Publicado</option><option value="false" \){!r.published ? 'selected' : ''}>Borrador
; } if (type === 'programs') { return Nombre
Descripción${esc(r.description)}
Conductor / Locutor
Días
Horario
Redes sociales
Enlace
Imagen
Estado<option value="true" \({r.active !== false ? 'selected' : ''}>Activo</option><option value="false" \){r.active === false ? 'selected' : ''}>Inactivo
; } return Nombre del anunciante
Título
Texto del chivo${esc(r.description)}
Logo / Foto URL
Banner URL
Enlace
Botón
Ubicación
Inicio / Fecha de ingreso
Vencimiento
Estado<option value="true" \({r.active ? 'selected' : ''}>Activo</option><option value="false" \){!r.active ? 'selected' : ''}>Inactivo
`;
}
let current = { type: null, id: null };
window.openEditor = async (type, id = null) => {
current = { type, id };
const r = id ? records[type].find(x => x.id === id) : {};
$('editorTitle').textContent = (id ? 'Editar ' : 'Nueva ') + (type === 'news' ? 'noticia' : type === 'programs' ? 'programa' : 'publicidad');
\(('fields').innerHTML = fields(type, r);\)('editor').showModal();
};
window.openAdEditor = (id = null) => openEditor('ads', id);
window.editRecord = (t, id) => openEditor(t, id);
$('editorForm').addEventListener('submit', async e => {
e.preventDefault();
const vals = {};
$('fields').querySelectorAll('[id^="f_"]').forEach(i => {
let v = i.value;
if (i.tagName === 'SELECT') v = v === 'true';
vals[i.id.slice(2)] = v;
});
vals.updated_at = new Date().toISOString();
let q = current.id ? sb.from(current.type).update(vals).eq('id', current.id) : sb.from(current.type).insert(vals);
const { error } = await q;
if (error) {
alert(error.message);
return;
}
$('editor').close();
await loadAll();
});
window.deleteRecord = async (t, id) => {
if (!confirm('¿Eliminar este registro?')) return;
const { error } = await sb.from(t).delete().eq('id', id);
if (error) alert(error.message);
else loadAll();
};
async function uploadAdImage(kind) {
const input = $(kind === 'logo' ? 'logoFile' : 'bannerFile'), f = input?.files?.;
if (!f) return alert(kind === 'logo' ? 'Elegí el logo/foto primero.' : 'Elegí el banner primero.');
try {
$('uploadStatus').textContent = 'Subiendo...';
const path = ads/${kind}/${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '-')};
const { error } = await sb.storage.from('rmg-media').upload(path, f, { upsert: false });
if (error) throw error;
const url = sb.storage.from('rmg-media').getPublicUrl(path).data.publicUrl;
$(kind === 'logo' ? 'f_logo_url' : 'f_image_url').value = url;
$('uploadStatus').textContent = 'Imagen subida. Ahora tocá GUARDAR.';
} catch (e) {
alert(e.message);
$('uploadStatus').textContent = e.message;
}
}
async function ensureCarouselSlot(slot) {
let r = records.ads.find(x => String(x.placement || '') === carousel-${slot});
if (r) return r;
const { data, error } = await sb.from('ads').insert({ name: Carrusel ${slot}, title: Carrusel ${slot}, placement: carousel-${slot}, active: false }).select().single();
if (error) {
alert(error.message);
return null;
}
records.ads.push(data);
return data;
}
async function renderCarousel() {
const el = $('carouselList');
if (!el) return;
el.innerHTML = Array.from({ length: 5 }, (_, i) => {
const n = i + 1, r = records.ads.find(x => String(x.placement || '') === carousel-${n});
return <div class="carousel-slot"><b>POSICIÓN ${n}</b>${r?.image_url ? ` : 'SIN IMAGEN'}
Imagen
</div>`;
  }).join('');
}
async function saveCarouselSlot(slot) {
const r = await ensureCarouselSlot(slot);
if (!r) return;
const f = $(slotFile${slot}).files;
let url = r.image_url || '';
if (f) {
  (function () {
  async function renderAdminStats() {
    const dash = document.getElementById('dashboard');
    if (!dash || typeof sb === 'undefined' || !sb) return;

    let box = document.getElementById('rmgStatsBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'rmgStatsBox';
      box.style.marginTop = '20px';
      dash.appendChild(box);
    }

    const { data, error } = await sb
      .from('analytics_events')
      .select('event_type,label,created_at')
      .order('created_at', { ascending: false })
      .limit(5000);

    if (error) {
      box.innerHTML = '<div class="notice">Error cargando estadísticas: ' + esc(error.message) + '</div>';
      return;
    }

    const rows = data || [];
    const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
    const count = (type, onlyToday = false) => rows.filter(r => {
      if (r.event_type !== type) return false;
      if (!onlyToday) return true;
      const d = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date(r.created_at));
      return d === todayStr;
    }).length;

    const cards = [
      ['Visitas hoy', count('page_view', true)],
      ['Visitas totales', count('page_view')],
      ['Clics en Audio / Radio', count('audio_click')],
      ['Clics en Video En Vivo', count('video_click')],
      ['Noticias abiertas', count('news_click')],
      ['Clics en Chivos / Aliados', count('ad_click')]
    ];

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
        <strong>Estadísticas del portal (en tiempo real)</strong>
        <button type="button" class="ghost" id="rmgRefreshStats">Actualizar números</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;">
        ${cards.map(([t, n]) => `
          <div style="padding:16px;border:1px solid rgba(255,255,255,.14);border-radius:10px;background:rgba(255,255,255,.03);">
            <div style="font-size:12px;opacity:.75;">${esc(t)}</div>
            <div style="font-size:30px;font-weight:800;color:#ffd000;margin-top:6px;">${n}</div>
          </div>
        `).join('')}
      </div>
    `;

    box.querySelector('#rmgRefreshStats').onclick = renderAdminStats;
  }

  const origShowApp = window.showApp;
  if (typeof origShowApp === 'function') {
    window.showApp = function () {
      origShowApp();
      setTimeout(renderAdminStats, 500);
    };
  }
  document.querySelector('[data-section="dashboard"]')?.addEventListener('click', () => {
    setTimeout(renderAdminStats, 200);
  });
})();
