function still(n){return btn('photo:'+n,print(n),'still')}
function film(){
 return `<section class="film"><video controls playsinline preload="metadata" poster="${photo(0)}" src="assets/archive/rally.mp4"></video><div><small>Редакционный монтаж　/　00:21</small><h3>За кадром митинга</h3><p>В январе 1977 года участники «Храма народов» вышли защищать жильцов отеля International. Что мы можем узнать о жизни группы по этим кадрам?</p><p class="meta">Фото © Nancy Wong · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Кадрирование и титры редакции, та же лицензия.</p>${refs(['S55','S56','S38'])}</div></section>`
}
function analysisMap(){
 return `<div class="model"><small>Дело № 001　/　Авторская модель по материалам четырёх дел</small><h1>Что связывает эти истории?</h1>
 <div class="network"><svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M170 58L830 242M170 242L830 58M170 58V242M830 58V242M170 58H830M170 242H830"/></svg>
 ${join(C.map((c,i)=>btn('note:'+i,prop(i)+'<span><b>'+E.keys[i]+'</b>'+c.note+'</span>','node')))}
 <div class="hub">Где остаётся<br>выбор?</div></div>
 <div class="bands"><section><b>Что может ограничивать свободу</b><p>${E.risk.join(' · ')}</p></section><section><b>Что помогает её сохранить</b><p>${E.protection.join(' · ')}</p></section></div><div class="modelfoot"><p>Связи возможны, но не обязательны. Доверие само по себе не ведёт к насилию.</p>${btn('draft','<span class="folder pub"><b>Материал к публикации</b></span>','publish')}</div></div>`
}

function para(row){
 if(row.startsWith('###'))return '<h3>'+row.slice(4)+'</h3>'
 if(/^\d\. \*\*/.test(row)){const [ok,no]=rights[Number(row[0])-1];return fold(renderText(row),twin('Свобода сохраняется. '+ok,'Повод для проверки. '+no),'right')}
 return '<p class="'+(row.startsWith('*I')?'byline':row.startsWith('**Улика')?'closingline':'')+'">'+renderText(row)+'</p>'
}
function supplements(i){
 const materials=MEDIA.filter(m=>S[m.source.match(/S\d+/)?.[0]]?.chapters.includes(String(i+1)))
 const firstGroup=materials.findIndex(m=>mentionsGroup(m.title))
 return materials.map((m,j)=>btn('source:'+m.source.match(/S\d+/)[0],m.id+'　'+m.title,'toc')+(j===firstGroup?statusNote:'')).join('')
}
function chapter(i){
 const a=P.articles[i],c=C[i]
 return `<article class="feature issue${i}"><div class="readmeter"></div>
 <header class="mast2"><div><small>Дело 001　　 /　　 Глава ${c.id}</small><h1>${a.title}</h1><p>${a.subtitle}</p></div><div class="heroobj">${prop(i)}</div></header>
 <div class="reading">
 ${fold('В этой главе　/　'+a.out.length+' разделов',a.out.map(({title},j)=>btn('section:'+j,String(j+1).padStart(2,'0')+'　'+title,'toc')).join(''))}
 ${a.out.map(({title,text},j)=>{
 let first=[0,10,20,30,36].includes(i*10+j),block=exhibit(i,j)
 return `<section class="pagepart" id="part${j}"><small>${c.id}　 /　 ${String(j+1).padStart(2,'0')}</small><h2>${title}</h2>${first?block:''}${markedParagraphs(text,para)}${first?'':block}</section>`
 }).join('')}
 ${fold('Дополнительные материалы',supplements(i))}
 <footer>${cta('finish',state.fromDraft?'Вернуться к черновику':done(i)?'Вернуться на доску':'Закрепить вывод')}</footer></div></article>`
}
const leadText=()=>`<small>Журналистское расследование　/　001</small><h1>${P.lead[0]}</h1><h2>${P.lead[1]}</h2><blockquote>${P.lead[2]}</blockquote>${markedParagraphs(P.lead.slice(3),x=>'<p>'+x+'</p>')}`
const analysisText=()=>`<h1>${F[16]}</h1>${paras(18,20,22,24,26,28,30,32)}<h2>${F[34]}</h2><div class="draftgrid">${C.map((c,i)=>btn('jump:'+i,'<b>'+E.keys[i]+'</b><br>'+c.note)).join('')}</div>${paras(47,49,51)}`
const conclusion=()=>`<h1>${F[67]}</h1>${paras(69,71,73,75)}<blockquote>${F[77]}</blockquote>`
const sheet=(x,skin='')=>'<article class="paper manuscript '+skin+'">'+x+'</article>'
const sticky=t=>'<aside class="sticky"><small>От редактора</small>'+t+'</aside>'
function articleCopy(){
 return sheet(leadText()+P.articles.map(({title,out},i)=>`<h2>${C[i].id}. ${title}</h2>${btn('jump:'+i,'К интерактивной главе','chip')}${out.map(part=>'<h3>'+part.title+'</h3>'+markedParagraphs(part.text,s=>'<p>'+renderText(s.replace('### ',''))+'</p>')).join('')}${i===2?P.barriers.map(x=>twin(...x)).join(''):''}`).join('')+analysisText()+'<h2>'+F[59]+'</h2>'+conclusion()+btn('archive','Источники','chip'),'proofsheet')
}
function scene(){
 const {page,reveal,caseNo:j}=state,k=D.interactive.cases[j]
 if(page==='chapter')return chapter(state.index)
 if(page==='board'||page==='assembly')return board()
 if(page==='start')return start()
 let body
 switch(page){
 case 'lead':body=sheet(leadText()+cta('board','Перейти к доске'),'leadpage');break
 case 'model':body=analysisMap();break
 case 'draft':body=sheet('<small>Доверься мне　/　Материал к публикации　/　черновик</small>'+analysisText()+btn('scheme','К схеме улик','chip')+cta('question','Главный вопрос расследования'),'draftpage');break
 case 'question':body=sheet('<small>Последний лист　/　главный вопрос расследования</small><h1>'+F[59]+'</h1>'+sticky(F[63])+cta('reveal','Раскрыть заключение'));break
 case 'proof':body=sheet('<small>Чистовая версия　/　17.12.2026</small>'+conclusion()+(state.sent?btn('phone','Принято к публикации · редакция','chip')+cta('mail','Входящая корреспонденция'):cta('send','Передать материал в редакцию')),'proofsheet');break
 case 'mail':body=`<div class="postbox"><div class="envelope" aria-hidden="true"><i>I</i><i>II</i><i>III</i></div><div class="letter paper">${icon('mail')}<small>ВХОДЯЩАЯ КОРРЕСПОНДЕНЦИЯ<br>ОТПРАВИТЕЛЬ: НЕИЗВЕСТЕН</small><h1>Нам нужна ваша помощь.</h1><p>${D.interactive.letter}</p><small>Художественная ситуация · Все организации вымышлены</small></div>${sheet('<small>Задание редакции　/　бриф</small>'+paras(109,111,113)+cta('cases','Открыть материалы')+btn('memo','К памятке','chip'),'brief')}</div>`;break
 case 'cases':body=sheet(`<small>Редакционная почта　/　Вымышленное дело 0${j+1}</small><h1>${k.title}</h1><p>${k.facts}</p>${sticky(F[126+j*12])}${reveal?`<section class="assessment"><small>Редакционная оценка</small><h2>${k.result}</h2><p>${k.explanation}</p><p>${F[131+j*12]}</p></section>${cta('nextcase',j===2?'К памятке':'Следующее дело')}`:cta('reveal','Раскрыть заключение')}<small>Предварительная оценка по имеющимся сведениям. Без гарантий безопасности и юридических выводов.</small>`);break
 case 'memo':body=sheet(`<small>Доверься мне　/　Памятка</small><h1>Прежде чем довериться — задай себе пять вопросов</h1>${paras(163)}<ol>${D.checklist.map(x=>'<li>'+x+'</li>').join('')}</ol>${paras(175,177)}<a class="chip" href="${MEMO_PDF}" download="Доверься мне — памятка.pdf">Сохранить памятку · PDF ↓</a>${cta('cover','Закрыть папку')}`);break
 case 'cover':body=`<section class="shutcover folder"><h2>${F[181]}</h2>${cta('end','Завершить')}</section>`;break
 case 'end':body=`<div class="quote ending"><small>МАТЕРИАЛЫ РАССЛЕДОВАНИЯ · № 001</small><h1>«Право сомневаться —<br>одна из форм свободы».</h1>${projectCredit()}${btn('article','Читать расследование','chip')} ${btn('memo','Памятка','chip')}<br>${btn('archive','Источники и материалы расследования','textlink')}<div>${btn('board','На доску')}${btn('restart','Начать заново')}</div></div>`
 }
 return '<div class="scene '+page+'">'+body+'</div>'
}

let supportIndex=null,observer
function interaction(a,n,k,repeat=false){
 const i=+n,b=buttonByAction(a+':'+n+':'+k,stage)
 const tell=(id,s)=>{let o=$('#'+id,stage);if(o)o.innerHTML='<div class="explain">'+s+'</div>'}
 const record=()=>{state.steps[a+':'+n]=k;save()}
 if(!repeat&&['try','track','correct','spot','support','bar','call'].includes(a))fx(a==='call'?'lift':'click',.38)
 switch(a){
 case 'section':$('.reading>.fold').open=false;$('#part'+i).scrollIntoView();return
 case 'try':{
 const key=n.slice(0,-1),j=+n.at(-1),[opts,rows]=tasks[key],[t,answer,why]=rows[j]
 if(!b)return
 $$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b))
 tell(n,'<b>'+(answer===k?'Подтверждается. ':'Уточнение. '+opts[answer]+'. ')+'</b>'+why)
 record()
 if(key==='court'&&rows.every((r,l)=>('try:court'+l) in state.steps))signal('react3',!repeat)
 return}
 case 'spot':tell('spots',(i===3?spotNotes:[spotNotes[i]]).join('<br>'));return
 case 'lens':{
 const yes=$('.inspect').classList.toggle('active');buttonByAction('lens').setAttribute('aria-pressed',yes);fx('lift',.52);if(yes)moveLens(.53,.43);return}
 case 'track':tell('track'+i,b.dataset.note);$$('button',b.parentNode).forEach(x=>x.classList.toggle('on',x===b));return
 case 'call':$('#callout').hidden=!$('#callout').hidden;chime([392,523],.09);return
 case 'correct':if(!repeat)chime([128,98],.078);tell('correction','<b class="rubber">Не подтверждено</b><p>Исправленная версия. Подтверждения внешнего взлома нет. По архивному комментарию, замок повредил сотрудник редакции. Это не опровергает остальные публикации журнала.</p><small>Редакционная отметка · не часть оригинала</small>');signal('react1',!repeat);record();return
 case 'support':supportIndex=i;$$('.choices button').forEach((el,j)=>el.setAttribute('aria-pressed',el.dataset.a==='support:'+i));return
 case 'allhelp':P.barriers.forEach((r,j)=>{supportIndex=j;interaction('bar',String(j),0,true)});supportIndex=null;$$('.choices button').forEach(el=>el.setAttribute('aria-pressed',false));return
 case 'bar':{
 const opt=supportIndex??i,related=[[0,1,3,4],[1,2,3],[2,1,3],[3,4,5],[4,0,3],[5,3,0]][i].includes(opt)
 const el=$('#bar'+i);if(!el.querySelector('[data-help="'+opt+'"]'))el.insertAdjacentHTML('beforeend',`<div class="explain" data-help="${opt}"><b>${P.barriers[opt][1]}</b><br>${helpNotes[opt]} ${related?'':'Этого может быть недостаточно. Рассмотрите также вариант «'+P.barriers[i][1]+'».'}</div>`)
 return}
 case 'field':tell('field',['3:22-cr-08092-SMB · идентификатор производства.','04/01/24 · в американском формате это 1 апреля 2024 года.','Окружной суд США по округу Аризона.','Соединённые Штаты Америки и Сэмюэл Бейтман.','Здесь нет резолютивной части приговора. Сравните с постановлением S34.'+openLeaf(34)][i]);return
 }
}
function moveLens(x,y){
 let el=$('.inspect'),g=$('.glass'),w=el.clientWidth,h=el.clientHeight,r=g.offsetWidth*.5
 g.style.left=Math.max(r,Math.min(w-r,x*w))+'px';g.style.top=Math.max(r,Math.min(h-r,y*h))+'px'
 g.style.backgroundSize=2.3*w+'px '+2.3*h+'px';g.style.backgroundPosition=(r-2.3*x*w)+'px '+(r-2.3*y*h)+'px'
}
function initReading(){
 supportIndex=null;observer?.disconnect()
 observer=new IntersectionObserver(rows=>rows.forEach(x=>{
 if(x.isIntersecting&&x.target.isConnected&&state.page==='chapter'){
 x.target.classList.add('appear')
 if(x.target.classList.contains('method'))signal('react2')
 observer.unobserve(x.target)
 }
 }),{root:stage,threshold:.07})
 $$('.insert,.lenspaper,.method,.track,.chronicle,.remembrance,.fold.right',stage).forEach(el=>observer.observe(el))
 let el=$('.inspect',stage)
 if(el){
 el.onpointermove=el.onpointerdown=e=>{if(!el.classList.contains('active'))return;let r=el.getBoundingClientRect();moveLens((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
 el.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();let g=$('.glass');moveLens((g.offsetLeft+({ArrowLeft:-24,ArrowRight:24}[e.key]||0))/el.clientWidth,(g.offsetTop+({ArrowUp:-24,ArrowDown:24}[e.key]||0))/el.clientHeight)}}
 el.tabIndex=0;el.setAttribute('aria-label','Перемещение лупы стрелками')
 $('#ruler').oninput=e=>$('.ruler').style.setProperty('--pos',e.target.value)
 }
 $$('[data-a^="field:"]').forEach(x=>x.onpointerenter=()=>action(...x.dataset.a.split(':')))
 for(let [key,k] of Object.entries(state.steps)){
 if(key==='correct:undefined'&&state.index===1||key.startsWith('try:')&&$('#'+key.slice(4),stage))interaction(...key.split(':'),k,true)
 }
}
stage.addEventListener('dragstart',e=>{
 let item=e.target.closest('[draggable=true]');if(!item)return
 e.dataTransfer.setData('text/plain',item.dataset.a)
})
stage.addEventListener('dragover',e=>{if(e.target.closest('[data-target]'))e.preventDefault()})
stage.addEventListener('drop',e=>{
 let drop=e.target.closest('[data-target]');if(!drop)return;e.preventDefault()
 let src=e.dataTransfer.getData('text/plain')
 if(src==='correct'&&drop.dataset.target==='correct')return action('correct')
 if(/^support:[0-5]$/.test(src)&&drop.dataset.target.startsWith('bar:')){action(...src.split(':'));action(...drop.dataset.target.split(':'))}
})
stage.addEventListener('scroll',()=>{
 if(state.page!=='chapter')return
 if(stage.scrollTop>60)dismiss()
 const meter=$('.readmeter')
 if(meter)meter.style.transform='scaleX('+stage.scrollTop/Math.max(1,stage.scrollHeight-stage.clientHeight)+')'
 const h=$('.heroobj');if(h&&!prefs.reduce)h.style.transform='translateY('+Math.min(120,stage.scrollTop*.14)+'px) rotateY('+Math.min(25,stage.scrollTop*.04)+'deg)'
},{passive:true})

