/* Torrent list layout and quick filters adapted from Snack TV 0.8.11. */
(function () {
    'use strict';
    if (window.torrentListCompactInstalled) return;
    window.torrentListCompactInstalled = true;
    var $ = window.jQuery || window.$;
    var style = document.createElement('style');
    style.textContent = [
        '.torrent-compact .explorer{display:flex;flex-direction:column;height:100%}',
        '.torrent-compact .explorer__left{display:block!important;width:auto!important;flex:none;padding:0 1.5em}',
        '.torrent-compact .explorer__left>.scroll{height:auto!important}',
        '.torrent-compact .explorer__left .scroll__content{padding:0!important}',
        '.torrent-compact .explorer__files{flex:1;width:auto!important;min-width:0;padding:0}',
        '.torrent-compact .explorer-card{position:relative;display:flex;flex-direction:column;min-height:6em;padding:5em 0 1em 5.2em}',
        '.torrent-compact .explorer-card__head{order:2;display:block;margin:0}',
        '.torrent-compact .explorer-card__body{order:1;margin:0;padding:0}',
        '.torrent-compact .explorer-card__head-left{position:absolute;left:0;bottom:1em;margin:0}',
        '.torrent-compact .explorer-card__head-img{width:4em;height:6em;border-radius:.6em;overflow:hidden;margin:0}',
        '.torrent-compact .explorer-card__head-img img{width:100%;height:100%;object-fit:cover}',
        '.torrent-compact .explorer-card__head-body{display:flex;align-items:center;flex-wrap:wrap;color:rgba(235,235,245,.7);margin:.3em 0 0;padding:0}',
        '.torrent-compact .explorer-card__head-body>div{margin:0 .6em 0 0;padding:0}',
        '.torrent-compact .explorer-card__title{font-size:1.75em;font-weight:700;line-height:1.1;margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.torrent-compact .explorer-card__genres,.torrent-compact .explorer-card__descr{display:none}',
        '.torrent-compact .explorer__files-head{padding:0 0 .4em}',
        '.torrent-compact .explorer__files-head .scroll__body{padding:.4em 1.5em}',
        '.torrent-compact .explorer__files-body .scroll__content{padding-top:.4em!important}',
        '.torrent-compact .explorer__files-body .scroll--mask{-webkit-mask-image:none;mask-image:none}',
        '.torrent-compact .torrent-filter{display:flex;align-items:center;margin:0;padding:0}',
        '.torrent-compact .torrent-filter .simple-button{display:inline-flex;align-items:center;height:2.2em;padding:0 1em;margin:0 .55em 0 0;border-radius:3em;font-size:1em;font-weight:500;white-space:nowrap;flex-shrink:0;border:0;background-color:#303036!important;color:#fff}',
        '.torrent-compact .torrent-filter .simple-button>span{color:inherit;margin:0}',
        '.torrent-compact .torrent-filter .simple-button>div{background:none!important;border:0;padding:0;margin:0 0 0 .4em;font-size:1em;color:rgba(235,235,245,.6);max-width:12em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.torrent-compact .torrent-filter .simple-button>div.hide{display:none}',
        '.torrent-compact .torrent-filter .simple-button>svg{width:1em;height:1em;flex-shrink:0}',
        '.torrent-compact .torrent-filter .filter--back,.torrent-compact .torrent-filter .filter--search:not(.compact-has-query){width:2.2em;padding:0;justify-content:center}',
        '.torrent-compact .torrent-filter .filter--search:not(.compact-has-query)>div{display:none}',
        '.torrent-compact .torrent-filter .compact-chip--on{background-color:rgba(255,255,255,.85)!important;color:#000;font-weight:600}',
        '.torrent-compact .torrent-filter .simple-button.focus{background-color:#fff!important;color:#000}',
        '.torrent-compact .torrent-filter .simple-button.focus>span,.torrent-compact .torrent-filter .simple-button.focus>div{color:#000}',
        '.torrent-compact .torrent-list{padding:.4em 1.5em 3em}',
        '.torrent-compact .torrent-item,.torrent-compact .watched-history{position:relative;margin:0 0 .6em;padding:.9em 1.1em;border-radius:1em;background:rgba(255,255,255,.07);border:0}',
        '.torrent-compact .watched-history{display:flex;align-items:center;color:rgba(235,235,245,.7)}',
        '.torrent-compact .watched-history__icon{width:1.3em;height:1.3em;margin-right:.7em;opacity:.7}',
        '.torrent-compact .watched-history__icon svg{width:100%;height:100%}',
        '.torrent-compact .torrent-item.compact-ready>.torrent-item__title,.torrent-compact .torrent-item.compact-ready>.torrent-item__ffprobe,.torrent-compact .torrent-item.compact-ready>.torrent-item__details{display:none}',
        '.torrent-compact .compact-row{display:flex;align-items:center}',
        '.torrent-compact .compact-left{flex:1;min-width:0}',
        '.torrent-compact .compact-top{display:flex;align-items:center;min-width:0}',
        '.torrent-compact .compact-quality{flex-shrink:0;display:inline-block;border:1px solid rgba(255,255,255,.6);border-radius:.3em;padding:0 .35em;margin-right:.4em;font-size:.8em;font-weight:700;line-height:1.5}',
        '.torrent-compact .compact-quality--hi{background:#fff;color:#000;border-color:#fff}',
        '.torrent-compact .compact-name{font-size:1.1em;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
        '.torrent-compact .compact-audio{font-size:.9em;color:rgba(235,235,245,.72);margin-top:.25em;white-space:normal;overflow-wrap:anywhere;line-height:1.35}',
        '.torrent-compact .compact-meta{font-size:.8em;color:rgba(235,235,245,.5);margin-top:.2em;white-space:normal;overflow-wrap:anywhere}',
        '.torrent-compact .compact-right{flex-shrink:0;text-align:right;margin-left:1em}',
        '.torrent-compact .compact-size{font-size:1.1em;font-weight:600;white-space:nowrap}',
        '.torrent-compact .compact-seeds{font-size:.9em;font-weight:600;color:#30d158;margin-top:.25em;white-space:nowrap}',
        '.torrent-compact .compact-seeds--none{color:rgba(235,235,245,.4)}',
        '.torrent-compact .compact-top .torrent-item__viewed{position:static;flex-shrink:0;display:inline-block;margin-left:.4em;width:1em;height:1em}',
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
    function releaseName(title) {
        var t=String(title||''), m=REL.exec(t), r=/(?:^|[^\d])(2160|1080|720|576|480)[pрi]/i.exec(t), sn=/(?:сезон[ыи]?|season|сезони)\s*:?\s*(\d+(?:\s*[-–]\s*\d+)?)|\bS(\d{1,2})(?:E\d+)?\b/i.exec(t), out=[];
        if(m)out.push(REL_NAMES[m[1].toLowerCase()]||m[1]);
        if(r)out.push(r[1]+'p');
        if(/(?:^|[^a-z])(?:hevc|[hx]\.?265)(?![a-z0-9])/i.test(t))out.push('HEVC');
        if(sn)out.push('Сезон '+String(sn[1]||+sn[2]).replace(/\s+/g,''));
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
        var date=txt(element.date,'.torrent-item__date'), tracker=txt(element.tracker||element.Tracker,'.torrent-item__tracker');
        var seeds=parseInt(element.seeds!==undefined?element.seeds:element.Seeders,10)||0;
        var row=item.children('.compact-row');
        if(!row.length){row=$('<div class="compact-row"><div class="compact-left"><div class="compact-top"><span class="compact-name"></span></div><div class="compact-audio"></div><div class="compact-meta"></div></div><div class="compact-right"><div class="compact-size"></div><div class="compact-seeds"></div></div></div>');item.append(row);}
        var top=row.find('.compact-top'); top.children('.compact-quality').remove();
        quality.forEach(function(q){$('<span class="compact-quality"></span>').toggleClass('compact-quality--hi',/^(4K|HDR|DV)/i.test(q)).text(q).insertBefore(top.find('.compact-name'));});
        row.find('.compact-name').text(releaseName(title));row.find('.compact-audio').text(sub.join(' · '));
        row.find('.compact-meta').text([date,tracker].filter(Boolean).join(' · '));
        row.find('.compact-size').text(txt(element.size||element.Size,'.torrent-item__size'));
        row.find('.compact-seeds').text('↑ '+seeds).toggleClass('compact-seeds--none',!seeds);
        item.children('.torrent-item__viewed').appendTo(top); item.addClass('compact-ready');
        if(original.length&&window.MutationObserver&&!item[0].compactObserver){var pending=false;item[0].compactObserver=new MutationObserver(function(){if(pending)return;pending=true;setTimeout(function(){pending=false;renderRow(element,item);},0);});item[0].compactObserver.observe(original[0],{childList:true,subtree:true,characterData:true});}
    }
    var chips=[{key:'quality',val:'4k',label:'4K'},{key:'quality',val:'1080p',label:'1080p'},{key:'lang',uk:true,label:'UKR'}];
    function component(){try{var a=Lampa.Activity.active();return a&&a.component==='torrents'&&a.activity&&a.activity.component;}catch(e){return null;}}
    function filterData(comp){var data=comp.getFilterData();if(typeof data==='string'){try{data=JSON.parse(data||'{}');}catch(e){data={};}}return data&&typeof data==='object'?data:{};}
    function chipValue(c){return c.uk?Lampa.Lang.translate('filter_lang_uk'):c.val;}
    function fit(){var sc=$('.activity--active.torrent-compact .explorer__files-body > .scroll')[0];if(sc){var room=Math.floor(window.innerHeight-sc.getBoundingClientRect().top);if(room>100)sc.style.maxHeight=room+'px';}}
    function updateChips(){
        var comp=component();if(!comp||['getFilterData','setFilterData','buildFilterd','applyFilter','start'].some(function(k){return typeof comp[k]!=='function';}))return;
        var line=$('.activity--active .torrent-filter');if(!line.length)return;
        line.closest('.activity').addClass('torrent-compact');
        if(!line.find('.compact-chip').length){var anchor=line.find('.filter--filter'),made=[];if(!anchor.length)return;
            chips.slice().reverse().forEach(function(c){var b=$('<div class="simple-button selector compact-chip"></div>').text(c.label);b.on('hover:enter',function(){var cmp=component();if(!cmp)return;var data=filterData(cmp),v=chipValue(c),list=Array.isArray(data[c.key])?data[c.key].slice():[],i=list.indexOf(v);if(i>=0)list.splice(i,1);else list.push(v);data[c.key]=list;cmp.setFilterData(data);cmp.buildFilterd();cmp.applyFilter();updateChips();cmp.start();try{Lampa.Controller.collectionFocus(this,line);}catch(e){}});anchor.after(b);made.push(b[0]);});
            var ctl=Lampa.Controller.enabled();if(made.length&&ctl&&ctl.name==='content')try{Lampa.Controller.collectionAppend(made);}catch(e){}
        }
        var data=filterData(comp);line.find('.compact-chip').each(function(i){var c=chips[i],v=data[c.key];$(this).toggleClass('compact-chip--on',Array.isArray(v)&&v.indexOf(chipValue(c))>=0);});
        line.find('.filter--search').toggleClass('compact-has-query',!!line.find('.filter--search>div').text().trim());fit();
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
        Lampa.Listener.follow('resize_end',fit);schedule();
    }
    if(window.appready)start();else Lampa.Listener.follow('app',function(e){if(e.type==='ready')start();});
})();
