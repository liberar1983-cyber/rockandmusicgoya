let sb = null, records = { news: [], programs: [], ads: [], carousel: [] };
const $ = id => document.getElementById(id),
  esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function configured() {
  return window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.url && !window.SUPABASE_CONFIG.url.startsWith("PEGAR_") && window.supabase;
}

async function boot() {
  if (!configured()) {
    if ($('loginMsg')) $('loginMsg').textContent = 'Falta configurar Supabase.';
    return;
  }
  sb = window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.anonKey);
  const { data: { session } } = await sb.auth.getSession();
  if (session) showApp();
}

$('loginForm').onsubmit = async e => {
  e.preventDefault();
  if (!sb) { $('loginMsg').textContent = 'Primero configurá Supabase.'; return; }
  $('loginMsg').textContent = 'Ingresando...';
  const { error } = await sb.auth.signInWithPassword({
    email: $('loginEmail').value.trim(),
    password: $('loginPassword').value
  });
  if (error) { $('loginMsg').textContent = error.message; return; }
  $('loginMsg').textContent = '';
  showApp();
};

$('logoutBtn').onclick = async () => { await sb.auth.signOut(); location.reload(); };

function showApp() {
  $('loginScreen').classList.add('hidden');
  $('app').classList.remove('hidden');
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
    if (error) { console.error(error); continue; }
    records[t] = t === 'ads' ? (data || []).filter(x => !String(x.placement || '').startsWith('carousel-')) : (data || []);
    if ($(t + 'List')) render(t);
  }
  const { data: cData } = await sb.from('carousel_items').select('*').order('slot', { ascending: true });
  records.carousel = cData || [];
  if ($('countNews')) $('countNews').textContent = records.news.length;
  if ($('countPrograms')) $('countPrograms').textContent = records.programs.length;
  if ($('countAds')) $('countAds').textContent = records.ads.length;
  renderCarousel();
}

function render(t) {
  const el = $(t + 'List');
  if (!el) return;
  if (!records[t].length) { el.innerHTML = '<div class="notice">Todavía no hay registros.</div>'; return; }
  el.innerHTML = records[t].map(r => {
    const title = r.title || r.name || r.text || r.description || r.advertiser || 'Sin título';
    const status = r.published === true ? 'Publicado' : r.active === true ? 'Activo' : 'Borrador / Inactivo';
    return `<div class="row"><div><h3>${esc(title)}</h3><div class="muted">${status}</div></div><div class="row-actions"><button class="ghost" onclick="editRecord('${t}','${r.id}')">Editar</button><button class="ghost" onclick="deleteRecord('${t}','${r.id}')">Eliminar</button></div></div>`;
  }).join('');
}
function fields(type, r = {}) {
    if (type === 'news') {
    return `<label>Título<input id="f_title" value="${esc(r.title)}" required></label>
    <label>Texto<textarea id="f_content">${esc(r.content)}</textarea></label>
    <label>Fecha<input id="f_date" type="date" value="${esc(r.date || '')}"></label>
    <label>Categoría<input id="f_category" value="${esc(r.category)}"></label>
    <label>Imagen principal<input id="f_image_url" type="url" value="${esc(r.image_url)}"></label>
    <label>Enlace<input id="f_link" type="url" value="${esc(r.link)}"></label>
    <label>Portada principal (Grande a la izquierda)<select id="f_featured"><option value="true" ${r.featured ? 'selected' : ''}>Sí · Fija en grande a la izquierda</option><option value="false" ${!r.featured ? 'selected' : ''}>No · Normal a la derecha</option></select></label>
    <label>Estado<select id="f_published"><option value="true" ${r.published ? 'selected' : ''}>Publicado</option><option value="false" ${!r.published ? 'selected' : ''}>Borrador</option></select></label>`;
  }
  if (type === 'programs') {
    return `<label>Nombre<input id="f_name" value="${esc(r.name)}" required></label>
    <label>Descripción<textarea id="f_description">${esc(r.description)}</textarea></label>
    <label>Conductor / Locutor<input id="f_host" value="${esc(r.host)}"></label>
    <label>Días<input id="f_days" value="${esc(r.days)}"></label>
    <label>Horario<input id="f_schedule" value="${esc(r.schedule)}"></label>
    <label>Redes sociales<input id="f_socials" value="${esc(r.socials)}"></label>
    <label>Enlace<input id="f_link" type="url" value="${esc(r.link)}"></label>
    <label>Imagen<input id="f_image_url" type="url" value="${esc(r.image_url)}"></label>
    <label>Estado<select id="f_active"><option value="true" ${r.active !== false ? 'selected' : ''}>Activo</option><option value="false" ${r.active === false ? 'selected' : ''}>Inactivo</option></select></label>`;
  }
  return `<label>Nombre del anunciante<input id="f_name" value="${esc(r.name)}" required></label>
  <label>Título<input id="f_title" value="${esc(r.title)}"></label>
  <label>Texto del chivo<textarea id="f_text">${esc(r.text || r.description || '')}</textarea></label>
  <label>Logo / Foto URL<input id="f_logo_url" type="url" value="${esc(r.logo_url)}"></label>
  <div class="upload-line"><input id="logoFile" type="file" accept="image/*"><button type="button" class="ghost" onclick="uploadAdImage('logo')">SUBIR LOGO / FOTO</button></div>
  <label>Banner URL<input id="f_image_url" type="url" value="${esc(r.image_url)}"></label>
  <div class="upload-line"><input id="bannerFile" type="file" accept="image/*"><button type="button" class="ghost" onclick="uploadAdImage('banner')">SUBIR BANNER</button></div>
  <div id="uploadStatus" class="muted"></div>
  <label>Enlace<input id="f_link" type="url" value="${esc(r.link)}"></label>
  <label>Botón<input id="f_button_text" value="${esc(r.button_text)}"></label>
  <label>Ubicación<input id="f_placement" value="${esc(r.placement)}"></label>
  <label>Inicio / Fecha de ingreso<input id="f_start_date" type="date" value="${esc(r.start_date || '')}"></label>
  <label>Vencimiento<input id="f_end_date" type="date" value="${esc(r.end_date || '')}"></label>
  <label>Estado<select id="f_active"><option value="true" ${r.active ? 'selected' : ''}>Activo</option><option value="false" ${!r.active ? 'selected' : ''}>Inactivo</option></select></label>`;
}
let current = { type: null, id: null };
window.openEditor = async (type, id = null) => {
  current = { type, id };
  const r = id ? records[type].find(x => x.id === id) : {};
  $('editorTitle').textContent = (id ? 'Editar ' : 'Nueva ') + (type === 'news' ? 'noticia' : type === 'programs' ? 'programa' : 'publicidad');
  $('fields').innerHTML = fields(type, r);
  $('editor').showModal();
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
  if (current.type === 'news' && !vals.date) vals.date = new Date().toISOString().slice(0, 10);
  if (current.type === 'ads' && 'text' in vals) vals.description = vals.text;
  vals.updated_at = new Date().toISOString();
  let q = current.id ? sb.from(current.type).update(vals).eq('id', current.id) : sb.from(current.type).insert(vals);
  const { error } = await q;
  if (error) { alert(error.message); return; }
  $('editor').close();
  await loadAll();
});

window.deleteRecord = async (t, id) => {
  if (!confirm('¿Eliminar este registro?')) return;
  const { error } = await sb.from(t).delete().eq('id', id);
  if (error) alert(error.message); else loadAll();
};

async function uploadAdImage(kind) {
  const input = $(kind === 'logo' ? 'logoFile' : 'bannerFile'), f = input?.files?.[0];
  if (!f) return alert(kind === 'logo' ? 'Elegí el logo/foto primero.' : 'Elegí el banner primero.');
  try {
    $('uploadStatus').textContent = 'Subiendo...';
    const path = `ads/${kind}/${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const { error } = await sb.storage.from('rmg-media').upload(path, f, { upsert: false });
    if (error) throw error;
    const url = sb.storage.from('rmg-media').getPublicUrl(path).data.publicUrl;
    $(kind === 'logo' ? 'f_logo_url' : 'f_image_url').value = url;
    $('uploadStatus').textContent = 'Imagen subida. Ahora tocá GUARDAR.';
  } catch (e) { alert(e.message); $('uploadStatus').textContent = e.message; }
}

async function ensureCarouselSlot(slot) {
  let r = records.carousel.find(x => Number(x.slot) === slot);
  if (r) return r;
  const { data, error } = await sb.from('carousel_items').insert({ slot, title: `Carrusel ${slot}`, active: false }).select().single();
  if (error) { alert(error.message); return null; }
  records.carousel.push(data);
  return data;
}

async function renderCarousel() {
  const el = $('carouselList');
  if (!el) return;
  el.innerHTML = Array.from({ length: 5 }, (_, i) => {
    const n = i + 1, r = records.carousel.find(x => Number(x.slot) === n);
    return `<div class="carousel-slot"><b>POSICIÓN ${n}</b>${r?.image_url ? `<img class="slot-preview" src="${esc(r.image_url)}" alt="">` : '<div class="slot-empty">SIN IMAGEN</div>'}
    <label>Imagen<input id="slotFile${n}" type="file" accept="image/*"></label><input id="slotTitle${n}" value="${esc(r?.title || '')}" placeholder="Título del flyer">
    <textarea id="slotText${n}" placeholder="Descripción">${esc(r?.description || '')}</textarea><input id="slotLink${n}" value="${esc(r?.link || '')}" placeholder="Enlace opcional">
    <div class="slot-actions"><button type="button" class="primary" onclick="saveCarouselSlot(${n})">SUBIR / GUARDAR</button></div></div>`;
  }).join('');
}

async function saveCarouselSlot(slot) {
  const r = await ensureCarouselSlot(slot);
  if (!r) return;
  const f = $(`slotFile${slot}`).files[0];
  let url = r.image_url || '';
  if (f) {
    const path = `carousel/slot-${slot}/${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const { error } = await sb.storage.from('rmg-media').upload(path, f, { upsert: false });
    if (error) return alert(error.message);
    url = sb.storage.from('rmg-media').getPublicUrl(path).data.publicUrl;
  }
  const vals = {
    slot,
    title: $(`slotTitle${slot}`).value || `Carrusel ${slot}`,
    description: $(`slotText${slot}`).value || '',
    link: $(`slotLink${slot}`).value || '',
    image_url: url,
    active: !!url
  };
  const { error } = await sb.from('carousel_items').update(vals).eq('id', r.id);
  if (error) return alert(error.message);
  await loadAll();
  alert(`Posición ${slot} guardada.`);
}

if ($('imageInput')) {
  $('imageInput').onchange = async e => {
    for (const f of e.target.files) {
      const path = `${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
      const { error } = await sb.storage.from('rmg-media').upload(path, f);
      if (error) { alert(error.message); continue; }
      const { data } = sb.storage.from('rmg-media').getPublicUrl(path);
      const d = document.createElement('div');
      d.className = 'image-card';
      d.innerHTML = `<img src="${data.publicUrl}" alt=""><div>${esc(f.name)}<br><small>${data.publicUrl}</small></div>`;
      $('imageList').prepend(d);
    }
  };
}

boot();
// ===== BOTÓN SUBIR IMAGEN DESDE PC EN NOTICIAS =====
(function () {
  const fieldsBox = document.getElementById('fields');
  if (!fieldsBox) return;

  function addNewsUploadButton() {
    if (typeof current === 'undefined' || current.type !== 'news') return;
    if (document.getElementById('rmgNewsPickBtn')) return;

    const urlInput = document.getElementById('f_image_url');
    if (!urlInput) return;

    const box = document.createElement('div');
    box.style.cssText = 'display:flex;align-items:center;gap:10px;margin:6px 0 12px;flex-wrap:wrap;';
    box.innerHTML = `
      <input type="file" id="rmgNewsFile" accept="image/*" style="display:none">
      <button type="button" id="rmgNewsPickBtn" class="ghost">Seleccionar foto de la PC</button>
      <span id="rmgNewsFileMsg" style="font-size:12px;opacity:.8;"></span>
    `;

    urlInput.insertAdjacentElement('afterend', box);

    const fileInput = box.querySelector('#rmgNewsFile');
    const pickBtn = box.querySelector('#rmgNewsPickBtn');
    const msg = box.querySelector('#rmgNewsFileMsg');

    pickBtn.onclick = () => fileInput.click();

    fileInput.onchange = async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        pickBtn.disabled = true;
        msg.textContent = 'Subiendo foto...';
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const path = `news/${crypto.randomUUID()}-${safeName}`;
        const { error } = await sb.storage.from('rmg-media').upload(path, file, { upsert: false });
        if (error) throw error;
        urlInput.value = sb.storage.from('rmg-media').getPublicUrl(path).data.publicUrl;
        msg.textContent = 'Foto cargada. Tocá Guardar cambios.';
      } catch (e) {
        msg.textContent = 'Error: ' + (e.message || e);
      } finally {
        pickBtn.disabled = false;
      }
    };
  }

  new MutationObserver(addNewsUploadButton).observe(fieldsBox, { childList: true });
})();
