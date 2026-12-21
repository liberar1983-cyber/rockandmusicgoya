(function () {
  function boot() {
    if (!window.SUPABASE_CONFIG) {
      var cfg = document.createElement('script');
      cfg.src = '/supabase-config.js';
      cfg.onload = boot;
      document.head.appendChild(cfg);
      return;
    }

    if (!window.supabase || !window.supabase.createClient) {
      if (!document.getElementById('rm-sb-sdk')) {
        var sdk = document.createElement('script');
        sdk.id = 'rm-sb-sdk';
        sdk.src = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/npm/@supabase/supabase-js@2';
        sdk.onload = boot;
        document.head.appendChild(sdk);
      } else {
        setTimeout(boot, 250);
      }
      return;
    }

    var sb = window._rmSupabaseClient || window.supabase.createClient(
      window.SUPABASE_CONFIG.url,
      window.SUPABASE_CONFIG.anonKey
    );
    window._rmSupabaseClient = sb;

    var path = window.location.pathname.toLowerCase();
    if (path.includes('/admin')) return;

    var source = path.includes('/app') ? 'app' : 'web';
    var todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
    var storageKey = 'rm_visit_' + source + '_' + todayStr;

    if (!sessionStorage.getItem(storageKey)) {
      sessionStorage.setItem(storageKey, '1');
      sb.rpc('register_visit', { p_source: source }).catch(function () {});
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

  boot();
})();
