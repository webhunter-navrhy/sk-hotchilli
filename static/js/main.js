(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var b=$('.burger'),nav=$('#menu');
function menu(o){b.setAttribute('aria-expanded',o);nav.classList.toggle('on',o)}
b.addEventListener('click',function(){menu(b.getAttribute('aria-expanded')!=='true')});
nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
if(!$('#d-plavby'))return;
var P=JSON.parse($('#d-plavby').textContent),N=JSON.parse($('#d-nastup').textContent);
var najdi=function(id){return P.filter(function(p){return p.id===id})[0]};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var NB='\u00a0';

/* ---------- mapa ---------- */
var mapa=$('#mapa'),rieka=$('#rieka'),rameno=$('#rameno'),trasa=$('#trasa'),panel=$('#panel'),zoznam=$('#zoznam'),vyber=zoznam.parentNode;
var Z={orth:[80,128,0,-26,'middle','Orth'],hainburg:[235,196,0,40,'middle','Hainburg'],devin:[372,118,16,-24,'start','Devín'],karlovka:[482,182,0,44,'middle','Karlova Ves'],
hrad:[590,159,0,-32,'middle','Hrad'],centrum:[690,184,6,-46,'middle','Centrum'],marina:[772,206,26,-14,'start','Vlčie hrdlo'],jarovecke:[734,356,-22,8,'end','Jarovecké rameno'],
danubiana:[880,402,-6,46,'end','Danubiana'],hamuliakovo:[950,427,40,42,'end','Hamuliakovo']};
function vzorky(c){var L=c.getTotalLength(),o=[];for(var i=0;i<=160;i++){var q=c.getPointAtLength(L*i/160);o.push([q.x,q.y])}return o}
var VR=vzorky(rieka),VJ=vzorky(rameno);
function blizko(V,z){var m=1e9,k=0;V.forEach(function(q,i){var d=Math.pow(q[0]-z[0],2)+Math.pow(q[1]-z[1],2);if(d<m){m=d;k=i}});return k}
function usek(V,a,c){var i=blizko(V,Z[a]),j=blizko(V,Z[c]);return i<=j?V.slice(i,j+1):V.slice(j,i+1).reverse()}
Object.keys(Z).forEach(function(k){var z=Z[k],V=k==='jarovecke'?VJ:VR,q=V[blizko(V,z)];
var g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','bod');g.dataset.z=k;
g.innerHTML='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="6.5"/><text x="'+(q[0]+z[2])+'" y="'+(q[1]+z[3])+'" text-anchor="'+z[4]+'">'+z[5]+'</text>';$('#body').appendChild(g);z.q=q});
function cesta(p){
 if(p.id==='jarovecke')return [usek(VJ,'marina','jarovecke'),['marina','jarovecke']];
 if(p.id==='nabrezie-jarovecke')return [usek(VR,'karlovka','marina').concat(usek(VJ,'marina','jarovecke')),['karlovka','hrad','centrum','marina','jarovecke']];
 if(p.id==='danubiana')return [usek(VJ,'marina','danubiana'),['marina','jarovecke','danubiana']];
 if(p.id==='rameno-devin')return [usek(VR,'devin','marina').concat(usek(VJ,'marina','danubiana'),usek(VR,'danubiana','hamuliakovo')),['devin','marina','jarovecke','hamuliakovo']];
 var s=['marina','centrum','hrad','karlovka','devin','hainburg','orth'];return [usek(VR,'marina',p['do']),s.slice(0,s.indexOf(p['do'])+1)];
}
var akt=null,uzka=matchMedia('(max-width:900px)');
function pohlad(body){
 var x=0,y=0,w=1000,h=480;
 if(uzka.matches){var X=body.map(function(k){return Z[k].q[0]}),Y=body.map(function(k){return Z[k].q[1]});
  var x0=Math.min.apply(0,X)-75,x1=Math.max.apply(0,X)+105,y0=Math.min.apply(0,Y)-70,y1=Math.max.apply(0,Y)+70;
  w=Math.max(x1-x0,430);h=Math.max(y1-y0,w*.55);x=(x0+x1-w)/2;y=(y0+y1-h)/2;x=Math.max(-20,Math.min(x,1020-w));}
 mapa.setAttribute('viewBox',[x,y,w,h].map(Math.round).join(' '));
 var sirka=mapa.getBoundingClientRect().width||600;mapa.style.setProperty('--fs',(14.5*w/sirka).toFixed(1)+'px');
 if(uzka.matches){for(var k=0;k<3;k++){
  // na mobile výrez rozšírime tak, aby sa zmestili celé popisky trasy
  var a=x,b=y,c=x+w,d=y+h;
  $$('.bod',mapa).forEach(function(g){if(body.indexOf(g.dataset.z)<0)return;var t=g.getBBox(),m=g.transform.baseVal.consolidate(),tx=m?m.matrix.e:0,ty=m?m.matrix.f:0;
   a=Math.min(a,t.x+tx-14);b=Math.min(b,t.y+ty-14);c=Math.max(c,t.x+tx+t.width+14);d=Math.max(d,t.y+ty+t.height+14)});
  x=a;y=b;w=c-a;h=d-b;
  mapa.setAttribute('viewBox',[x,y,w,h].map(Math.round).join(' '));
  mapa.style.setProperty('--fs',(14.5*w/sirka).toFixed(1)+'px')}}
}
function kresli(p){
 var c=cesta(p);
 $$('.bod',mapa).forEach(function(g){g.classList.toggle('on',c[1].indexOf(g.dataset.z)>-1)});pohlad(c[1]);
 trasa.classList.remove('kresli');trasa.setAttribute('d','M'+c[0].map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1)}).join('L'));
 if(!calm)trasa.getBoundingClientRect();trasa.classList.add('kresli');
}
function umiestni(){var t=$('.pl[aria-expanded=true]');if(uzka.matches&&t)t.parentNode.appendChild(panel);else if(panel.parentNode!==vyber)vyber.appendChild(panel)}
function sekt(p){return 'V cene sekt '+(p.sekt||'1× pre 1 až 7 osôb, 2× pre 8 až 11 osôb')+' a minerálky.'}
function ukaz(id){
 var p=najdi(id);akt=id;
 $$('.pl').forEach(function(t){t.setAttribute('aria-expanded',t.dataset.id===id)});umiestni();
 $$('[data-f]').forEach(function(d){d.hidden=d.dataset.f!==id});
 $('#d-nazev').textContent=p.nazev;$('#d-popis').textContent=p.popis;
 var r=p.ceny?[['1 až 7 osôb',p.ceny[0]],['8 až 9 osôb',p.ceny[1]],['10 až 11 osôb',p.ceny[2]]]:[['2 osoby cez deň',150],['2 osoby večer',180],['4 osoby cez deň',180],['4 osoby večer',210]];
 $('#d-ceny').innerHTML=r.map(function(x){return '<tr><td>'+x[0]+'</td><td>'+x[1]+NB+'€</td></tr>'}).join('');
 $('#d-sekt').textContent=sekt(p);kresli(p);
}
zoznam.addEventListener('click',function(e){var t=e.target.closest('.pl');if(!t)return;
 var pred=t.getBoundingClientRect().top;ukaz(t.dataset.id);
 if(uzka.matches){var po=t.getBoundingClientRect().top;window.scrollBy({top:po-pred,behavior:'instant'})}});
uzka.addEventListener('change',function(){umiestni();kresli(najdi(akt))});
window.addEventListener('resize',function(){if(akt)pohlad(cesta(najdi(akt))[1])});

/* ---------- rezervácia ---------- */
var F=$('#rez'),S={plavba:'nabrezie',osoby:6,datum:null,nastup:'marina',poukaz:false};
var dnes=new Date();dnes.setHours(0,0,0,0);var min=new Date(dnes);min.setDate(min.getDate()+2);
var max=new Date(dnes);max.setMonth(max.getMonth()+12);
var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var zIso=function(s){var a=s.split('-');return new Date(+a[0],a[1]-1,+a[2])};
var mes=new Date(min.getFullYear(),min.getMonth()+(min.getDate()>27?1:0),1);
/* západ slnka pre Bratislavu (48,14 N; 17,11 E) */
function zapad(d){var r=Math.PI/180,n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)-Date.UTC(2000,0,1,12))/864e5);
 var J=n-17.11/360,M=(357.5291+.98560028*J)%360,C=1.9148*Math.sin(M*r)+.02*Math.sin(2*M*r),l=(M+C+282.9372)%360;
 var T=2451545+J+.0053*Math.sin(M*r)-.0069*Math.sin(2*l*r),de=Math.asin(Math.sin(l*r)*Math.sin(23.44*r));
 var w=Math.acos((Math.sin(-.833*r)-Math.sin(48.14*r)*Math.sin(de))/(Math.cos(48.14*r)*Math.cos(de)))/r;
 return new Date((T+w/360-2440587.5)*864e5).toLocaleTimeString('sk-SK',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Bratislava'})}
function hod(a,z){var o=[];for(;a<=z;a++)o.push(a+':00');return o}
function casy(){var p=najdi(S.plavba),s=$('#r-cas'),v=s.value,o;
 if(S.poukaz)o=['Cez deň','Večer'];else if(p.id==='zapad')o=['Pri západe slnka'];else if(p.id==='vecerna')o=hod(18,22);else if(p.id==='romanticka')o=hod(10,22);else if(p.skupina==='dlhe')o=hod(9,15);else o=hod(9,20);
 s.innerHTML=o.map(function(x){return '<option>'+x+'</option>'}).join('');if(o.indexOf(v)>-1)s.value=v;else if(o.indexOf('14:00')>-1)s.value='14:00'}
function vecer(){var v=$('#r-cas').value;return v==='Večer'||parseInt(v,10)>=18}
function dni(){var g=$('#k-dni'),h='',prvy=(mes.getDay()+6)%7,n=new Date(mes.getFullYear(),mes.getMonth()+1,0).getDate();
 $('#k-mes').textContent=mes.toLocaleDateString('sk-SK',{month:'long',year:'numeric'});
 for(var i=0;i<prvy;i++)h+='<span></span>';
 for(i=1;i<=n;i++){var d=new Date(mes.getFullYear(),mes.getMonth(),i),s=iso(d);h+='<button type="button" data-d="'+s+'" aria-pressed="'+(S.datum===s)+'" aria-label="'+d.toLocaleDateString('sk-SK',{weekday:'long',day:'numeric',month:'long'})+'"'+(d<min||d>max?' disabled':'')+'>'+i+'</button>'}
 g.innerHTML=h;$('#k-pred').disabled=mes<=min;$('#k-dal').disabled=new Date(mes.getFullYear(),mes.getMonth()+1,1)>max}
$('#k-pred').onclick=function(){mes.setMonth(mes.getMonth()-1);dni()};$('#k-dal').onclick=function(){mes.setMonth(mes.getMonth()+1);dni()};
$('#k-dni').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;S.datum=t.dataset.d;dni();var n=$('[data-d="'+S.datum+'"]');n&&n.focus({preventScroll:true});chyba($('#kal'),'');suhrn()});
function strop(){var p=najdi(S.plavba);return p.id==='romanticka'?4:(p.max||22)}
function suhrn(sprava){
 var p=najdi(S.plavba),rom=p.id==='romanticka',m=strop(),pozn=sprava||'';
 if(S.osoby>m){S.osoby=m;pozn=rom?'Romantická plavba je pre 2 až 4 osoby. Pre väčšiu partiu vyberte Nábrežie Bratislavy.':'Na túto plavbu vypláva jedna loď, najviac 11 osôb.'}
 var dopyt=S.osoby>11;if(dopyt&&!pozn)pozn='Pre 12 až 22 osôb pripravíme dve lode. Cenu vám pošleme e-mailom.';
 var pz=$('#r-pozn');pz.hidden=!pozn;pz.textContent=pozn;$('#r-osoby').textContent=S.osoby;$('#r-plavba').value=S.plavba;$('#r-poukaz').checked=S.poukaz;
 $$('#r-nastup input').forEach(function(i){i.disabled=!!p.len_marina&&i.value!=='marina'});if(p.len_marina)S.nastup='marina';
 $('#r-nastup input[value='+S.nastup+']').checked=true;
 var vCene=rom&&vecer();
 $$('#r-nastup label').forEach(function(l,i){$('b',l).textContent=(!N[i].cena||vCene)?'v cene':'+'+N[i].cena+NB+'€'});
 $('.s-datum').hidden=S.poukaz&&!rom;$('#kal').hidden=S.poukaz;$('.s-datum legend').textContent=S.poukaz?'Kedy bude plavba':'Dátum a čas';$('.s-nastup').hidden=S.poukaz;$('.s-platba').hidden=dopyt;
 $('.casy label').firstChild.textContent=S.poukaz?'Časť dňa':'Čas vyplávania';
 var sl=$('#r-slnko');sl.textContent=S.poukaz?'Večer je plavba o 30'+NB+'€ drahšia.':(S.datum?'V tento deň zapadá slnko o '+zapad(zIso(S.datum))+'. ':'')+(rom?'Od 18:00 platí večerná cena. ':'')+'Presný čas vám potvrdíme e-mailom.';
 var n=N.filter(function(x){return x.id===S.nastup})[0],zak=rom?p.ceny_rom[vecer()?'vecer':'den'][S.osoby>2?1:0]:p.ceny[S.osoby<8?0:S.osoby<10?1:2],pr=S.poukaz||vCene?0:n.cena;
 $('#l-nazev').textContent=p.nazev;$('#l-datum').textContent=S.poukaz?'vyberie obdarovaný':S.datum?zIso(S.datum).toLocaleDateString('sk-SK',{weekday:'short',day:'numeric',month:'numeric',year:'numeric'}):'zatiaľ nevybraný';
 $('#l-cas').textContent=S.poukaz&&!rom?'podľa dohody':$('#r-cas').value;$('#l-osoby').textContent=S.osoby;$('#l-nastup').textContent=S.poukaz?'podľa dohody':n.nazev;
 var c=$('#l-cena');c.classList.toggle('txt',dopyt);c.textContent=dopyt?'Cena na požiadanie':(zak+pr)+NB+'€';
 $('#l-roz').textContent=dopyt?'Dve lode':pr?'Plavba '+zak+NB+'€ + nástup '+pr+NB+'€':'Cena za celú loď';
 $('#l-tl').textContent=dopyt?'Poslať dopyt':S.poukaz?'Objednať poukaz':'Rezervovať a zaplatiť';zarez();
}
function zarez(){var l=$('.listok');l.style.setProperty('--z',($('.l-c').offsetTop-0)+'px')}
window.addEventListener('resize',zarez);
function nastav(o){Object.keys(o).forEach(function(k){S[k]=o[k]});casy();suhrn()}
$('#r-plavba').onchange=function(){nastav({plavba:this.value})};
$$('.pocet button').forEach(function(t){t.onclick=function(){var n=S.osoby+ +t.dataset.k;
 if(n<1)return;if(n>strop()){var o=S.osoby;S.osoby=n>22?22:n;suhrn(n>22?'Dve lode odvezú najviac 22 osôb.':'');return}S.osoby=n;suhrn()}});
$('#r-poukaz').onchange=function(){nastav({poukaz:this.checked})};$('#r-cas').onchange=function(){suhrn()};
$('#r-nastup').onchange=function(e){S.nastup=e.target.value;suhrn()};
var Q=$('#rychlo');Q.datum.min=iso(min);Q.datum.max=iso(max);
function chod(){$('#rezervacia').scrollIntoView()}
Q.addEventListener('submit',function(e){e.preventDefault();var o={plavba:Q.plavba.value,osoby:Math.max(1,Math.min(22,parseInt(Q.osoby.value,10)||6)),poukaz:false};
 if(Q.datum.value){var d=zIso(Q.datum.value);if(d>=min&&d<=max){o.datum=Q.datum.value;mes=new Date(d.getFullYear(),d.getMonth(),1)}}
 nastav(o);dni();ukaz(o.plavba);chod()});
$('#d-rez').addEventListener('click',function(){nastav({plavba:akt,poukaz:false})});
document.addEventListener('click',function(e){var a=e.target.closest('[data-vyber],[data-osoby],[data-poukaz]');if(!a)return;
 if(a.dataset.vyber){ukaz(a.dataset.vyber);nastav({plavba:a.dataset.vyber});
  if(uzka.matches){e.preventDefault();$('.pl[aria-expanded=true]').scrollIntoView()}}
 if(a.dataset.osoby)nastav({plavba:'nabrezie',osoby:+a.dataset.osoby,poukaz:false});
 if('poukaz' in a.dataset)nastav({poukaz:true})});
function chyba(el,t){var h=el.parentNode.querySelector('.chyba');if(h)h.remove();if(el.matches('input'))el.setAttribute('aria-invalid',!!t);
 if(t){h=document.createElement('p');h.className='chyba';h.setAttribute('role','alert');h.textContent=t;el.after(h)}return !!t}
F.addEventListener('submit',function(e){e.preventDefault();var z=null;
 function k(el,zle,t){if(chyba(el,zle?t:'')&&!z)z=el}
 k($('#kal'),!S.poukaz&&!S.datum,'Vyberte dátum plavby.');k(F.meno,!F.meno.value.trim(),'Doplňte meno.');k(F.email,!/^\S+@\S+\.\S+$/.test(F.email.value),'Doplňte e-mail, pošleme naň potvrdenie.');
 if(z){z.scrollIntoView({block:'center'});if(z.focus)z.focus({preventScroll:true});return}
 var h=$('#hotovo');h.hidden=false;h.innerHTML='<strong>Takto by to fungovalo naostro</strong>Toto je ukážka: rezervácia sa neodoslala a žiadna platba neprebehla. Na hotovom webe by teraz nasledovala platba a potvrdenie na váš e-mail.';h.focus()});
ukaz('nabrezie');casy();dni();suhrn();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){zarez();pohlad(cesta(najdi(akt))[1])});
})();
