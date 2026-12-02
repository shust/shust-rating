/* Torrent list layout and quick filters adapted from Snack TV 0.8.11. */
(function () {
    'use strict';
    if (window.torrentListCompactInstalled) return;
    window.torrentListCompactInstalled = true;
    var $ = window.jQuery || window.$;
    var style = document.createElement('style');
    style.textContent = [
        '.torrent-compact .explorer__files-head{padding:0 0 .4em}',
        '.torrent-compact .explorer__files-head .scroll__body{padding:.4em 1.5em}',
        '.torrent-compact .explorer__files-body .scroll__content{padding-top:.4em!important}',
        '.torrent-compact .explorer__files-body .scroll--mask{-webkit-mask-image:none;mask-image:none}',
        '.torrent-compact .torrent-filter{display:flex;align-items:center;margin:0;padding:0}',
        '.torrent-compact .torrent-filter .simple-button{display:inline-flex;align-items:center;height:2.08em;padding:0 1.04em;margin:0 .64em 0 0;border-radius:1.6em;font-size:1.096em;font-weight:500;white-space:nowrap;flex-shrink:0;border:0;background-color:rgba(52,52,58,.92)!important;color:#fff}',
        '.torrent-compact .torrent-filter .simple-button>span{color:inherit;margin:0}',
        '.torrent-compact .torrent-filter .simple-button>div{background:none!important;border:0;padding:0;margin:0 0 0 .4em;font-size:1em;color:rgba(235,235,245,.6);max-width:12em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.torrent-compact .torrent-filter .simple-button>div.hide{display:none}',
        '.torrent-compact .torrent-filter .simple-button>svg{width:1em;height:1em;flex-shrink:0}',
        '.torrent-compact .torrent-filter .filter--back{display:none!important}',
        '.torrent-compact .torrent-filter .filter--search:not(.compact-has-query){width:2.08em;padding:0;justify-content:center}',
        '.torrent-compact .torrent-filter .filter--search:not(.compact-has-query)>div{display:none}',
        '.torrent-compact .torrent-filter .compact-chip--on{background-color:rgba(255,255,255,.85)!important;color:#000;font-weight:600}',
        '.torrent-compact .torrent-filter .simple-button.focus{background-color:#fff!important;color:#000}',
        '.torrent-compact .torrent-filter .simple-button.focus>span,.torrent-compact .torrent-filter .simple-button.focus>div{color:#000}',
        '.torrent-compact .torrent-list{padding:.4em 1.5em 3em}',
        '.torrent-compact .torrent-item.compact-ukr-hidden{display:none!important}',
        '.torrent-compact .torrent-item,.torrent-compact .watched-history{font-size: 1.1em;position:relative;margin:0 0 .614em;padding:1.25em 1.25em;border-radius:.877em;background-color: #ebebff21;border:0}',
        '.torrent-compact .watched-history{display:flex;align-items:center;color:rgba(235,235,245,.7)}',
        '.torrent-compact .watched-history__icon{width:1.3em;height:1.3em;margin-right:.7em;opacity:.7}',
        '.torrent-compact .watched-history__icon svg{width:100%;height:100%}',
        '.torrent-compact .watched-history__body{font-size: 1.1em;margin-top: -0.1em;font-weight: 500;align-items:center;padding-top:0;padding-left: 0em;}',
        '.torrent-compact .watched-history__body>span+span:before{content:"·";}',
        '.torrent-compact .watched-history__icon{display:flex;align-items:center;justify-content:center}',
        '.torrent-compact .watched-history__icon>svg{width:100%!important;height:100%!important}',
        '.torrent-compact .torrent-item.compact-ready>.torrent-item__title,.torrent-compact .torrent-item.compact-ready>.torrent-item__ffprobe,.torrent-compact .torrent-item.compact-ready>.torrent-item__details{display:none}',
        '.torrent-compact .compact-row{display:flex;align-items:center}',
        '.torrent-compact .compact-left{flex:1;min-width:0}',
        '.torrent-compact .compact-left--season{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.8em}',
        '.torrent-compact .compact-left--season .compact-season{grid-column:1;grid-row:1 / 3;align-self:start;display:flex;align-items:stretch;height:3.3em;border:1px solid rgba(255,255,255,.35);border-radius:.5em;overflow:hidden;background:#101012;color:#fff;white-space:nowrap}',
        '.torrent-compact .compact-season__number,.torrent-compact .compact-season__episodes{display:flex;align-items:center;justify-content:center;padding:0 .7em;font-size:1.15em}',
        '.torrent-compact .compact-season__number{background:#555557;font-weight:600}',
        '.torrent-compact .compact-left--season .compact-top,.torrent-compact .compact-left--season .compact-audio{grid-column:2;min-width:0}',
        '.torrent-compact .compact-left--season .compact-meta{grid-column:1 / -1}',
        '.torrent-compact .torrent-item.focus .compact-season{background:#f6f6f6;color:#171717;border-color:#999}',
        '.torrent-compact .torrent-item.focus .compact-season__number{background:#bcbcbc;color:#171717}',
        '.torrent-compact .compact-top{display:flex;align-items:center;min-width:0}',
        '.torrent-compact .compact-quality{font-size:1.0em;flex-shrink:0;display:inline-block;border:1px solid rgba(255,255,255,.6);border-radius:.3em;padding:0 .35em;margin-right:.4em;font-weight:600;line-height:1.5}',
        '.torrent-compact .compact-quality--hi{background:#fff;color:#000;border-color:#fff}',
        '.torrent-compact .compact-quality--hdr{background:#49180d!important;color:#fff!important;border-color:transparent!important;box-shadow:none!important}',
        '.torrent-compact .compact-quality--dv{background:#7b6c00!important;color:#fff!important;border-color:transparent!important;box-shadow:none!important}',
        '.torrent-compact .compact-name{font-size:1.3em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
        '.torrent-compact .compact-audio{font-size:1.1em;color:rgba(235,235,245,.72);margin-top:.5em;white-space:normal;overflow-wrap:anywhere;line-height:1.35;font-weight: 500;}',
        '.torrent-compact .compact-meta{font-size:1.0em;color:rgba(235,235,245,.5);margin-top:.5em;white-space:normal;overflow-wrap:anywhere}',
        '.torrent-compact .compact-right{flex-shrink:0;text-align:right;margin-left:1em}',
        '.torrent-compact .compact-size{font-size:1.3em;font-weight:600;white-space:nowrap}',
        '.torrent-compact .compact-seeds{font-size:1.0em;font-weight:600;color:#77b98b;margin-top:.263em;white-space:nowrap}',
        '.torrent-compact .compact-seeds--none{color:rgba(235,235,245,.4)}',
        '.torrent-compact .compact-top .torrent-item__viewed{position:static;flex-shrink:0;display:inline-block;vertical-align:middle;margin-left:.4em;width:1.14em;height:1.14em;opacity:.8}',
        '.torrent-compact .torrent-item.focus .torrent-item__viewed{background-color:#000;color:#fff}',
        '.torrent-compact .torrent-item.focus,.torrent-compact .watched-history.focus{background:#fff!important;background-image:none!important;color:#000}',
        '.torrent-compact .torrent-item.focus .compact-audio,.torrent-compact .torrent-item.focus .compact-meta{color:rgba(0,0,0,.65)}',
        '.torrent-compact .torrent-item.focus .compact-quality{border-color:rgba(0,0,0,.6)}',
        '.torrent-compact .torrent-item.focus .compact-quality--hi{background:#000;color:#fff;border-color:#000}',
        '.torrent-compact .torrent-item.focus .compact-seeds{color:#558b65}',
        '.torrent-compact .torrent-item.focus .compact-seeds--none{color:#aaa}',
        '.torrent-compact .compact-seeds--low,.torrent-compact .torrent-item.focus .compact-seeds--low{color:#d8a366}',
        '.torrent-compact .torrent-item.focus:after,.torrent-compact .torrent-item.focus:before,.torrent-compact .watched-history.focus:after,.torrent-compact .watched-history.focus:before{display:none}',
        '.explorer,.torrent-compact .torrent-filter {justify-content: center; }',
        '.explorer__left { display: none; }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
    var REL_NAMES = {bdremux:'BDRemux',remux:'Remux',bdrip:'BDRip',bluray:'Blu-ray','blu-ray':'Blu-ray',blueray:'Blu-ray','blue-ray':'Blu-ray','web-dl':'WEB-DL',webdl:'WEB-DL','web-dlrip':'WEB-DLRip',webrip:'WEBRip',hdrip:'HDRip',hdtvrip:'HDTVRip',hdtv:'HDTV',dvdrip:'DVDRip',tvrip:'TVRip',satrip:'SATRip',camrip:'CAMRip'};
    var REL=/(?:^|[^a-z])(bdremux|remux|bdrip|blue?-?ray|web-?dl(?:rip)?|webrip|hdtvrip|hdrip|hdtv|dvdrip|tvrip|satrip|camrip)(?![a-z])/i;
    function seasonInfo(title) {
        var text = String(title || '').replace(/[‐‑‒–—−]/g, '-');
        var compact = /(?:^|[^a-zа-яё0-9])s(\d{1,2})[\s._-]*e(?=\d)/i.exec(text) ||
            /(?:^|[^a-zа-яё0-9])(?:s)?(\d{1,2})\s*[xх×]\s*(?=\d{1,3}(?![a-zа-яё0-9]))/i.exec(text);
        var number = '(\\d{1,2})(?:\\s*-\\s*s?(\\d{1,2}))?';
        var seasonWord = '(?:seasons?|сезон(?:а|ов|ы|и|ів)?)';
        var episodeWord = '(?:сер(?:ия|ии|ию|ий|ія|ії|ій|\\.)|эпизод(?:ы|а|ов)?|episodes?|eps?\\.?)';
        var boundary = '(?:^|[^a-zа-яё0-9])';
        var season = compact;
        if (!season) {
            var wordFirst = new RegExp(boundary + seasonWord + '\\s*[:№]?\\s*' + number + '(?!\\d)', 'i').exec(text);
            var numberFirst = new RegExp(boundary + number + '(?:-?(?:й|ый|ой|st|nd|rd|th))?\\s*' + seasonWord + '(?![a-zа-яё])', 'i').exec(text);
            // In "3 сезон: 1-8 серии", the numbers after the colon are episodes.
            var hasEpisodePrefix = numberFirst && new RegExp(boundary + episodeWord + '\\s*[:№#]?\\s*$', 'i').test(text.slice(0, numberFirst.index));
            if (numberFirst && !hasEpisodePrefix && (!wordFirst || numberFirst.index < wordFirst.index)) season = numberFirst;
            else season = wordFirst;
            if (!season) season = new RegExp(boundary + 's' + number + '(?![a-zа-яё0-9])', 'i').exec(text);
        }
        if (!season) return '';

        var label = 'Сезон ' + Number(season[1]);
        if (season[2]) label += '-' + Number(season[2]);
        var tail = text.slice(season.index + season[0].length);
        var episodeNumbers = '(\\d{1,3})(?:\\s*(?:-|по\\s+|to\\s+)(?:\\s*(?:s\\d{1,2}[\\s._-]*e|\\d{1,2}\\s*[xх×]\\s*|e))?\\s*(\\d{1,3}))?(?![\\da-df-zа-яё])';
        var episodes = compact && new RegExp('^' + episodeNumbers, 'i').exec(tail);
        if (!episodes) {
            var afterSeason = tail.replace(/^[\s.,:;/(\[№#-]+/, '');
            episodes = new RegExp('^' + episodeWord + '\\s*[:№#]?\\s*' + episodeNumbers, 'i').exec(afterSeason) ||
                new RegExp('^e' + episodeNumbers, 'i').exec(afterSeason) ||
                new RegExp('^' + episodeNumbers + '(?=\\s*(?:' + episodeWord + '|из\\s+\\d|of\\s+\\d|[)\\]/]|$))', 'i').exec(afterSeason);
            if (episodes) tail = afterSeason;
        }
        if (!episodes && !compact) {
            episodes = new RegExp(boundary + episodeNumbers + '\\s*' + episodeWord + '(?![a-zа-яё])', 'i').exec(text) ||
                new RegExp(boundary + episodeWord + '\\s*[:№#]?\\s*' + episodeNumbers, 'i').exec(text);
            if (episodes) {
                var episodeEnd = episodes.index + episodes[0].length;
                tail = episodeEnd <= season.index ? text.slice(0, season.index) : text;
            }
        }
        if (!episodes) return label + ' (Все серии)';

        var firstEpisode = Number(episodes[1]);
        var lastEpisode = episodes[2] ? Number(episodes[2]) : firstEpisode;
        var range = episodes[0].match(/-\s*(?:s(\d{1,2})[\s._-]*e|(\d{1,2})\s*[xх×])\s*\d/i);
        var endSeason = range && Number(range[1] || range[2]);
        if (endSeason && endSeason !== Number(season[1])) {
            return label + ' (' + firstEpisode + ') – сезон ' + endSeason + ' (' + lastEpisode + ')';
        }
        var description = String(firstEpisode);
        var singleEpisode = lastEpisode === firstEpisode;
        if (!singleEpisode) description += '-' + lastEpisode;
        var rest = tail.slice(episodes.index + episodes[0].length);
        var nextEpisode = /^[\s._]*(?:e|[,;+]\s*e?)\s*(\d{1,3})(?:(?=e\d)|(?![a-zа-яё0-9]))/i;
        var next;
        while ((next = nextEpisode.exec(rest))) {
            description += ', ' + Number(next[1]);
            singleEpisode = false;
            rest = rest.slice(next[0].length);
        }
        if (singleEpisode) description += ' серия';
        var total = new RegExp('^\\s*(?:' + episodeWord + '\\s*)?(?:из|of|/)\\s*(\\d{1,3})(?![a-zа-яё0-9])', 'i').exec(rest);
        if (total && Number(total[1]) >= Math.max(firstEpisode, lastEpisode)) description += ' из ' + Number(total[1]);
        return label + ' (' + description + ')';
    }
    function specialEpisode(title) {
        var text = String(title || '');
        var match = /(?:^|[\s\/[\](])(?:спец(?:иальный)?[\s._-]*(?:эпизод|выпуск|серия)|дополнительн(?:ые|ый|ое)[\s._-]*(?:материалы|выпуск|эпизод)|дополнени[ея]|special[\s._-]*(?:episode|feature)|bonus[\s._-]*(?:episode|feature))(?=$|[\s:;\-\/[\]()])/i.exec(text);
        if (!match) return '';
        var tail = text.slice(match.index + match[0].length).replace(/^[\s:;\-–—]+/, '');
        var name = tail.split(/\s*\/\s*|\s*\[|\s*\(|\s*\|/)[0].trim();
        if (/^(?:WEB[\s.-]?(?:DL|Rip)|BDRip|Blu[\s.-]?ray|\d{4}(?:p|$))/i.test(name)) name = '';
        return 'Спецэпизод' + (name ? ': ' + name : '');
    }

    function releaseName(title, omitSeason) {
        var t=String(title||''), m=REL.exec(t), r=/(?:^|[^\d])(2160|1080|720|576|480)[pрi]/i.exec(t), out=[], season=seasonInfo(t);
        var special = specialEpisode(t);
        if(special) out.push(special);
        else if(season && !omitSeason) out.push(season);
        if(m)out.push(REL_NAMES[m[1].toLowerCase()]||m[1]);
        if(r)out.push(r[1]+'p');
        if(/(?:^|[^a-z])(?:hevc|[hx]\.?265)(?![a-z0-9])/i.test(t))out.push('HEVC');
        if(/(?:^|[^a-zа-яё0-9])ts(?![a-zа-яё0-9])/i.test(t))out.push('TS');
        if(/(?:^|[^a-zа-яё0-9])чистый[\s._-]+звук(?![a-zа-яё0-9])/i.test(t))out.push('Чистый звук');
        var tc=/(?:^|[^a-zа-яё0-9])(tc|тс)(?![a-zа-яё0-9])/i.exec(t);
        if(tc)out.push(tc[1].toUpperCase());
        if(/(?:^|[^a-zа-яё0-9])ad(?![a-zа-яё0-9])/i.test(t))out.push('AD');
        if(/\bopen[\s._-]*matte\b/i.test(t))out.push('Open Matte');
        if(/\bai[\s._-]*upscal(?:e|ed|ing)\b/i.test(t))out.push('AI Upscale');
        if(/режисс[её]рск(?:ая|ой|ую|ое|ие)\s*(?:версия|версию|версиями|вариант|монтаж)?|\bdirector(?:['’]s)?(?:[\s._-]*(?:cut|edition|version))?\b/i.test(t))out.push('Режиссёрская версия');
        if(/театральн(?:ая|ой|ую|ое|ые)\s*(?:версия|версию|вариант)?|\btheatrical(?:[\s._-]*(?:cut|edition|version))?\b/i.test(t))out.push('Театральная версия');
        if(/расширенн(?:ая|ой|ую|ое|ые)\s*(?:версия|версию|вариант)?|\bextended(?:[\s._-]*(?:cut|edition|version))?\b/i.test(t))out.push('Расширенная версия');
        return out.join(' · ')||t.split(/\s\/\s|\[/)[0].trim()||t;
    }
    function unique(values) {
        var seen={}; return values.filter(function(x){x=String(x||'').trim();var key=x.toLocaleLowerCase().replace(/\s+/g,' ');if(!key||seen[key])return false;seen[key]=true;return true;});
    }
    function uniqueAudio(values) {
        var seen=[];
        return values.filter(function(value) {
            var text=String(value||'').trim();
            var match=/^([a-z]{3}|russian|рус(?:ский|ская)?|ukrainian|укр(?:аинский|аїнська)?|english|англ(?:ийский|ийская)?)\s*[-–—:]\s*(.+)$/i.exec(text);
            var language=match ? match[1].toLowerCase().replace(/^(russian|рус.*)$/, 'rus').replace(/^(ukrainian|укр.*)$/, 'ukr').replace(/^(english|англ.*)$/, 'eng') : '';
            var raw=(match?match[2]:text).toLowerCase().replace(/ё/g,'е').trim();
            var initials=/^([а-яa-z])\s*\.\s*(?=[а-яa-z]{3,})/i.exec(raw);
            var name=(initials?raw.slice(initials[0].length):raw).replace(/[\s\-–—_.,:;|/\\()[\]{}]+/g,'');
            if(name==='новийканал')name='новыйканал';
            if(!name)return false;
            for(var i=0;i<seen.length;i++) {
                var previous=seen[i], sameName=previous.name===name;
                if(!sameName&&(initials||previous.initial))sameName=previous.name+'а'===name||name+'а'===previous.name;
                if(sameName&&(!initials||!previous.initial||initials[1]===previous.initial)&&(previous.language===language||!previous.language||!language))return false;
            }
            seen.push({name:name,initial:initials?initials[1]:'',language:language});return true;
        });
    }
    function shouldHideUkrainianAudio(streams) {
        if (!Array.isArray(streams)) return false;
        var hasUkrainian = false;
        for (var i = 0; i < streams.length; i++) {
            var stream = streams[i];
            if (!stream || !stream.codec_type) return false;
            if (stream.codec_type !== 'audio') continue;
            var tag = String(stream.tags && stream.tags.language || '').trim().toLowerCase();
            var code = /^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/.test(tag) ? tag.split(/[-_]/)[0] : tag;
            if (/^(?:ru|rus|russian|русский|be|bel|blr|belarusian|белорусский|беларуская)$/.test(code)) return false;
            if (/^(?:uk|ukr|ukrainian|украинский|українська)$/.test(code)) {
                hasUkrainian = true;
            } else if (!/^[a-z]{2,3}$/.test(code) || /^(?:und|mul|mis|zxx|unk|un|xx|xxx|q[a-t][a-z])$/.test(code)) {
                return false;
            }
        }
        return hasUkrainian;
    }

    var audioVisibilityChanges = [];
    function titleUkrainianOnly(title, streams, audio) {
        if (Array.isArray(streams) && streams.some(function(stream){return stream && stream.codec_type === 'audio';})) return false;
        if (audio.some(function(value){return !/^(?:ukr|uk|eng|en)(?:\s*[-–—:]|$)/i.test(String(value || '').trim());})) return false;
        var text = String(title || '').split(/(?:\||\[|\s)\s*(?:subtitles?|subs?|субтитры|субтитри)\b/i)[0];
        var groups = /(?:^|[^a-zа-яё0-9])((?:\d+\s*[xх×]\s*)?[a-z]{2,3}(?:\s*[/+,]\s*(?:\d+\s*[xх×]\s*)?[a-z]{2,3})+|\d+\s*[xх×]\s*(?:ukr|uk))(?![a-zа-яё0-9])/gi;
        var found = false, match;
        while ((match = groups.exec(text))) {
            var parts = match[1].split(/\s*[/+,]\s*/);
            var languages = parts.map(function(part){return part.replace(/^\d+\s*[xх×]\s*/i, '').toLowerCase();});
            if (languages.indexOf('ukr') < 0 && languages.indexOf('uk') < 0) continue;
            if (languages.some(function(lang){return !/^(?:ukr|uk|eng|en)$/.test(lang);})) return false;
            found = true;
        }
        if (!found) return false;
        return !/(?:^|[^a-zа-яё0-9])(?:\d+\s*[xх×]\s*)?(?:rus|ru|bel|blr|be)(?![a-zа-яё0-9])/i.test(text);
    }

    function updateAudioVisibility(item, streams, excludedStudio) {
        var hidden = excludedStudio || shouldHideUkrainianAudio(streams);
        if (item.hasClass('compact-ukr-hidden') === hidden) return;
        item.toggleClass('compact-ukr-hidden', hidden).toggleClass('selector', !hidden);
        audioVisibilityChanges.push(item[0]);
        schedule();
    }

    function updateAudioNavigation() {
        if (!audioVisibilityChanges.length) return;
        var changes = audioVisibilityChanges;
        audioVisibilityChanges = [];
        var navigator = Lampa.Navigator || window.Navigator;
        if (!navigator || typeof navigator.remove !== 'function') return;
        var focused = navigator.getFocusedElement && navigator.getFocusedElement();
        var lostFocus = false;
        changes.forEach(function (row) {
            if (!document.documentElement.contains(row)) return;
            if (row.classList.contains('compact-ukr-hidden')) {
                navigator.remove(row);
                if (row === focused) lostFocus = true;
            } else if ($(row).closest('.activity--active').length && Lampa.Controller &&
                       Lampa.Controller.enabled().name === 'content' && navigator.add) {
                navigator.add(row);
            }
        });
        if (lostFocus && navigator.focus) {
            var next = $(focused).nextAll('.torrent-item.selector:visible')[0] ||
                $(focused).prevAll('.torrent-item.selector:visible')[0];
            if (!next || !navigator.focus(next)) navigator.focus();
        }
    }

    function isExcludedStudio(value){var key=String(value||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');return /(?:ultrad(?:o|0)x|ультрадокс|ултрадокс|leproduction|лепродакшн|лепродакшен)/i.test(key);}

    function displayVoices(values, isSeries) {
        var filtered = values.map(function(value){return String(value || '').trim();}).filter(function(value){
            if (/^(?:eng|en|english|английский)(?:\s*[-–—:]|$)/i.test(value)) return false;
            if (/^[57][.,]1$/.test(value)) return false;
            return true;
        }).map(function(value){return value.replace(/^rus\s*[-–—:]\s*(?=\S)/i, '');});
        return unique(filtered);
    }

    function translationCodes(title) {
        var result = [];
        var codes = /(?:^|[^A-Za-zА-Яа-яЁё0-9])(?:(?:\d+\s*[xх×]\s*)?)(СТ|ПМ|ПД|ПО|ДБ|ДД|АП|АО|ЛМ|ЛД|ЛО|ОЗ|ДЗ|МЗ|РУ|БП|ТК)(?=$|[^A-Za-zА-Яа-яЁё0-9])/g;
        var match;
        while ((match = codes.exec(String(title || '')))) {
            var label = match[1] === 'СТ' ? 'Субтитры' : match[1];
            if (result.indexOf(label) < 0) result.push(label);
        }
        if (/(?:^|[^a-zа-яё0-9])subs?(?:titles?)?(?=$|[^a-zа-яё0-9])/i.test(String(title || '')) && result.indexOf('Субтитры') < 0) {
            result.push('Субтитры');
        }
        return result;
    }

    function renderRow(element,item) {
        if(!item||!item.length)return;
        element=element||{};
        var original=item.find('.torrent-item__ffprobe'), pills={resolution:[],audio:[],channels:[]};
        original.children().each(function(){var m=/(?:^|\s)m-(\w+)/.exec(this.className), v=$(this).text().trim();if(m&&pills[m[1]]&&v)pills[m[1]].push(v);});
        var txt=function(v,selector){v=v===undefined||v===null?'':String(v).trim();return v||item.find(selector).first().text().trim();};
        var title=element.title||element.Title||item.find('.torrent-item__title').first().text();
        var activity=Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
        var movie=activity && (activity.movie || activity.card);
        var isSeries=!!(activity && activity.method === 'tv' || movie && (movie.number_of_seasons || movie.name || movie.original_name) || seasonInfo(title));
        var audio=uniqueAudio(pills.audio), quality=unique(pills.resolution), sub=displayVoices(audio, isSeries);
        var studioNames = pills.audio.concat([title, element.tracker, element.Tracker,
            item.find('.torrent-item__tracker').first().text()]);
        if (element.info && Array.isArray(element.info.voices)) studioNames = studioNames.concat(element.info.voices);
        if (Array.isArray(element.ffprobe)) element.ffprobe.forEach(function(stream) {
            if (stream && stream.codec_type === 'audio' && stream.tags) {
                studioNames.push(stream.tags.title, stream.tags.handler_name);
            }
        });
        updateAudioVisibility(item, element.ffprobe, (isSeries && studioNames.some(isExcludedStudio)) || titleUkrainianOnly(title, element.ffprobe, pills.audio));
        if(/dolby\s*vision|(?:^|[^a-z])dv(?![a-z])/i.test(title)&&!quality.some(function(q){return /\bdv\b/i.test(q);}))quality.push('DV');
        var has4k=quality.some(function(q){return /^(?:4K|2160p)/i.test(q);}) || /(?:\b4k\b|2160p)/i.test(title);
        if(has4k){
            var hasHDR=quality.some(function(q){return /\bHDR/i.test(q);}) || /\bHDR(?:10\+?)?\b/i.test(title);
            var hasDV=quality.some(function(q){return /\bDV\b/i.test(q);}) || /dolby\s*vision|(?:^|[^a-z])dv(?![a-z])/i.test(title);
            if(hasHDR||hasDV){quality=quality.filter(function(q){return !/^(?:4K|2160p|HDR(?:10\+?)?|DV|4K\s*(?:HDR|DV))$/i.test(q);}); if(hasDV)quality.unshift('4K DV'); else if(hasHDR)quality.unshift('4K HDR');}
        }
        var date=txt(element.date,'.torrent-item__date'), tracker=txt(element.tracker||element.Tracker,'.torrent-item__tracker');
        if(!sub.length) {
            sub = translationCodes(title);
            if(tracker) sub.push(tracker);
        }
        var seeds=parseInt(element.seeds!==undefined?element.seeds:element.Seeders,10)||0;
        var row=item.children('.compact-row');
        if(!row.length){row=$('<div class="compact-row"><div class="compact-left"><div class="compact-top"><span class="compact-name"></span></div><div class="compact-audio"></div><div class="compact-meta"></div></div><div class="compact-right"><div class="compact-size"></div><div class="compact-seeds"></div></div></div>');item.append(row);}
        var seasonLabel = isSeries && !specialEpisode(title) ? seasonInfo(title) : '';
        var badgeParts = /^Сезон (\d+(?:-\d+)?) \(([^()]+)\)$/.exec(seasonLabel);
        var left = row.find('.compact-left');
        left.toggleClass('compact-left--season', !!badgeParts);
        left.children('.compact-season').remove();
        if (badgeParts) {
            var badge = $('<span class="compact-season"><span class="compact-season__number"></span><span class="compact-season__episodes"></span></span>');
            badge.find('.compact-season__number').text('S' + badgeParts[1]);
            badge.find('.compact-season__episodes').text(badgeParts[2]);
            left.prepend(badge);
        }
        var top=row.find('.compact-top'); top.children('.compact-quality').remove();
        quality.forEach(function(q){$('<span class="compact-quality"></span>').toggleClass('compact-quality--hi',/^(4K|HDR|DV)/i.test(q)).toggleClass('compact-quality--hdr',/^4K\s*HDR$/i.test(q)).toggleClass('compact-quality--dv',/^4K\s*DV$/i.test(q)).text(q.replace(/^1080[pр]$/i, 'FHD')).insertBefore(top.find('.compact-name'));});
        row.find('.compact-name').text(releaseName(title, !!badgeParts));row.find('.compact-audio').text(sub.join(' · '));
        row.find('.compact-meta').text([date,tracker].filter(Boolean).join(' · '));
        row.find('.compact-size').text(txt(element.size||element.Size,'.torrent-item__size'));
        row.find('.compact-seeds').text('↑ '+seeds).toggleClass('compact-seeds--none',!seeds).toggleClass('compact-seeds--low',seeds>0&&seeds<10);
        item.children('.torrent-item__viewed').appendTo(top); item.addClass('compact-ready');
        if(original.length&&window.MutationObserver&&!item[0].compactObserver){var pending=false;item[0].compactObserver=new MutationObserver(function(){if(pending)return;pending=true;setTimeout(function(){pending=false;renderRow(element,item);},0);});item[0].compactObserver.observe(original[0],{childList:true,subtree:true,characterData:true});}
    }
    function updateChips(){
        var line=$('.activity--active .torrent-filter');
        if(!line.length)return;
        line.closest('.activity').addClass('torrent-compact');
        line.find('.compact-chip').remove();
        line.find('.filter--back').each(function(){
            var hadFocus = this.classList.contains('focus');
            var navigator = Lampa.Navigator;
            if(navigator && navigator.remove) navigator.remove(this);
            $(this).remove();
            var search = line.find('.filter--search')[0];
            if(hadFocus && search && navigator && navigator.focus) navigator.focus(search);
        });
        line.find('.filter--search').toggleClass('compact-has-query',!!line.find('.filter--search>div').text().trim());
    }
    var timer=0,viewedObserver;
    function schedule(){if(!timer)timer=setTimeout(function(){timer=0;try{updateAudioNavigation();}catch(e){} try{updateChips();}catch(e){}},0);}
    function start(){
        Lampa.Listener.follow('activity',function(e){if(e.type==='init'&&e.component==='torrents'&&e.object&&e.object.activity){e.object.activity.render().addClass('torrent-compact');schedule();}});
        Lampa.Listener.follow('torrent',function(e){
            if(e.type==='render'){if(e.item&&e.item.length)e.item.closest('.activity').addClass('torrent-compact');renderRow(e.element,e.item);schedule();}
            if((e.type==='onenter'||e.type==='onlong')&&e.item&&e.item.length){if(viewedObserver)viewedObserver.disconnect();if(window.MutationObserver){viewedObserver=new MutationObserver(function(){e.item.children('.torrent-item__viewed').appendTo(e.item.find('.compact-top').first());});viewedObserver.observe(e.item[0],{childList:true});}}
            if(e.type==='onlong'&&e.menu&&e.element&&e.element.Title){var title=String(e.element.Title).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/\$/g,'&#36;');e.menu.unshift({title:title,subtitle:'Полное название'});}
        });
        schedule();
    }
    if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
