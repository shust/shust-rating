/* One Player: scoped, short-lived playback session; the account token stays in Lampa. */
(function (W) {
  'use strict';
  if (W.watchSyncOnePlayerInstalled) return;
  W.watchSyncOnePlayerInstalled = true;
  var tries = 0;
  function debug(message) {
    try { if (W.console && W.console.log) W.console.log('OnePlayerSync:', message); } catch (ignore) {}
    try {
      if (W.AndroidJS && typeof Lampa !== 'undefined' && typeof Lampa.Reguest === 'function') {
        var probe = new Lampa.Reguest();
        if (typeof probe.timeout === 'function') probe.timeout(600);
        if (typeof probe.native === 'function') probe.native('http://127.0.0.1:18961/oneplayer-diagnostic?stage=' + encodeURIComponent(message),
          function () {}, function () {}, false, {type: 'GET', dataType: 'text'});
      }
    } catch (ignore) {}
  }
  function init() {
    if (!W.watchSyncInstalled || !W.WatchSyncCore || !W.WatchSyncNetwork ||
        typeof Lampa === 'undefined' || !Lampa.Android || typeof Lampa.Android.openPlayer !== 'function') {
      if (++tries < 60) setTimeout(init, 1000);
      return;
    }
    var core = W.WatchSyncCore, old = Lampa.Android.openPlayer;
    if (old.watchSyncOnePlayer) return;
    debug('bridge ready');
    function wrapped(link, data) {
      var receiver = this, args = Array.prototype.slice.call(arguments), done = false;
      try {
      var connection = Lampa.Storage.get('watch_sync_connection', {}), enabled = Lampa.Storage.get('watch_sync_enabled', true);
      if (enabled === false || enabled === 'false' || !connection || !connection.user || !connection.user.id ||
          !connection.token || !/^https:\/\/[a-zA-Z0-9.-]+(?::[0-9]{1,5})?(?:\/[a-zA-Z0-9._~-]+)*$/.test(connection.server || '') ||
          !data || typeof link !== 'string' || !/^https?:\/\//i.test(link) || link.indexOf('#') >= 0) { debug('session skipped: prerequisites'); done = true; return old.apply(receiver, args); }
      var activity = Lampa.Activity.active() || {}, card = data.card || data.movie || activity.movie || activity.card;
      var identity = core.resolve(data, card, Lampa.Utils.hash), playback = core.playbackFor(data);
      if (!identity || !identity.key) { debug('session skipped: no media identity'); done = true; return old.apply(receiver, args); }
      var tokenAtLaunch = connection.token, serverAtLaunch = connection.server, userAtLaunch = connection.user.id;
      var db = Lampa.Storage.get('watch_sync_data_v1_' + encodeURIComponent(connection.server) + '_' + connection.user.id, {});
      var base = identity.key.split(':').slice(0, 3).join(':'), control = db.controls && db.controls[base], action = db.actions && db.actions[base];
      var historyRevision = Math.max(control ? Number(control.revision) || 0 : 0, action ? (Number(action.historyRevision) || 0) + 1 : 0);
      var timer = setTimeout(function () { finish(null); }, 2000);
      function finish(result) {
        if (done) return;
        done = true; clearTimeout(timer);
        var current = Lampa.Storage.get('watch_sync_connection', {});
        if (result && current.token === tokenAtLaunch && current.server === serverAtLaunch && current.user && current.user.id === userAtLaunch &&
            typeof result.token === 'string' && result.token.length <= 3000 &&
            /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/.test(result.token) &&
            Number.isSafeInteger(result.baseRevision) && result.baseRevision >= 0) {
          args[0] = link + '#watchsync=' + encodeURIComponent(result.token) + '&server=' + encodeURIComponent(connection.server) + '&revision=' + result.baseRevision;
          // AndroidJS prefers data.url over its link argument when that field exists.
          // Copy the metadata so Lampa's own media URL remains unchanged.
          args[1] = Object.assign({}, data, {url: args[0]});
          debug('session attached to launch');
        } else {
          debug('session unavailable; launching normally');
        }
        old.apply(receiver, args);
      }
      try {
        debug('requesting session');
        W.WatchSyncNetwork(Lampa, $)(connection, 'POST', '/v1/player/session', {
          key: identity.key, title: String(identity.title || '').slice(0, 240),
          playback: core.normalizePlayback(playback), historyRevision: historyRevision
        }, function (error, result) { if (error) debug('session request failed: ' + (Number(error.status) || 0)); finish(error ? null : result); }, 1800);
      } catch (ignore) { debug('session request exception'); finish(null); }
      } catch (error) {
        debug('bridge exception; launching normally');
        if (done) throw error;
        done = true; return old.apply(receiver, args);
      }
    }
    wrapped.watchSyncOnePlayer = true;
    Lampa.Android.openPlayer = wrapped;
  }
  if (W.appready) setTimeout(init, 3500);
  else if (typeof Lampa !== 'undefined') Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') setTimeout(init, 3500); });
}(typeof window !== 'undefined' ? window : this));
