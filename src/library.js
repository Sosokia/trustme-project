'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)]
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const join=a=>a.join(''), D=CONTENT,C=D.chapters,E=ED,S=SOURCES
const stage=$('#stage'), dialog=$('#popup'), hud=$('#controls'), overlay=$('#overlay')
const icons={
 archive:'M3 4H21V8H3ZM5 8V20H19V8M10 12H14',
 full:'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 bag:'M2 7Q2 6 4 6H20Q22 6 22 8V19Q22 20 20 20H4Q2 20 2 19ZM8 6V3H16V6M2 11Q12 15 22 11M11 12V15H13V12',
 back:'M21 12H3M10 5L3 12L10 19', next:'M3 12H21M14 5L21 12L14 19',
 close:'M5 5L19 19M19 5L5 19',out:'M6 18L18 6M7 6H18V17',plus:'M4 12H20M12 4V20',
 mouse:'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15ZM12 6V10',
 mail:'M2 5H22V19H2ZM2 6L12 14L22 6',
 play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19'}
function icon(i){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>`}
function btn(a,t,cl='',attrs=''){return `<button type="button" class="${cl}" data-a="${a}" ${attrs}>${t}</button>`}
const cta=(a,t)=>btn(a,t+icon('next'),'cta')
const anchor=(id,text='Открыть источник')=>`<a href="${esc(S[id].url)}" target="_blank" rel="noopener noreferrer">${text} ${icon('out')}</a>`
const refs=ids=>`<div class="refs">${join(ids.map(id=>btn('source:'+id,id,'',`title="${esc(S[id].title)}"`)))}</div>`
const photo=n=>'assets/archive/'+n+'.jpg'
function print(n,caption=true){return `<span class="print"><img src="${photo(n)}" alt="${E.photos[n][1]}" draggable="false">${caption?'<em>'+E.photos[n][2]+'</em>':''}</span>`}
function newspaper(){return `<span class="paper clipping"><small>ПРЕССА &nbsp; / &nbsp; 1977</small><b>Inside Peoples Temple</b><span>NEW WEST　·　01.08</span><img src="${photo(1)}" alt="" draggable="false"><span>Килдафф и Трейси</span></span>`}
function prop(i){return `<span class="prop obj${i}">`+[print(0),newspaper(),'<span class="tape"><em>Свидетельства</em></span>','<span class="folder mini"><strong>ДОСЬЕ</strong><small>СУДЕБНЫЕ МАТЕРИАЛЫ</small></span>'][i]+'</span>'}
function mapArt(){
 return `<div class="map"><img src="assets/art/land.svg" alt="Карта стран исследования"><b style="left:19%;top:29%">США</b><b style="left:33.8%;top:47%">Гайана</b><b style="left:87.8%;top:29%">Япония</b></div>`
}
let stack=[],modal,zoom=1
function openBox(title,body,cls='',after=()=>{},replace=false){
 if(activeMedia&&!activeMedia.paused)activeMedia.pause()
 if(activeMedia&&dialog.contains(activeMedia)){activeMedia=null;mix()}
 if(dialog.open&&!replace)stack.push({...modal,focus:document.activeElement?.dataset?.a,y:$('.inside',dialog).scrollTop})
 modal={title,body,cls,after}
 dialog.className=cls
 dialog.innerHTML=`<header><span id="dialogtitle">${title}</span>${btn('close',icon('close'),'icon','aria-label="Закрыть"')}</header><div class="inside">${body}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.setAttribute('aria-labelledby','dialogtitle');after();$('header button',dialog)?.focus({preventScroll:true})
}
function closeBox(all=false){
 if(!all&&dialog.open)fx(dialog.matches('.binder,.leaf')?'shut':'click',.38)
 if(activeMedia&&dialog.contains(activeMedia)){activeMedia.pause();activeMedia=null;mix()}
 if(!all&&stack.length){let m=stack.pop();openBox(m.title,m.body,m.cls,m.after,true);$('.inside',dialog).scrollTop=m.y; buttonByAction(m.focus,dialog)?.focus({preventScroll:true})}
 else{dialog.close();dialog.innerHTML='';stack=[]}
}
dialog.oncancel=e=>{e.preventDefault();closeBox()}
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeBox()}}
// Пометка относится к редакционному тексту. Оригиналы и переводы остаются нетронутыми.
const statusNote = '<span class="status-note" role="note">«Аум Синрикё» признана террористической организацией. Её деятельность в России запрещена.</span>'
const sourceNote = s => s.org==='2' ? statusNote : ''
const mentionsGroup = text => /(?:^|[^а-яёa-z])(?:аум|алеф|aleph|aum)(?![а-яёa-z])/i.test(text)
function markedParagraphs(lines,render){
 const index=lines.findIndex(mentionsGroup)
 return lines.map((line,i)=>render(line)+(i===index?statusNote:'')).join('')
}
function photoLicense(s){
 return s.licenseUrl ? ' · <a class="photo-license" target="_blank" rel="noopener noreferrer" href="'+esc(s.licenseUrl)+'">'+esc(s.license)+'</a>' : ''
}
function showResource(id){
 const s=S[id],m=MEDIA.filter(x=>x.source.includes(id))
 const credits=m.filter(x=>x.path&&x.path!=='data/content.js')
 openBox(id+'　/　'+(s.licenseUrl?'Фотография':s.author),`<small>${s.date}</small><h2>${s.title}</h2>${s.licenseUrl?'<p>'+esc(s.author)+photoLicense(s)+'</p>':''}<p>${s.desc}</p>${sourceNote(s)}<p class="muted">${s.verification}</p>${join(credits.map(x=>`<p class="meta">${s.licenseUrl?'Медиакаталог · ':''}${x.id}${x.time?' · '+x.time:''}${s.licenseUrl?'':' · '+x.rights}</p>`))}${anchor(id,'Перейти к оригиналу')}${resourceButton(id)}`)
}
function resourceButton(id){
 let k=Number(id.slice(1)),img=E.photos.findIndex(p=>p&&p[0]===id.slice(1))
 if(safeImage(k))return btn('image:'+k,'Смотреть фотографию','textlink')
 if(img>=0)return btn('photo:'+img,'Смотреть фото','textlink')
 if(LEAVES[k])return btn('doc:'+k,'Открыть фрагмент','textlink')

 if(k===49)return btn('housing','Смотреть серию','textlink')
 return ''
}
function viewer(kind,n){
 let housing=kind==='housing',id=housing?'S49':kind==='image'?sid(n):'S'+E.photos[n][0]
 let s=S[id],m=MEDIA.find(m=>m.source===id&&m.path),src=housing?photo('housing'):s.image||photo(n)
 let license=m?.rights||'',link=s.licenseUrl||(license.includes('CC BY')?'https://creativecommons.org/licenses/'+(license.includes('SA')?'by-sa':'by')+'/'+(license.includes('3.0')?'3.0':'4.0')+'/':'')
 let note=housing?'Строительство жилья в Джонстауне. Автор снимков неизвестен. Courtesy of The Jonestown Institute.':s.desc
 openBox(id+'　/　'+(housing?'Строительство в Джонстауне':s.title),`
 <div class="frame"><img src="${src}" alt="${esc(note)}"></div><div class="caption"><div>${btn('zoom:-1','−')}${btn('zoom:0','100%')}${btn('zoom:1','+')}</div><section><strong>${note}</strong>${sourceNote(s)}<p>${s.author} · ${s.date} · ${link?'<a class="photo-license" target="_blank" rel="noopener" href="'+link+'">'+license+'</a> · размер и тон превью изменены':license}</p>${anchor(id,'Оригинал')}${LEAVES[Number(id.slice(1))]?'<div class="inscription">'+btn('translate','[X] Перевод','flip chip')+'<span class="pad" hidden>Ⓐ / ✕</span><p aria-live="polite"></p></div>':''}</section></div>`,'viewer',()=>{
 if($('.inscription',dialog)){modal.caption={ru:false,row:LEAVES[Number(id.slice(1))][0]};drawInscription();padPoll()}
 zoom=1;let img=$('.frame img',dialog);img.onload=()=>{img.dataset.w=img.clientWidth}; img.onclick=()=>magnify(zoom<2?1:0)
 })
}
function drawInscription(){const {ru,row}=modal.caption;let b=$('.flip',dialog);b.textContent=ru?'[X] Оригинал':'[X] Перевод';b.setAttribute('aria-pressed',String(ru));$('.inscription p',dialog).innerHTML='<small>'+row[0]+ (ru?' · редакционный перевод':' · оригинал')+'</small>'+esc(row[ru?2:1])}
function magnify(dir){
 let f=$('.frame',dialog),im=$('img',f),base=Number(im.dataset.w)||im.clientWidth
 let old=zoom;zoom=dir?Math.min(3.5,Math.max(1,zoom+.5*dir)):1
 im.style.cssText=zoom===1?'':'width:'+base*zoom+'px;max-width:none;max-height:none'
 $('[data-a="zoom:0"]').textContent=Math.round(zoom*100)+'%'
 for(let key of ['Left','Top']){let d=key==='Left'?f.clientWidth:f.clientHeight;f['scroll'+key]=(f['scroll'+key]+d/2)*zoom/old-d/2}
}
function projectCredit(){
 const author=esc(CONFIG.author)
 return `<section class="imprint" aria-label="Выходные данные">
 <h2>ДОВЕРЬСЯ МНЕ</h2>
 <p class="imprint-sub">Анатомия деструктивного контроля</p>
 <p class="imprint-genre">Авторское мультимедийное журналистское расследование</p>
 <p class="imprint-author">Автор исследования, текста и сценария — <b>${author}</b></p>
 <p class="imprint-copy">© ${author}, ${CONFIG.publicationYear}</p>
 <p class="imprint-rights">Архивные материалы принадлежат соответствующим правообладателям. Условия их использования указаны в ${btn('archive','реестре источников','imprint-registry','aria-haspopup="dialog"')}.</p>
 </section>`
}
function library(){
 let state={org:'',ch:'',type:'',q:'',cat:'s'}
 const select=(k,label,options)=>`<select aria-label="${label}" id="${k}"><option value="">${label}</option>${join(Object.entries(options).map(([v,t])=>`<option value="${v}">${t}</option>`))}</select>`
 openBox('Дело № 001　 /　Источники и материалы',`<div class="filters"><div>${btn('catalog:s','Источники')}${btn('catalog:m','Медиакаталог')+btn('about','О проекте')}</div><input id="q" placeholder="Поиск по архиву" aria-label="Поиск">${select('org','Все организации',E.orgs)}${select('ch','Все главы',Object.fromEntries(C.map((c,i)=>[i+1,c.object])))}${select('type','Все категории',E.types)}</div><section id="results"></section>`,'library',()=>{
 const update=()=>{
 let list=state.cat==='s'?Object.values(S):MEDIA
 $$('[data-a^="catalog:"]').forEach(b=>b.classList.toggle('on',b.dataset.a.endsWith(state.cat)))
 let rows=list.filter(m=>{
  let s=S[m.source?.match(/S\d+/)?.[0]]||m
  let ch=null
 return(!state.org||s.org===state.org)&&(!state.type||s.type.includes(state.type)||({photo:'p',audio:'a',video:'v'})[m.type]===state.type)&&(!state.ch||(ch?state.ch>=ch[0]&&state.ch<=ch.at(-1):s.chapters.includes(state.ch)))&&JSON.stringify([s,m]).toLowerCase().includes(state.q.toLowerCase().trim())
 })
 const firstGroup=rows.findIndex(m=>(S[m.source?.match(/S\d+/)?.[0]]||m).org==='2')
 $('#results').innerHTML=join(rows.map((m,i)=>{
  let s=S[m.source?.match(/S\d+/)?.[0]]||m
 return `<article><label>${m.id}</label><section><small>${m.chapter?'Глава '+m.chapter+' · ':''}${E.types[s.type[0]]}　/　<span class="catalog-author">${esc(m.author)}</span> · ${m.date}${photoLicense(s)}</small><h3>${m.title}</h3><div>${m.selection||s.desc}</div>${i===firstGroup?statusNote:''}${m.path&&(!s.licenseUrl||m.time)?'<small>'+m.time+' '+(s.licenseUrl?'':m.rights)+'</small>':''}<details><summary>Проверка и доступ</summary>${m.status||s.verification} ${m.path||(!m.source?'':' · Онлайн')}${m.source?refs([...new Set((m.source.match(/S\d+/g)||[]).concat(m.id==='M23'?['S39']:[]))]):''}</details>${!m.source&&LEAVES[+m.id.slice(1)]?btn("doc:"+Number(m.id.slice(1)),"Оригинал / перевод","textlink"):""}${anchor(m.id==='M23'?'S39':s.id)}${resourceButton(m.id==='M23'?'S39':s.id)}${m.id==='M47'?btn('film','Открыть монтаж','textlink'):''}</section></article>`
 }))||'<p>По этим условиям ничего не найдено.</p>'
 }
 for(let k of ['org','type','ch','q']){let input=$('#'+k);input.value=state[k];input.oninput=()=>{state[k]=input.value;update()}}
 $$('[data-a^="catalog:"]').forEach(b=>b.onclick=()=>{state.cat=b.dataset.a.slice(-1);update()})
 update()
 })
}
