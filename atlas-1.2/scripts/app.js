(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const glyphs={
   sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11M7 4h4v4H7zM13 10h4v4h-4zM6 16h4v4H6z',
   portal:'M12 1l10 11-10 11L2 12zM12 6l1.5 4.5L18 12l-4.5 1.5L12 18l-1.5-4.5L6 12l4.5-1.5z',
   path:'M7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h13m-4-4 4 4-4 4M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
   star:'M12 2l3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1z',
   map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
   search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2.2 5.8L22 22',
   down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
   plus:'M4 12h16M12 4v16',minus:'M4 12h16',close:'M5 5l14 14M5 19L19 5',
   layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
   saved:'M22 12a10 10 0 1 1-5-8.66M7 11l5 5L22 5',
   check:'M4 12l5 5L20 6',empty:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
   filter:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11M7 4h4v4H7zM13 10h4v4h-4zM6 16h4v4H6z',
   fit:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
   locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
   list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
   info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
   chest:'M2 11V8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3M2 11h20v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM10 10h4v5h-4zM6 5v5m12-5v5',
   parcel:'M2.5 7 12 2l9.5 5v10L12 22l-9.5-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
   mail:'M3 5h18v14H3zM3 6l9 7 9-7',
   puzzle:'M9 4a3 3 0 1 1 6 0v2h5v5h-2a3 3 0 1 0 0 6h2v4h-6v-2a2 2 0 0 0-4 0v2H4v-6h2a2 2 0 1 0 0-4H4V6h5z',
   fight:'M16 16 2 2l1 5 12 12m-2 1 7-7m-3 4 5 5M8 16 22 2l-1 5-5 5M4 13l7 7m-4-3-5 5',
   memory:'M12 6C8 3 5 4 2 5v15c3-1 6-2 10 1 4-3 7-2 10-1V5c-3-1-6-2-10 1zM12 6v15M5 9h4m6 0h4',
   rumor:'M21 11a9 8 0 1 0-15 6l-1 5 6-3a9 8 0 0 0 10-8M8 11h.3m3.5 0h.3m3.5 0h.3',
   music:'M9 17V5l12-3v13M9 8l12-3M9 18c0 4-7 5-7 1s7-5 7-1m12-3c0 4-7 5-7 1s7-5 7-1',
   instance:'M3 20h18M5 20V10a7 7 0 0 1 14 0v10m-10 0V10a3 3 0 1 1 6 0v10M11 4l1 2 1-2',
   stairs:'M2 20h6v-5h5v-5h5V5h4',play:'M6 3l15 9-15 9z',
   point:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0m-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
   expand:'M14 4h6v6M4 14v6h6M20 4l-7 7M4 20l7-7',
   download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',upload:'M4 16v5h16v-5M12 15V3m-5 5 5-5 5 5'
  };
  const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[k]||glyphs.point}"/></svg>`;
  const ic=k=>`<i data-icon="${k}">${svg(k)}</i>`;
  $$('[data-icon]').forEach(e=>e.innerHTML=svg(e.dataset.icon));
  const A=window.ATLAS;
  function fatal(){
    document.body.innerHTML='<main class="broken"><h2>地图资料未能载入</h2><p>请完整解压离线包，保留 index.html 旁边的 scripts、assets 与 styles 文件夹，再用浏览器打开。</p><button>重新载入</button></main>';
    document.querySelector('.broken button').onclick=()=>location.reload();
  }
  if(!A?.points?.length||!A.plans||!A.chapters?.length||!window.SilverMap||!window.createProgressStore||!window.createSilverSearch){fatal();return}
  const bad=A.points.filter(p=>!p?.id||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!p.photos?.[0]?.src||(p.plan&&!A.plans[p.plan])||!A.chapters[p.p-1]);
  if(bad.length){
    A.points=A.points.filter(p=>!bad.includes(p));A.points.forEach((p,i)=>p.order=i);
    if(!A.points.length){fatal();return}
    const warning=document.createElement('span');warning.className='dataWarning';warning.textContent=bad.length+' 项资料损坏，已保留原进度。建议重新解压。';$('#shell').append(warning);
  }
  const byId=new Map(A.points.map(p=>[p.id,p]));
  const pad=n=>String(n).padStart(2,'0'), tm=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
  const q=$('#query'), detail=$('#detail');
  const slim=()=>window.innerWidth<=740;
  let region='',floor='',part=0,selected=null,temporary=false,showEntry=false,pic=0,hide=false;
  let showTransfer=false,returnPic=0;
  let enabled,done,activeTeleport=null,pinOrigin=null;
  const display={togglePins:true,toggleRoute:true,toggleNames:true,floorStyle:true};
  const pins=A.teleports||[],pinById=new Map(pins.map(t=>[t.id,t]));
  const byPart=new Map(A.chapters.map(c=>[c.p,[]]));
  const byArea=new Map(A.regions.map(r=>[r,[]]));
  byArea.set('',A.points);
  for(const p of A.points){byPart.get(p.p)?.push(p);byArea.get(p.region)?.push(p)}
  const cityNames=[...A.places,...A.landmarks];
  let searchRows=[],hit=0,toastTimer,prevCompact=null,lastFocus=null;
  function notify(s){
    clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').hidden=false;
    toastTimer=setTimeout(()=>$('#toast').hidden=true,2600);
  }
  const store=window.createProgressStore(A);
  const {keyOf,validBoxes}=store;
  let stars,boxesDone,onlyStars,saveInfo;
  function applyProgress(state){
    saveInfo=state;
    ({found:done,star:stars,box:boxesDone,hide,enabled,onlyStars}=state);
    const partial=state.damaged||state.unavailable,local=state.pending||state.unavailable;
    const label=local?'仅本次有效':partial?'部分恢复':'本地自动保存';
    const warning=$('#saveWarning'),bad=!!(partial||local);
    $('#save').classList.toggle('warn',bad);
    $('#save span').textContent=label;
    $('#save i').innerHTML=svg(bad?'info':'saved');
    $('#save').setAttribute('aria-label',label+'，'+done.size+' 个已收集，管理备份');
    const notes=[];
    if(state.unavailable)notes.push('无法读取浏览器存档，备份只包含本页可见的记录。');
    if(state.damaged)notes.push('已保留 '+state.damaged+' 项异常记录。备份包含可恢复的进度，可能不完整。');
    if(state.pending)notes.push('有 '+state.pending+' 项更改仅本次有效，请在关闭前导出备份。');
    if(!bad)notes.push('自动保存到当前浏览器。移动文件前建议导出备份。');
    if(state.conflicts)notes.push('冲突记录已采用其他标签页较新的保存结果。');
    $('#saveMessage').textContent=notes.join('')+' 已收集 '+done.size+' 个，收藏 '+stars.size+' 个，副本箱 '+boxesDone.size+' 只。';
    warning.hidden=!bad;
    warning.textContent=partial?(local?'部分记录异常，更改仅本次有效 · 导出可用进度':'部分记录异常 · 导出可恢复进度'):'本地保存受限，进度仅本次有效 · 导出备份';
    return !local;
  }
  function loadSaved(){applyProgress(store.refresh())}
  function writeChanges(changes){return applyProgress(store.write(changes))}
  function saveState(){
    const saved=writeChanges([[keyOf('filters'),JSON.stringify({hide,enabled:[...enabled],onlyStars})]]);
    if(!saved)notify('筛选仅本次有效，关闭前请导出备份');
    return saved;
  }
  function togglePoint(id,group,set){
    return writeChanges([[keyOf(group,id),set.has(id)?'0':'1']]);
  }
  loadSaved();
  const map=new SilverMap($('#world'),{
    onZoom:factor=>$('#factor').textContent=(factor<10?Math.round(factor*10)/10:Math.round(factor))+'×',
    onSelect:id=>{if(id)choose(id,'map');else if(activeTeleport)dismissPin();else closeCard()},
    onTeleport:id=>showPin(id),onGroup:ids=>openGroup(ids),
    onAssetError:()=>mapWarning()
  });
  function mapWarning(){
    const src=map.getAssetError(),err=$('#mapWarning');
    err.hidden=!src;
    if(!src)return;
    const floorError=src.includes('floors/');
    $('#leaveFloor').hidden=!floorError;
    err.querySelector('span').textContent=floorError?'楼层图未能载入，已暂停本层标记。':'城市底图未能载入，请检查是否已完整解压。';
  }
  const pointArea=p=>p.region===region||!region;
  const hasScope=p=>pointArea(p)&&(!part||p.p===part)&&(!floor||p.plan===floor);
  const visible=p=>enabled.has(p.icon)&&(!hide||!done.has(p.id))&&(!onlyStars||stars.has(p.id));
  function mapFloor(){
    if(!selected)return floor;
    const target=byId.get(selected);
    if(showTransfer)return target.transfer.plan;
    return showEntry?'':target.plan||'';
  }
  const byScope=p=>hasScope(p)&&visible(p);
  let viewWidth=0,viewHeight=0;
  function boundaries(){
    const box=$('#world'),f=$('#filters'),full=!f.classList.contains('compact');
    const left=full&&box.clientWidth>=580?f.offsetLeft+f.offsetWidth+10:0;
    const info=$('#pinInfo'),locating=activeTeleport&&!info.hidden;
    const top=locating?Math.min(67,box.clientHeight*.21):
      selected&&(slim()||box.clientHeight<=490)?Math.min(62,box.clientHeight*.28):box.clientHeight>460?38:4;
    // The pin caption can wrap to several lines on a short screen. Fit the
    // clickable diamond in the space above the card, including its leader.
    const bottom=locating?Math.max(0,box.clientHeight-info.offsetTop+8):
      slim()&&selected?0:$('#mapFocus').hidden?Math.min(38,box.clientHeight*.1):56;
    const right=slim()&&selected?40:box.clientWidth>760?44:12;
    viewWidth=box.clientWidth-left-right;viewHeight=box.clientHeight-top-bottom;
    map.setInsets({left,top,bottom,right});
    $('#stage').style.setProperty('--shift',Math.round((left-right)/2)+'px');
  }
  const boxWatcher=new ResizeObserver(()=>boundaries());
  boxWatcher.observe($('#world'));boxWatcher.observe($('#filters'));boxWatcher.observe($('#pinInfo'));
  $('#retryMap').onclick=()=>{$('#mapWarning').hidden=true;map.retryAssets();paint()};
  $('#leaveFloor').onclick=()=>setScope(region,'',0);
  function closeMenus(){
    $$('.popup').forEach(el=>el.hidden=true);
    $$('[data-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
    q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');
  }
  function showMenu(id){
    const el=$('#'+id);const open=el.hidden;closeMenus();
    if(open){
      fillMenu(id);
      el.hidden=false;
      const btn=$('[data-menu="'+id+'"]');if(btn)btn.setAttribute('aria-expanded','true');
      if(['pinMenu','stepsMenu'].includes(id)){
        $('#mapOptions').setAttribute('aria-expanded',String(id==='pinMenu'));
        el.querySelector('.active')?.scrollIntoView({block:'nearest'});
      }
    }
  }
  $$('[data-menu]').forEach(b=>b.onclick=()=>{showMenu(b.dataset.menu);if(b.id==='routeOpen')$('#routesMenu .active')?.scrollIntoView({block:'nearest'})});
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.popup,[data-menu],#searchBox'))closeMenus()});
  function compact(on){
    $('#filters').classList.toggle('compact',on);
    $('#groupContent').hidden=on;$('#filterToggle').setAttribute('aria-expanded',String(!on));boundaries();
  }
  compact(window.innerWidth<=900||window.innerHeight<570);
  $('#filterToggle').onclick=()=>compact(!$('#groupContent').hidden);
  function countOf(rows){return rows.reduce((a,p)=>a+Number(done.has(p.id)),0)}
  const floorCounts=new Map();
  for(const p of A.points)if(p.plan)floorCounts.set(p.plan,(floorCounts.get(p.plan)||0)+1);
  function compactFloor(f){
    const labels={'中心环塔下水道':'环塔','教堂南区下水道':'教堂南','教堂北区下水道':'教堂北','丰草区下水道':'丰草','数探事务所':'事务所',
      '环河警局':'警局','斜角诊所':'诊所','西基亚私人医院':'医院','仲夏夜宴会厅':'宴会厅','新星侦探办公室':'办公室',
      '桥前区公司仓库':'桥前仓库','皇家银行':'银行','公司仓库':'公司仓库','黑帮赌场':'赌场'};
    const level=f.label.replace(/^地下([一二三四])楼$/,(_,n)=>'B'+('一二三四'.indexOf(n)+1))
      .replace(/^([一二三四])层$/,(_,n)=>'F'+('一二三四'.indexOf(n)+1));
    return (labels[f.building]||f.building)+' '+level;
  }
  function floorButton([id,f]){
    const count=floorCounts.get(id)||0;
    const label=f.label.replace(/地下([一二三四])楼/,(_,n)=>'B'+('一二三四'.indexOf(n)+1));
    const total=count?count+' 个攻略点':'参考层 · 0 个攻略点';
    return `<button data-floor="${id}" class="${id===mapFloor()?'active ':''}${count?'':'reference'}" title="${total}" aria-label="${esc(f.building+f.label+'，'+total)}">${esc(label)}<small>${count||'参考'}</small></button>`;
  }
  function fillMenu(id){
    if(id==='stepsMenu')return renderSteps();
    if(id==='pinMenu')return renderPins();
    if(!['areaMenu','floorMenu','routesMenu'].includes(id))return;
    if(id==='areaMenu'){
      const areaMenu=$('#areaMenu');
      areaMenu.innerHTML='<h3>选择街区</h3>'+['',...A.regions].map(r=>{
        const list=byArea.get(r);
        return `<button data-area="${esc(r)}" class="${r===region?'active':''}">${esc(r||'全部街区')}<small>${countOf(list)} / ${list.length}</small></button>`;
      }).join('');
      return;
    }
    if(id==='floorMenu'){
      const buildings=new Map();
      for(const [id,f] of Object.entries(A.plans)){
        if(!buildings.has(f.building))buildings.set(f.building,[]);
        buildings.get(f.building).push([id,f]);
      }
      const list=[...buildings].sort((a,b)=>Number(b[1][0][1].below)-Number(a[1][0][1].below));
      $('#floorMenu').innerHTML='<h3>独立楼层图</h3><h4>数字为本层攻略点数，参考层仅展示地图</h4>'+list.map(([name,levels])=>
        `<div class="floorRow"><span>${esc(name)}</span><div>${levels.map(floorButton).join('')}</div></div>`).join('');
      return;
    }
    $('#routesMenu').innerHTML=`<div class="menuBar"><h3>在下油甘 · 53 个分集</h3><button class="iconBtn" data-dismiss aria-label="关闭路线">${ic('close')}</button></div><button data-part="0" class="${part?'':'active'}">全部攻略路线 <small>${A.points.length} 个点</small></button>`+
      A.chapters.map(c=>{
        const pts=byPart.get(c.p);
        const title=c.label;
        return `<button data-part="${c.p}" class="${c.p===part?'active':''}"><i>P${pad(c.p)}</i>${esc(title)}<small>${c.p===1?'说明':countOf(pts)+'/'+pts.length}</small></button>`;
      }).join('');
  }
  // Controls stay mounted so a progress update keeps keyboard focus and scroll position.
  $('#groups').innerHTML=A.groups.map(g=>
    `<button class="category" style="--tone:${g.color}" data-cat="${g.icon}" role="switch" aria-checked="${enabled.has(g.icon)}" aria-label="${esc(g.name)}" title="点击开关，按住 Shift 点击只看此类">${ic(g.icon)}<span>${esc(g.name)}</span><small></small><i class="toggle"></i></button>`
  ).join('');
  const categoryControls=new Map($$('#groups button').map(b=>[b.dataset.cat,b]));
  function refreshCounts(all){
    const counts=new Map([...categoryControls.keys()].map(k=>[k,{total:0,found:0}]));
    let starred=0;
    for(const p of all){
      const c=counts.get(p.icon);
      if(c){c.total++;if(done.has(p.id))c.found++}
      if(stars.has(p.id))starred++;
    }
    for(const [key,b] of categoryControls){
      const row=counts.get(key),label=row.found+'/'+row.total,small=b.querySelector('small');
      if(small.textContent!==label)small.textContent=label;
      const on=String(enabled.has(key));
      if(b.getAttribute('aria-checked')!==on)b.setAttribute('aria-checked',on);
    }
    $('#onlyStars small').textContent=starred;
  }
  function paint(){
    const current=selected&&byId.get(selected),all=A.points.filter(hasScope);
    const layer=mapFloor();
    const points=showTransfer?[]:showEntry&&current?[current]:all.filter(p=>visible(p)&&(!layer||p.plan===layer));
    if(!showTransfer&&current&&temporary&&!points.includes(current))points.push(current);
    const found=countOf(all),pc=all.length?Math.floor(found*100/all.length):0;
    $('#area span').textContent=region||'全部街区';
    $('#progText').textContent=floor?'楼层进度':part?'本集进度':region?'区域进度':'全城进度';
    $('#numbers').innerHTML=`<b>${pc}%</b>　${found} / ${all.length}`;
    $('.track div').style.width=pc+'%';
    refreshCounts(all);
    $('#hide').setAttribute('aria-checked',String(hide));
    $('#onlyStars').setAttribute('aria-checked',String(onlyStars));
    const f=A.plans[layer];
    $('#floor span').innerHTML=f?'<b>'+esc(f.building)+'</b><em data-short="'+esc(compactFloor(f))+'"> · '+esc(f.label)+'</em>':'楼层';
    $('#floor').title=f?f.name:'独立楼层图';
    $('#floor').setAttribute('aria-label',f?f.name:'独立楼层图');
    $('#floor').classList.toggle('on',!!layer);$('#surface').classList.toggle('on',!layer);
    $('#routeOpen span').textContent=part?'当前路线':'攻略路线';$('#routeOpen em').textContent=part?'P'+pad(part):53;
    $('#empty').hidden=!!activeTeleport||showTransfer||!!points.length||!all.length;
    $('#empty strong').textContent=onlyStars?'当前范围内没有符合条件的收藏':all.length&&all.every(p=>done.has(p.id))&&hide?'当前范围已全部收集':'当前条件下没有可见的收集点';
    const caption=[];
    if(part&&!showEntry&&!showTransfer){
      const next=byPart.get(part)?.find(p=>byScope(p)&&!done.has(p.id));
      caption.push(`<button data-remove="part" aria-label="退出本集路线" title="退出本集路线">P${pad(part)}<span> · ${esc(A.chapters[part-1].label)}</span>${ic('close')}</button>`);
      caption.push(`<button data-steps>${ic('list')}按顺序</button>`);
      if(next)caption.push(`<button id="tripStart" data-start="${next.id}" title="前往本集首个可见的未收集点">从 ${next.n} 号开始 ${ic('right')}</button>`);
    }
    if(layer&&!showTransfer)caption.push(`<button data-remove="floor">${all.length?'返回地表':'本层暂无攻略标记 · 返回地表'} ${ic('up')}</button>`);
    if((showEntry||showTransfer)&&current)caption.push(`<button data-returnfloor>${ic('stairs')} ${current.plan?'回到目标楼层':'回到收集点'}</button>`);
    const legend=$('#guideLegend');
    legend.textContent=showEntry&&current?.entry?'虚线仅示相对位置':'箭头仅示攻略顺序';
    legend.hidden=!display.toggleRoute||!!activeTeleport||showTransfer||(showEntry?!current?.entry:!part);
    $('#mapFocus').innerHTML=caption.join('');$('#mapFocus').hidden=!caption.length||!!activeTeleport;
    // Hidden lists are rebuilt on demand, even after a merge in another tab.
    for(const el of $$('#areaMenu:not([hidden]),#routesMenu:not([hidden]),#floorMenu:not([hidden]),#stepsMenu:not([hidden])'))fillMenu(el.id);
    $('#pinInfo').hidden=!activeTeleport;
    boundaries();
    const plotted=points.map(p=>({...p,done:done.has(p.id)}));
    const showPath=display.toggleRoute&&!showTransfer&&!showEntry;
    map.setData({
      points:plotted,landmarks:layer||!display.toggleNames?[]:cityNames,
      floor:f||null,selected,entry:showTransfer?current.transfer:showEntry?current?.entry||null:null,
      entryLink:display.toggleRoute&&showEntry,
      route:part&&showPath?plotted.filter(p=>p.p===part&&byScope(p)):[],
      teleports:display.togglePins&&!showTransfer&&!showEntry?
        pins.filter(t=>(t.plan||'')===layer&&(!region||t.region===region)):[],
      activeTeleport
    });
    mapWarning();
  }
  function renderSteps(){
    const rows=byPart.get(part)||[];
    $('#stepsMenu').innerHTML=`<div class="menuBar"><h3>P${pad(part)} · 演示顺序</h3><button data-dismiss class="iconBtn" aria-label="关闭演示顺序">${ic('close')}</button></div>`+
      '<h4>按视频先后排列，灰字项可临时查看。</h4>'+
      rows.map(p=>{
        const sub=p.actualHeight||(p.plan?A.plans[p.plan].label:p.where);
        return `<button data-order="${p.id}" class="${p.id===selected?'active':''} ${byScope(p)?'':'filtered'}"><b>${p.n}</b><span>${esc(p.name)}</span><small>${esc(sub)}</small>${ic(done.has(p.id)?'saved':'right')}</button>`
      }).join('');
  }
  $('#stepsMenu').onclick=e=>{
    const row=e.target.closest('[data-order]');
    if(row)choose(row.dataset.order,'search');
    else if(e.target.closest('[data-dismiss]'))closeMenus()
  };
  function renderPins(){
    const row=t=>`<button data-pin="${t.id}" class="${activeTeleport===t.id?'active':''}">${ic('portal')}<span>${esc(t.name)}</span><small>${esc(t.plan?A.plans[t.plan].label:t.region)}</small></button>`;
    const groups=new Map();
    for(const t of pins){
      const key=t.plan?A.plans[t.plan].building:'地表';
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(t);
    }
    $('#pinMenu').innerHTML=`<div class="menuBar"><h3>传送点 · ${pins.length}</h3><button data-dismiss class="iconBtn" aria-label="关闭传送点列表">${ic('close')}</button></div>`+
      [...groups].map(([label,list])=>`<h4>${esc(label)} · ${list.length}</h4>${list.map(row).join('')}`).join('');
  }
  function changeDisplay(id,on){
    display[id]=on;
    $('#'+id).setAttribute('aria-pressed',String(on));
    if(id==='floorStyle'){
      window.silverFloorTheme?.(!on);
      $('#floorStyle small').textContent=on?'石板灰与古金':'原始楼层图';
    }
  }
  function showPin(id){
    const t=pinById.get(id);
    if(!t)return;
    closeMenus();
    const changeLayer=(t.plan||'')!==mapFloor()||showEntry||showTransfer||(region&&t.region!==region);
    // Keep an open guide restorable across changes of layer. On small screens
    // give a selected waypoint the whole map until the reader closes it.
    if(changeLayer||(slim()&&selected)){
      const origin=pinOrigin||(selected?{id:selected,region,floor,part,showEntry,showTransfer,pic,returnPic,
        query:q.value,scroll:$('.detailBody').scrollTop,lastFocus}:null);
      // A search can select an indoor plan while the underlying region filter
      // still covers every level. Keep the actual pin's layer after hiding the card.
      setScope(changeLayer?'':region,t.plan||'',changeLayer?0:part);
      pinOrigin=origin;
    }
    if(!display.togglePins)changeDisplay('togglePins',true);
    if(slim())compact(true);
    activeTeleport=id;
    $('#pinInfo h3').textContent=t.name;
    const layer=t.plan?compactFloor(A.plans[t.plan]):t.region+' · 地表';
    $('#pinInfo small').textContent=t.plan==='11601'?'中心环塔 · 传送菜单 B1':layer+'  /  传送点';
    const target=byId.get(pinOrigin?.id||selected);
    $('#pinBack').hidden=!target;
    if(target)$('#pinBack span').textContent='返回 P'+pad(target.p)+' · '+target.n+' 号';
    $('#pinInfo p').textContent=t.guide;
    paint();
    map.focus(t.x,t.y,Math.max(map.getView(true).scale,slim()?1.4:t.plan?2.45:1.9));
  }
  function dismissPin(){
    const saved=pinOrigin;
    clearPin();
    if(saved){
      setScope(saved.region,saved.floor,saved.part);
      q.value=saved.query;syncClear();
      choose(saved.id,'return',saved);
      lastFocus=saved.lastFocus;
      $('.detailBody').scrollTop=saved.scroll;
      return;
    }
    paint();
    if(selected)centerPoint(byId.get(selected));
  }
  function clearPin(){activeTeleport=null;pinOrigin=null}
  $('#pinBack').onclick=$('#pinClose').onclick=dismissPin;
  $('#pinListOpen small').textContent=pins.length+' 处';
  $('#displayMenu').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='pinListOpen')return showMenu('pinMenu');
    if(b.hasAttribute('data-dismiss'))return closeMenus();
    if(!Object.prototype.hasOwnProperty.call(display,b.id))return;
    changeDisplay(b.id,!display[b.id]);
    if(!display.togglePins&&activeTeleport)dismissPin();else paint();
  };
  $('#pinMenu').onclick=e=>{
    const row=e.target.closest('[data-pin]');
    if(row)showPin(Number(row.dataset.pin));
    else if(e.target.closest('[data-dismiss]'))closeMenus()
  };
  function fit(){
    boundaries();
    if((showEntry||showTransfer)&&selected){centerPoint(byId.get(selected));return}
    const layer=mapFloor();if(layer){map.fit(A.plans[layer].box,Math.min(42,$('#world').clientHeight*.11));return}
    const pts=A.points.filter(hasScope);
    if((part||region)&&pts.length){
      const ext=key=>pts.map(p=>p[key]),x=ext('x'),y=ext('y');
      const x0=Math.min(...x),y0=Math.min(...y),w=Math.max(...x)-x0,h=Math.max(...y)-y0;
      map.fit([x0-85,y0-85,w+170,h+170],46)
    }else map.reset()
  }
  function closeCard(restore=true){
    if(activeTeleport){clearPin();if(restore&&!selected)paint()}
    if(!selected)return;
    const wasLayer=mapFloor(),fromEntry=showEntry||showTransfer,wasTemporary=temporary;
    selected=null;temporary=false;detail.hidden=true;showEntry=false;showTransfer=false;
    if(viewer.open)viewer.close();$('#shell').classList.remove('withDetail');
    if(prevCompact!==null){compact(prevCompact);prevCompact=null}
    if(restore){
      paint();
      if(wasLayer!==floor||fromEntry)fit();
      else if(wasTemporary)ensureVisibleTargets();
      if(lastFocus!==q&&lastFocus?.isConnected)lastFocus.focus?.({preventScroll:true});
    }
  }
  function setScope(a='',f='',p=0){
    closeMenus();closeCard(false);region=a;floor=f;part=p;
    q.value='';syncClear();
    if(window.innerWidth<900)compact(true);
    paint();fit()
  }
  function allTypes(){enabled=new Set(A.groups.map(x=>x.icon))}
  function reset(){
    allTypes();hide=false;onlyStars=false;saveState();setScope(region,floor,part)
  }
  $('#empty button').onclick=reset;
  $('#home').onclick=()=>setScope();$('#surface').onclick=()=>setScope(region,'',part);
  $('#areaMenu').onclick=e=>{const b=e.target.closest('[data-area]');if(b)setScope(b.dataset.area)};
  $('#floorMenu').onclick=e=>{const b=e.target.closest('[data-floor]');if(b)setScope('',b.dataset.floor)};
  $('#routesMenu').onclick=e=>{
    if(e.target.closest('[data-dismiss]')){closeMenus();return}
    const b=e.target.closest('[data-part]');if(!b)return;
    const v=Number(b.dataset.part);closeMenus();
    if(v===1){$('#about').showModal();return}
    showPart(v);
  };
  function showPart(v){
    const pts=A.points.filter(p=>p.p===v),f=pts[0]?.plan;
    setScope('',f&&pts.every(p=>p.plan===f)?f:'',v);
  };
  $('#mapFocus').onclick=e=>{
    if(e.target.closest('[data-steps]'))return showMenu('stepsMenu');
    const start=e.target.closest('[data-start]');
    if(start)return choose(start.dataset.start);
    if(e.target.closest('[data-returnfloor]'))return toggleEntry(byId.get(selected));
    if(e.target.closest('[data-remove="part"]'))setScope(region,floor);
    if(e.target.closest('[data-remove="floor"]'))setScope(region,'',part);
  };
  function filterChanged(){
    saveState();syncSelection();
  }
  $('#groups').onclick=e=>{
    const b=e.target.closest('[data-cat]');if(!b)return;
    const key=b.dataset.cat;
    if(e.shiftKey)enabled=new Set([key]);else if(enabled.has(key))enabled.delete(key);else enabled.add(key);
    filterChanged();if(e.detail===0)$('[data-cat="'+key+'"]').focus()
  };
  $('#allTypes').onclick=()=>{allTypes();filterChanged()};
  $('#noTypes').onclick=()=>{enabled.clear();filterChanged()};
  $('#invert').onclick=()=>{enabled=new Set(A.groups.map(g=>g.icon).filter(k=>!enabled.has(k)));filterChanged()};
  $('#onlyStars').onclick=()=>{onlyStars=!onlyStars;filterChanged()};
  $('#hide').onclick=()=>{hide=!hide;filterChanged()};
  $('#plus').onclick=()=>map.zoomBy(1.5);$('#minus').onclick=()=>map.zoomBy(1/1.5);
  $('#fit').onclick=fit;
  $('#return').onclick=()=>activeTeleport?showPin(activeTeleport):selected?centerPoint(byId.get(selected)):fit();

  const search=window.createSilverSearch(A);
  function resultRow(p,i,active=false,match='',picture=0){
    const box=p.photos[picture]?.box;
    const completion=box?(boxesDone.has(p.id+'-'+box)?'此箱已收集':'此箱未收集'):
      done.has(p.id)?'已收集':p.plan?A.plans[p.plan].label:p.where;
    const chart=p.chart!=null&&p.chart!==p.n?'图'+p.chart:'';
    const extra=[chart,match].filter((v,j,arr)=>v&&arr.indexOf(v)===j).join(' · ');
    const attrs=i===null?'':`id="result-${i}" data-index="${i}" role="option" aria-selected="${active}" aria-posinset="${i+1}" aria-setsize="${searchRows.length}"`;
    const details=[p.region,'P'+pad(p.p),p.n+' 号',extra||p.actualHeight].filter(Boolean).join(' · ');
    return `<button type="button" class="resRow ${active?'sel':''}" data-id="${p.id}" style="--tone:${p.color}" ${attrs}><i data-icon="${p.icon}">${svg(p.icon)}</i><span><b>${esc(p.name)}</b><small>${esc(details)}</small></span><em>${esc(completion)}</em></button>`;
  }
  function selectResult(index){
    const row=searchRows[index];
    if(row)choose(row.p.id,'search',row);
  }
  function syncClear(){
    const filled=!!q.value;$('#clear').hidden=!filled;$('#searchBox kbd').hidden=filled
  }
  // Page only the DOM. The complete ordered match list remains available to
  // keyboard navigation and a direct jump to the last result.
  const pageSize=48,results=$('#results'),pages=$('#pages');
  function pageStart(index){return Math.floor(index/pageSize)*pageSize}
  function paintResults(){
    const total=searchRows.length,start=pageStart(hit),end=Math.min(start+pageSize,total);
    $('#summary>span').textContent=total?'找到 '+total+' 个结果':'没有匹配项，试试「邮筒」或「P36 23」';
    pages.hidden=total<=pageSize;
    if(!pages.hidden){
      $('#pages span').textContent=(start+1)+'–'+end;
      $('#searchPrev').disabled=start===0;
      $('#searchNext').disabled=end===total;
    }
    results.innerHTML=searchRows.slice(start,end).map(({p,match,pic},offset)=>resultRow(p,start+offset,start+offset===hit,match,pic)).join('');
    results.scrollTop=0;
    $('#searchPanel').hidden=false;
    q.setAttribute('aria-expanded','true');
    if(total)revealResult();
    else q.removeAttribute('aria-activedescendant');
  }
  function revealResult(){
    const id='result-'+hit,row=document.getElementById(id);
    q.setAttribute('aria-activedescendant',id);
    row.classList.add('sel');row.setAttribute('aria-selected','true');
    row.scrollIntoView({block:'nearest'});
  }
  function moveResult(next){
    const previous=hit;
    hit=next;
    if(pageStart(previous)!==pageStart(hit)){paintResults();return}
    const row=document.getElementById('result-'+previous);
    row.classList.remove('sel');row.setAttribute('aria-selected','false');
    revealResult();
  }
  function flipPage(delta){
    const start=pageStart(hit)+delta*pageSize;
    if(start>=0&&start<searchRows.length)moveResult(start);
    if(document.activeElement!==q)q.focus({preventScroll:true});
  }
  function updateSearch(){
    closeMenus();syncClear();hit=0;
    const value=q.value.trim();
    if(!value){searchRows=[];results.replaceChildren();$('#summary>span').textContent='';pages.hidden=true;return}
    searchRows=search(value,{stars,region,part});
    paintResults();
  }
  pages.onmousedown=e=>e.preventDefault();
  $('#searchPrev').onclick=()=>flipPage(-1);
  $('#searchNext').onclick=()=>flipPage(1);
  q.onfocus=q.onclick=()=>{if($('#searchPanel').hidden)updateSearch()};
  q.oninput=e=>{if(e.isComposing){closeMenus();syncClear();return}updateSearch()};
  // Chromium can commit the final string in the last composing input.
  // Subscribe to the actual DOM event, which also fires in that sequence.
  q.addEventListener('compositionend',updateSearch);
  $('#clear').onclick=()=>{q.value='';q.focus();updateSearch()};
  q.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenus();q.blur();return}
    if(!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Enter'].includes(e.key))return;
    if((e.key==='Home'||e.key==='End')&&(e.shiftKey||e.ctrlKey||$('#searchPanel').hidden))return;
    if($('#searchPanel').hidden)updateSearch();
    if(!searchRows.length)return;
    e.preventDefault();
    const n=searchRows.length;
    if(e.key==='Enter'){selectResult(hit);return}
    if(e.key==='Home'||e.key==='End')return moveResult(e.key==='Home'?0:n-1);
    if(e.key==='PageUp'||e.key==='PageDown')return flipPage(e.key==='PageUp'?-1:1);
    moveResult((hit+(e.key==='ArrowDown'?1:-1)+n)%n);
  };
  $('#results').onclick=e=>{const b=e.target.closest('[data-index]');if(b)selectResult(Number(b.dataset.index))};
  function openGroup(ids){
    closeMenus();
    const rows=ids.map(id=>byId.get(id)).filter(Boolean);
    if(!rows.length)return;
    $('#groupMenu').innerHTML=`<div class="menuBar"><h3>这里有 ${rows.length} 个收集点</h3><button data-dismiss aria-label="关闭列表" class="iconBtn">${ic('close')}</button></div>`+rows.map(p=>resultRow(p,null)).join('');
    $('#groupMenu').hidden=false;
    // A touch that opens a cluster can also synthesize a click on the new popup.
    $('#groupMenu').inert=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>$('#groupMenu').inert=false));
  }
  $('#groupMenu').onclick=e=>{
    const row=e.target.closest('[data-id]');if(row)choose(row.dataset.id,'map');else if(e.target.closest('[data-dismiss]'))closeMenus()
  };
  function centerPoint(p){
    if(!p||p.id!==selected)return;
    boundaries();
    const narrow=$('#world').clientWidth<510;
    if(showTransfer){
      const start=p.transfer;
      map.focus(start.x,start.y,narrow?1.55:2.55);return;
    }
    if(showEntry&&p.entry){
      const a=p.entry,left=Math.min(a.x,p.x),top=Math.min(a.y,p.y);
      const w=Math.abs(a.x-p.x),h=Math.abs(a.y-p.y);
      map.fit([left-47,top-47,w+94,h+94],Math.min(54,$('#world').clientHeight*.12));return
    }
    if(p.plan){
      const size=A.plans[p.plan].box[2];map.focus(p.x,p.y,size<200?(narrow?3.4:5):narrow?1.5:2.6);
    }else map.focus(p.x,p.y,narrow?1.6:2.45)
  }
  function toggleTransfer(p){
    if(!p?.transfer)return;
    clearPin();
    if(!showTransfer){
      returnPic=pic;showEntry=false;
      pic=Math.max(0,p.photos.findIndex(ph=>ph.label==='传送点'));
    }else pic=returnPic;
    showTransfer=!showTransfer;
    paint();renderCard(p);centerPoint(p);
  }
  function entryPhoto(p){
    const i=p.entry?.photo;
    return Number.isInteger(i)&&p.photos[i]?.purpose==='surface'?i:null;
  }
  function toggleEntry(p){
    if(!p)return;
    clearPin();
    if(showTransfer)return toggleTransfer(p);
    if(showEntry)pic=returnPic;
    else {
      returnPic=pic;
      // Preserve an explicitly chosen detail, chart or clue. From the default
      // picture, open the reviewed exterior reference whenever available.
      if(pic===0)pic=entryPhoto(p)??pic;
    }
    showEntry=!showEntry;paint();renderCard(p);centerPoint(p)
  }
  function choose(id,source='sequence',result=null){
    const p=byId.get(id);if(!p)return;
    if(!selected){lastFocus=document.activeElement;prevCompact=$('#groupContent').hidden}
    closeMenus();q.blur();selected=id;clearPin();
    const restored=source==='return';
    showTransfer=!!(restored&&result.showTransfer&&p.transfer);
    showEntry=restored?result.showEntry:!!(result?.entry&&p.entry);
    returnPic=restored?result.returnPic:0;
    pic=showEntry&&!restored?(entryPhoto(p)??0):(result?.pic??0);
    if(source==='search'){
      if(region&&p.region!==region)region='';
      if(part&&part!==p.p)part=0;
      if(floor&&p.plan!==floor)floor='';
    }
    temporary=!visible(p);
    if(window.innerWidth<=1130)compact(true);
    $('#shell').classList.add('withDetail');detail.hidden=false;
    paint();renderCard(p);
    requestAnimationFrame(()=>{if(!activeTeleport)centerPoint(p)});
  }
  function neighbor(p,dir,uncollected=false){
    for(let i=p.order+dir;i>=0&&i<A.points.length;i+=dir){
      const target=A.points[i];
      if(byScope(target)&&(!uncollected||!done.has(target.id)))return target;
    }
    return null
  }
  function refreshActions(){
    const p=byId.get(selected);if(!p||!$('#mark'))return;
    showMark(p);
    $('#prev').disabled=!neighbor(p,-1);$('#next').disabled=!neighbor(p,1);
    const next=neighbor(p,1,true),advance=$('#markNext');
    advance.hidden=done.has(p.id);
    advance.disabled=!next;
    advance.title=next?'收集并前往 '+next.name:'本段后方没有未收集的目标';
    const star=$('#star'),isStar=stars.has(p.id);
    star.setAttribute('aria-pressed',String(isStar));
    star.setAttribute('aria-label',star.title=isStar?'取消收藏':'收藏此点');
    $('#tempFlag').hidden=!temporary;
    refreshBoxes(p);
  }
  // A hidden point can leave an indoor camera zoomed in on an empty part of the city.
  // Keep the user's framing whenever at least one remaining marker is still in view.
  function syncSelection(keepTemporary=false){
    const p=byId.get(selected),wasLayer=mapFloor(),fromEntry=showEntry||showTransfer;
    temporary=!!(p&&temporary&&keepTemporary&&!visible(p));
    const closed=p&&!temporary&&!visible(p);
    if(closed)closeCard(false);
    paint();refreshActions();
    if(!$('#searchPanel').hidden)updateSearch();
    if(!closed)return;
    if(fromEntry||wasLayer!==mapFloor())fit();
    else ensureVisibleTargets();
  }
  function ensureVisibleTargets(){
    const v=map.getView(true);
    if(!A.points.some(pt=>byScope(pt)&&Math.abs(pt.x-v.x)*v.scale<viewWidth/2-23 &&
        Math.abs(pt.y-v.y)*v.scale<viewHeight/2-42))fit();
  }
  function targetRing(p,ph){
    return ph.spot||(ph.label==='编号图'&&p.pict?[...p.pict,23]:null)
  }
  function ring(p,ph){
    const c=targetRing(p,ph);if(!c)return '';
    return `<span aria-hidden="true" class="frameRing ${ph.spot?'targetRing':''}" style="left:${c[0]/8.52}%;top:${c[1]/4.8}%;width:${ph.spot?c[2]/8.52:6}%"></span>`
  }
  function stepLabel(ph){
    const kind=ph.kind&&ph.kind!=='宝箱'?ph.kind+(ph.kind==='保险箱'?'':'宝箱'):'';
    return [ph.hint,kind,ph.code].filter(Boolean).join(' · ')
  }
  function clipLink(p,ph){
    return A.url+'?p='+(ph.part??p.p)+'&t='+Math.max(0,Math.floor(ph.t-3));
  }
  function clipTime(p,ph){
    return (ph.part&&ph.part!==p.p?'P'+pad(ph.part)+' · ':'')+tm(ph.t);
  }
  function photoTitle(p,ph){
    return ph.box?ph.label+' · '+ph.hint:ph.label==='编号图'?'编号图 · '+p.chart+' 号':stepLabel(ph)||ph.label;
  }
  function photoButtons(p){
    const ph=p.photos[pic],more=p.photos.length>3,title=photoTitle(p,ph);
    return `<button class="frame" aria-label="放大${esc(ph.label)}图"><img src="${ph.src}" alt="${esc(p.name+' · '+ph.label)}">${ring(p,ph)}</button>
      <div class="photoBar">
        ${more?`<button data-page="-1" aria-label="上一张图片">${ic('left')}</button><small>${pic+1} / ${p.photos.length}</small><button data-page="1" aria-label="下一张图片">${ic('right')}</button>`:''}
        <span class="photoName" title="${esc(title)}">${esc(title)}</span>
        <span class="frameInfo">${clipTime(p,ph)}</span>
        <button data-enlarge aria-label="查看大图">${ic('expand')}放大</button>
      </div>
      <div class="thumbs ${more?'extended':''}">${p.photos.map((v,i)=>`<button class="thumb" data-photo="${i}" aria-pressed="${i===pic}"><span><img src="${v.src}" alt="" loading="lazy"></span>${esc(v.label)}</button>`).join('')}</div>`
  }
  function refreshBoxes(p){
    if(!p.instance||!$('#boxList'))return;
    const boxes=p.photos.filter(v=>v.box),count=boxes.filter(v=>boxesDone.has(p.id+'-'+v.box)).length;
    if($('#boxList h3')){
      $('#boxList h3 small').textContent=count+' / '+boxes.length;
      for(const b of $$('#boxList [data-box]')){
        const checked=boxesDone.has(p.id+'-'+b.dataset.box);
        if(b.getAttribute('aria-pressed')!==String(checked)){
          b.setAttribute('aria-pressed',String(checked));
          b.innerHTML=ic(checked?'saved':'empty');
        }
      }
      return;
    }
    $('#boxList').innerHTML=`<h3>副本宝箱 <small>${count} / ${boxes.length}</small></h3><p>点名称查看实景。单箱可独立勾选，整段完成后再标记主点。</p>`+
      p.photos.map((v,i)=>{
        if(!v.box&&v.label!=='取钥匙')return '';
        const key=p.id+'-'+v.box,checked=boxesDone.has(key);
        return `<div class="boxStep ${pic===i?'current':''}">
        ${v.box?`<button class="boxCheck" data-box="${v.box}" aria-label="第${v.box}箱已收集" aria-pressed="${checked}">${ic(checked?'saved':'empty')}</button>`:ic('info')}
        <button data-step="${i}"><strong>${v.box?'第'+v.box+'箱':'钥匙'}</strong> ${esc(v.box?v.hint:'调查楼上守卫旁的地面')}<small>${tm(v.t)}</small></button></div>`
      }).join('');
  }
  function revealThumb(){
    const strip=$('.thumbs'),current=strip.querySelector('[aria-pressed="true"]');
    if(!current)return;
    const view=strip.getBoundingClientRect(),box=current.getBoundingClientRect();
    if(box.top<view.top||box.bottom>view.bottom)strip.scrollTop+=box.top-view.top-(view.height-box.height)/2;
    if(box.left<view.left||box.right>view.right)strip.scrollLeft+=box.left-view.left-(view.width-box.width)/2;
  }
  function setPhoto(p,i){
    pic=(i+p.photos.length)%p.photos.length;
    const ph=p.photos[pic],frame=$('.frame'),title=photoTitle(p,ph);
    frame.classList.remove('missing');
    frame.setAttribute('aria-label','放大'+ph.label+'图');
    const image=frame.querySelector('img');
    image.alt=p.name+' · '+ph.label;
    image.src=ph.src;
    frame.querySelector('.frameRing')?.remove();
    frame.insertAdjacentHTML('beforeend',ring(p,ph));
    $('.photoName').title=$('.photoName').textContent=title;
    $('.frameInfo').textContent=clipTime(p,ph);
    const counter=$('.photoBar small');
    if(counter)counter.textContent=(pic+1)+' / '+p.photos.length;
    $('.thumb[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
    $('.thumb[data-photo="'+pic+'"]').setAttribute('aria-pressed','true');
    revealThumb();
    $('#video').href=clipLink(p,ph);
    $('#video').innerHTML=ic('play')+'查看视频　'+clipTime(p,ph);
    if($('[data-entry-photo]'))$('[data-entry-photo]').hidden=pic===entryPhoto(p);
    $('.boxStep.current')?.classList.remove('current');
    $('#boxList [data-step="'+pic+'"]')?.closest('.boxStep').classList.add('current');
  }
  function isComplete(p){return done.has(p.id)}
  function showMark(p){
    $('#mark').setAttribute('aria-pressed',String(isComplete(p)));
    $('#mark').innerHTML=isComplete(p)?ic('saved')+'已收集 · 点击撤销':ic('empty')+'<span>标记为已收集</span><strong>收集</strong>';
    $('#mark').setAttribute('aria-label',isComplete(p)?'已收集，点击撤销':'标记为已收集');
  }
  function renderCard(p){
    const numbered=p.chart!==null&&p.chart!==p.n?'开场图 '+p.chart+' 号，时间栏 '+p.n+' 号。':'';
    const same=p.shared?'底栏 '+p.shared.join('、')+' 号共用一段演示，可分别打勾。':'';
    const note=p.basis==='实机小地图'?'本集无开场编号图，按实机小地图定位。':p.chart===null?'开场图未单独标出，按实机位置补入。':'';
    const relation=showEntry&&p.entry?'入口与目标只标示平面相对位置，请按指引跨层。':'';
    const table=showEntry&&p.p>=39&&p.p<=41?'地表图标示初次下井的位置。已解锁传送点时可直接在地下传送。':'';
    const area=p.plan?A.plans[p.plan].name:(p.series==='流言'?'坊间流言':'');
    const alternate=showTransfer||showEntry;
    const activeMap=p.plan||p.entry?`<button class="jump" data-floor-link>${ic('layers')}${alternate?(p.plan?'回到目标楼层':'回到收集点'):p.entry?'查看地表入口':'查看地表位置'}</button>`:'';
    const src=clipLink(p,p.photos[pic]);
    const withCode=p.code||p.subcode?`<span class="code">${p.subcode?'副本密码':'密码'} <b>${esc(p.code||p.subcode)}</b></span>`:'';
    const desc=esc(p.guide);
    const start=p.transfer&&!alternate?`<button class="jump" data-transfer-link>${ic('locate')}查看传送起点</button>`:
      showEntry&&entryPhoto(p)!==null?`<button class="jump" data-entry-photo ${pic===entryPhoto(p)?'hidden':''}>查看入口实景</button>`:'';
    const terrain=(p.actualHeight?'底图 ':'')+area.replace(p.region,'').replace(' · ',' ');
    const where=p.actualHeight||p.where;
    const mode=showTransfer?'传送起点 · '+A.plans[p.transfer.plan].label:
      showEntry?(p.entry?.label||'地表入口'):'';
    const approach=showEntry&&p.entry?.guide?p.entry.guide:p.access;
    detail.style.setProperty('--tone',p.color);
    detail.innerHTML=`<div class="detailHead">${ic(p.icon)}<b>${esc(p.category)}</b><small>P${pad(p.p)}　#${pad(p.n)}</small>${alternate?'<button data-back-link>'+(p.plan?'回到目标楼层':'回到收集点')+'</button>':''}<button class="iconBtn" id="star" aria-label="收藏此点">${ic('star')}</button><button class="iconBtn" id="closeCard" aria-label="关闭详情">${ic('close')}</button></div>
      <div class="detailBody">
        <span id="tempFlag" hidden>临时显示此点 · 关闭后恢复筛选</span><h1>${esc(p.name)}</h1>
        <div class="crumbs">${ic('point')}${esc(p.region)} ${mode?'<b>'+esc(mode)+'</b>':(area?'<span> / </span>'+esc(terrain):'')+(p.plan&&where==='下水道'?'':'<span> / </span><b>'+esc(where)+'</b>')}</div>
        <div class="gallery">${photoButtons(p)}</div>
        <div class="guideHeader">${ic(p.plan||p.access?'stairs':'locate')}${showEntry?'地表入口':p.plan||p.access?'跨层指引':'获取指引'}${start}</div>
        ${showTransfer?'<p class="legStart">'+ic('locate')+esc(p.transfer.label)+'</p>':''}
        ${approach?'<p class="access">'+esc(approach)+'</p>':''}
        <p class="note">${showEntry&&p.access&&p.access!==approach?esc(p.access):desc}</p>
        <div class="guideActions">${activeMap}${withCode}<a id="video" class="jump" href="${esc(src)}" target="_blank" rel="noopener noreferrer">${ic('play')}查看视频　${clipTime(p,p.photos[pic])}</a></div>
        ${p.instance?'<div id="boxList"></div>':''}
        <div class="evidence">${esc(relation+numbered+same+note+table+(p.check||''))}</div>
      </div>
      <div class="detailFoot"><div class="sequence"><button id="prev" ${p.order===0?'disabled':''} aria-label="上一处">${ic('left')}上一处</button><button class="subtle" id="scope" title="只看这段攻略">P${pad(p.p)} · ${esc(A.chapters[p.p-1].label)}</button><button id="next" ${p.order===A.points.length-1?'disabled':''} aria-label="下一处">下一处${ic('right')}</button></div><div class="collectActions"><button id="mark"></button><button id="markNext" aria-label="收集并前往下一处"><span>收集并前往下一处</span><strong>收集并继续</strong>${ic('right')}</button></div></div>`;
    revealThumb();
    refreshActions()
  }
  detail.onclick=e=>{
    const p=byId.get(selected),b=e.target.closest('button');
    if(!b||!p)return;
    if(b.id==='markNext'){
      if(done.has(p.id))return;
      const saved=writeChanges([[keyOf('found',p.id),'1']]);
      const next=neighbor(p,1,true);
      if(next)choose(next.id);else syncSelection();
      if(!saved)notify('收集仅本次有效，关闭前请导出备份');
      else notify('已收集 P'+pad(p.p)+' · '+p.n+' 号'+(next?'':'，本段已到末尾'));
      return;
    }
    if(b.id==='mark'||b.id==='star'){
      const favorite=b.id==='star',set=favorite?stars:done;
      const saved=togglePoint(p.id,favorite?'star':'found',set);
      const label=favorite?(stars.has(p.id)?'已收藏':'已取消收藏'):(done.has(p.id)?'已标记收集':'已撤销收集');
      syncSelection(favorite);
      if(!saved)notify(label+'仅本次有效，关闭前请导出备份');
      else notify(label+(selected?'':'，此点已隐藏')+(favorite?'':' · '+done.size+' / '+A.points.length));return
    }
    if(b.id==='prev'||b.id==='next'){choose(neighbor(p,b.id==='prev'?-1:1)?.id);return}
    if(b.id==='scope'){showPart(p.p);return}
    if(b.id==='closeCard'){closeCard();return}
    if(b.hasAttribute('data-entry-photo')){setPhoto(p,entryPhoto(p));$('.detailBody').scrollTop=0;return}
    if(b.hasAttribute('data-transfer-link')){toggleTransfer(p);return}
    if(b.hasAttribute('data-floor-link')||b.hasAttribute('data-back-link')){toggleEntry(p);return}
    if(b.hasAttribute('data-photo')){setPhoto(p,Number(b.dataset.photo));return}
    if(b.hasAttribute('data-page')){setPhoto(p,pic+Number(b.dataset.page));return}
    if(b.hasAttribute('data-box')){
      const key=p.id+'-'+b.dataset.box;if(!validBoxes.has(key))return;
      const saved=togglePoint(key,'box',boxesDone);
      syncSelection(true);if(!saved)notify('副本宝箱标记仅本次有效，关闭前请导出备份');return
    }
    if(b.hasAttribute('data-step')){
      setPhoto(p,Number(b.dataset.step));$('.detailBody').scrollTop=0;return
    }
    if(b.classList.contains('frame')||b.hasAttribute('data-enlarge'))openViewer()
  };

  const viewer=$('#viewer'),big=$('#largeImg'),stage=$('#photoStage');
  let mag=1,dx=0,dy=0;
  const fingers=new Map();
  document.addEventListener('error',e=>{
    if(e.target?.tagName!=='IMG')return;
    if(e.target===big){
      $('#locator').hidden=true;$('#imageWarning').hidden=false;return;
    }
    const root=e.target.closest('.thumb,.frame');
    if(root){
      root.classList.add('missing');
      root.querySelector('.frameRing')?.remove();
      e.target.alt='此图未载入，请切换图片';
    }
  },true);
  big.onload=()=>{$('#imageWarning').hidden=true;paintPhoto()};
  function paintPhoto(){
    const p=byId.get(selected);if(!p||!viewer.open)return;
    const W=stage.clientWidth,H=stage.clientHeight;
    const scale=Math.min(W/852,H/480)*mag,w=852*scale,h=480*scale;
    const cap=(n,lim)=>Math.min(Math.max(0,lim),Math.max(-Math.max(0,lim),n));
    dx=cap(dx,(w-W)/2);dy=cap(dy,(h-H)/2);
    const x=(W-w)/2+dx,y=(H-h)/2+dy;
    Object.assign(big.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
    const dot=$('#locator'),ph=p.photos[pic];
    const aim=targetRing(p,ph);
    dot.hidden=!(aim&&big.naturalWidth&&big.complete&&$('#imageWarning').hidden);
    if(!dot.hidden)Object.assign(dot.style,{left:(x+aim[0]*scale)+'px',top:(y+aim[1]*scale)+'px',width:Math.max(26,scale*aim[2])+'px'});
    $('#actual').textContent=mag===1?'适应':Math.round(mag*100)+'%';
    $('#smaller').disabled=mag<=1;$('#larger').disabled=mag>=5;
  }
  function changeZoom(delta,e){
    const was=mag;mag=Math.max(1,Math.min(5,mag*delta));
    if(e){const rect=stage.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
      dx=x-(x-dx)*mag/was;dy=y-(y-dy)*mag/was}
    paintPhoto()
  }
  function openViewer(){
    const p=byId.get(selected),ph=p.photos[pic];
    if(!viewer.open)viewer.showModal();
    $('#imageWarning').hidden=true;fingers.clear();big.src=ph.src;big.alt=p.name+' '+ph.label;
    $('.viewerHead strong').textContent=p.name+' · '+ph.label+(ph.hint?' · '+stepLabel(ph):'');
    $('.viewerFoot span').textContent=(pic+1)+' / '+p.photos.length+'　'+clipTime(p,ph);
    mag=1;dx=0;dy=0;paintPhoto()
  }
  function shiftPic(delta){
    const len=byId.get(selected).photos.length;
    pic=(pic+len+delta)%len;
    setPhoto(byId.get(selected),pic);openViewer()
  }
  $('#picPrev').onclick=()=>shiftPic(-1);$('#picNext').onclick=()=>shiftPic(1);
  $('#larger').onclick=()=>changeZoom(1.35);$('#smaller').onclick=()=>changeZoom(1/1.35);
  $('#actual').onclick=()=>{mag=1;dx=0;dy=0;paintPhoto()};
  stage.onwheel=e=>{e.preventDefault();changeZoom(e.deltaY<0?1.2:1/1.2,e)};
  stage.ondblclick=e=>changeZoom(mag>1?1/mag:2,e);
  // Scale at the pinch midpoint, then carry the picture along with both fingers.
  function gesture(){
    const [a,b]=[...fingers.values()];
    return !b?{x:a[0],y:a[1],d:0}:{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])};
  }
  stage.onpointerdown=e=>{
    if(e.button!==0||fingers.size===2)return;
    stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
  };
  stage.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    const before=gesture();fingers.set(e.pointerId,[e.clientX,e.clientY]);const after=gesture();
    if(before.d>2&&after.d>2)changeZoom(after.d/before.d,{clientX:before.x,clientY:before.y});
    dx+=after.x-before.x;dy+=after.y-before.y;paintPhoto();
  };
  stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>fingers.delete(e.pointerId);
  viewer.onclose=()=>fingers.clear();
  $('#viewerClose').onclick=()=>viewer.close();
  window.addEventListener('resize',paintPhoto);
  const about=$('#about');
  $('#sources').onclick=$('#help').onclick=()=>{closeMenus();about.showModal()};
  $('#aboutClose').onclick=()=>about.close();
  for(const dlg of [viewer,about])dlg.addEventListener('click',e=>{
    if(e.target!==dlg)return;
    const box=dlg.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dlg.close()
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
    if(viewer.open){
      if(e.key==='ArrowRight')shiftPic(1);
      if(e.key==='ArrowLeft')shiftPic(-1);
      return
    }
    if(about.open||e.target===q)return;
    if(e.key==='/'){e.preventDefault();q.focus();q.select()}
    if(e.key==='Escape'){
      if($('.popup:not([hidden])'))closeMenus();
      else if(activeTeleport)dismissPin();
      else if(selected)closeCard();
      else if(slim())compact(true);
    }
  });
  $('#saveWarning').onclick=()=>$('#backup').click();
  $('#backup').onclick=()=>{
    loadSaved();syncSelection(true);
    const partial=!!(saveInfo.damaged||saveInfo.unavailable);
    const data={format:'silver-city-v1',timestamp:new Date().toISOString(),found:[...done],stars:[...stars],boxes:[...boxesDone]};
    if(partial)data.recovery={incomplete:true,damaged:saveInfo.damaged,unavailable:saveInfo.unavailable};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='白银之城-收集进度-'+data.timestamp.slice(0,10)+(partial?'-部分恢复':'')+'.json';
    if(partial)notify('备份仅含可恢复的进度，请保留原始记录');
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);closeMenus();
  };
  $('#restore').onclick=()=>$('#importFile').click();
  $('#importFile').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    let raw;
    try{
      if(f.size>1000000)throw Error();
      raw=JSON.parse(await f.text());
      if(raw.format!=='silver-city-v1'||!Array.isArray(raw.found)||
        (raw.stars!==undefined&&!Array.isArray(raw.stars))||
        (raw.boxes!==undefined&&(!Array.isArray(raw.boxes)||raw.boxes.some(id=>!validBoxes.has(id))))||
        [...raw.found,...(raw.stars||[])].some(id=>!byId.has(id)))throw Error();
    }catch{notify('请选择本地图导出的有效进度文件，原有进度未改变');closeMenus();return}
    loadSaved();
    const n=done.size,count=stars.size,nboxes=boxesDone.size,changes=[];
    for(const [ids,set,kind]of [[raw.found,done,'found'],[raw.stars||[],stars,'star'],[raw.boxes||[],boxesDone,'box']]){
      for(const id of ids)if(!set.has(id)){set.add(id);changes.push([keyOf(kind,id),'1'])}
    }
    const saved=writeChanges(changes);syncSelection();
    notify(saved?'已合并进度，新增 '+(done.size-n)+' 项'+(stars.size>count?'、收藏 '+(stars.size-count)+' 项':'')+(boxesDone.size>nboxes?'、副本箱 '+(boxesDone.size-nboxes)+' 只':''):'合并仅本次有效，关闭前请导出备份');
    if(raw.recovery?.incomplete)notify('已合并可恢复的进度，原备份可能不完整'+(saved?'':' · 仅本次有效'));
    closeMenus()
  };
  let storageFrame;
  window.addEventListener('storage',e=>{
    if(!store.external(e))return;
    cancelAnimationFrame(storageFrame);
    storageFrame=requestAnimationFrame(()=>{
      const previous=saveInfo.conflicts;
      loadSaved();syncSelection(true);
      if(saveInfo.conflicts>previous)notify('此项已在其他标签页更新，保留其最新记录');
    });
  });
  paint();
  const linked=new URLSearchParams(location.search).get('point');
  if(byId.has(linked))choose(linked,'search');
})();
