(function () {
    'use strict';
    function run() {
        if (window.__rezkaNativeDiagnosticRan) return;
        window.__rezkaNativeDiagnosticRan = true;
        if (!window.Lampa || !Lampa.Reguest) {
            console.log('[RezkaDiagnostic] Lampa network API unavailable');
            return;
        }
        var network = new Lampa.Reguest();
        if (typeof network.native !== 'function') {
            console.log('[RezkaDiagnostic] Native request unavailable');
            return;
        }
        var started = Date.now();
        network.native('https://hdrezka.cm/', function (body) {
            var html = typeof body === 'string' ? body : '';
            var state = /loginForm|login_password/i.test(html) ? 'login_page' :
                /b-content__inline_item|newest-slider/i.test(html) ? 'catalog' : 'other';
            console.log('[RezkaDiagnostic] result=' + state + ' elapsedMs=' + (Date.now() - started));
            if (Lampa.Noty) Lampa.Noty.show('HDRezka тест: ' + (state === 'login_page' ? 'нужен вход' : state === 'catalog' ? 'каталог доступен' : 'ответ получен'));
        }, function () {
            console.log('[RezkaDiagnostic] request_failed elapsedMs=' + (Date.now() - started));
            if (Lampa.Noty) Lampa.Noty.show('HDRezka тест: ошибка соединения');
        }, false, { dataType: 'text' });
    }
    if (window.appready) run();
    else if (window.Lampa && Lampa.Listener) Lampa.Listener.follow('app', function (event) {
        if (event.type === 'ready') run();
    });
}());
