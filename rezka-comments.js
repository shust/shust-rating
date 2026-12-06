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
    function titleMatches(candidate, titles) {
        var variants = String(candidate || '').split(/\s*\/\s*/).map(norm);
        return titles.some(function (title) { return variants.indexOf(norm(title)) !== -1; });
    }
    function search(movie) {
        var titles = [movie.title, movie.name, movie.original_title, movie.original_name].filter(function (title, i, all) {
            return title && all.indexOf(title) === i;
        });
        var title = titles[0];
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
                return link && titleMatches(link.textContent, titles) && (!year || (info && info.textContent.indexOf(year) !== -1)) && matchType;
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
                    $(hidden).on('hover:enter click', function (e) {
                        e.stopPropagation();
                        if (!hidden.classList.contains('shust-rezka-spoiler')) return;
                        hidden.textContent = '';
                        hidden.appendChild(content);
                        hidden.classList.remove('shust-rezka-spoiler');
                    });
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
    function revealSpoilers(root) {
        root.find('.shust-rezka-spoiler.selector').each(function () {
            $(this).trigger('hover:enter');
        });
    }
    function card(comment, full) {
        var root = $('<div class="full-review shust-rezka-review selector layer--visible"><div class="full-review__text"></div><div class="full-review__footer"><div class="full-review__user"><div class="shust-rezka-avatar" aria-hidden="true"></div><div class="full-review__user-email"></div></div><div class="full-review__like"><div class="full-review__like-icon"><svg><use xlink:href="#sprite-like"></use></svg></div><div class="full-review__like-counter"></div></div></div></div>');
        if (full) root.addClass('type--vertical full-review--full-text');
        safeText(comment.content, root.find('.full-review__text')[0], full);
        if (full && root.find('.shust-rezka-spoiler').length) {
            root.on('hover:long', function (e) {
                e.stopPropagation();
                revealSpoilers(root);
            });
        }
        root.find('.shust-rezka-avatar').text((comment.name.trim().charAt(0) || '?').toUpperCase());
        root.find('.full-review__user-email').text(comment.name);
        var likes = Number(comment.likes);
        if (!isFinite(likes) || likes === 0) {
            root.find('.full-review__like').remove();
        } else {
            root.find('.full-review__like-icon').remove();
            root.find('.full-review__like-counter').text(likes > 0 ? '+' + likes : String(likes));
        }
        return root;
    }
    function modal(state, index, revealFirst) {
        var previous = Lampa.Controller.enabled().name;
        var start = index == null ? Math.min(PAGE_SIZE, state.comments.length) : index;
        var shown = index == null ? Math.min(start + PAGE_SIZE, state.comments.length) : index + 1;
        var closed = false;
        var body = $('<div class="shust-rezka-modal"></div>');
        var more = $('<div class="full-review selector type--vertical">Ещё комментарии</div>');
        function hasMore() { return shown < state.comments.length || state.next; }
        function appendComments(focusNew) {
            var end = Math.min(shown + PAGE_SIZE, state.comments.length);
            var added = $();
            state.comments.slice(shown, end).forEach(function (c) {
                var item = card(c, true);
                more.before(item);
                added = added.add(item);
            });
            shown = end;
            if (!hasMore()) more.remove();
            else more.text('Ещё комментарии');
            if (focusNew && added.length) {
                // Modal.bind only knows selectors present when it was opened.
                added.add(added.find('.selector')).on('hover:focus', function (e) {
                    Lampa.Modal.scroll().update($(e.target));
                });
                Lampa.Controller.collectionSet(Lampa.Modal.render());
                Lampa.Controller.collectionFocus(added[0], Lampa.Modal.render());
            }
            else if (focusNew && !hasMore()) {
                var last = body.find('.shust-rezka-review').last();
                if (!last.length) { last = $('<div class="full-review selector type--vertical">Больше комментариев нет</div>'); body.append(last); }
                Lampa.Controller.collectionSet(Lampa.Modal.render());
                Lampa.Controller.collectionFocus(last[0], Lampa.Modal.render());
            }
        }
        function loadMore() {
            if (state.loading) return;
            if (shown < state.comments.length) { appendComments(true); return; }
            if (!state.next) return;
            state.loading = true;
            more.text('Загрузка комментариев…');
            fetchPage(state, state.page + 1).then(function (result) {
                state.page++; state.next = result.next; state.comments = state.comments.concat(result.comments);
                state.loading = false;
                if (!closed) appendComments(true);
            }).catch(function () {
                state.loading = false;
                if (!closed) { more.text('Ещё комментарии'); Lampa.Noty.show('Не удалось загрузить комментарии'); }
            });
        }
        state.comments.slice(start, shown).forEach(function (c, i) {
            var item = card(c, true);
            if (revealFirst && i === 0) revealSpoilers(item);
            body.append(item);
        });
        if (hasMore()) {
            more.on('hover:enter click', loadMore);
            body.append(more);
        }
        Lampa.Modal.open({title: 'Комментарии HDRezka', html: body, size: 'medium', mask: true,
            onBack: function () { closed = true; Lampa.Modal.close(); Lampa.Controller.toggle(previous); }});
        if (start === shown && state.next) loadMore();
    }
    function decorate(line, state) {
        function updateItem(item, index) {
            var old = item.render(true), node;
            if (state.comments[index] && index < PAGE_SIZE) node = card(state.comments[index], false);
            else if (index === PAGE_SIZE && (state.comments.length > PAGE_SIZE || state.next)) node = $('<div class="full-review full-review-all selector layer--visible"><div class="full-review-all__text">Ещё</div></div>');
            else if (index === 0) node = $('<div class="full-review selector layer--visible"></div>').text(state.error || 'Загрузка комментариев HDRezka…');
            else node = $('<div class="full-review selector layer--visible" style="display:none"></div>');
            var el = node[0];
            if (old.parentNode) old.parentNode.replaceChild(el, old);
            item.html = el;
            node.on('hover:focus hover:touch', function () { line.last = el; line.active = line.items.indexOf(item); line.scroll.update(el, true); line.emit('active', item); });
            node.on('visible', function () { if (Lampa.Controller.own(line)) Lampa.Controller.collectionAppend(el); });
            node.on('hover:enter click', function () { if (state.comments.length) modal(state, index === PAGE_SIZE ? null : index); });
            node.on('hover:long', function (e) {
                e.stopPropagation();
                if (index < PAGE_SIZE && state.comments[index] && node.find('.shust-rezka-spoiler').length) modal(state, index, true);
            });
        }
        function redraw() { line.items.forEach(function (item, i) { updateItem(item, i); }); }
        state.redraw = redraw;
        line.use({onAppend: function (item) { updateItem(item, line.items.indexOf(item)); }});
        redraw();
    }
    var css = document.createElement('style');
    css.textContent = '.shust-rezka-review .full-review__text{margin-bottom:.8em}.shust-rezka-avatar{width:1.8em;height:1.8em;flex:0 0 1.8em;font-size:.9em;margin-right:0.5em;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#555;color:#fff;font-weight:600}.shust-rezka-spoiler{display:inline-block;background:#555;color:#fff;border-radius:.3em;padding:0 .4em;cursor:pointer}.shust-rezka-spoiler.focus{background:#fff;color:#000;outline:2px solid #888}.shust-rezka-modal .full-review__text{-webkit-line-clamp:unset;display:block;white-space:pre-wrap}.shust-rezka-modal .full-review{margin-bottom:1em}.shust-rezka-modal .full-review__user-email{max-width:none}';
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
