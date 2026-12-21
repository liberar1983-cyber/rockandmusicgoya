(function () {
  function initTracker() {
    if (!window.supabase || !window.supabase.createClient) return;

    const url = window.SUPABASE_URL || (typeof supabaseUrl !== 'undefined' ? supabaseUrl : 'https://' + ['mcospkxarbhluibmckn', 'supabase', 'co'].join('.'));
    const key = window.SUPABASE_ANON_KEY || (typeof supabaseKey !== 'undefined' ? supabaseKey : '');
    if (!url || !key) return;

    const sb = window._rmSupabaseClient || window.supabase.createClient(url, key);
    window._rmSupabaseClient = sb;

    const path = window.location.pathname.toLowerCase();
    if (path.includes('/admin')) return;

    const source = path.includes('/app') ? 'app' : 'web';
    const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
    const storageKey = 'rm_visit_' + source + '_' + todayStr;

    if (!sessionStorage.getItem(storageKey)) {
      sessionStorage.setItem(storageKey, '1');
      sb.rpc('register_visit', { p_source: source }).catch(function () {});
    }

    const sessionId = 'user_' + Math.random().toString(36).substring(2, 11);
    const channel = sb.channel('rm_live_audience', {
      config: { presence: { key: sessionId } }
    });

    channel.subscribe(function (status) {
      if (status === 'SUBSCRIBED') {
        channel.track({
          source: source,
          joined_at: new Date().toISOString()
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracker);
  } else {
    initTracker();
  }
})();
