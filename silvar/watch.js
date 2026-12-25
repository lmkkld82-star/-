/* SILVAR watch illustrations: brand-free drawings built from each piece's case, dial and strap. */
(function(){
let N=0;
const METAL={steel:['#f4f6f7','#c4c9ce','#8c9297'],gold:['#fbe7b0','#d9ad57','#9a6d22'],rose:['#f8d6c4','#cf9478','#8f5a43'],black:['#4a4744','#1f1d1b','#0b0a0a']};
const DIAL={'أسود':'#151515','أبيض':'#f4f1ea','فضي':'#dcdde0','أزرق':'#1d3768','أخضر':'#1e5a3c','رمادي':'#62666b','شمبانيا':'#d9c08b','موكا':'#6d4b37','مفرّغ':'#1b1b1d','كحلي':'#1b2a4a','بني':'#6a432b'};
const STRAP={'أسود':'#1a1918','بني':'#7a4b2a','رمادي':'#6f7276','كحلي':'#1f2d4d','أخضر':'#24563b','أزرق':'#21407a'};
function metalOf(s){if(/وردي/.test(s))return'rose';if(/ذهبي/.test(s))return'gold';if(/أسود/.test(s))return'black';return'steel'}
function parseCase(s){s=(s||'').replace(/ذهبي وردي/g,'وردي');
  let m=s.match(/^(.*?)\s*بإطار\s*(.*)$/);
  if(m)return{body:metalOf(m[1]),bezel:/مرصّع|محزّز/.test(m[2])?metalOf(m[1]):metalOf(m[2]),studs:/مرصّع/.test(m[2]),flute:/محزّز/.test(m[2])};
  m=s.split(/\s+و/);
  if(m.length>1)return{body:metalOf(m[0]),bezel:metalOf(m[1])};
  const t=metalOf(s);return{body:t,bezel:t};
}
function dialOf(s){for(const k in DIAL)if((s||'').startsWith(k))return{c:DIAL[k],skel:k==='مفرّغ',light:/أبيض|فضي|شمبانيا/.test(k)};return{c:'#1a1a1a'}}
function strapOf(s){s=s||'';
  if(/ستيل وذهبي/.test(s))return{type:'two',a:'steel',b:'gold'};
  if(/^ذهبي وردي/.test(s))return{type:'metal',a:'rose'};
  if(/^ذهبي/.test(s))return{type:'metal',a:'gold'};
  if(/^ستيل/.test(s))return{type:'metal',a:'steel'};
  for(const k in STRAP)if(s.includes(k))return{type:/جلد/.test(s)?'leather':'rubber',c:STRAP[k]};
  return{type:'leather',c:'#2a2522'};
}
function grad(id,stops,x2=1,y2=1){return`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(v+amt*255)));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}

function strapSVG(p,st,w,topY,botY,cy,h){
  let out='',x=100-w/2;
  if(st.type==='metal'||st.type==='two'){
    const A=METAL[st.a],B=st.b?METAL[st.b]:A;
    out+=`<defs>${grad(p+'la',[A[2],A[0],A[1],A[0],A[2]],1,0)}${grad(p+'lb',[B[2],B[0],B[1],B[0],B[2]],1,0)}</defs>`;
    const link=(y,hh)=>{const c=w/3;return`<rect x="${x}" y="${y}" width="${c}" height="${hh}" rx="2" fill="url(#${p}la)"/><rect x="${x+c}" y="${y}" width="${c}" height="${hh}" rx="2" fill="url(#${p}lb)"/><rect x="${x+2*c}" y="${y}" width="${c}" height="${hh}" rx="2" fill="url(#${p}la)"/>`};
    for(let y=topY;y<cy-h/2+6;y+=13)out+=link(y,12);
    for(let y=cy+h/2-6;y<botY;y+=13)out+=link(y,12);
  }else{
    const c=st.c;out+=`<defs>${grad(p+'st',[shade(c,-.12),shade(c,.1),c,shade(c,-.14)],1,0)}</defs>`;
    out+=`<path d="M${x+3} ${topY} h${w-6} l3 ${cy-topY} h-${w} z" fill="url(#${p}st)"/><path d="M${x} ${cy} h${w} l-3 ${botY-cy} h-${w-6} z" fill="url(#${p}st)"/>`;
    if(st.type==='leather'){const sc=shade(c,.32);out+=`<path d="M${x+8} ${topY+6} V${cy-h/2} M${x+w-8} ${topY+6} V${cy-h/2} M${x+8} ${cy+h/2} V${botY-6} M${x+w-8} ${cy+h/2} V${botY-6}" stroke="${sc}" stroke-width="1.2" stroke-dasharray="4 3" opacity=".8"/>`;
      out+=`<g fill="${shade(c,-.25)}"><circle cx="100" cy="${botY-48}" r="2.6"/><circle cx="100" cy="${botY-34}" r="2.6"/><circle cx="100" cy="${botY-20}" r="2.6"/></g>`}
    else out+=`<g stroke="${shade(c,-.2)}" stroke-width="2" opacity=".7">${[0,1,2,3].map(i=>`<path d="M${x+6} ${topY+14+i*14} h${w-12}"/><path d="M${x+6} ${botY-14-i*14} h${w-12}"/>`).join('')}</g>`;
  }
  return out;
}
function hands(cx,cy,r,col,light){const hc=col;return`<g stroke-linecap="round"><path d="M${cx} ${cy} L${cx-r*.42} ${cy-r*.3}" stroke="${hc}" stroke-width="${r*.085}"/><path d="M${cx} ${cy} L${cx+r*.5} ${cy-r*.62}" stroke="${hc}" stroke-width="${r*.06}"/><path d="M${cx} ${cy+r*.18} L${cx} ${cy-r*.82}" stroke="${light?'#a8323a':'#c9a35a'}" stroke-width="${r*.02}"/><circle cx="${cx}" cy="${cy}" r="${r*.06}" fill="${hc}"/></g>`}
function markers(cx,cy,r,col,roman,shape){
  let o='';const R=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){const a=(i*30-90)*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
    if(roman){if(i%3&&shape!=='sq')continue;const rr=r*(shape==='sq'?.72:.74);const x=cx+cs*rr,y=cy+sn*rr+r*.07;o+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Bodoni Moda,serif" font-size="${(i%3?r*.14:r*.2).toFixed(1)}" text-anchor="middle" fill="${col}">${R[i]}</text>`}
    else{const a1=r*.78,a2=i%3?r*.88:r*.92;o+=`<path d="M${(cx+cs*a1).toFixed(1)} ${(cy+sn*a1).toFixed(1)} L${(cx+cs*a2).toFixed(1)} ${(cy+sn*a2).toFixed(1)}" stroke="${col}" stroke-width="${i%3?r*.03:r*.055}" stroke-linecap="round"/>`}}
  return o;
}
function diamonds(cx,cy,r,col){let o='';for(let i=0;i<12;i++){if(i===3)continue;const a=(i*30-90)*Math.PI/180;o+=`<circle cx="${(cx+Math.cos(a)*r*.8).toFixed(1)}" cy="${(cy+Math.sin(a)*r*.8).toFixed(1)}" r="${(r*.045).toFixed(1)}" fill="#fff" stroke="${col}" stroke-width=".6"/>`}return o}
function skeleton(cx,cy,r,p){let o=`<g opacity=".9" fill="none" stroke="#b9a275" stroke-width="1.1">`;
  [[-.28,-.22,.3],[.3,.18,.26],[-.12,.36,.18]].forEach(([dx,dy,rr])=>{const x=cx+dx*r,y=cy+dy*r,R=rr*r;o+=`<circle cx="${x}" cy="${y}" r="${R}"/><circle cx="${x}" cy="${y}" r="${R*.35}"/>`;for(let k=0;k<12;k++){const a=k*30*Math.PI/180;o+=`<path d="M${x+Math.cos(a)*R} ${y+Math.sin(a)*R} l${Math.cos(a)*3} ${Math.sin(a)*3}"/>`}});
  return o+`</g>`}

window.watchSVG=function(it,o={}){
  const p='w'+(++N)+'_';
  const cs=parseCase(it.case),dl=dialOf(it.dial),st=strapOf(it.strap);
  const style=it.style,roman=/روماني/.test(it.dial)||style==='roman'||style==='square';
  const B=METAL[cs.body],Z=METAL[cs.bezel];
  const handCol=dl.light?'#2a2622':(cs.bezel==='gold'||cs.body==='gold'?'#e7c477':cs.bezel==='rose'?'#efc0a3':'#e9ecef');
  const mk=dl.light?'#3a342d':'#d9d3c7';
  let W,H,body='',lady=/lady|fluted|mini/.test(style);
  const cx=100,cy=180;
  let defs=`<defs>${grad(p+'b',[B[0],B[1],B[2]])}${grad(p+'z',[Z[0],Z[2],Z[1],Z[0]])}<radialGradient id="${p}d" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${shade(dl.c,.16)}"/><stop offset=".55" stop-color="${dl.c}"/><stop offset="1" stop-color="${shade(dl.c,-.12)}"/></radialGradient><linearGradient id="${p}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="${p}s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity=".28"/></filter></defs>`;
  if(style==='rect'){W=68;H=92;
    body=`<rect x="${cx-W/2-4}" y="${cy-H/2}" width="${W+8}" height="${H}" rx="6" fill="url(#${p}b)"/><rect x="${cx-W/2+3}" y="${cy-H/2+6}" width="${W-6}" height="${H-12}" rx="3" fill="url(#${p}d)"/>`+
    `<g font-family="Bodoni Moda,serif" fill="${mk}" text-anchor="middle" font-size="11"><text x="${cx}" y="${cy-H/2+22}">XII</text><text x="${cx}" y="${cy+H/2-12}">VI</text><text x="${cx+W/2-11}" y="${cy+4}">III</text><text x="${cx-W/2+11}" y="${cy+4}">IX</text></g>`+hands(cx,cy,34,handCol,dl.light)+`<rect x="${cx+W/2+4}" y="${cy-6}" width="6" height="12" rx="2" fill="url(#${p}z)"/><circle cx="${cx+W/2+11}" cy="${cy}" r="3.5" fill="#24407a"/>`;
  }else if(style==='square'||style==='roman'){W=style==='square'?84:86;H=W;
    body=`<rect x="${cx-W/2}" y="${cy-H/2}" width="${W}" height="${H}" rx="${style==='square'?16:10}" fill="url(#${p}z)"/><rect x="${cx-W/2+8}" y="${cy-H/2+8}" width="${W-16}" height="${H-16}" rx="${style==='square'?10:6}" fill="url(#${p}d)"/>`+
    (style==='square'?[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>`<circle cx="${cx+a*(W/2-5)}" cy="${cy+b*(H/2-5)}" r="2.2" fill="${Z[2]}"/>`).join(''):'')+
    markers(cx,cy,W*.46,mk,true,'sq')+(style==='roman'?`<rect x="${cx+16}" y="${cy-4}" width="11" height="9" fill="#f4f1ea"/>`:'')+hands(cx,cy,W*.42,handCol,dl.light)+`<rect x="${cx+W/2}" y="${cy-6}" width="7" height="12" rx="2" fill="url(#${p}b)"/>`;
  }else if(style==='tonneau'){W=96;H=112;
    const path=(w,h)=>`M${cx-w/2+6} ${cy-h/2} Q${cx} ${cy-h/2-8} ${cx+w/2-6} ${cy-h/2} Q${cx+w/2+6} ${cy} ${cx+w/2-6} ${cy+h/2} Q${cx} ${cy+h/2+8} ${cx-w/2+6} ${cy+h/2} Q${cx-w/2-6} ${cy} ${cx-w/2+6} ${cy-h/2}Z`;
    body=`<path d="${path(W+10,H)}" fill="url(#${p}b)"/><path d="${path(W,H-10)}" fill="url(#${p}z)"/><path d="${path(W-18,H-28)}" fill="url(#${p}d)"/>`+
    [[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[0,1]].map(([a,b])=>`<circle cx="${cx+a*(W/2-10)}" cy="${cy+b*(H/2-9)}" r="2.4" fill="${B[0]}" stroke="${B[2]}" stroke-width=".6"/>`).join('')+
    (dl.skel?skeleton(cx,cy,40,p):[[-16,0],[16,0],[0,18]].map(([dx,dy])=>`<circle cx="${cx+dx}" cy="${cy+dy}" r="10" fill="none" stroke="${mk}" stroke-width="1" opacity=".7"/><circle cx="${cx+dx}" cy="${cy+dy}" r="1.2" fill="${mk}"/>`).join(''))+
    `<g font-family="Bodoni Moda,serif" fill="${mk}" font-size="13" text-anchor="middle"><text x="${cx}" y="${cy-30}">12</text></g>`+hands(cx,cy,40,handCol,dl.light)+
    `<rect x="${cx+W/2+3}" y="${cy-7}" width="8" height="14" rx="2" fill="url(#${p}b)"/><rect x="${cx+W/2}" y="${cy-26}" width="6" height="9" rx="2" fill="url(#${p}b)"/><rect x="${cx+W/2}" y="${cy+17}" width="6" height="9" rx="2" fill="url(#${p}b)"/>`;
  }else{ // round + ladies
    const R=style==='round'?50:style==='mini'?36:42;W=H=R*2;
    let bez=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${p}z)"/>`;
    if(cs.studs){let s='';const n=Math.round(R*1.1);for(let i=0;i<n;i++){const a=i/n*2*Math.PI;s+=`<circle cx="${(cx+Math.cos(a)*(R-5)).toFixed(1)}" cy="${(cy+Math.sin(a)*(R-5)).toFixed(1)}" r="2.6" fill="#fffdf6" stroke="${Z[2]}" stroke-width=".5"/>`}bez+=s}
    if(cs.flute){let s='';for(let i=0;i<60;i++){const a=i/60*2*Math.PI;s+=`<path d="M${(cx+Math.cos(a)*(R-9)).toFixed(1)} ${(cy+Math.sin(a)*(R-9)).toFixed(1)} L${(cx+Math.cos(a)*(R-1)).toFixed(1)} ${(cy+Math.sin(a)*(R-1)).toFixed(1)}" stroke="${Z[2]}" stroke-width="1"/>`}bez+=s}
    const dr=R-(cs.studs||cs.flute?10:style==='round'?6:7);
    body=bez+`<circle cx="${cx}" cy="${cy}" r="${dr}" fill="url(#${p}d)"/>`+
      (lady&&!roman?diamonds(cx,cy,dr,Z[2]):markers(cx,cy,dr,mk,roman))+
      (!roman&&(lady||style==='round')?`<rect x="${cx+dr*.55}" y="${cy-5}" width="${dr*.24}" height="10" fill="#f6f3ec" stroke="${Z[2]}" stroke-width=".6"/>`:'')+
      hands(cx,cy,dr,handCol,dl.light)+`<rect x="${cx+R-1}" y="${cy-6}" width="8" height="12" rx="3" fill="url(#${p}z)"/>`;
  }
  const sw=lady?(style==='mini'?44:52):style==='tonneau'?60:style==='round'?56:style==='rect'?48:56;
  const svg=`<svg viewBox="18 56 164 248" role="img" aria-label="${o.label||('رسم توضيحي للقطعة '+it.id)}" xmlns="http://www.w3.org/2000/svg">${defs}<g filter="url(#${p}s)">${strapSVG(p,st,sw,8,352,cy,H)}<g>${body}</g></g><ellipse cx="${cx-14}" cy="${cy-H/4}" rx="${W*.3}" ry="${H*.18}" fill="url(#${p}g)" opacity=".6" transform="rotate(-25 ${cx-14} ${cy-H/4})"/></svg>`;
  return svg;
};
window.giftSVG=function(label){return`<svg viewBox="0 0 120 120" role="img" aria-label="${label||'منتج'}"><defs><linearGradient id="gx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2723"/><stop offset="1" stop-color="#0f0e0d"/></linearGradient></defs><rect x="22" y="44" width="76" height="56" rx="6" fill="url(#gx)"/><rect x="16" y="34" width="88" height="18" rx="5" fill="#1d1a17"/><rect x="55" y="34" width="10" height="66" fill="#CDB078"/><path d="M60 34c-10-14-26-10-20 0M60 34c10-14 26-10 20 0" fill="none" stroke="#CDB078" stroke-width="4"/></svg>`};
})();
