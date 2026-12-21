(function () {
  var attempts = 0;

  function startTracking() {
    if (!window.supabase || !window.supabase.createClient || !window.SUPABASE_CONFIG) {
      attempts++;
      if (attempts < 40) {
        setTimeout(startTracking, 250);
      }
      return;
    }

    var url = window.SUPABASE_CONFIG.url;
    var key = window.SUPABASE_CONFIG.anonKey;
    if (!url || !key) return;

    var sb = window._rmSupabaseClient || window.supabase.createClient(url, key);
    window._rmSupabaseClient = sb;

    var path = window.location.pathname.toLowerCase();
    if (path.includes('/admin')) return;

    var source = path.includes('/app') ? 'app' : 'web';
    var todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
    var storageKey = 'rm_visit_' + source + '_' + todayStr;

    if (!sessionStorage.getItem(storageKey)) {
      sessionStorage.setItem(storageKey, '1');
      sb.rpc('register_visit', { p_source: source }).then(function (res) {
        if (res && res.error) console.error('Error visita:', res.error);
      });
    }

    var sessionId = 'user_' + Math.random().toString(36).substring(2, 11);
    var channel = sb.channel('rm_live_audience', {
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

  startTracking();
})();
