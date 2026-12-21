(function () {
  function initAdminStats() {
    if (!window.supabase || !window.supabase.createClient || !window.SUPABASE_CONFIG) return;

    const sb = window._rmSupabaseClient || window.supabase.createClient(
      window.SUPABASE_CONFIG.url,
      window.SUPABASE_CONFIG.anonKey
    );
    window._rmSupabaseClient = sb;

    const mainContainer = document.querySelector('main') || document.body;
    const panel = document.createElement('section');
    panel.id = 'rm-stats-panel';
    panel.style.cssText = 'margin: 20px auto; max-width: 1100px; padding: 18px; border-radius: 14px; background: #141417; border: 1px solid #d4af3744; color: #fff; font-family: system-ui, sans-serif;';
    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <h2 style="margin:0; font-size:1.15rem; color:#f5c84c;">📊 Audiencia en Tiempo Real y Visitas de Hoy</h2>
        <button id="rm-refresh-stats" style="background:#26262b; color:#f5c84c; border:1px solid #f5c84c55; padding:6px 12px; border-radius:8px; cursor:pointer; font-size:0.85rem;">↻ Actualizar</button>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">
        <div style="background:#1c1c21; padding:14px; border-radius:10px; border-left:4px solid #22c55e;">
          <div style="font-size:0.8rem; color:#a1a1aa; text-transform:uppercase;">🟢 Conectados Ahora (Total)</div>
          <div id="stat-live-total" style="font-size:2rem; font-weight:700; margin:4px 0;">0</div>
          <div style="font-size:0.85rem; color:#d4d4d8;">🌐 Portal: <strong id="stat-live-web">0</strong> &nbsp;|&nbsp; 📱 App: <strong id="stat-live-app">0</strong></div>
        </div>
        <div style="background:#1c1c21; padding:14px; border-radius:10px; border-left:4px solid #f5c84c;">
          <div style="font-size:0.8rem; color:#a1a1aa; text-transform:uppercase;">📅 Visitas de Hoy (Goya)</div>
          <div id="stat-day-total" style="font-size:2rem; font-weight:700; margin:4px 0;">0</div>
          <div style="font-size:0.85rem; color:#d4d4d8;">🌐 Portal: <strong id="stat-day-web">0</strong> &nbsp;|&nbsp; 📱 App: <strong id="stat-day-app">0</strong></div>
        </div>
      </div>
    `;

    const firstHeading = mainContainer.querySelector('h1');
    if (firstHeading && firstHeading.parentNode) {
      firstHeading.parentNode.insertBefore(panel, firstHeading.nextSibling);
    } else {
      mainContainer.prepend(panel);
    }

    async function loadDailyVisits() {
      const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
      const { data, error } = await sb
        .from('daily_visits')
        .select('web_count, app_count')
        .eq('visit_date', todayStr)
        .maybeSingle();

      if (!error && data) {
        const w = data.web_count || 0;
        const a = data.app_count || 0;
        document.getElementById('stat-day-web').textContent = w;
        document.getElementById('stat-day-app').textContent = a;
        document.getElementById('stat-day-total').textContent = w + a;
      }
    }

    const channel = sb.channel('rm_live_audience');
    channel.on('presence', { event: 'sync' }, function () {
      const state = channel.presenceState();
      let liveWeb = 0;
      let liveApp = 0;

      Object.keys(state).forEach(function (key) {
        const sessions = state[key] || [];
        sessions.forEach(function (s) {
          if (s.source === 'app') liveApp++;
          else liveWeb++;
        });
      });

      document.getElementById('stat-live-web').textContent = liveWeb;
      document.getElementById('stat-live-app').textContent = liveApp;
      document.getElementById('stat-live-total').textContent = liveWeb + liveApp;
    });

    channel.subscribe();
    loadDailyVisits();
    setInterval(loadDailyVisits, 30000);

    document.getElementById('rm-refresh-stats').addEventListener('click', loadDailyVisits);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdminStats);
  } else {
    initAdminStats();
  }
})();
