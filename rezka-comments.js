/* HDRezka comments for Lampa. */
(function () {
    'use strict';
    if (window.shustRezkaComments) return;
    window.shustRezkaComments = true;
    var HOST = 'https://rezka-ua.tv';
    var PROXY = 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/';
    var PAGE_SIZE = 10;
    function get(url) {
        return fetch(PROXY + url).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
        }).then(function (s) {
            if (/anubis|проверяем, что вы не бот/i.test(s)) throw new Error('Защита сайта');
            return s;
        });
    }
    function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim(); }
    function search(movie) {
        var title = movie.title || movie.name || movie.original_title || movie.original_name;
        var year = String(movie.release_date || movie.first_air_date || '').slice(0, 4);
        var tv = !!(movie.first_air_date || movie.media_type === 'tv');
        if (!title) return Promise.reject(new Error('Нет названия'));
        return get(HOST + '/search/?do=search&subaction=search&q=' + encodeURIComponent(title)).then(function (html) {
            var doc = new DOMParser().parseFromString(html, 'text/html');
            var options = Array.prototype.slice.call(doc.querySelectorAll('.b-content__inline_item')).filter(function (n) {
                var link = n.querySelector('.b-content__inline_item-link a');
                var info = n.querySelector('.b-content__inline_item-link div');
                var path = n.getAttribute('data-url') || (link && link.getAttribute('href')) || '';
                var matchType = tv ? /\/(series|animation)\//.test(path) : /\/(films|cartoons|animation)\//.test(path);
                return link && norm(link.textContent) === norm(title) && (!year || (info && info.textContent.indexOf(year) !== -1)) && matchType;
            });
            if (options.length !== 1) throw new Error('Не удалось однозначно найти фильм или сериал');
            var n = options[0];
            return { id: n.getAttribute('data-id'), url: n.getAttribute('data-url') };
        });
    }
    function parsePage(raw, number) {
        var json = JSON.parse(raw);
        if (typeof json.comments !== 'string') throw new Error('Неизвестный ответ комментариев');
        var doc = new DOMParser().parseFromString(json.comments, 'text/html');
        var comments = Array.prototype.slice.call(doc.querySelectorAll('.b-comment')).map(function (node) {
            var text = node.querySelector('.message .text');
            var name = node.querySelector('.info .name');
            var date = node.querySelector('.info .date');
            var like = node.querySelector('[data-likes_num]');
            return {name: name ? name.textContent.trim() : 'Без имени', date: date ? date.textContent.trim() : '',
                content: text ? text.innerHTML : '', likes: like ? like.getAttribute('data-likes_num') : '0'};
        });
        var next = new RegExp('loadComments\\(\\s*\\d+\\s*,\\s*' + (number + 1) + '\\s*,').test(json.navigation || '');
        return {comments: comments, next: next};
    }
    function fetchPage(state, number) {
        var path = HOST + '/ajax/get_comments/?news_id=' + encodeURIComponent(state.movie.id) + '&cstart=' + number + '&type=0&comment_id=0&skin=hdrezka';
        var ref = state.movie.url ? 'param/Referer=' + encodeURIComponent(state.movie.url) + '/' : '';
        return get(ref + path).then(function (raw) { return parsePage(raw, number); });
    }
    // Copy text only; the site's arbitrary HTML and event handlers never enter Lampa.
    function safeText(html, target, spoilers) {
        var parsed = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
        function copy(n, out) {
            if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue)); return; }
            if (n.nodeType !== 1) return;
            if (n.classList.contains('title_spoiler')) return;
            if (n.classList.contains('text_spoiler')) {
                var hidden = document.createElement('span'); hidden.className = 'shust-rezka-spoiler';
                hidden.textContent = ' [Спойлер] ';
                if (spoilers) {
                    var content = document.createElement('span');
                    Array.prototype.forEach.call(n.childNodes, function (child) { copy(child, content); });
                    hidden.className += ' selector';
                    $(hidden).on('hover:enter click', function (e) { e.stopPropagation(); hidden.replaceWith(content); });
                }
                out.appendChild(hidden); return;
            }
            if (/^(SCRIPT|STYLE|IFRAME|OBJECT|IMG)$/.test(n.tagName)) return;
            if (n.tagName === 'BR') { out.appendChild(document.createElement('br')); return; }
            Array.prototype.forEach.call(n.childNodes, function (child) { copy(child, out); });
            if (/^(P|DIV|BLOCKQUOTE)$/.test(n.tagName)) out.appendChild(document.createTextNode(' '));
        }
        Array.prototype.forEach.call(parsed.body.firstChild.childNodes, function (n) { copy(n, target); });
    }
    function card(comment, full) {
        var root = $('<div class="full-review selector layer--visible"><div class="full-review__text"></div><div class="full-review__footer"><div class="full-review__user"><div class="full-review__user-email"></div></div><div class="full-review__like"><div class="full-review__like-icon"><svg><use xlink:href="#sprite-like"></use></svg></div><div class="full-review__like-counter"></div></div></div></div>');
        if (full) root.addClass('type--vertical full-review--full-text');
        safeText(comment.content, root.find('.full-review__text')[0], full);
        root.find('.full-review__user-email').text(comment.name);
        root.find('.full-review__like-counter').text(comment.likes);
        return root;
    }
    function modal(state, index) {
        var previous = Lampa.Controller.enabled().name;
        var shown = index == null ? Math.min(PAGE_SIZE, state.comments.length) : index + 1;
        var start = index == null ? 0 : index;
        var closed = false;
        function render() {
            var body = $('<div class="shust-rezka-modal"></div>');
            state.comments.slice(start, shown).forEach(function (c) { body.append(card(c, true)); });
            if (shown < state.comments.length || state.next) {
                var more = $('<div class="full-review selector type--vertical">Ещё комментарии</div>');
                more.on('hover:enter click', function () {
                    if (state.loading) return;
                    if (shown < state.comments.length) { shown = Math.min(shown + PAGE_SIZE, state.comments.length); Lampa.Modal.update(render()); return; }
                    state.loading = true;
                    fetchPage(state, state.page + 1).then(function (result) {
                        state.page++; state.next = result.next; state.comments = state.comments.concat(result.comments);
                        shown = Math.min(shown + PAGE_SIZE, state.comments.length); state.loading = false;
                        if (!closed) Lampa.Modal.update(render());
                    }).catch(function () { state.loading = false; Lampa.Noty.show('Не удалось загрузить комментарии'); });
                });
                body.append(more);
            }
            return body;
        }
        Lampa.Modal.open({title: 'Комментарии HDRezka', html: render(), size: 'large', mask: true,
            onBack: function () { closed = true; Lampa.Modal.close(); Lampa.Controller.toggle(previous); }});
    }
    function decorate(line, state) {
        function updateItem(item, index) {
            var old = item.render(true), node;
            if (state.comments[index] && index < PAGE_SIZE) node = card(state.comments[index], false);
            else if (index === PAGE_SIZE && state.comments.length) node = $('<div class="full-review full-review-all selector layer--visible"><div class="full-review-all__text">Ещё</div></div>');
            else if (index === 0) node = $('<div class="full-review selector layer--visible"></div>').text(state.error || 'Загрузка комментариев HDRezka…');
            else node = $('<div class="full-review selector layer--visible" style="display:none"></div>');
            var el = node[0];
            if (old.parentNode) old.parentNode.replaceChild(el, old);
            item.html = el;
            node.on('hover:focus hover:touch', function () { line.last = el; line.active = line.items.indexOf(item); line.scroll.update(el, true); line.emit('active', item); });
            node.on('visible', function () { if (Lampa.Controller.own(line)) Lampa.Controller.collectionAppend(el); });
            node.on('hover:enter click', function () { if (state.comments.length) modal(state, index === PAGE_SIZE ? null : index); });
        }
        function redraw() { line.items.forEach(function (item, i) { updateItem(item, i); }); }
        state.redraw = redraw;
        line.use({onAppend: function (item) { updateItem(item, line.items.indexOf(item)); }});
        redraw();
    }
    var css = document.createElement('style');
    css.textContent = '.shust-rezka-spoiler{display:inline-block;background:#555;color:#fff;border-radius:.3em;padding:0 .4em;cursor:pointer}.shust-rezka-modal .full-review__text{-webkit-line-clamp:unset;display:block;white-space:pre-wrap}.shust-rezka-modal .full-review{margin-bottom:1em}.shust-rezka-modal .full-review__user-email{max-width:none}';
    document.head.appendChild(css);
    Lampa.Listener.follow('full', function (e) {
        if (e.type === 'start') {
            var state = {comments: [], page: 1, next: false, error: '', redraw: null};
            e.data.movie.__shustRezka = state;
            var placeholders = [];
            for (var i = 0; i < PAGE_SIZE; i++) placeholders.push({comment: ' ', email: '', liked: 0});
            e.data.discuss = {result: placeholders, total_pages: 1};
            search(e.data.movie).then(function (movie) { state.movie = movie; return fetchPage(state, 1); }).then(function (data) {
                state.comments = data.comments; state.next = data.next;
                if (!state.comments.length) state.error = 'Комментариев HDRezka пока нет';
                if (state.redraw) state.redraw();
            }).catch(function (err) { state.error = 'HDRezka: ' + err.message; if (state.redraw) state.redraw(); });
        }
        if (e.type === 'build' && e.name === 'discuss') {
            var state = e.data.movie && e.data.movie.__shustRezka;
            if (state) decorate(e.item, state);
        }
    });
})();
