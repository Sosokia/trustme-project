// Only the public bundle supplies the optional statistics module.
let readership = null
const KEY='trust.press.2026.reader.1', SOUND=KEY+'.settings'
const fresh=()=>({page:'lead',events:[],read:[],brief:false,sent:false,bookmark:[0,0,0,0],steps:{},opened:false,slots:[null,null,null,null],completed:[],index:0,caseNo:0,reveal:false,scroll:0})
let state={...fresh(),page:'start'},preview=false,selected=-1,tray=false,busy=false,skip=null,activeMedia=null,lastHover=0,drag=null,validStore=true
const done=i=>state.completed.includes(i),ready=()=>state.slots.every(i=>i!==null&&done(i))
const item=i=>Number.isInteger(i)&&i>=0&&i<4
let damaged=false
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{damaged=true;return null}}
function write(key,value){try{if(value==null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value))}catch{validStore=false}}
function saved(){
 let s=read(KEY)
 if(s===null)return null
 let a=Array.isArray(s.slots)&&s.slots.filter(x=>x!==null)
 if(!a||s.slots.length!==4||!a.every(item)||a.length!==new Set(a).size||!Array.isArray(s.completed)||s.completed.some(x=>!a.includes(x))||typeof s.reveal!=="boolean"||!item(s.index)||!item(s.caseNo)||s.caseNo>2||!Array.isArray(s.events)||!Array.isArray(s.read)||!Array.isArray(s.bookmark)||!s.steps||!['lead','draft','proof','cover','board','chapter','assembly','model','question','mail','cases','memo','end'].includes(s.page)||s.page==='chapter'&&!a.includes(s.index)||!['lead','board','chapter'].includes(s.page)&&new Set(s.completed).size!==4){damaged=true;return null}
 return {...fresh(),...s,completed:[...new Set(s.completed)],scroll:Math.max(0,Number(s.scroll)||0)}
}
function save(){if(state.page!=='start'&&!preview)write(KEY,state)}
let prefs={master:.8,music:.37,fx:.68,mute:false,alerts:true,reduce:matchMedia("(prefers-reduced-motion: reduce)").matches},stored=read(SOUND)
for(let k of Object.keys(prefs))if(typeof stored?.[k]===typeof prefs[k]&&(k==='mute'||stored[k]>=0&&stored[k]<=1))prefs[k]=stored[k]
let music=new Audio('assets/sound/thread.mp3'),playing=false,effects=new Set(),fade=0,mastered=new WeakMap()
music.loop=true;music.volume=0
function mix(){
 mixRoom()
 const level=prefs.mute?0:prefs.master
 for(let a of effects)a.volume=level*prefs.fx*(a.gain||1)
 let target=level*prefs.music*(['board','assembly','lead','model'].includes(state.page)?(state.page==='assembly'?1.5:1):0)*(activeMedia&&!activeMedia.paused ? .06:1)
 if(target>0&&music.paused&&playing)music.play().catch(()=>{})
 clearInterval(fade)
 let delta=(Math.min(1,target)-music.volume)/28,k=0
 fade=setInterval(()=>{music.volume=Math.min(1,Math.max(0,music.volume+delta));if(++k>=28){clearInterval(fade);music.volume=Math.min(1,target);if(!target)music.pause()}},35)
 for(let m of $$('audio,video')){if(!mastered.has(m))mastered.set(m,m.volume);m.volume=mastered.get(m)*level;m.muted=prefs.mute}
}
function fx(name,gain=1){
 if(prefs.mute||!prefs.master||!prefs.fx)return
 let a=new Audio('assets/sound/'+name+'.mp3');a.gain=gain
 effects.add(a);a.volume=prefs.master*prefs.fx*gain
 a.onended=()=>effects.delete(a);a.play().catch(()=>effects.delete(a))
}
function soundPanel(){
 openBox('Настройки',join(['master','music','fx'].map((k,i)=>`<label class="volume">${['Общая громкость','Музыка','Эффекты'][i]}<input aria-label="${k}" type="range" min="0" max="1" step=".01" data-pref="${k}" value="${prefs[k]}"></label>`))+btn('mute',prefs.mute?'Включить звук':'Выключить звук','cta')+['alerts','reduce'].map((k,i)=>'<label class="opt"><input type="checkbox" data-flag="'+k+'" '+(prefs[k]?'checked':'')+'>'+['Уведомления редактора','Сократить анимацию'][i]+'</label>').join('')+'<p class="meta">M · звук　 F · экран　 I · портфель　 B · доска　 X · перевод　 Esc · закрыть</p>'+(readership?btn('privacy','Статистика посещений','textlink','aria-haspopup="dialog"'):'')+btn('about','О проекте','textlink'),'settings')
}
dialog.addEventListener('input',e=>{let k=e.target.dataset.pref;if(k){prefs[k]=+e.target.value;write(SOUND,prefs);mix()}})
function mute(value=!prefs.mute){prefs.mute=value;write(SOUND,prefs);mix();controls();if(dialog.open&&dialog.classList.contains('settings'))$('[data-a="mute"]',dialog).textContent=prefs.mute?'Включить звук':'Выключить звук'}
document.addEventListener('play',e=>{
 const m=e.target;if(!m.matches('audio,video'))return
 $$('audio,video').forEach(x=>{if(x!==m)x.pause()})
 activeMedia=m;mix()
},true)
document.addEventListener('pause',e=>{if(e.target===activeMedia)mix()},true)
document.addEventListener('volumechange',e=>{let m=e.target;if(!prefs.mute&&prefs.master&&Math.abs(m.volume-(mastered.get(m)??1)*prefs.master)>.001)mastered.set(m,Math.min(1,m.volume/prefs.master))},true)
document.addEventListener('timeupdate',e=>{
 let m=e.target;if(m.tagName!=='AUDIO')return
 let p=m.closest('.player'),sub=E.sound.find(t=>m.src.includes(t.key)).sub
 $('.subs',p).textContent=sub.filter(x=>x[0]<=m.currentTime).at(-1)[1]
 $$('.wave i',p).forEach((el,i)=>el.classList.toggle('heard',i/106<m.currentTime/m.duration))
},true)
document.addEventListener('error',e=>{
 let m=e.target;if(!m.matches?.('video,audio'))return
 m.replaceWith(Object.assign(document.createElement('p'),{textContent:'Запись недоступна. Ниже — содержание и источники.'}));if(activeMedia===m){activeMedia=null;mix()}
},true)
function controls(){
 let p=state.page,boardMode=p==='board'
 let tool=(a,i,t)=>btn(a,icon(i),'icon',`title="${t}" aria-label="${t}"`)
 hud.className='controls '+(boardMode?'bottom':'')+(p==='start'?' home':'')
 hud.innerHTML=(p==='assembly'?'':`<div>${p==='start'?btn('about','О проекте','navbtn imprint-link','aria-haspopup="dialog"'):''}${boardMode||['start','lead'].includes(p)?'':btn('board',icon('back')+label('К доске'),'navbtn','aria-label="К доске"')}${btn('archive',icon('archive')+label('Источники'),'navbtn','aria-label="Источники"')}${!['start','lead'].includes(p)?btn('phone',icon('mail')+label('Редакция'),'navbtn '+(!state.opened?'unread':''),'aria-label="Редакция"'):''}${preview?btn('restore','Вернуться к сохранению','preview'):''}</div>
 <div>${tool('sound',prefs.mute?'mute':'sound','Настройки · M')}${tool('full','full','Полный экран · F')}${boardMode?btn('bag',icon('bag')+'Портфель','satchel '+(tray?'active':''),'aria-label="Портфель"'):''}</div>`)
 if(p==='chapter'&&state.fromDraft)hud.firstElementChild.insertAdjacentHTML('beforeend',btn('finish','Черновик','draftback'))
}
function start(){
 let has=saved()
 return `<section class="start">
 <div class="folderwrap"><div class="innerfolder paper"><small>МАТЕРИАЛЫ РАССЛЕДОВАНИЯ</small><b>ДОВЕРЬСЯ МНЕ</b></div>
 ${btn(has?'resume':'open',`<span class="folder cover">
 <span class="tab">001</span><span class="covertext"><span class="coverline"><span>АРХИВ РАССЛЕДОВАНИЙ</span><b>ДЕЛО № 001</b></span>
 <strong>ДОВЕРЬСЯ МНЕ</strong><span class="under">Материалы журналистского расследования</span></span>
 <span class="barcode"></span><span class="cover-author">${esc(CONFIG.author)}</span><span class="stamp">КОНФИДЕНЦИАЛЬНО</span></span>`,'openfolder',`aria-label="Открыть папку" aria-description="Доверься мне. Автор — ${esc(CONFIG.author)}"`)}</div>
 <div class="prompt">${has?cta('resume','Продолжить расследование')+btn('restart','Начать новое','renew'):btn('open',icon('mouse')+'Открыть дело','openprompt')}${damaged&&!has?'<small>Повреждённое сохранение пропущено</small>':''}</div></section>`
}
const pins=[[485,133,-5],[1100,159,4],[523,510,4],[1084,515,-4]]
function thread(x,y,i,active){return `<path class="${active?'lit':''}" d="M800 354 Q${(x+800)/2} ${(y+354)/2+9} ${x} ${y}"/>`}
function board(){
 let pin='<i class="pin"></i>',s=state.slots
 let side=(a,desc,x,y,w,r,obj,cl='')=>btn(a,pin+obj,'scrap '+cl,`style="left:${x}px;top:${y}px;width:${w}px;--r:${r}deg" aria-label="${desc}" data-tip="${desc}"`)
 return `<section class="desk ${ready()?'solved':''}"><div class="world">
 <div class="scraps">
 ${boardExtras(side)}








 </div>
 <svg class="threads" viewBox="0 0 1600 830">${join(pins.map(([x,y],i)=>thread(x,y,i,s[i]!==null)))}</svg>
 ${btn('final',pin+'<span>?</span>','central paper',ready()?'aria-label="Собрать расследование"':'disabled aria-label="Центральный вопрос"')}
 ${join(pins.map(([x,y,r],j)=>`<div class="station" style="left:${x}px;top:${y}px;--r:${r}deg">
 ${s[j]===null?btn('pin:'+j,pin,'nail','aria-label="Свободный гвоздик"'):btn('chapter:'+s[j],prop(s[j])+pin,'evidence','aria-label="'+C[s[j]].object+'"')}
 ${done(s[j])?btn('note:'+s[j],C[s[j]].note,'note paper'):''}</div>`))}
 </div></section><div id="tray"></div>`
}
function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/(innerHeight>innerWidth?1020:1600),(innerHeight-Math.max(58,innerHeight*.082))/(innerHeight>innerWidth?1380:830)))}
window.addEventListener('resize',resize);resize()
function bag(flag=!tray){
 if(state.page!=='board'||busy)return
 dismiss();tray=flag;selected=-1;controls()
 let box=$('#tray')
 if(!tray){box.className='';fx('shut');return}
 fx('bag');box.className='show';signal('bag')
 box.innerHTML=join(C.map((c,i)=>state.slots.includes(i)?'':btn('pick:'+i,prop(i),'pick','aria-label="'+c.object+'"')))||'<small>Все материалы на доске</small>'
}
function attach(j,i=selected){
 if(!item(i)||!item(j)||state.slots.includes(i)||state.slots[j]!==null||state.page!=='board')return false
 state.slots[j]=i;fx('pin');render();signal('pin')
 $$('.station')[j].classList.add('placed');return true
}
function choose(i){dismiss();selected=selected===i?-1:i;$$('.pick').forEach(b=>b.classList.toggle('chosen',b.dataset.a==='pick:'+selected))}
const pointer=(e,el)=>Object.assign(el.style,{left:e.clientX+'px',top:e.clientY+'px'})
stage.addEventListener('pointerdown',e=>{
 let b=e.target.closest('.pick')
 if(!tray||!b||e.button!==0||drag||busy)return
 let i=+b.dataset.a.split(':')[1];fx(['lift','press','click','file'][i],.6)
 drag={i,b,x:e.clientX,y:e.clientY,id:e.pointerId}
 b.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
  let g=drag.ghost=document.createElement('div');g.className='ghost';g.innerHTML=prop(drag.i);document.body.append(g);drag.b.style.opacity=.15
 }
 if(drag.ghost)pointer(e,drag.ghost)
})
function release(e){
 if(!drag||e&&drag.id!==e.pointerId)return
 let {i,b,ghost:g}=drag;drag=null
 if(!g)return
 b.style.opacity=''
 let j=e?.type==='pointerup'?pins.findIndex((p,j)=>{
 let r=$$('.station')[j].getBoundingClientRect();return Math.hypot(r.left-e.clientX,r.top-e.clientY)<Math.max(39,innerWidth*.038)
 }):-1
 if(attach(j,i))g.remove()
 else{let r=b.getBoundingClientRect();g.animate([{left:r.left+r.width/2+'px',top:r.top+r.height/2+'px',opacity:.1}],{duration:285,fill:'forwards'}).finished.then(()=>g.remove())}
 blockClick=true;setTimeout(()=>blockClick=false,50)
}
let blockClick=false
for(let ev of ['pointerup','pointercancel'])document.addEventListener(ev,release)
window.addEventListener('blur',()=>release())
function render(){
 release();tray=false;selected=-1
 closeBox(true);$$('video,audio',stage).forEach(m=>m.pause());activeMedia=null
 stage.className='page-'+state.page;stage.innerHTML=scene()
 controls();save();mix();onScene()
 stage.scrollTop=state.page==='chapter'?state.scroll:0
 if(state.page==='assembly')assemble()
 if(state.page==='draft'&&state.draftY)$('.scene').scrollTop=state.draftY
}
function go(page,more={}){
 Object.assign(state,{page,reveal:false,scroll:0},more)
 render()
 if(page==='chapter')readership?.goal('chapter_'+(state.index+1)+'_open')
 if(page==='proof')readership?.goal('conclusion_open')
 if(page==='end')readership?.goal('investigation_finish')
}
function finish(){
 let i=state.index,first=!done(i)
 if(first){
  state.completed.push(i)
  readership?.goal('chapter_'+(i+1)+'_done')
  if(ready())readership?.goal('all_chapters_done')
 }
 if(first&&i===0)signal('react0',false);if(first&&i===3)signal('exit3',false);state.bookmark[i]=0;fx('back');go('board');if(first)signal(['','first','second','','all'][state.completed.length])
 if(first){$('[data-a="note:'+i+'"]').classList.add('written');if(ready())setTimeout(()=>fx('unlock'),450)}
}
function transition(ms,fn){
 busy=true;let id=setTimeout(end,prefs.reduce?1:ms);overlay.insertAdjacentHTML('beforeend',btn('skip','Пропустить','skip'))
 function end(){clearTimeout(id);skip=null;busy=false;overlay.replaceChildren();fn()}
 skip=end
}
function launch(resume=false){
 let next=resume?saved():fresh();if(!next){damaged=true;return render()}
 preview=false;playing=true;fx('open')
 if(!resume)readership?.goal('investigation_start')
 if(state.page==='start'&&$('.folderwrap')){
 state=next;mix();$('.start').classList.add('opening')
 transition(1600,render)
 }else{state=next;render()}
}
function investigate(i){
 if(!state.slots.includes(i))return
 fx(['shutter','press','click','file'][i])
 let el=$('[data-a="chapter:'+i+'"] .prop'),r=el.getBoundingClientRect()
 overlay.innerHTML=`<div class="fly fly${i}" style="top:${r.top+r.height/2}px;left:${r.left+r.width/2}px;width:${r.width}px">${prop(i)}</div>`
 transition(800,()=>go('chapter',{index:i,scroll:state.bookmark[i]||0}))
}
function assemble(){
 let world=$('.world'),desk=$('.desk'),rect=world.getBoundingClientRect(),scale=rect.width/1600
 let model=document.createElement('div');model.className='scene model incoming';model.innerHTML=analysisMap();stage.append(model)
 const lines=$$('.threads path'),pinsBySlot=$$('.station'),nodes=$$('.node')
 let targets=state.slots.map((i,j)=>{
 let r=$('.prop',nodes[i]).getBoundingClientRect()
 return [(r.left+r.width/2-rect.x)/scale,(r.top-rect.y)/scale,r.width/scale/228,nodes[i]]
 })
 let begin=performance.now(),frame
 let smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
 function tick(t){
 let time=(t-begin)/1000
 for(let j=0;j<4;j++){
 let [x,y]=pins[j],[u,v,k]=targets[j],p=smooth((time-1.6-.42*j)/4.3)
 let a=x+(u-x)*p,b=y+(v-y)*p
 let bend=(j%2?1:-1)*Math.sin(Math.PI*p)*80
 let el=pinsBySlot[j];el.style.transform=`translate(${a-x+bend}px,${b-y}px) scale(${1+(k-1)*p})`
 el.style.setProperty('--r',pins[j][2]*(1-p)+'deg')
 let note=$('.note',el);note.style.transform='translate('+p*245+'px,'+(-150*p)+'px) rotate('+p*3+'deg)'
 lines[j].setAttribute('d',`M800 ${354+p*30} Q${(800+a)/2+bend} ${(354+b)/2+12+p*12} ${a+bend} ${b}`)
 el.style.opacity=1-smooth((time-7-.36*j)/1.4)
 targets[j][3].style.opacity=smooth((time-6.7-.36*j)/1.4)
 }
 if(time>8.6&&music.volume>0)music.volume=Math.min(music.volume,Math.max(0,(11.5-time)/2.9*prefs.master*prefs.music*1.5))
 frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 transition(11900,()=>{cancelAnimationFrame(frame);music.volume=0;go('model')})
}
function panel(){
 let links=[['restart','Начать заново'],['test:board','Главная доска'],['restore','Восстановить прогресс'],['skip','Пропустить анимацию'],...C.map((c,i)=>['test:chapter:'+i,c.title]),['test:assembly','Запустить финал'],['test:model','Схема'],['test:cases','Интерактив'],['test:memo','Памятка'],['test:end','Последний экран'],['silence','Отключить звук'],['reset','Сбросить сохранение']]
 openBox('Просмотр без сохранения',`<p>Переходы открывают копию. «Восстановить прогресс» вернёт основное дело.</p>${validStore?'':'<p>Браузер блокирует сохранение на диске.</p>'}<div class="tools">${join(links.map(([a,t])=>btn(a,t)))}</div>`,'panel')
}
function service(p,i){
 if(skip)skip()
 preview=true;playing=true;state=structuredClone(saved()||fresh())
 if(p==='chapter'&&!state.slots.includes(i))state.slots[state.slots.indexOf(null)]=i
 if(!['board','chapter'].includes(p)){
 let left=C.map((_,j)=>j).filter(j=>!state.slots.includes(j))
 state.slots=state.slots.map(j=>j??left.shift());state.completed=[0,1,2,3]
 }
 go(p,{index:i||0,caseNo:0})
}
function restore(){if(skip)skip();preview=false;state=saved()||{...fresh(),page:'start'};playing=true;render()}
function full(){if(!document.documentElement.requestFullscreen)return openBox('Полный экран','Используйте полноэкранный режим браузера, если он доступен.');(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>openBox('Полный экран','Используйте клавишу F11 в окне браузера.'))}
function action(a,n,v){
 let i=Number(n)
 if(busy&&!dialog.open&&a!=='skip')return
 if(a==='finish'&&state.fromDraft){state.fromDraft=false;go('draft');return}
 switch(a){
 case 'open':case 'resume':return launch(a==='resume')
 case 'pin':if(selected===-1){if(!tray)bag();return hint('Выберите предмет в портфеле, затем свободный гвоздик.')}return attach(i)
 case 'bag':return bag()
 case 'pick':return choose(i)
 case 'chapter':return investigate(i)
 case 'finish':return finish()
 case 'board':state.fromDraft=false;fx('back');return go('board')
 case 'archive':return library()
 case 'sound':return soundPanel()
 case 'privacy':return readership?.details()
 case 'mute':return mute()
 case 'silence':mute(true);return closeBox(true)
 case 'full':return full()
 case 'close':return closeBox()
 case 'source':return showResource(n)
 case 'photo':case 'housing':return viewer(a,i)
 case 'doc':return leaf(i)

 case 'film':return openBox('Редакционный монтаж',film(),'library',mix)
 case 'map':return openBox('География дел',geography(),'mapbox')
 case 'zoom':return magnify(i)
 case 'barrier':{
 let chart=$$('.chart')[i];if(!chart)return
 $$('button',chart).forEach((b,j)=>b.classList.toggle('on',j===+v))
 $('p',chart).textContent=E.barriers[i][1][v][1];return}
 case 'note':return openBox('Заметка　/　'+C[i].object,'<h2>'+C[i].title+'</h2><p>'+C[i].note+'</p>'+refs([...new Set(C[i].cards.flatMap(c=>c.sources))]))
 case 'final':if(ready())go('assembly');return
 case 'question':case 'end':rustle();return go(a)
 case 'reveal':fx('letter');if(state.page==='question')return go('proof');state.reveal=true;return render()
 case 'mail':fx('letter');return go(a)
 case 'cases':return go(a,{caseNo:0})
 case 'nextcase':return state.caseNo<2?go('cases',{caseNo:state.caseNo+1}):go('memo')
 case 'restore':return restore()
 case 'test':return service(n,+v)
 case 'skip':closeBox(true);return skip?.()
 case 'reset':case 'restart':return openBox('Дело № 001','<p>Удалить сохранённый прогресс'+(a==='reset'?' и настройки звука?':' и открыть новое дело?')+'</p>'+cta('confirm:'+a,'Да, продолжить')+btn('close','Отмена','renew'))
 case 'confirm':
 if(skip)skip();preview=false;write(KEY,null);damaged=false;closeBox(true)
 if(n==='reset'){state={...fresh(),page:'start'};write(SOUND,null);location.reload()}else launch()
 default:return dispatchPress(a,n,v)
 }
}
document.addEventListener('click',e=>{
 if(blockClick)return
 let b=e.target.closest('[data-a]')
 if(b){if(!b.closest('.notice'))dismiss();action(...b.dataset.a.split(':'))}
 else if(tray&&!dialog.open&&!e.target.closest('#tray')&&!busy)bag(false)
})
document.addEventListener('pointerover',e=>{
 let t=e.target.closest('button,summary')
 if(!t||t.contains(e.relatedTarget)||drag||busy)return
 if(t.dataset.a?.startsWith('barrier'))action(...t.dataset.a.split(':'))
 if(performance.now()-lastHover>210){fx('hover',.46);lastHover=performance.now()}
})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey&&e.shiftKey&&e.code==='KeyP')||e.code==='F8'){e.preventDefault();if(!e.repeat){if(dialog.classList.contains('panel')&&dialog.open)closeBox();else panel()}return}
 if(e.key==='Escape'){e.preventDefault();if(dialog.open)closeBox();else if(tray){release();bag(false)}return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable="true"]'))return
 let code=e.code
 if(code==='KeyX'&&dialog.open&&$('.flip',dialog)&&!busy){e.preventDefault();if(!e.repeat)flipTranslation();return}
 if(!['KeyB','KeyM','KeyI','KeyF','Space'].includes(code)||busy)return
 if(code==='Space'&&(e.target.closest('button,a,summary')||!$('audio,video')))return
 e.preventDefault();if(e.repeat)return
 if(code==='KeyF')return full()
 if(code==='KeyM')return mute()
 if(dialog.open&&code!=='Space')return
 if(code==='KeyB'&&!['start','lead'].includes(state.page))action('board')
 if(code==='KeyI')bag()
 if(code==='Space'){
 let list=$$('audio,video',dialog.open?dialog:stage),m=list.includes(activeMedia)?activeMedia:list[0]
 if(m)m.paused?m.play().catch(()=>{}):m.pause()
 }
})
let scrollTimer
stage.onscroll=()=>{if(state.page==='chapter'){state.bookmark[state.index]=state.scroll=stage.scrollTop;clearTimeout(scrollTimer);scrollTimer=setTimeout(save,200)}}
window.addEventListener('pagehide',save)
setMotion();render()

// The public build appends this module to main.js. No counter on disk or on preview hosts.
;(() => {
  'use strict'
  if (location.origin !== 'https://trustme-project.com' || window.top !== window) return

  const id = 115223977
  const key = KEY + '.metrika.' + id + '.v1'
  const tagURL = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
  const disabled = 'disableYaCounter' + id
  const goals = new Set(['investigation_start', 'all_chapters_done', 'conclusion_open', 'investigation_finish'])
  for (let i=1; i<=4; i++) {
    goals.add('chapter_' + i + '_open')
    goals.add('chapter_' + i + '_done')
  }

  function storedChoice() {
    try { return localStorage.getItem(key) } catch { return null }
  }
  let choice = storedChoice()
  let started = false
  let failed = false
  let prompt
  let observer

  function startTag() {
    if (choice !== 'yes' || started || failed) return
    try {
      window[disabled] = false
      const ym = window.ym = window.ym || function () {
        if (choice === 'yes') (ym.a = ym.a || []).push(arguments)
      }
      ym.l = Date.now()
      let origin = ''
      try { origin = new URL(document.referrer).origin } catch {}
      const script = document.createElement('script')
      script.async = true
      script.referrerPolicy = 'origin'
      script.src = tagURL
      script.onerror = () => { failed = true }
      started = true
      ym(id, 'init', {
        url: location.origin + location.pathname, referrer: origin,
        ssr: true, accurateTrackBounce: true, disableYtm: true,
        webvisor: false, clickmap: false, ecommerce: false,
        trackLinks: false, trackHash: false
      })
      document.head.append(script)
    } catch { failed = true }
  }

  function goal(name) {
    // No queue of activity from before consent, no reader answers or saved state.
    if (!started || choice !== 'yes' || failed || preview || !goals.has(name)) return
    try { window.ym(id, 'reachGoal', name) } catch { failed = true }
  }

  function hidePrompt() {
    observer?.disconnect()
    prompt?.remove()
    document.documentElement.style.removeProperty('--privacy-height')
    document.documentElement.classList.remove('privacy-pending')
  }

  function setChoice(value, persist = true) {
    const revoke = started && value !== 'yes'
    choice = value
    hidePrompt()
    if (persist) {
      try { localStorage.setItem(key, value) } catch {}
      if (dialog.open && dialog.classList.contains('reader-privacy')) closeBox(true)
    }
    if (choice === 'yes') return startTag()
    window[disabled] = true
    if (revoke) {
      // Remove the running tag, including any listeners it registered.
      if (Array.isArray(window.ym?.a)) window.ym.a.length = 0
      save()
      location.reload()
    }
  }

  function buttons() {
    return '<div class="privacy-actions">' +
      '<button type="button" data-choice="no">Отказаться</button>' +
      '<button type="button" data-choice="yes">Разрешить</button></div>'
  }
  function bindButtons(root) {
    for (const b of $$('[data-choice]', root)) {
      b.addEventListener('click', e => {
        e.stopPropagation()
        setChoice(b.dataset.choice)
      })
    }
  }

  function details() {
    const enabled = choice === 'yes'
    openBox('Статистика посещений', `
      <h2>Как читают «Доверься мне»</h2>
      <p>Ульяна Фомина использует Яндекс Метрику, чтобы узнать, сколько человек открывают главы и доходят до финала. Участие добровольное. Всё расследование доступно при любом выборе.</p>
      <p>Если вы разрешите сбор статистики, Яндекс получит сведения о визите, источнике перехода, устройстве, браузере и IP-адресе. Для подсчёта посещений сервис может сохранять файлы cookie и идентификаторы в браузере.</p>
      <p>Сайт сообщает о начале расследования, открытии глав, закреплении выводов, раскрытии заключения и переходе к финалу. Вебвизор отключён. Тексты ответов и сохранения игры в события не входят.</p>
      <p>Выбор хранится в этом браузере отдельно от прогресса. Изменить его можно через значок звука в меню «Статистика посещений». При отключении страница обновится. Уже отправленные сведения останутся у Яндекса.</p>
      <p><a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика конфиденциальности Яндекса</a></p>
      <p class="privacy-status">${enabled ? 'Вы разрешили сбор статистики.' : 'Сбор статистики выключен.'}</p>
      ${buttons()}`, 'reader-privacy', () => bindButtons(dialog))
  }

  // Styles are bundled with the tag so a single file can replace the existing release.
  const style = document.createElement('style')
  style.textContent = "/* A short, optional invitation below the closed folder. */\n#reader-choice {\n  display:none; position:fixed; z-index:28; inset:auto 0 0;\n  padding:12px max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));\n  border-top:1px solid #aa926963; background:#1b201ffe; color:#e7dfd1;\n  font:15px/1.48 G,Arial,sans-serif; overflow:auto; max-height:43vh;\n}\n.page-start ~ #reader-choice {display:block}\n.privacy-inner,.privacy-actions {display:flex; align-items:center; justify-content:center; gap:12px}\n.privacy-inner {margin:auto; max-width:1100px; gap:30px}\n.privacy-more {color:#edd3a8; font:inherit; border-bottom:1px solid #c5a475; margin-left:3px}\n.privacy-actions {flex:none; font:15px/1.4 G,Arial,sans-serif}\n.privacy-actions button {color:#f2e8d7; background:#2b302e; border:1px solid #b9a98c; min-height:44px; padding:.6em 1.15em; border-radius:3px}\n.privacy-actions button:hover,.privacy-actions button:focus-visible {background:#494339; color:#fff}\n.privacy-pending .page-start .start {bottom:var(--privacy-height,72px); top:calc(var(--nav) * .5)}\n.privacy-pending .start:not(.opening) .folderwrap {width:min(65vw,calc((100vh - var(--privacy-height,72px) - var(--nav) - 85px)*1.25))}\n.privacy-pending .prompt {bottom:3.4%; gap:.6em}\n.reader-privacy .inside {font:clamp(16px,1.08vw,19px)/1.52 G,Arial,sans-serif}\n.reader-privacy .inside p {margin:.8em 0}\n.reader-privacy .privacy-actions {justify-content:start; margin:.8em 0}\n.reader-privacy .inside .privacy-status {color:#edce9b}\n@media (max-width:740px) {\n  #reader-choice {font-size:14px}\n  .privacy-inner {flex-direction:column; gap:10px; max-width:32em}\n  .privacy-actions {gap:9px; width:100%}\n  .privacy-actions button {padding:.58em .4em; flex:1}\n  .privacy-pending .start:not(.opening) .folderwrap {width:min(95vw,calc((100vh - var(--privacy-height,130px) - var(--nav) - 110px)*1.18))}\n  .privacy-pending .prompt {bottom:6%}\n}\n@media (max-height:490px) {\n  #reader-choice {font-size:13px; padding-top:7px; padding-bottom:7px}\n  .privacy-inner {flex-direction:row; max-width:none; gap:12px}\n  .privacy-actions {font-size:14px; width:auto}\n  .privacy-actions button {flex:none; padding:.42em .6em}\n  .privacy-pending .prompt {flex-direction:row; bottom:2%}\n  .privacy-pending .prompt button {font-size:14px; padding:.42em}\n  .privacy-pending .start:not(.opening) .folderwrap {width:min(64vw,max(125px,calc((100vh - var(--privacy-height,75px) - var(--nav) - 49px)*1.2)))}\n}\n"
  document.head.append(style)
  readership = {goal, details}
  if (choice === 'yes') startTag()
  else if (choice !== 'no') {
    prompt = document.createElement('aside')
    prompt.id = 'reader-choice'
    prompt.setAttribute('aria-label', 'Статистика посещений')
    prompt.innerHTML = `<div class="privacy-inner">
      <div>Разрешить Яндекс Метрике использовать cookie, чтобы узнать, как читают главы?
        <button type="button" class="privacy-more" aria-haspopup="dialog">Подробнее</button></div>
      ${buttons()}</div>`
    bindButtons(prompt)
    $('.privacy-more',prompt).addEventListener('click',details)
    document.body.append(prompt)
    document.documentElement.classList.add('privacy-pending')
    function measure() {
      if (prompt.isConnected && prompt.offsetHeight) {
        document.documentElement.style.setProperty('--privacy-height', prompt.offsetHeight + 'px')
      }
    }
    measure()
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(measure)
      observer.observe(prompt)
    }
  }
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return
    if (e.storageArea !== localStorage) return
    const next = storedChoice()
    if (next !== choice) setChoice(next, false)
  })
})()
