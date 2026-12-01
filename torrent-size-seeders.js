/* Torrent size and seeders: compact right-aligned style inspired by Snack TV. */
(function () {
    'use strict';
    if (window.torrentSizeSeedersInstalled) return;
    window.torrentSizeSeedersInstalled = true;
    var style = document.createElement('style');
    style.textContent = [
        '.torrent-item{background-color:rgb(231 242 255 / 14%);padding:.965em 1.228em;}',
        '.torrent-item.focus{background:#fff!important;background-image:none!important;color:#000!important;box-shadow:none!important;outline:none!important;}',
        '.torrent-item.focus::before,.torrent-item.focus::after{display:none!important;}',
        '.torrent-item.focus .torrent-item__title,.torrent-item.focus .torrent-item__details,.torrent-item.focus .torrent-item__details *{color:#000!important;}',
        '.torrent-item.focus .torrent-item__ffprobe > div{background:rgba(0,0,0,.12)!important;box-shadow:none!important;color:#000!important;}',
        '.torrent-item.snack-size-seeds-ready:not(.compact-ready){position:relative;padding-right:8em!important;}',
        '.torrent-item.snack-size-seeds-ready:not(.compact-ready) .torrent-item__size,.torrent-item.snack-size-seeds-ready:not(.compact-ready) .torrent-item__seeds{display:none!important;}',
        '.torrent-item .snack-size-seeds{position:absolute;right:1.1em;top:50%;transform:translateY(-50%);text-align:right;white-space:nowrap;pointer-events:none;}',
        '.torrent-item.compact-ready .snack-size-seeds{display:none!important;}',
        '.torrent-item .snack-size-seeds__size{font-size:1.228em;font-weight:600;line-height:1.2;color:#fff;}',
        '.torrent-item .snack-size-seeds__count{font-size:1.008em;font-weight:600;line-height:1.2;color:#30d158;margin-top:.263em;}',
        '.torrent-item .snack-size-seeds__count--none{color:rgba(235,235,245,.4);}',
        '.torrent-item.focus .snack-size-seeds__size{color:#000;}',
        '.torrent-item.focus .snack-size-seeds__count{color:#1a7f37;}',
        '.torrent-item.focus .snack-size-seeds__count--none{color:rgba(0,0,0,.4);}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
    function update(item) {
        if (!item || !item.querySelector) return;
        var details = item.querySelector('.torrent-item__details');
        var size = details && details.querySelector('.torrent-item__size');
        var seeds = details && details.querySelector('.torrent-item__seeds');
        if (!size || !seeds) return;
        var sizeText = (size.textContent || '').trim();
        var countText = ((seeds.querySelector('span') || seeds).textContent || '').trim();
        var match = countText.match(/\d[\d\s\u00a0]*/);
        if (!sizeText || !match) return;
        var count = match[0].replace(/[\s\u00a0]/g, '');
        var wrap = item.querySelector('.snack-size-seeds');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.className = 'snack-size-seeds';
            var sizeNode = document.createElement('div');
            sizeNode.className = 'snack-size-seeds__size';
            var countNode = document.createElement('div');
            countNode.className = 'snack-size-seeds__count';
            wrap.appendChild(sizeNode);
            wrap.appendChild(countNode);
            item.appendChild(wrap);
        }
        var shownSize = wrap.querySelector('.snack-size-seeds__size');
        var shownCount = wrap.querySelector('.snack-size-seeds__count');
        if (shownSize.textContent !== sizeText) shownSize.textContent = sizeText;
        if (shownCount.textContent !== '↑ ' + count) shownCount.textContent = '↑ ' + count;
        shownCount.classList.toggle('snack-size-seeds__count--none', Number(count) === 0);
        item.classList.add('snack-size-seeds-ready');
        if (window.MutationObserver && !details.snackSizeSeedsObserver) {
            details.snackSizeSeedsObserver = new MutationObserver(function () { update(item); });
            details.snackSizeSeedsObserver.observe(details, { childList: true, subtree: true, characterData: true });
        }
    }
    function scan() {
        var items = document.querySelectorAll('.activity--active .torrent-item');
        for (var i = 0; i < items.length; i++) update(items[i]);
    }
    function start() {
        Lampa.Listener.follow('torrent', function (event) {
            if (event.type === 'render' && event.item) {
                var item = event.item[0] || event.item;
                update(item);
                setTimeout(function () { update(item); }, 0);
            }
        });
        scan();
    }
    if (window.appready) start();
    else Lampa.Listener.follow('app', function (event) { if (event.type === 'ready') start(); });
})();
