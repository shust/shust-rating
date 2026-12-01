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
        '.torrent-compact .torrent-filter .filter--back,.torrent-compact .torrent-filter .filter--search:not(.compact-has-query){width:2.08em;padding:0;justify-content:center}',
        '.torrent-compact .torrent-filter .filter--search:not(.compact-has-query)>div{display:none}',
        '.torrent-compact .torrent-filter .compact-chip--on{background-color:rgba(255,255,255,.85)!important;color:#000;font-weight:600}',
        '.torrent-compact .torrent-filter .simple-button.focus{background-color:#fff!important;color:#000}',
        '.torrent-compact .torrent-filter .simple-button.focus>span,.torrent-compact .torrent-filter .simple-button.focus>div{color:#000}',
        '.torrent-compact .torrent-list{padding:.4em 1.5em 3em}',
        '.torrent-compact .torrent-item,.torrent-compact .watched-history{position:relative;margin:0 0 .614em;padding:.965em 1.228em;border-radius:.877em;background:rgba(255,255,255,.07);border:0}',
        '.torrent-compact .watched-history{display:flex;align-items:center;color:rgba(235,235,245,.7)}',
        '.torrent-compact .watched-history__icon{width:1.3em;height:1.3em;margin-right:.7em;opacity:.7}',
        '.torrent-compact .watched-history__icon svg{width:100%;height:100%}',
        '.torrent-compact .torrent-item.compact-ready>.torrent-item__title,.torrent-compact .torrent-item.compact-ready>.torrent-item__ffprobe,.torrent-compact .torrent-item.compact-ready>.torrent-item__details{display:none}',
        '.torrent-compact .compact-row{display:flex;align-items:center}',
        '.torrent-compact .compact-left{flex:1;min-width:0}',
        '.torrent-compact .compact-top{display:flex;align-items:center;min-width:0}',
        '.torrent-compact .compact-quality{flex-shrink:0;display:inline-block;border:1px solid rgba(255,255,255,.6);border-radius:.3em;padding:0 .35em;margin-right:.4em;font-size:.921em;font-weight:700;line-height:1.5}',
        '.torrent-compact .compact-quality--hi{background:#fff;color:#000;border-color:#fff}',
        '.torrent-compact .compact-quality--hdr{background:#49180d!important;color:#fff!important;border-color:transparent!important;box-shadow:none!important}',
        '.torrent-compact .compact-quality--dv{background:#7b6c00!important;color:#fff!important;border-color:transparent!important;box-shadow:none!important}',
        '.torrent-compact .compact-name{font-size:1.228em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
        '.torrent-compact .compact-audio{font-size:1.008em;color:rgba(235,235,245,.72);margin-top:.263em;white-space:normal;overflow-wrap:anywhere;line-height:1.35}',
        '.torrent-compact .compact-meta{font-size:.921em;color:rgba(235,235,245,.5);margin-top:.175em;white-space:normal;overflow-wrap:anywhere}',
        '.torrent-compact .compact-right{flex-shrink:0;text-align:right;margin-left:1em}',
        '.torrent-compact .compact-size{font-size:1.228em;font-weight:600;white-space:nowrap}',
        '.torrent-compact .compact-seeds{font-size:1.008em;font-weight:600;color:#30d158;margin-top:.263em;white-space:nowrap}',
        '.torrent-compact .compact-seeds--none{color:rgba(235,235,245,.4)}',
        '.torrent-compact .compact-top .torrent-item__viewed{position:static;flex-shrink:0;display:inline-block;vertical-align:middle;margin-left:.4em;width:1.14em;height:1.14em;opacity:.8}',
        '.torrent-compact .torrent-item.focus,.torrent-compact .watched-history.focus{background:#fff!important;background-image:none!important;color:#000}',
        '.torrent-compact .torrent-item.focus .compact-audio,.torrent-compact .torrent-item.focus .compact-meta{color:rgba(0,0,0,.65)}',
        '.torrent-compact .torrent-item.focus .compact-quality{border-color:rgba(0,0,0,.6)}',
        '.torrent-compact .torrent-item.focus .compact-quality--hi{background:#000;color:#fff;border-color:#000}',
        '.torrent-compact .torrent-item.focus .compact-seeds{color:#1a7f37}',
        '.torrent-compact .torrent-item.focus:after,.torrent-compact .torrent-item.focus:before,.torrent-compact .watched-history.focus:after,.torrent-compact .watched-history.focus:before{display:none}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
    var REL_NAMES = {bdremux:'BDRemux',remux:'Remux',bdrip:'BDRip',bluray:'Blu-ray','blu-ray':'Blu-ray',blueray:'Blu-ray','blue-ray':'Blu-ray','web-dl':'WEB-DL',webdl:'WEB-DL','web-dlrip':'WEB-DLRip',webrip:'WEBRip',hdrip:'HDRip',hdtvrip:'HDTVRip',hdtv:'HDTV',dvdrip:'DVDRip',tvrip:'TVRip',satrip:'SATRip',camrip:'CAMRip'};
    var REL=/(?:^|[^a-z])(bdremux|remux|bdrip|blue?-?ray|web-?dl(?:rip)?|webrip|hdtvrip|hdrip|hdtv|dvdrip|tvrip|satrip|camrip)(?![a-z])/i;
    function seasonInfo(title) {
        var t=String(title||''), english=/\bS(\d{1,2})\s*E(\d{1,3})(?:\s*[-–—]\s*(?:S\d{1,2})?E?(\d{1,3}))?\b/i.exec(t);
        var season=/(?:сезон[ыи]?|season|сезони)\s*:?\s*(\d+(?:\s*[-–]\s*\d+)?)|(\d+)\s*(?:-\s*)?(?:сезон[а-яи]*|season)(?![а-яa-z])/i.exec(t);
        var range=/(\d{1,3})\s*[-–—]\s*(\d{1,3})\s*(?:серии|серия|серий|episodes?|eps?\b)/i.exec(t) || /(?:серии|серия|серий|episodes?|eps?\b)\s*[:№]?\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?/i.exec(t);
        if(!range&&season){var tail=t.slice(season.index+season[0].length);range=/^\s*[:;,]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?(?=\s*(?:сер|из\b|\)|\]|\/|$))/i.exec(tail);}
        var simple=/\bS(\d{1,2})\b/i.exec(t);
        var n=english?String(+english[1]):season?String(season[1]||season[2]).replace(/\s+/g,''):simple?String(+simple[1]):'';
        if(!n)return '';
        var start=english?english[2]:range&&range[1], end=english?english[3]:range&&range[2];
        var episodes=start?String(+start)+(end&&+end!==+start?'-'+String(+end):''):'';
        return 'Сезон '+n+(episodes?' ('+episodes+')':'');
    }
    function releaseName(title) {
        var t=String(title||''), m=REL.exec(t), r=/(?:^|[^\d])(2160|1080|720|576|480)[pрi]/i.exec(t), out=[], season=seasonInfo(t);
        if(season)out.push(season);
        if(m)out.push(REL_NAMES[m[1].toLowerCase()]||m[1]);
        if(r)out.push(r[1]+'p');
        if(/(?:^|[^a-z])(?:hevc|[hx]\.?265)(?![a-z0-9])/i.test(t))out.push('HEVC');
        return out.join(' · ')||t.split(/\s\/\s|\[/)[0].trim()||t;
    }
    function unique(values) {
        var seen={}; return values.filter(function(x){x=String(x||'').trim();var key=x.toLocaleLowerCase().replace(/\s+/g,' ');if(!key||seen[key])return false;seen[key]=true;return true;});
    }
    function renderRow(element,item) {
        if(!item||!item.length)return;
        element=element||{};
        var original=item.find('.torrent-item__ffprobe'), pills={resolution:[],audio:[],channels:[]};
        original.children().each(function(){var m=/(?:^|\s)m-(\w+)/.exec(this.className), v=$(this).text().trim();if(m&&pills[m[1]]&&v)pills[m[1]].push(v);});
        var txt=function(v,selector){v=v===undefined||v===null?'':String(v).trim();return v||item.find(selector).first().text().trim();};
        var title=element.title||element.Title||item.find('.torrent-item__title').first().text(), audio=unique(pills.audio), quality=unique(pills.resolution), sub=audio.slice();
        if(!audio.length&&String(title).indexOf(']')!==-1){var tail=String(title).split(']').pop().replace(/^[\s|,]+/,'').trim();if(tail)sub.push(tail);}
        if(pills.channels.length)sub.push(pills.channels[0]);
        if(/dolby\s*vision|(?:^|[^a-z])dv(?![a-z])/i.test(title)&&!quality.some(function(q){return /\bdv\b/i.test(q);}))quality.push('DV');
        var has4k=quality.some(function(q){return /^(?:4K|2160p)/i.test(q);}) || /(?:\b4k\b|2160p)/i.test(title);
        if(has4k){
            var hasHDR=quality.some(function(q){return /\bHDR/i.test(q);}) || /\bHDR(?:10\+?)?\b/i.test(title);
            var hasDV=quality.some(function(q){return /\bDV\b/i.test(q);}) || /dolby\s*vision|(?:^|[^a-z])dv(?![a-z])/i.test(title);
            if(hasHDR||hasDV){quality=quality.filter(function(q){return !/^(?:4K|2160p|HDR(?:10\+?)?|DV|4K\s*(?:HDR|DV))$/i.test(q);}); if(hasHDR)quality.unshift('4K HDR'); if(hasDV)quality.splice(hasHDR?1:0,0,'4K DV');}
        }
        var date=txt(element.date,'.torrent-item__date'), tracker=txt(element.tracker||element.Tracker,'.torrent-item__tracker');
        var seeds=parseInt(element.seeds!==undefined?element.seeds:element.Seeders,10)||0;
        var row=item.children('.compact-row');
        if(!row.length){row=$('<div class="compact-row"><div class="compact-left"><div class="compact-top"><span class="compact-name"></span></div><div class="compact-audio"></div><div class="compact-meta"></div></div><div class="compact-right"><div class="compact-size"></div><div class="compact-seeds"></div></div></div>');item.append(row);}
        var top=row.find('.compact-top'); top.children('.compact-quality').remove();
        quality.forEach(function(q){$('<span class="compact-quality"></span>').toggleClass('compact-quality--hi',/^(4K|HDR|DV)/i.test(q)).toggleClass('compact-quality--hdr',/^4K\s*HDR$/i.test(q)).toggleClass('compact-quality--dv',/^4K\s*DV$/i.test(q)).text(q).insertBefore(top.find('.compact-name'));});
        row.find('.compact-name').text(releaseName(title));row.find('.compact-audio').text(sub.join(' · '));
        row.find('.compact-meta').text([date,tracker].filter(Boolean).join(' · '));
        row.find('.compact-size').text(txt(element.size||element.Size,'.torrent-item__size'));
        row.find('.compact-seeds').text('↑ '+seeds).toggleClass('compact-seeds--none',!seeds);
        item.children('.torrent-item__viewed').appendTo(top); item.addClass('compact-ready');
        if(original.length&&window.MutationObserver&&!item[0].compactObserver){var pending=false;item[0].compactObserver=new MutationObserver(function(){if(pending)return;pending=true;setTimeout(function(){pending=false;renderRow(element,item);},0);});item[0].compactObserver.observe(original[0],{childList:true,subtree:true,characterData:true});}
    }
    var chips=[{key:'quality',val:'4k',label:'4K'},{key:'quality',val:'1080p',label:'1080p'}];
    function component(){try{var a=Lampa.Activity.active();return a&&a.component==='torrents'&&a.activity&&a.activity.component;}catch(e){return null;}}
    function filterData(comp){var data=comp.getFilterData();if(typeof data==='string'){try{data=JSON.parse(data||'{}');}catch(e){data={};}}return data&&typeof data==='object'?data:{};}
    function chipValue(c){return c.uk?Lampa.Lang.translate('filter_lang_uk'):c.val;}
    function updateChips(){
        var comp=component();if(!comp||['getFilterData','setFilterData','buildFilterd','applyFilter','start'].some(function(k){return typeof comp[k]!=='function';}))return;
        var line=$('.activity--active .torrent-filter');if(!line.length)return;
        line.closest('.activity').addClass('torrent-compact');
        if(!line.find('.compact-chip').length){var anchor=line.find('.filter--filter'),made=[];if(!anchor.length)return;
            chips.slice().reverse().forEach(function(c){var b=$('<div class="simple-button selector compact-chip"></div>').text(c.label);b.on('hover:enter',function(){var cmp=component();if(!cmp)return;var data=filterData(cmp),v=chipValue(c),list=Array.isArray(data[c.key])?data[c.key].slice():[],i=list.indexOf(v);if(i>=0)list.splice(i,1);else list.push(v);data[c.key]=list;cmp.setFilterData(data);cmp.buildFilterd();cmp.applyFilter();updateChips();cmp.start();try{Lampa.Controller.collectionFocus(this,line);}catch(e){}});anchor.after(b);made.push(b[0]);});
            var ctl=Lampa.Controller.enabled();if(made.length&&ctl&&ctl.name==='content')try{Lampa.Controller.collectionAppend(made);}catch(e){}
        }
        var data=filterData(comp);line.find('.compact-chip').each(function(i){var c=chips[i],v=data[c.key];$(this).toggleClass('compact-chip--on',Array.isArray(v)&&v.indexOf(chipValue(c))>=0);});
        line.find('.filter--search').toggleClass('compact-has-query',!!line.find('.filter--search>div').text().trim());
    }
    var timer=0,viewedObserver;
    function schedule(){if(!timer)timer=setTimeout(function(){timer=0;try{updateChips();}catch(e){}},0);}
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
