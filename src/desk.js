const P=PRESS,F=P.final,sid=n=>'S'+String(n).padStart(2,'0'),safeImage=n=>S[sid(n)]?.image
const label=s=>'<span>'+s+'</span>', buttonByAction=(a,r=document)=>$$('[data-a]',r).find(b=>b.dataset.a===a)
const links=(...ids)=>refs(ids.map(sid)), source=(n,t='У источника')=>anchor(sid(n),t)
const openLeaf=(n,t='Читать фрагмент')=>btn('doc:'+n,t+'　↗','chip')
const paras=(...ids)=>ids.map(i=>'<p>'+F[i]+'</p>').join('')
const framed=(n,t='')=>`<span class="print"><img src="${safeImage(n)}" alt="${esc(S[sid(n)].desc)}">${t?'<em>'+t+'</em>':''}</span>`
const imageCard=(n,t)=>btn('image:'+n,framed(n,t),'still')
const language=n=>[35,52,53,58,94,95].includes(n)?'ja':n===124?'zh':'en'
E.times=P.times.map(a=>a.flatMap(([d,t])=>[d,t]))
E.barriers=P.barriers
let audioCtx,noticeTimer
function chime(notes=[523,784],time=.18,level=.095){
 if(prefs.mute||!prefs.master||!prefs.fx||!window.AudioContext)return
 try{
 const c=audioCtx??=new AudioContext();if(c.state==='suspended')c.resume()
 notes.forEach((f,i)=>{
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*time*.49
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.997,t+time)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(level*prefs.master*prefs.fx,t+.008);g.gain.exponentialRampToValueAtTime(.00001,t+time*1.6)
 o.connect(g).connect(c.destination);o.start(t);o.stop(t+time*1.7)
 })
 }catch{}
}
function setMotion(){document.documentElement.classList.toggle('reduce',prefs.reduce)}
dialog.addEventListener('change',e=>{const k=e.target.dataset.flag;if(k){prefs[k]=e.target.checked;write(SOUND,prefs);setMotion();if(!prefs.alerts)dismiss()}})
function dismiss(){clearTimeout(noticeTimer);$('.notice')?.remove()}
function hint(t,editor=false){
 dismiss()
 const box=document.createElement('aside');box.className='notice'+(state.page==='chapter'?' onread':'');box.setAttribute('role','status')
 box.innerHTML=btn(editor?'phone':'dismiss',(editor?'<b>Редакция</b>':'')+t)+btn('dismiss',icon('close'),'icon','aria-label="Скрыть уведомление"')
 document.body.append(box)
 noticeTimer=setTimeout(dismiss,editor?8200:4250)
}
function signal(key,show=true){
 if(!key||state.events.includes(key))return
 state.events.push(key);save()
 if(prefs.alerts&&show&&!dialog.open){hint(P.messages[key],true);chime([740,1110,1480],.145,.079)}
}
function onScene(){
 dismiss();stage.focus({preventScroll:true})
 if(state.page==='board'&&!state.events.includes('hello'))signal('hello')
 else if(state.page==='chapter'){signal('enter'+state.index);initReading()}
 if(state.page==='cases'&&state.reveal)$('.assessment')?.scrollIntoView({block:'nearest'})
 if(!validStore)hint('Хранилище браузера недоступно. Прогресс останется только до закрытия страницы.')
}
function boardExtras(side){
 return [
 side('image:124','Август 1977 · защита жильцов',30,42,283,-8,framed(124,'International Hotel')),
 side('doc:39','Заголовок New West · перевод',57,319,226,6,`<span class="paper clipping"><small>ПРЕССА　/　1977</small><b>Inside Peoples Temple</b><span>NEW WEST　·　01.08</span><i class="rules"></i><span>Из архива прессы</span></span>`),
 side('image:126','Суд в Финиксе · общий вид',44,584,263,-6,framed(126,'Аризона, 2024')),
 side('doc:83','Заявление Деборы · запись на полях',686,24,229,4,'<span class="paper scribble">15 июня 1978<br>Кто знал?</span>','taped'),
 side('doc:35','Япония · фрагмент решения',1276,50,268,7,'<span class="paper cropdoc">ЯПОНИЯ　/　2017<img src="assets/leaves/35.png" alt="Первые две строки решения"><i class="rules"></i></span>'),
 side('image:128','Публичное признание Джонса',1246,252,297,-6,framed(128,'Награждение · 1977')),
 side('map','Карта и четыре хронологии',1291,507,251,7,'<span class="paper atlas">'+mapArt()+'<em>География дел</em></span>'),
 side('annotation','Записка о проверке сообщения',1240,682,290,-4,'<span class="paper scribble">Сверить версию<br>с отчётом полиции</span>','taped')
 ].join('')
}
function renderText(row,dossier=false){
 let replace=s=>s.replace(/\[([^\]]+)\]/g,(raw,q)=>{
 let nums=[]
 if(dossier){
 for(let group of q.split(/,\s*/)){let [a,b=a]=group.split(/[–-]/).map(Number);for(let n=a;n<=b;n++)nums.push(P.drefs[n-1])}
 }else{
 nums=(q.match(/S\d+/g)||[]).map(k=>+k.slice(1))
 for(const m of q.replace(/S\d+/g,'').matchAll(/\b([A-Y])(?:–([A-Y]))?\b/g)){
 for(let n=m[1].charCodeAt(0);n<=(m[2]||m[1]).charCodeAt(0);n++)nums.push(...P.citations[n-65])
 }
 for(let [a,b] of [[7,86],[16,71],[51,103]])if(nums.includes(a))nums.push(b)
 }
 return [...new Set(nums)].filter(n=>S[sid(n)]).map(n=>btn('source:'+sid(n),sid(n),'cite','title="'+esc(S[sid(n)].title)+'"')).join('')||raw
 })
 return replace(esc(row)).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/^- /,'• ')
}
function phone(accept=false){
 dismiss();state.opened=true;save();controls();if(!accept)chime([321,642],.085)
 const bubble=(s,i=0)=>`<p style="--delay:${accept?i*.52:0}s">${s}</p>`
 const attachment=state.sent?`<h4>${F[85]}</h4>${[89,91,93,95].map((k,i)=>bubble(F[k],i+1)).join('')}<div class="approval" style="--delay:${accept?2.7:0}s">
 <small>Редакционная карточка<br>Редакция от 17.12.2026</small><h3>Доверься мне</h3><b>Принято к публикации</b>
 ${btn('article','Открыть статью','chip')}</div>${btn('mail',icon('mail')+' Входящая корреспонденция','inbox')}`:''
 openBox('Редакция',`<div class="contact"><span>Р</span><div>Редактор<small>Сюжетная переписка</small></div></div>
 ${bubble(P.messages.intro)}
 <div class="attachments">${P.names.map((s,i)=>btn('bundle:'+i,`<i>▤</i>${s} ${state.read.includes(i)?'✓':''}`)).join('')}</div>${statusNote}
 ${state.brief?'':btn('brief','Пропустить брифинг','chip')}
 ${state.events.filter(k=>k!=='hello'&&k!=='again').map(k=>bubble(P.messages[k])).join('')}
 ${state.brief&&state.page==='board'?btn('close','К доске','chip'):''}
 ${attachment}${state.events.includes('again')?bubble(P.messages.again):''}`,'phone',()=>{
 let el=$('.inside',dialog);if(accept||state.sent||state.brief)el.scrollTop=el.scrollHeight
 })
}
function briefing(skip){
 if(!state.brief){
 state.brief=true;[skip?'skip':'brief61','brief63','brief65','brief67'].forEach(k=>signal(k,false))
 }
 closeBox(true);phone()
}
function bundle(i,j=0){
 const [title,subtitle,...all]=P.dossiers[i],pages=Math.ceil((all.length-3)/4),n=[22,35,91,60][i]
 const body=all.slice(3+j*4,7+j*4)
 fx(j?'letter':'file',.72);rustle();chime([401,267],.055,.052)
 openBox('Архив редакции　/　Досье 0'+(i+1),`<section class="spread">
 <aside><div class="tabs">${P.names.map((s,k)=>btn('bundle:'+k,s.slice(0,2),i===k?'on':'','title="'+s+'"')).join('')}</div>
 <div class="clipped">${imageCard(120+i,['Сан-Франциско · 1978','Токио · 2011','Юта и Аризона · 2013','Калифорния · 1967'][i])}</div>
 <small>${S[sid(120+i)].desc} · ${S[sid(120+i)].author}${photoLicense(S[sid(120+i)])}</small>
 ${openLeaf(n,['Заявление Лейтон','Судебное решение','Сообщение прокуратуры','Надпись на фотографии'][i])}</aside>
 <article class="paper leafpaper"><small>${title.slice(2)}</small><h2>${subtitle.slice(3)}</h2>${i===1?statusNote:''}
 <div class="facts">${all.slice(0,3).map(x=>renderText(x,true)).join('<br>')}</div>
 ${body.map(s=>'<p>'+renderText(s,true)+'</p>').join('')}
 ${i===2&&j===pages-1?links(47,91,92,93):''}
 <div class="pager">${j?btn('bundle:'+i+':'+(j-1),'← Назад','chip'):''}<small>Лист ${j+1} / ${pages}</small>${j+1<pages?btn('bundle:'+i+':'+(j+1),'Далее →','chip'):btn('read:'+i,'Прочитано ✓','chip')}</div></article></section>`,'binder',()=>{},dialog.open&&dialog.matches('.binder'))
}

let padHold=false,padLoop=0
function padPoll(){
 cancelAnimationFrame(padLoop)
 if(!dialog.open||!$('.flip',dialog))return
 try{
 const pads=Array.from(navigator.getGamepads?.()||[]).filter(p=>p?.mapping==='standard')
 const down=pads.some(p=>p.buttons[0]?.pressed)
 $('.pad',dialog).hidden=!pads.length
 if(down&&!padHold&&!document.activeElement?.matches('input,textarea,select,[contenteditable]'))flipTranslation()
 padHold=down
 }catch{}
 padLoop=requestAnimationFrame(padPoll)
}
function leaf(n,j=0){
 const rows=LEAVES[n],s=S[sid(n)],ctx={k:j,ru:false,size:1}
 if(!rows)return showResource(sid(n))
 fx('letter',.52)
 openBox(sid(n)+'　/　'+s.author,`<div class="docbar">${btn('translate','[X] Перевод','flip chip','aria-pressed="false"')}<span hidden class="pad">Ⓐ / ✕</span>
 ${btn('scale:-1','−','chip','aria-label="Уменьшить"')}${btn('scale:0','100%','chip')}${btn('scale:1','+','chip','aria-label="Увеличить"')}</div>
 <div class="sheetwindow"><section class="paper sample"></section></div>
 <div class="pager">${btn('turn:-1','←','chip','aria-label="Предыдущий фрагмент"')}<small></small>${btn('turn:1','→','chip','aria-label="Следующий фрагмент"')}</div>
 <p class="meta">${s.desc}</p>${sourceNote(s)}<small>Редакционный перевод выбранного фрагмента · без заверения. В полном источнике возможны тяжёлые подробности.</small>${source(n,'Исходный материал')}`,'leaf',()=>{
 modal.leaf={ctx,rows,n};paintLeaf();padPoll()
 })
}
function paintLeaf(){
 const {ctx,rows,n}=modal.leaf,[part,en,ru,img]=rows[ctx.k],root=$('.sample',dialog),toggle=$('.flip',dialog)
 toggle.textContent=ctx.ru?'[X] Оригинал':'[X] Перевод';toggle.setAttribute('aria-pressed',ctx.ru)
 root.style.width=ctx.size*100+'%';root.style.fontSize=ctx.size+'em'
 root.innerHTML=`<small>${part}</small>${img?'<img src="assets/leaves/'+img+'.png" alt="Фрагмент страницы, текст приведён ниже">':''}<div aria-live="polite" class="transcript"><small>${ctx.ru?'Редакционный перевод':img?'Текст фрагмента':'Оригинал · расшифровка'}</small><p lang="${ctx.ru?'ru':language(n)}">${esc(ctx.ru?ru:en)}</p></div>`
 $('.pager small',dialog).textContent='Фрагмент '+(ctx.k+1)+' / '+rows.length
 buttonByAction('turn:-1',dialog).disabled=ctx.k===0;buttonByAction('turn:1',dialog).disabled=ctx.k===rows.length-1
 buttonByAction('scale:0',dialog).textContent=Math.round(ctx.size*100)+'%'
}
function flipTranslation(){
 if(modal?.caption){let o=modal.caption;o.ru=!o.ru;chime([550,825],.102);drawInscription();return}
 if(!dialog.open||!modal?.leaf)return
 let o=modal.leaf.ctx;o.ru=!o.ru;chime(o.ru?[550,825]:[825,550],.102)
 let el=$('.inside',dialog),y=el.scrollTop;paintLeaf();el.scrollTop=y
}
function dispatchPress(a,n,v){
 let i=+n,k=+v||0
 switch(a){
 case 'annotation':return openBox('Записка редактора','<div class="paper leafpaper">Кто подтвердил версию о взломе? Сопоставь исходное сообщение с результатом проверки. Заголовок записки полиции описывает предмет обращения.'+links(21,75,119)+openLeaf(119)+'</div>')
 case 'image':return viewer('image',i)
 case 'phone':return phone()
 case 'brief':return briefing(true)
 case 'bundle':return bundle(i,k)
 case 'read':if(!state.read.includes(i))state.read.push(i);save();if(state.read.length===4&&!state.brief)return briefing(false);closeBox(true);return phone()
 case 'translate':return flipTranslation()
 case 'turn':case 'scale':{
 let {ctx,rows}=modal.leaf
 if(a==='turn'){ctx.k=Math.min(rows.length-1,Math.max(0,ctx.k+i));ctx.ru=false;fx('letter');$('.inside',dialog).scrollTop=0;$('.sheetwindow',dialog).scrollLeft=0}
 else ctx.size=i?Math.min(3,Math.max(.75,ctx.size+i*.25)):1
 return paintLeaf()}
 case 'dismiss':return dismiss()
 case 'send':{const fresh=!state.sent;state.sent=true;if(fresh)chime([660,880,1320]);save();render();return phone(fresh)}
 case 'article':return openBox('Принято к публикации　/　17.12.2026',articleCopy(),'clean')
 case 'jump':state.fromDraft=state.page==='draft'&&!dialog.open;if(state.fromDraft)state.draftY=$('.scene').scrollTop;return go('chapter',{index:i})
 case 'scheme':return go('model')
 case 'draft':case 'cover':case 'memo':fx(a==='cover'?'shut':'file');return go(a)
 case 'about':return openBox('Дело № 001　/　О проекте',projectCredit()+'<section class="imprint-notes"><p>Редактор, записки, переписка и принятие материала — художественный приём. Три последних дела вымышлены. Отправка происходит только внутри сюжета.</p><p>Состояние хранится в этом браузере. Внешние источники открываются отдельно. Текст и выбранные переводы доступны в локальной копии без сети.</p><small>Редакция от 17 декабря 2026 года</small></section>','about-project')
 default:return interaction(a,n,k)
 }
}
