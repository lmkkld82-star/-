/* SILVAR public storefront.
   Reads products, prices and stock from the Silvar admin app's database (read only, via the public REST API).
   Nothing here writes to that database: orders go to WhatsApp. */
(function(){
'use strict';
const WA='96894949296';
const FS='https://firestore.googleapis.com/v1/projects/villa-tracker-d6afd/databases/(default)/documents/villa6_silver_products';
const KEY='AIzaSyCddsEwcS28synmIBdZgO3sjxW8svFmiqk';
const FIELDS=['name','cat','price','stock','min'];
// Last known admin data, used until the live read arrives (and if it fails).
const SNAP={p1:{name:'ساعة رجالية',cat:'ساعات',price:12,stock:28,min:5},p2:{name:'ساعة نسائية',cat:'ساعات',price:10,stock:13,min:3},p3:{name:'قلم',cat:'أقلام',price:4,stock:17,min:3},p4:{name:'صندوق ساعة',cat:'صناديق',price:1,stock:25,min:5},p5:{name:'صندوق قلم',cat:'صناديق',price:1,stock:27,min:5}};

const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f3=n=>(Math.round(n*1000)/1000).toFixed(3);
const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem('silvar.'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('silvar.'+k,JSON.stringify(v))}catch(e){}}};
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- admin data (read only) ---------- */
let ADMIN=LS.get('admin',null)||SNAP,liveOk=false,lastFetch=0;
function val(v){if(!v)return null;if('integerValue'in v)return+v.integerValue;if('doubleValue'in v)return+v.doubleValue;if('stringValue'in v)return v.stringValue;if('nullValue'in v)return null;if('booleanValue'in v)return v.booleanValue;return null}
async function fetchAdmin(){
  const url=FS+'?pageSize=300&key='+KEY+FIELDS.map(f=>'&mask.fieldPaths='+f).join('');
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),9000);
  try{const r=await fetch(url,{signal:ctl.signal,cache:'no-store'});if(!r.ok)throw new Error(r.status);
    const j=await r.json();const out={};(j.documents||[]).forEach(d=>{const id=d.name.split('/').pop();const o={};for(const k in d.fields||{})o[k]=val(d.fields[k]);if(o.name)out[id]=o});
    if(Object.keys(out).length){const changed=JSON.stringify(out)!==JSON.stringify(ADMIN);ADMIN=out;LS.set('admin',out);liveOk=true;lastFetch=Date.now();setLive();if(changed)render(true)}
  }catch(e){liveOk=false;setLive()}finally{clearTimeout(t)}
}
function setLive(){const el=$('#live');if(!el)return;el.classList.toggle('off',!liveOk);el.lastChild.textContent=liveOk?'الأسعار محدّثة الآن':'آخر أسعار محفوظة'}
const norm=s=>String(s||'').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
function adminRole(p){const n=norm(p.name),c=norm(p.cat);
  if(/صندوق|علبه/.test(n)){if(/ساعه/.test(n))return'boxW';if(/قلم/.test(n))return'boxP';return'box'}
  if(/ساعه/.test(n)&&/رجال/.test(n))return'men';
  if(/ساعه/.test(n)&&/نسا/.test(n))return'ladies';
  if(/قلم|اقلام/.test(n)||/اقلام/.test(c))return'pen';
  return null}
function roles(){const r={};for(const id in ADMIN){const p=ADMIN[id],k=adminRole(p);if(k&&!r[k])r[k]={id,...p}}return r}
function others(){const out=[];for(const id in ADMIN){const p=ADMIN[id];if(!adminRole(p))out.push({id:'A-'+id,aid:id,kind:'other',name:p.name,col:p.cat||'منتجات أخرى',specs:p.cat?[['القسم',p.cat]]:[]})}return out}
function src(it){const R=roles();if(it.kind==='other')return{id:it.aid,...ADMIN[it.aid]};return R[it.kind]||null}
function priceOf(it){const s=src(it);return s&&+s.price>0?+s.price:null}
function stockOf(it){const s=src(it);if(!s)return{n:null,state:'unk'};const n=+s.stock,min=s.min==null?3:+s.min;return{n,state:!(n>0)?'out':n<=min?'low':'in'}}
function boxFor(it){const R=roles();const b=it.kind==='pen'?(R.boxP||R.box):(it.kind==='men'||it.kind==='ladies')?(R.boxW||R.box):null;return b&&+b.price>0&&+b.stock>0?b:null}
const ALL=()=>CATALOG.concat(others());
const byId=id=>ALL().find(x=>x.id===id);
const KIND={men:'ساعات رجالية',ladies:'ساعات نسائية',pen:'أقلام',other:'منتجات أخرى'};

/* ---------- media ---------- */
function media(it,cls){if(it.img)return`<img src="${esc(it.img)}" alt="${esc(KIND[it.kind]+' '+it.name)}" loading="lazy" decoding="async"${cls?` class="${cls}"`:''}>`;
  if(it.kind==='other')return giftSVG(it.name);return watchSVG(it)}
function priceHTML(it,big){const p=priceOf(it);return p==null?`<span class="price na">السعر عند الطلب</span>`:`<span class="price">${f3(p)}<small>ر.ع</small></span>`}
function badge(it){const s=stockOf(it);if(s.state==='out')return`<span class="badge out">نفدت الكمية</span>`;if(s.state==='low')return`<span class="badge low">باقي ${s.n} فقط</span>`;return''}
const heartSVG=`<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
function card(it){const out=stockOf(it).state==='out',w=wish.includes(it.id);
  return`<article class="card"><a href="#/p/${esc(it.id)}" class="media" aria-label="${esc(it.name)}">${media(it)}</a>${badge(it)}
  <button class="heart${w?' on':''}" data-wish="${esc(it.id)}" aria-pressed="${w}" aria-label="${w?'إزالة من':'إضافة إلى'} المفضلة">${heartSVG}</button>
  <div class="body">${it.kind!=='other'?`<span class="code">${esc(it.id)}</span>`:''}<h3><a href="#/p/${esc(it.id)}">${esc(it.name)}</a></h3><span class="col">${esc(it.kind==='other'?it.col:KIND[it.kind]+' · '+it.col)}</span>
  <div class="row">${priceHTML(it)}<button class="add" data-add="${esc(it.id)}" ${out||priceOf(it)==null?'disabled':''} aria-label="أضف ${esc(it.name)} إلى السلة"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div></div></article>`}

/* ---------- state ---------- */
let cart=LS.get('cart',[]),wish=LS.get('wish',[]),recent=LS.get('recent',[]);
function save(){LS.set('cart',cart);LS.set('wish',wish);LS.set('recent',recent);badges()}
function badges(){const n=cart.reduce((a,l)=>a+l.qty,0);const c=$('#cartN');c.hidden=!n;c.textContent=n;const w=$('#wishN');w.hidden=!wish.length;w.textContent=wish.length}
function addToCart(id,qty=1,quiet){const it=byId(id);if(!it)return;if(priceOf(it)==null){toast('اسأل عن سعر هذه القطعة على واتساب');return}
  const s=stockOf(it);const l=cart.find(x=>x.id===id);const have=l?l.qty:0;
  if(s.n!=null&&have+qty>s.n){toast(s.n>0?`المتوفر ${s.n} فقط`:'نفدت الكمية');return}
  if(l)l.qty+=qty;else cart.push({id,qty,box:false});save();if(!quiet)openDrawer(id)}
function lineTotal(l){const it=byId(l.id);if(!it)return 0;const p=priceOf(it)||0,b=l.box?boxFor(it):null;return(p+(b?+b.price:0))*l.qty}
function cartTotal(){return cart.reduce((a,l)=>a+lineTotal(l),0)}
function toggleWish(id){const i=wish.indexOf(id);if(i>=0){wish.splice(i,1);toast('أُزيلت من المفضلة')}else{wish.push(id);toast('أُضيفت إلى المفضلة')}save();$$(`[data-wish="${CSS.escape(id)}"]`).forEach(b=>{const on=wish.includes(id);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}

/* ---------- color filters ---------- */
const COLORS=[['أسود','#151515'],['أبيض','#f4f1ea'],['فضي','#cfd2d6'],['ذهبي','#d6ab55'],['وردي','#d7997c'],['أخضر','#1e5a3c'],['أزرق','#1d3768'],['رمادي','#6b6e72'],['بني','#7a4b2a'],['شمبانيا','#d9c08b'],['كحلي','#1b2a4a'],['عنّابي','#7a1f2b']];
const text=it=>[it.id,it.name,it.col,KIND[it.kind],...(it.specs||[]).flat()].join(' ');
const hasColor=(it,c)=>norm(text(it)).includes(norm(c));

/* ---------- views ---------- */
const main=$('#main');
function setCats(k){$$('.cats a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===k))}
function minPrice(kind){const p=priceOf({kind});return p}
function viewHome(){setCats('');
  const pick=['W13','L03','W06','P02','W20','L09','P11','W18','L01','P04','W11','L12'].map(byId).filter(Boolean);
  const pm=minPrice('men'),pl=minPrice('ladies'),pp=minPrice('pen');
  const tile=(href,t,sub,p,art)=>`<a class="tile" href="${href}"><h3>${t}</h3><small>${sub}</small><span class="from">${p!=null?'من '+f3(p)+' ر.ع':'اطلب السعر'}</span><div class="pic">${art}</div></a>`;
  const rec=recent.map(byId).filter(Boolean).slice(0,10);
  const oth=others();
  main.innerHTML=`
  <section class="hero"><div class="txt"><span class="k">COLLECTION · MMXXVI</span><h1>هدية جاهزة<br>من أول نظرة</h1><p>ساعات وأقلام تُقدَّم في علبها، تختارها في دقيقة وتوصلك داخل عُمان. اطلب من السلة وأكمل معنا على واتساب.</p><div class="cta"><a class="btn gold" href="#/c/all">تسوّق الآن</a><a class="btn line" href="#/gift">ساعدني أختار هدية</a></div></div>
  <div class="art"><div class="w">${watchSVG(byId('W13'),{label:'ساعة رجالية'})}</div><div class="w w2">${watchSVG(byId('L01'),{label:'ساعة نسائية'})}</div><img class="pen" src="img/P02.webp?v=3" alt="قلم في علبة هدية"></div></section>
  <div class="tiles">
   ${tile('#/c/men','ساعات رجالية',`${CATALOG.filter(x=>x.kind==='men').length} موديلاً في 4 مجموعات`,pm,`<div style="height:150px">${watchSVG(byId('W20'))}</div>`)}
   ${tile('#/c/ladies','ساعات نسائية',`${CATALOG.filter(x=>x.kind==='ladies').length} موديلاً بإطار مرصّع ومحزّز`,pl,`<div style="height:150px">${watchSVG(byId('L05'))}</div>`)}
   ${tile('#/c/pen','أقلام',`${CATALOG.filter(x=>x.kind==='pen').length} قلماً في علبة جلدية`,pp,`<img src="img/P11.webp?v=3" alt="" loading="lazy">`)}
   ${tile('#/sets','أطقم جاهزة','ساعة وقلم وعلبة، للمعرس والخريج والمدير',null,`<div style="height:150px">${watchSVG(byId('W06'))}</div>`).replace('اطلب السعر','شاهد الأطقم')}
  </div>
  <div class="sec"><h2>الأكثر طلباً</h2><a href="#/c/all">كل القطع ←</a></div><div class="rail">${pick.map(card).join('')}</div>
  <section class="gf" style="margin-top:30px"><h2>محتار وش تهدي؟</h2><p>جاوب على سؤالين، ونرشّح لك القطع اللي تناسب المناسبة والميزانية.</p><a class="btn gold" href="#/gift">ابدأ مُنسّق الهدية</a></section>
  ${oth.length?`<div class="sec"><h2>منتجات أخرى</h2></div><div class="rail">${oth.map(card).join('')}</div>`:''}
  ${rec.length?`<div class="sec"><h2>شاهدتها مؤخراً</h2></div><div class="rail">${rec.map(card).join('')}</div>`:''}`;
}
let F={cols:[],colors:[],avail:false,sort:'rec'};
function viewList(kind,q){setCats(q?'':'#/c/'+kind);
  let list=ALL().filter(it=>kind==='all'||it.kind===kind);
  if(q){const terms=norm(q).split(/\s+/).filter(Boolean);list=list.filter(it=>{const t=norm(text(it));return terms.every(w=>t.includes(w))})}
  const cols=[...new Set(list.map(i=>i.col))];
  let shown=list.filter(it=>(!F.cols.length||F.cols.includes(it.col))&&(!F.colors.length||F.colors.some(c=>hasColor(it,c)))&&(!F.avail||stockOf(it).state!=='out'));
  if(F.sort==='lo')shown.sort((a,b)=>(priceOf(a)??1e9)-(priceOf(b)??1e9));
  if(F.sort==='hi')shown.sort((a,b)=>(priceOf(b)??-1)-(priceOf(a)??-1));
  if(F.sort==='code')shown.sort((a,b)=>a.id.localeCompare(b.id));
  const title=q?`نتائج «${esc(q)}»`:kind==='all'?'كل القطع':KIND[kind];
  const usedColors=COLORS.filter(([c])=>list.some(it=>hasColor(it,c)));
  main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / ${title}</div>
  <div class="lhead"><div><h1>${title}</h1><p>${shown.length} قطعة${liveOk?' · الأسعار والمخزون من المتجر مباشرة':''}</p></div>
   <div class="tools"><button class="btn ghost fbtn" id="openF" style="height:40px">الفلاتر${F.cols.length+F.colors.length+(F.avail?1:0)?' ('+(F.cols.length+F.colors.length+(F.avail?1:0))+')':''}</button>
   <label class="sr" for="sort">ترتيب</label><select id="sort"><option value="rec">مقترح</option><option value="lo">السعر: من الأقل</option><option value="hi">السعر: من الأعلى</option><option value="code">برمز القطعة</option></select></div></div>
  <div class="layout"><aside class="filters" id="filters" aria-label="الفلاتر">
   ${cols.length>1?`<h4>المجموعة</h4><div class="chips">${cols.map(c=>`<button class="chip${F.cols.includes(c)?' on':''}" data-fcol="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
   ${usedColors.length?`<h4>اللون</h4><div class="chips">${usedColors.map(([c,h])=>`<button class="chip${F.colors.includes(c)?' on':''}" data-fclr="${esc(c)}"><i style="background:${h}"></i>${c}</button>`).join('')}</div>`:''}
   <h4>التوفر</h4><div class="chips"><button class="chip${F.avail?' on':''}" data-favail>المتوفر فقط</button></div>
   ${F.cols.length||F.colors.length||F.avail?`<button class="btn ghost block" style="margin-top:14px;height:40px" data-fclear>مسح الفلاتر</button>`:''}
   <button class="btn ink block fbtn" style="margin-top:10px;height:42px" data-fclose>عرض ${shown.length} قطعة</button>
  </aside><div>${shown.length?`<div class="grid">${shown.map(card).join('')}</div>`:`<div class="empty"><p>ما لقينا قطعة بهذا الوصف.</p><a class="btn ink" href="#/c/all">شاهد كل القطع</a> <a class="btn wa" href="${waLink('مرحباً، أبحث عن: '+(q||''))}" target="_blank" rel="noopener">اسألنا على واتساب</a></div>`}</div></div>`;
  $('#sort').value=F.sort;$('#sort').onchange=e=>{F.sort=e.target.value;viewList(kind,q)};
  const re=()=>viewList(kind,q);
  $$('[data-fcol]').forEach(b=>b.onclick=()=>{const c=b.dataset.fcol;F.cols=F.cols.includes(c)?F.cols.filter(x=>x!==c):[...F.cols,c];re();reopenF()});
  $$('[data-fclr]').forEach(b=>b.onclick=()=>{const c=b.dataset.fclr;F.colors=F.colors.includes(c)?F.colors.filter(x=>x!==c):[...F.colors,c];re();reopenF()});
  $$('[data-favail]').forEach(b=>b.onclick=()=>{F.avail=!F.avail;re();reopenF()});
  $$('[data-fclear]').forEach(b=>b.onclick=()=>{F={...F,cols:[],colors:[],avail:false};re();reopenF()});
  const fo=$('#openF');if(fo)fo.onclick=()=>{$('#filters').classList.add('open');fOpen=true};
  $$('[data-fclose]').forEach(b=>b.onclick=()=>{$('#filters').classList.remove('open');fOpen=false});
}
let fOpen=false;function reopenF(){if(fOpen)$('#filters').classList.add('open')}
function similar(it){return ALL().filter(x=>x.id!==it.id&&x.kind===it.kind).sort((a,b)=>(b.col===it.col)-(a.col===it.col)).slice(0,10)}
function partner(it){ // a natural pairing for "bought together"
  if(it.kind==='pen')return byId(it.id.match(/0[2468]|1[04]/)?'W20':'W13');
  if(it.kind==='men'||it.kind==='ladies'){const gold=/ذهبي/.test(it.case+it.strap);return byId(gold?'P02':/أسود/.test(it.dial)?'P04':'P03')}
  return null}
function viewProduct(id){const it=byId(id);if(!it){main.innerHTML=`<div class="empty"><p>هذه القطعة غير موجودة.</p><a class="btn ink" href="#/c/all">تصفّح القطع</a></div>`;return}
  setCats('');recent=[id,...recent.filter(x=>x!==id)].slice(0,12);save();
  const s=stockOf(it),p=priceOf(it),box=boxFor(it),mate=partner(it);
  const siblings=it.kind!=='pen'&&it.kind!=='other'?CATALOG.filter(x=>x.col===it.col):[];
  const views=it.img?[`<img src="${esc(it.img)}" alt="${esc(it.name)}">`]:[media(it)];
  const stockLine=s.state==='out'?`<span class="badge out">نفدت الكمية حالياً</span>`:s.state==='low'?`<span class="badge low">باقي ${s.n} فقط، اطلب قبل ما تخلص</span>`:s.state==='in'?`<span class="badge">متوفر</span>`:'';
  const swatch=x=>{const c=(COLORS.find(([k])=>(x.dial||'').startsWith(k))||['','#888'])[1];return`<a href="#/p/${x.id}" class="${x.id===id?'on':''}" title="${esc(x.id+' · '+x.name)}" aria-label="${esc(x.id+' '+x.name)}"><span style="background:${c}"></span></a>`};
  let qty=1;
  main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / <a href="#/c/${it.kind}">${KIND[it.kind]}</a> / ${esc(it.id)}</div>
  <div class="pdp">
   <div class="gal"><div class="main" id="gmain">${views[0]}</div>${it.img?'':`<p class="note">رسم توضيحي للون والشكل. نرسل لك صور القطعة الحقيقية على واتساب قبل تأكيد الطلب.</p>`}</div>
   <div class="info"><span class="code">${it.kind!=='other'?esc(it.id):''}</span><h1>${esc(it.name)}</h1><div class="col">${KIND[it.kind]} · <a href="#/c/${it.kind}">${esc(it.col)}</a></div>
    <hr><dl class="specs">${(it.specs||[]).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}${it.kind==='pen'?'':''}</dl>
    ${siblings.length>1?`<hr><div style="font-size:13px;color:var(--mute)">ألوان أخرى في ${esc(it.col)}</div><div class="swatches">${siblings.map(swatch).join('')}</div>`:''}
    <hr><ul class="perks"><li><svg width="18" height="18" viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="17.5" r="1.6" fill="currentColor"/><circle cx="17" cy="17.5" r="1.6" fill="currentColor"/></svg>التوصيل داخل عُمان، ونؤكد معك الرسوم والموعد على واتساب</li>
    <li><svg width="18" height="18" viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 9v11M4 13h16M12 9c-2-4-6-3-5 0M12 9c2-4 6-3 5 0" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>${box?`علبة هدية بـ ${f3(+box.price)} ر.ع تقدر تضيفها من السلة`:'تقدر تطلبها مغلّفة كهدية'}</li>
    <li><svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 1 3.2 6.4L4 20l1.4-3.4A8 8 0 0 1 4 12z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>تشوف صور القطعة الحقيقية قبل ما تدفع</li></ul>
   </div>
   <aside class="buy">${priceHTML(it,1)}${stockLine}
    <div style="display:flex;align-items:center;gap:10px"><span style="font-size:13px;color:var(--mute)">الكمية</span><div class="qty"><button id="qm" aria-label="أقل">−</button><span id="qv">1</span><button id="qp" aria-label="أكثر">+</button></div></div>
    <button class="btn gold block" id="addB" ${s.state==='out'||p==null?'disabled':''}>أضف إلى السلة</button>
    <button class="btn ink block" id="buyB" ${s.state==='out'||p==null?'disabled':''}>اشترِ الآن</button>
    <a class="btn wa block" target="_blank" rel="noopener" href="${waLink(`مرحباً، أبغى ${it.kind==='other'?it.name:'القطعة '+it.id+' ('+it.name+')'}${s.state==='out'?'، متى تتوفر؟':''}`)}">${s.state==='out'?'أبلغني لما تتوفر':'اسأل عنها على واتساب'}</a>
    <button class="btn ghost block" data-wish="${esc(id)}" id="wishB">${wish.includes(id)?'في المفضلة ♥':'أضف إلى المفضلة'}</button>
    ${navigator.share?`<button class="btn ghost block" id="shareB">شارك القطعة</button>`:''}
   </aside>
  </div>
  ${mate&&priceOf(mate)!=null&&p!=null?`<section class="fbt"><h2 class="serif" style="margin:0 0 12px;font-size:24px">يُشترى معها غالباً</h2><div class="items"><a class="it" href="#/p/${it.id}">${media(it)}</a><span class="plus">+</span><a class="it" href="#/p/${mate.id}">${media(mate)}</a>${box?`<span class="plus">+</span><div class="it">${giftSVG('علبة هدية')}</div>`:''}
   <div class="sum"><div>${esc(it.id)} + ${esc(mate.id)}${box?' + علبتين هدية':''}</div><div class="price">${f3(p+priceOf(mate)+(box?(+box.price)+(+(boxFor(mate)||{price:0}).price):0))}<small>ر.ع</small></div><button class="btn ink" id="fbtB" ${s.state==='out'||stockOf(mate).state==='out'?'disabled':''}>أضف الاثنين للسلة</button></div></div></section>`:''}
  <div class="sec"><h2>قطع مشابهة</h2><a href="#/c/${it.kind}">الكل ←</a></div><div class="rail">${similar(it).map(card).join('')}</div>
  <div class="mbuy">${priceHTML(it)}<button class="btn gold" id="addM" ${s.state==='out'||p==null?'disabled':''}>${s.state==='out'?'نفدت الكمية':'أضف إلى السلة'}</button></div>`;
  document.body.classList.add('pdp-page');
  const qv=$('#qv');$('#qm').onclick=()=>{qty=Math.max(1,qty-1);qv.textContent=qty};$('#qp').onclick=()=>{qty=Math.min(s.n||99,qty+1);qv.textContent=qty};
  $('#addB').onclick=()=>addToCart(id,qty);$('#addM').onclick=()=>addToCart(id,qty);
  $('#buyB').onclick=()=>{addToCart(id,qty,true);location.hash='#/cart'};
  const fb=$('#fbtB');if(fb)fb.onclick=()=>{addToCart(it.id,1,true);addToCart(mate.id,1,true);if(box)cart.forEach(l=>{if(l.id===it.id||l.id===mate.id)l.box=true});save();openDrawer(it.id)};
  const sh=$('#shareB');if(sh)sh.onclick=()=>navigator.share({title:'سيلفار · '+it.name,text:`${it.id} · ${it.name}`,url:location.href}).catch(()=>{});
  const gm=$('#gmain');if(it.img)gm.onclick=()=>gm.classList.toggle('zoom');
}
const SETS=[
 {t:'طقم المعرس',d:'ساعة تونو بذهبي وردي وقلم ذهبي فاخر، كل قطعة في علبتها.',ids:['W06','P11']},
 {t:'هدية الخريج',d:'قلم كلاسيكي أسود لأول توقيع في الوظيفة، مع ساعة بميناء أبيض.',ids:['P04','W15']},
 {t:'له ولها',d:'ساعتان بلون زمردي واحد، رجالية ونسائية.',ids:['W13','L03']},
 {t:'طقم المدير',d:'ساعة مربّعة بأرقام رومانية وقلم أسود وذهبي للمكتب.',ids:['W20','P02']},
 {t:'لمسة ذهبية لها',d:'ساعة نسائية بإطار مرصّع وميناء شمبانيا، وقلم ذهبي منقوش.',ids:['L01','P01']},
 {t:'الأسود بالكامل',d:'ساعة سوداء بالكامل مع قلم أسود لامع.',ids:['W17','P14']}];
function setPrice(s){let t=0;for(const id of s.ids){const it=byId(id),p=priceOf(it);if(p==null)return null;const b=boxFor(it);t+=p+(b?+b.price:0)}return t}
function viewSets(){setCats('#/sets');
  main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / أطقم جاهزة</div><div class="lhead"><div><h1>أطقم جاهزة</h1><p>كل طقم يوصلك وكل قطعة في علبة هدية، والسعر شامل العلب.</p></div></div>
  <div class="sets">${SETS.map((s,i)=>{const items=s.ids.map(byId),pr=setPrice(s),out=items.some(x=>stockOf(x).state==='out');
   return`<article class="set"><div class="pics">${items.map(x=>`<a href="#/p/${x.id}">${media(x)}</a>`).join('')}</div><h3>${s.t}</h3><p>${s.d}</p><p style="color:var(--gold);font-family:'Bodoni Moda';letter-spacing:.1em">${s.ids.join(' + ')}</p>
   <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">${pr!=null?`<span class="price">${f3(pr)}<small>ر.ع</small></span>`:'<span class="price na">السعر عند الطلب</span>'}<button class="btn ink" data-set="${i}" ${out||pr==null?'disabled':''}>${out?'غير متوفر':'أضف الطقم'}</button></div></article>`}).join('')}</div>`;
  $$('[data-set]').forEach(b=>b.onclick=()=>{const s=SETS[+b.dataset.set];s.ids.forEach(id=>addToCart(id,1,true));cart.forEach(l=>{if(s.ids.includes(l.id)&&boxFor(byId(l.id)))l.box=true});save();openDrawer(s.ids[0])});
}
let G={who:null,budget:null,taste:null};
function viewGift(){setCats('#/gift');
  const WHO=[['him','له'],['her','لها'],['grad','خريج أو خريجة'],['boss','مدير أو زميل'],['groom','معرس'],['pair','له ولها']];
  const TASTE=[['classic','كلاسيكي هادئ'],['gold','ذهبي لافت'],['dark','أسود وداكن'],['color','لون مميز']];
  const maxB=Math.max(...['men','ladies','pen'].map(k=>priceOf({kind:k})||0))*2+4||30;
  if(G.budget==null)G.budget=Math.round(maxB*.6);
  main.innerHTML=`<section class="gf"><h1>مُنسّق الهدية</h1><p>ثلاث إجابات سريعة، ونرشّح لك القطع الأنسب.</p>
   <div class="q">الهدية لمين؟</div><div class="opts">${WHO.map(([k,t])=>`<button class="opt${G.who===k?' on':''}" data-who="${k}">${t}</button>`).join('')}</div>
   <div class="q">الميزانية تقريباً: <b id="bv">${G.budget}</b> ر.ع</div><input type="range" id="bud" min="3" max="${Math.ceil(maxB)}" step="1" value="${G.budget}" aria-label="الميزانية بالريال">
   <div class="q">الذوق</div><div class="opts">${TASTE.map(([k,t])=>`<button class="opt${G.taste===k?' on':''}" data-taste="${k}">${t}</button>`).join('')}</div></section>
   <div class="gfres" id="gfres"></div>`;
  $$('[data-who]').forEach(b=>b.onclick=()=>{G.who=b.dataset.who;viewGift()});
  $$('[data-taste]').forEach(b=>b.onclick=()=>{G.taste=b.dataset.taste;viewGift()});
  const bud=$('#bud');bud.oninput=()=>{G.budget=+bud.value;$('#bv').textContent=G.budget;giftResults()};
  giftResults();
}
function giftResults(){const box=$('#gfres');if(!G.who){box.innerHTML=`<p style="color:var(--mute)">اختر لمين الهدية عشان تظهر الترشيحات.</p>`;return}
  const kinds={him:['men','pen'],her:['ladies','pen'],grad:['pen','men','ladies'],boss:['pen','men'],groom:['men','pen'],pair:['men','ladies']}[G.who];
  const tasteRe={classic:/أبيض|فضي|ستيل|كحلي|رمادي/,gold:/ذهبي|شمبانيا|وردي/,dark:/أسود/,color:/أخضر|أزرق|زمردي|عنّابي|موكا/}[G.taste]||/./;
  const pool=CATALOG.filter(it=>kinds.includes(it.kind)&&stockOf(it).state!=='out'&&priceOf(it)!=null&&priceOf(it)<=G.budget);
  pool.sort((a,b)=>(tasteRe.test(text(b))-tasteRe.test(text(a)))||(kinds.indexOf(a.kind)-kinds.indexOf(b.kind)));
  const top=pool.slice(0,8);
  const setFit=SETS.filter(s=>{const pr=setPrice(s);return pr!=null&&pr<=G.budget&&s.ids.some(id=>kinds.includes(byId(id).kind))&&s.ids.every(id=>stockOf(byId(id)).state!=='out')}).slice(0,2);
  box.innerHTML=top.length?`<div class="sec" style="margin-top:6px"><h2>نرشّح لك</h2></div><div class="grid">${top.map(card).join('')}</div>${setFit.length?`<div class="sec"><h2>أو طقم كامل ضمن ميزانيتك</h2><a href="#/sets">كل الأطقم ←</a></div><div class="sets">${setFit.map(s=>`<a class="set" href="#/sets"><div class="pics">${s.ids.map(id=>`<div>${media(byId(id))}</div>`).join('')}</div><h3>${s.t}</h3><span class="price">${f3(setPrice(s))}<small>ر.ع</small></span></a>`).join('')}</div>`:''}`
   :`<div class="empty"><p>ما في قطع ضمن هذه الميزانية حالياً. جرّب ترفع الميزانية شوي.</p></div>`;
}
function viewWish(){setCats('');const items=wish.map(byId).filter(Boolean);
  main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / المفضلة</div><div class="lhead"><div><h1>المفضلة</h1><p>${items.length} قطعة محفوظة على هذا الجهاز</p></div>${items.length?`<a class="btn wa" target="_blank" rel="noopener" href="${waLink('مرحباً، هذه القطع اللي عجبتني: '+items.map(i=>i.id).join('، '))}">أرسل القائمة على واتساب</a>`:''}</div>
  ${items.length?`<div class="grid">${items.map(card).join('')}</div>`:`<div class="empty"><p>اضغط ♡ على أي قطعة عشان تحفظها هنا.</p><a class="btn ink" href="#/c/all">تصفّح القطع</a></div>`}`}

/* ---------- cart + checkout ---------- */
const GOV=['مسقط','ظفار','مسندم','البريمي','الداخلية','شمال الباطنة','جنوب الباطنة','جنوب الشرقية','شمال الشرقية','الظاهرة','الوسطى'];
function lineHTML(l,compact){const it=byId(l.id);if(!it)return'';const b=boxFor(it);
  return`<div class="line"><a class="th" href="#/p/${it.id}">${media(it)}</a><div><h3>${it.kind!=='other'?esc(it.id)+' · ':''}${esc(it.name)}</h3><div class="sub">${KIND[it.kind]} · ${priceOf(it)!=null?f3(priceOf(it))+' ر.ع':'السعر عند الطلب'}</div>
   <div class="ctl"><div class="qty"><button data-q="${esc(l.id)}" data-d="-1" aria-label="أقل">−</button><span>${l.qty}</span><button data-q="${esc(l.id)}" data-d="1" aria-label="أكثر">+</button></div>
   ${b?`<label class="gbox"><input type="checkbox" data-box="${esc(l.id)}" ${l.box?'checked':''}> علبة هدية +${f3(+b.price)}</label>`:''}<button class="rm" data-rm="${esc(l.id)}">حذف</button></div></div>
   <b>${f3(lineTotal(l))}<small style="font-weight:400;color:var(--mute)"> ر.ع</small></b></div>`}
function bindLines(root,after){
  $$('[data-q]',root).forEach(b=>b.onclick=()=>{const l=cart.find(x=>x.id===b.dataset.q);if(!l)return;const it=byId(l.id),s=stockOf(it);const n=l.qty+(+b.dataset.d);if(n<1){cart=cart.filter(x=>x!==l)}else if(s.n!=null&&n>s.n){toast(`المتوفر ${s.n} فقط`);return}else l.qty=n;save();after()});
  $$('[data-rm]',root).forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==b.dataset.rm);save();after()});
  $$('[data-box]',root).forEach(c=>c.onchange=()=>{const l=cart.find(x=>x.id===c.dataset.box);if(l){l.box=c.checked;save();after()}});
}
function viewCart(){setCats('');
  const order=LS.get('buyer',{});
  if(!cart.length){main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / السلة</div><div class="empty"><h2 class="serif">سلتك فاضية</h2><p>ابدأ من الأكثر طلباً أو خل مُنسّق الهدية يختار لك.</p><a class="btn ink" href="#/c/all">تسوّق</a> <a class="btn ghost" href="#/gift">مُنسّق الهدية</a></div>`;return}
  main.innerHTML=`<div class="crumbs"><a href="#/">الرئيسية</a> / السلة</div><div class="lhead"><h1>السلة</h1></div>
  <div class="cartpage"><div><div class="lines" id="lines">${cart.map(l=>lineHTML(l)).join('')}</div>
   <form id="co" class="lines" style="margin-top:16px;padding:16px;display:grid;gap:12px" novalidate><h2 class="serif" style="margin:0;font-size:22px">بيانات التوصيل</h2>
    <div class="f"><label for="cn">الاسم</label><input id="cn" autocomplete="name" value="${esc(order.name||'')}" required></div>
    <div class="f"><label for="cp">رقم الهاتف</label><input id="cp" type="tel" inputmode="tel" autocomplete="tel" placeholder="9XXXXXXX" value="${esc(order.phone||'')}" required></div>
    <div class="f"><label for="cg">المحافظة</label><select id="cg" required><option value="">اختر</option>${GOV.map(g=>`<option${order.gov===g?' selected':''}>${g}</option>`).join('')}</select></div>
    <div class="f"><label for="cw">الولاية والمنطقة</label><input id="cw" autocomplete="address-level2" value="${esc(order.wil||'')}" required></div>
    <div class="f"><label for="cnote">ملاحظة أو إهداء (اختياري)</label><textarea id="cnote" placeholder="مثال: اكتبوا على الكرت «مبروك التخرج»"></textarea></div>
    <p class="err" id="coErr" hidden></p></form></div>
   <aside class="summary"><div class="r"><span>القطع (${cart.reduce((a,l)=>a+l.qty,0)})</span><b id="st">${f3(cartTotal())} ر.ع</b></div><div class="r" style="color:var(--mute);font-size:13px"><span>التوصيل</span><span>يُؤكَّد على واتساب</span></div>
    <div class="r tot"><span>المجموع</span><span id="tt">${f3(cartTotal())} ر.ع</span></div>
    <button class="btn wa block" id="send"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>أرسل الطلب على واتساب</button>
    <p style="font-size:12.5px;color:var(--mute);margin:0">ما فيه دفع في الموقع. يفتح واتساب برسالة فيها طلبك، ونؤكد معك السعر النهائي والتوصيل وطريقة الدفع.</p></aside></div>`;
  bindLines($('#lines'),viewCart);
  $('#send').onclick=()=>{const v=id=>$(id).value.trim();const name=v('#cn'),phone=v('#cp').replace(/\s/g,''),gov=v('#cg'),wil=v('#cw'),note=v('#cnote');const err=$('#coErr');
    if(!name||!gov||!wil||!/^(\+?968)?[279]\d{7}$/.test(phone)){err.textContent=!name?'اكتب الاسم.':!/^(\+?968)?[279]\d{7}$/.test(phone)?'اكتب رقم هاتف عُماني من 8 أرقام.':'اختر المحافظة واكتب الولاية.';err.hidden=false;return}
    err.hidden=true;LS.set('buyer',{name,phone,gov,wil});
    const lines=cart.map(l=>{const it=byId(l.id);const b=l.box&&boxFor(it);return`• ${it.kind!=='other'?it.id+' ':''}${it.name} × ${l.qty}${b?' + علبة هدية':''} = ${f3(lineTotal(l))} ر.ع`});
    const msg=`مرحباً سيلفار، أبغى أطلب:\n${lines.join('\n')}\n\nالمجموع: ${f3(cartTotal())} ر.ع (بدون التوصيل)\n\nالاسم: ${name}\nالهاتف: ${phone}\nالعنوان: ${gov}، ${wil}${note?`\nملاحظة: ${note}`:''}`;
    window.open(waLink(msg),'_blank','noopener');toast('فتحنا واتساب برسالة طلبك');
  };
}
function waLink(t){return`https://wa.me/${WA}?text=${encodeURIComponent(t)}`}
function openDrawer(justId){const d=$('#drawer'),b=$('#drawerBody');const it=byId(justId);
  const draw=()=>{b.innerHTML=`<div class="ph"><h3>${it?'أُضيفت للسلة':'السلة'}</h3><button class="x" data-close aria-label="إغلاق">×</button></div>
   <div class="pb">${cart.map(l=>lineHTML(l,1)).join('')||'<p style="padding:16px;color:var(--mute)">السلة فاضية.</p>'}</div>
   <div class="pf"><div style="display:flex;justify-content:space-between"><span>المجموع</span><b>${f3(cartTotal())} ر.ع</b></div><a class="btn gold block" href="#/cart" data-close>إتمام الطلب</a><button class="btn ghost block" data-close>كمّل التسوّق</button></div>`;
   bindLines(b,()=>{if(!cart.length){close()}else draw();badges()});$$('[data-close]',d).forEach(x=>x.onclick=close)};
  const close=()=>{d.hidden=true;document.removeEventListener('keydown',key)};const key=e=>{if(e.key==='Escape')close()};
  draw();d.hidden=false;document.addEventListener('keydown',key);setTimeout(()=>{const x=$('.x',d);x&&x.focus()},50);
}

/* ---------- search ---------- */
function bindSearch(){const f=$('#searchForm'),q=$('#q'),sg=$('#suggest'),cat=$('#searchCat');let sel=-1;
  const hide=()=>{sg.hidden=true;sel=-1};
  q.oninput=()=>{const v=norm(q.value.trim());if(!v){hide();return}const terms=v.split(/\s+/);
    const hits=ALL().filter(it=>(!cat.value||it.kind===cat.value)&&terms.every(w=>norm(text(it)).includes(w))).slice(0,6);
    sg.innerHTML=hits.length?hits.map(it=>`<a href="#/p/${it.id}"><span class="th">${media(it)}</span><span><b>${it.kind!=='other'?esc(it.id)+' · ':''}${esc(it.name)}</b><br><small>${KIND[it.kind]} · ${priceOf(it)!=null?f3(priceOf(it))+' ر.ع':''}</small></span></a>`).join(''):`<a href="#/search/${encodeURIComponent(q.value)}"><span>ابحث عن «${esc(q.value)}»</span></a>`;
    sg.hidden=false;sel=-1};
  q.onkeydown=e=>{const a=$$('a',sg);if(sg.hidden||!a.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('on',i===sel))}else if(e.key==='Enter'&&sel>=0){e.preventDefault();location.hash=a[sel].getAttribute('href');hide();q.blur()}else if(e.key==='Escape')hide()};
  f.onsubmit=e=>{e.preventDefault();const v=q.value.trim();hide();if(!v)return;const exact=byId(v.toUpperCase());location.hash=exact?'#/p/'+exact.id:(cat.value?`#/c/${cat.value}/`:'#/search/')+encodeURIComponent(v);q.blur()};
  document.addEventListener('click',e=>{if(!f.contains(e.target))hide()});sg.addEventListener('click',()=>{hide();q.value=''});
}

/* ---------- router ---------- */
let lastRoute='';
function render(soft){const h=location.hash||'#/';const parts=h.slice(2).split('/').map(decodeURIComponent);
  if(soft&&($('#drawer').hidden===false||parts[0]==='cart'||(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))))return;
  const keepScroll=soft&&h===lastRoute;const y=scrollY;
  if(h!==lastRoute&&!soft)F={cols:[],colors:[],avail:false,sort:F.sort};
  const r=parts[0];document.body.classList.remove('pdp-page');
  if(!r)viewHome();else if(r==='c')viewList(['men','ladies','pen','other','all'].includes(parts[1])?parts[1]:'all',parts[2]||'');else if(r==='search')viewList('all',parts[1]||'');
  else if(r==='p')viewProduct(parts[1]);else if(r==='sets')viewSets();else if(r==='gift')viewGift();else if(r==='cart')viewCart();else if(r==='wish')viewWish();else viewHome();
  if(keepScroll)scrollTo(0,y);else if(!soft){scrollTo(0,0);main.focus({preventScroll:true})}
  lastRoute=h;document.title=(r==='p'&&byId(parts[1])?byId(parts[1]).id+' · '+byId(parts[1]).name+' · ':'')+'سيلفار · ساعات وأقلام للهدايا';
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){e.preventDefault();addToCart(a.dataset.add)}const w=e.target.closest('[data-wish]');if(w){e.preventDefault();toggleWish(w.dataset.wish);if(w.id==='wishB')w.textContent=wish.includes(w.dataset.wish)?'في المفضلة ♥':'أضف إلى المفضلة'}});
window.addEventListener('hashchange',()=>{$('#drawer').hidden=true;render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastFetch>30000)fetchAdmin()});
window.addEventListener('storage',e=>{if(e.key==='silvar.cart'){cart=LS.get('cart',[]);badges()}});
setInterval(()=>{if(!document.hidden)fetchAdmin()},60000);
bindSearch();badges();setLive();render();fetchAdmin();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
