// Estado y reglas del día. Sin DOM, para poder probarlo.
import {EJ,ALIM,RUTINA,RUTINA1,ESTIRAR,fase} from './datos.js';
// El día va de 00:00 a 24:00. Si el horario de comida cruza la medianoche, su fin se guarda como 1440 + minutos.
// Los datos personales no están en este código: vienen del teléfono o de lo que se carga al empezar.
let PERS={};export const personal=(o)=>{if(o&&typeof o==='object')PERS=o;return PERS};
export const metas=S=>(S.cfg&&S.cfg.metas)||PERS.metas||[];
export const prot=S=>{const m=metas(S).at(-1);return m?Math.max(90,Math.round(m[1]*1.6/10)*10):120};
export const p2=n=>String(n).padStart(2,'0');
export const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
export const deIso=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)};
export const mas=(s,n)=>{const d=deIso(s);d.setDate(d.getDate()+n);return iso(d)};
export const entre=(a,b)=>Math.round((deIso(b)-deIso(a))/864e5);
export const hhmm=m=>m===1440?'24:00':`${p2(Math.floor(m/60)%24)}:${p2(m%60)}`;
export const aMin=s=>{const[h,m]=s.split(':').map(Number);return h*60+m};
export function ahora(d=new Date()){const m=d.getHours()*60+d.getMinutes();return{f:iso(d),m}}
export const nuevo=()=>({v:1,corte:0,cfg:null,dias:{},med:[],propios:[]});
export const semana=(S,f)=>Math.max(1,Math.floor(entre(S.cfg.inicio,f)/7)+1);
export function ventana(S,f){const d=S.dias[f];if(d&&d.win)return d.win;const c=S.cfg,s=semana(S,f);const ad=s===1?120:s===2?60:0;return[Math.max(0,c.ini-ad),c.fin]}
// Minuto de hoy hasta el que llega el horario de comida de ayer (negativo si terminó antes de medianoche).
export const cola=(S,f)=>ventana(S,mas(f,-1))[1]-1440;
export const enHora=(S,f,t)=>{const[a,b]=ventana(S,f);return(t>=a&&t<=b)||t<=cola(S,f)};
export function estado(S,n=ahora()){const{f,m}=n,[a,b]=ventana(S,f),c=cola(S,f),man=ventana(S,mas(f,1))[0];
  if(m<c)return{come:1,falta:c-m,hasta:c,dia:mas(f,-1),a,b:c,m};
  if(m<a)return{come:0,lleva:m-c,falta:a-m,abre:a,dia:mas(f,-1),a,b:c,m};
  if(m<b)return{come:1,falta:b-m,hasta:b,dia:f,a,b,m,sigue:primera(S,f)==null,lleva:m-c};
  return{come:0,lleva:m-b,falta:1440-m+man,abre:man,dia:f,a:man,b,m}}
// Primera comida después de que abre el horario, y cuánto duró el ayuno que terminó ese día (minutos).
export const primera=(S,f)=>{const a=ventana(S,f)[0],t=dia(S,f).com.filter(x=>come(x)&&x.t>=a).map(x=>x.t);return t.length?Math.min(...t):null};
export function duracion(S,f,n=ahora()){const t=primera(S,f);if(t!=null)return t-cola(S,f);return f===n.f&&n.m>=ventana(S,f)[0]?n.m-cola(S,f):null}
export const llegoHora=(S,f,n=ahora())=>f<n.f||(f===n.f&&n.m>=ventana(S,f)[0]);
// Cambia el inicio del ayuno solo en el día al que corresponde; el horario fijo no se toca.
export const puedeEmpezar=e=>e.come?!e.sigue:e.lleva<=240;
export function empezarAyuno(S,n=ahora()){const e=estado(S,n);if(!puedeEmpezar(e))return;const d=tocar(S,e.dia);if(d.finPlan==null)d.finPlan=d.win[1];d.win=[d.win[0],e.dia===n.f?n.m:n.m+1440]}
export function deshacerAyuno(S,f){const d=S.dias[f];if(d&&d.finPlan!=null){d.win=[d.win[0],d.finPlan];delete d.finPlan}}
// Comida que impide mover el fin del horario del día f: no puede quedar afuera algo que estaba adentro, ni cambiar un día cerrado.
function traba(S,f,fin){const[a,b]=ventana(S,f),cer=dia(S,f).cerrado,l=[...dia(S,f).com.filter(x=>come(x)&&x.t>=a).map(x=>x.t),...dia(S,mas(f,1)).com.filter(x=>come(x)&&x.t<Math.max(b,fin)-1439&&x.t<360).map(x=>x.t+1440)];
  return l.find(t=>(t<=b&&t>fin)||(cer&&t>b&&t<=fin&&t<=1440))}
// Cambio de horario fijo. La hora en que empieza el ayuno también corrige el que está corriendo, si hoy todavía no comió.
// Con elegido, lo que puso en Ajustes reemplaza a "Empecé el ayuno ahora". Devuelve la comida que impidió el cambio, si hubo.
export function cambiarHorario(S,ini,fin,n=ahora(),elegido=false){const h=n.f,y=mas(h,-1),vy=ventana(S,y),vh=ventana(S,h),tope=vy[1]-1440,d=S.dias[h],dy=S.dias[y],corre=primera(S,h)==null;
  const ty=corre?traba(S,y,fin):undefined,th=traba(S,h,fin),poner=x=>{if(x&&x.finPlan!=null){if(elegido)delete x.finPlan;else{x.finPlan=fin;return false}}return true};
  const otraIni=S.cfg.ini!==ini;Object.assign(S.cfg,{ini,fin});
  if(d&&d.win&&th===undefined&&poner(d)){if(otraIni&&!d.cerrado&&d.com.every(x=>x.t<=tope))delete d.win;else d.win=[vh[0],fin]}
  const w=corre&&ty===undefined&&poner(dy)?[vy[0],fin]:vy;if(String(ventana(S,y))!==String(w))tocar(S,y).win=w;
  return ty??th}
// Hasta la versión 20, cambiar la hora en Ajustes no movía el ayuno en curso. Se corrige una sola vez al abrir.
export function corregirFin(S,n=ahora()){if(S.rf||!S.cfg)return false;cambiarHorario(S,S.cfg.ini,S.cfg.fin,n);S.rf=1;return true}
// Versiones anteriores cerraban el día a las 05:00 y guardaban la 01:30 como 1530 del día previo.
export function migrar(S){if(S.corte===0)return S;S.corte=0;if(!S.cfg)return S;
  for(const f of Object.keys(S.dias)){const d=S.dias[f];for(const k of['com','beb']){const v=(d[k]||[]).filter(x=>x.t>=1440);if(!v.length)continue;d[k]=d[k].filter(x=>x.t<1440);const g=mas(f,1),e=S.dias[g]=S.dias[g]||{com:[],beb:[]};e[k]=v.map(x=>({...x,t:x.t-1440})).concat(e[k]||[])}}
  S.cfg.ent%=1440;return S}
export function pesoAct(S,f){let p=S.cfg.peso0;const k=Object.keys(S.dias).filter(x=>x<=f&&S.dias[x].peso).sort().slice(-7);if(k.length)p=k.reduce((s,x)=>s+S.dias[x].peso,0)/k.length;return p}
export function kcalMeta(S,f){const d=S.dias[f];if(d&&d.kcal)return d.kcal;const c=S.cfg;const b=10*pesoAct(S,f)+6.25*c.alt-5*c.edad+((c.sexo||PERS.sexo)==='f'?-161:5);return Math.max(1800,Math.round((b*1.35-850)/50)*50)}
// Lee el día sin crear nada; tocar() lo crea y congela horario y calorías de ese día.
export const dia=(S,f)=>S.dias[f]||{com:[],beb:[]};
export function tocar(S,f){const win=ventana(S,f),kcal=kcalMeta(S,f),d=S.dias[f]=S.dias[f]||{com:[],beb:[]};d.win=win;d.kcal=kcal;return d}
export const suma=(d,k)=>d.com.reduce((s,x)=>s+(x[k]||0),0);
// Una comida escrita puede quedar sin calorías (ek) o sin proteína (eg): cuenta como comida, pero los totales avisan que falta.
const come=x=>x.k>0||!!x.ek;
// Carbohidratos (h) y grasas (l) se sumaron después: si no están en el registro, faltan estimar. Nunca se toman como cero.
export const MAC=[['k','Calorías','kcal'],['g','Proteína','g'],['h','Carbohidratos','g'],['l','Grasas','g']];
export const falta=(x,k)=>k==='k'||k==='g'?!!x['e'+k]:x[k]==null;
export const faltan=(d,k)=>d.com.filter(x=>k?falta(x,k):MAC.some(m=>falta(x,m[0]))).length;
export const total=(d,k)=>d.com.length&&faltan(d,k)===d.com.length?null:suma(d,k);
const lista=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a.at(-1):a[0];
export const valor=(x,c=1)=>{const si=MAC.filter(m=>!falta(x,m[0])).map(([k,n,u])=>`${Math.round(x[k]*c)} ${u}${k==='k'?'':' de '+n.toLowerCase()}`),no=MAC.filter(m=>falta(x,m[0])).map(m=>m[1].toLowerCase());return[si.join(', '),no.length?`${si.length?'falta':'Falta'} estimar ${lista(no)}`:''].filter(Boolean).join('. ').replace('. f','. F')};
// Registro a partir de un alimento y la cantidad de porciones.
export const registro=(x,c=1)=>{const o={k:Math.round((x.k||0)*c),g:Math.round((x.g||0)*c),v:x.v};if(x.ek)o.ek=1;if(x.eg)o.eg=1;for(const q of['h','l'])if(x[q]!=null)o[q]=Math.round(x[q]*c);return o};
// Lo anotado desde la lista antes de que existieran h y l se completa con esa misma lista. Lo escrito a mano no se toca.
export function completar(S){try{const por=new Map(ALIM.map(a=>[a.n,a]));for(const d of Object.values(S.dias))for(const x of d.com||[]){if(x.h!=null||x.l!=null||x.ek||x.eg)continue;const m=/^(.*?)(?: × ([\d,]+))?$/.exec(x.n),a=por.get(m&&m[1]);if(!a)continue;const r=registro(a,m[2]?+m[2].replace(',','.'):1);if(r.k===x.k&&r.g===x.g){x.h=r.h;x.l=r.l}}}catch(e){}return S}
// Promedio por día de cada valor, solo con días terminados y sin nada por estimar en ese valor.
export function promedios(S,dias){const h=ahora().f,o={};for(const[k]of MAC){const a=dias.filter(f=>f<h&&S.dias[f]&&S.dias[f].com.length&&!faltan(S.dias[f],k));o[k]={n:a.length,v:a.length?Math.round(a.reduce((s,f)=>s+suma(S.dias[f],k),0)/a.length):null}}return o}
export const diasCon=(S,mes)=>Object.keys(S.dias).filter(f=>f.startsWith(mes)&&S.dias[f].com.length).sort().reverse();
const sinEst=n=>n?`, más ${n} sin estimar`:'';
export const agua=d=>d.beb.reduce((s,b)=>s+(b.ml||0),0);
// rv: versión de la rutina con la que se empezó ese día. Un entreno empezado no cambia aunque la rutina se actualice.
const empezado=e=>!!(e&&(e.fin||e.g||e.calor||Object.keys(e.sets||{}).length));
export const rutinaDe=(S,f)=>{const e=S.dias[f]&&S.dias[f].ent;return(empezado(e)&&!e.rv?RUTINA1:RUTINA)[deIso(f).getDay()]};
export function entDe(S,f){const d=tocar(S,f);d.ent=d.ent||{sets:{}};if(!empezado(d.ent))d.ent.rv=3;return d.ent}
export function planEntreno(S,f){const r=rutinaDe(S,f),e=S.dias[f]&&S.dias[f].ent,fa=fase(semana(S,f),empezado(e)&&(e.rv||0)<3); // hasta la rv 2 la semana 1 era de 2 series
  if(r.tipo==='fuerza')return{...r,fa,min:4+Math.round(r.b.length*fa.series*3.1)};
  if(r.tipo==='circuito')return{...r,fa,rondas:fa.rondas,on:40,off:20,min:1+r.c.length*fa.rondas};
  return{...r,fa,rondas:2,on:50,off:10,min:r.c.length*2}}
export function entrenoHecho(S,f){const e=dia(S,f).ent;if(!e)return false;if(e.fin)return true;const p=planEntreno(S,f);if(p.tipo!=='fuerza')return false;
  return p.b.flat().every(id=>{const s=(e.sets||{})[id]||[];return s.filter(x=>x&&x.ok).length>=p.fa.series})}
// cal: cambio de 10 segundos entre ejercicios del calentamiento, mientras suena el aviso.
// Pasos del entreno guiado. t: c calentamiento, s serie, d descanso, a por tiempo con avance solo. s: segundos. k: serie o vuelta.
export function pasosGuia(S,f){const p=planEntreno(S,f),o=p.calor.flatMap((ej,k)=>[...(k?[{t:'d',ej,s:10,k,cal:1}]:[]),{t:'c',ej,s:60,k}]);let hay=false;
  if(o.length&&p.tipo!=='fuerza')o.push({t:'d',ej:p.c[0],s:10,k:0,cal:1});
  if(p.tipo==='fuerza')p.b.forEach((b,i)=>{for(let k=0;k<p.fa.series;k++)for(const ej of b){if(hay)o.push({t:'d',ej,s:45,b:i+1,k});o.push({t:'s',ej,b:i+1,k});hay=true}});
  else for(let k=0;k<p.rondas;k++)for(const ej of p.c){if(hay&&p.off)o.push({t:'d',ej,s:p.off,k});o.push({t:'a',ej,s:p.on,k});hay=true}
  return o}
// Estiramiento del final: aparte del entreno, que ya queda cumplido antes. 10 segundos para cambiar de posición o de lado.
export const estirar=f=>ESTIRAR[deIso(f).getDay()]||[];
export function pasosEst(f){const l=estirar(f),o=[];l.forEach((ej,k)=>{for(const lado of EJ[ej].lados?[0,1]:[0]){const c={ej,k,lado,cal:1};o.push({...c,t:'d',s:10},{...c,t:'e',s:EJ[ej].est})}});return o}
export const minEst=f=>Math.round(pasosEst(f).reduce((s,p)=>s+p.s,0)/60);
const pasoHecho=(p,e,g,i)=>p.t==='s'?!!((((e.sets||{})[p.ej]||[])[p.k]||{}).ok):p.t==='a'?g.h.includes(i):false;
export const faltanPasos=(ps,e,g)=>ps.map((p,i)=>i).filter(i=>(ps[i].t==='s'||ps[i].t==='a')&&!pasoHecho(ps[i],e,g,i));
// Primer paso pendiente desde i. Saltea lo ya hecho y su descanso, salvo que se repita el entreno entero.
export function proximo(ps,e,g,i){while(i<ps.length){const j=ps[i].t==='d'?i+1:i;if(g.todo||!pasoHecho(ps[j],e,g,j))break;i=j+1}return i}
// estado: ok | mal | pend. Un día se cumple solo si todos los puntos están ok. La proteína, lo que se come y las bebidas se registran, pero no son puntos.
export const PTS=7;
// Calorías: se tildan solas cerca de la meta. Si comió menos se tildan a mano (d.kok), sin mínimo. Pasado el límite no se pueden tildar.
export const limite=(S,f)=>Math.floor(kcalMeta(S,f)*1.05);
export function estadoKcal(S,f){const d=dia(S,f),K=kcalMeta(S,f),k=suma(d,'k');if(k>limite(S,f))return'mal';if(!d.com.length)return'nada';if(faltan(d,'k'))return'falta';if(k>=1400&&k>=K*.75)return'ok';return d.kok?'mano':'libre'}
export function puntos(S,f){const d=dia(S,f),[a,b]=ventana(S,f),K=kcalMeta(S,f),k=suma(d,'k'),kc=estadoKcal(S,f);
  const fuera=d.com.filter(x=>come(x)&&!enHora(S,f,x.t)),pasado=f<ahora().f,cz=d.cerrado||pasado,fk=faltan(d,'k'),cr=d.com.length>0&&!!(d.regis||d.cerrado||nComidas(d)>=2);
  const e=(ok,mal,pend='pend')=>mal?'mal':ok?'ok':cz?'mal':pend;
  return[
   {id:'peso',n:'Pesarme',x:d.peso?`${coma(d.peso)} kg`:'En ayunas, después del baño',s:e(!!d.peso)},
   {id:'sueno',n:'Anotar cuánto dormí',x:d.sueno?`${coma(d.sueno)} h${d.sueno<7?', apuntá a 7 o más':''}`:'Horas de anoche',s:e(!!d.sueno)},
   {id:'ayuno',n:'Cumplir el ayuno',x:d.malestar?'Cortado por malestar, no cuenta como falla':fuera.length?`Comiste a las ${hhmm(fuera[0].t)}`:durA(S,f)||(llegoHora(S,f)?'Llegaste a la hora: tocá para tildarlo':`Hasta las ${hhmm(a)}`),s:e(ayunoOk(S,f),fuera.length>0&&!d.malestar)},
   {id:'comidas',n:'Registrar las comidas',x:cr?`${d.com.length===1?'1 comida anotada':`${d.com.length} comidas anotadas`}`:d.com.length?'Tocá para tildarlo cuando termines de anotar':'Todavía no anotaste nada',s:e(cr)},
   {id:'kcal',n:'No pasarme de calorías',x:`${k} de ${K}${sinEst(fk)}${kc==='mal'?', te pasaste':kc==='libre'?', tocá para tildarlo':kc==='mano'?', menos que tu meta':''}`,s:fk&&kc!=='mal'?'pend':e(kc==='ok'||kc==='mano',kc==='mal')},
   {id:'ent',n:'Entrenar',x:planEntreno(S,f).t,s:e(entrenoHecho(S,f))},
   {id:'cierre',n:'Cerrar el día',x:d.cerrado?'Cerrado':'Confirmo que anoté todo',s:e(!!d.cerrado)}];}
// El ayuno queda cumplido al llegar a la hora: se tilda a mano o solo, con la primera comida.
export const ayunoOk=(S,f)=>{const d=dia(S,f);return!!(d.ayuno||d.malestar||d.cerrado||primera(S,f)!=null)&&llegoHora(S,f)};
const durA=(S,f)=>{const m=ayunoOk(S,f)?duracion(S,f):null;return m?`Ayunaste ${Math.floor(m/60)} h ${p2(m%60)} min`:ayunoOk(S,f)?'Cumplido':''};
export const puntaje=(S,f)=>puntos(S,f).filter(p=>p.s==='ok').length;
// Resumen de un mes (aaaa-mm). Hoy solo suma lo que ya está cumplido, para no contarlo como falla.
export function resumenMes(S,mes){const h=ahora().f,por={};let dias=0,ok=0,total=0;const[a,m]=mes.split('-').map(Number),n=new Date(a,m,0).getDate();
  for(let i=1;i<=n;i++){const f=`${mes}-${p2(i)}`;if(f<S.cfg.inicio||f>h)continue;const ps=puntos(S,f),b=ps.filter(p=>p.s==='ok').length;
    for(const p of ps){const o=por[p.id]=por[p.id]||{n:p.n,ok:0,de:0};if(p.s==='ok'){o.ok++;o.de++}else if(f<h||p.s==='mal')o.de++}
    if(f<h||b===PTS){dias++;total+=b;if(b===PTS)ok++}}
  return{dias,ok,prom:dias?total/dias:null,por}}
export function meses(S){const h=ahora().f.slice(0,7),o=[];let[a,m]=S.cfg.inicio.split('-').map(Number);for(let k=`${a}-${p2(m)}`;k<=h&&o.length<60;k=`${a}-${p2(m)}`){o.push(k);if(++m>12){m=1;a++}}return o.reverse()}
const nComidas=d=>d.com.filter(x=>x.k>30||x.ek).map(x=>x.t).sort((a,b)=>a-b).reduce((s,t)=>t-s.u>45?{n:s.n+1,u:t}:{n:s.n,u:t},{n:0,u:-999}).n;
export const cumplido=(S,f)=>!!S.dias[f]&&puntos(S,f).every(p=>p.s==='ok');
export function racha(S,f){let n=cumplido(S,f)?1:0,x=mas(f,-1);while(x>=S.cfg.inicio&&cumplido(S,x)){n++;x=mas(x,-1)}return n}
export const coma=n=>String(Math.round(n*10)/10).replace('.',',');
export function metaPeso(S,f){const c=S.cfg,A=[[c.inicio,c.peso0],...metas(S)];
  for(let i=1;i<A.length;i++)if(f<=A[i][0]){const n=entre(A[i-1][0],A[i][0]);return n<=0?A[i][1]:A[i-1][1]+(A[i][1]-A[i-1][1])*Math.max(0,entre(A[i-1][0],f))/n}return A.at(-1)[1]}
// Avisos: el teléfono los repite solo; desde/hasta cubren las semanas de adaptación.
export function avisos(S){const c=S.cfg,out=[];if(!c)return out;const a=c.av;
  const add=(id,m,ti,tx,desde,hasta,dias,ir)=>{const sig=m>=1440;out.push({id,h:Math.floor(m/60)%24,m:m%60,ti,tx,desde:desde?mas(desde,sig?1:0):'',hasta:hasta?mas(hasta,sig?1:0):'',dias:dias==null?'':String(sig?(dias+1)%7:dias),ir})};
  const s2=mas(c.inicio,7),s3=mas(c.inicio,14),tr=[[c.inicio,mas(s2,-1),120],[s2,mas(s3,-1),60],[s3,'',0]];
  if(a.abre)for(const[d,h,ad]of tr)add('abre',Math.max(0,c.ini-ad),'Se cortó el ayuno',`Ya podés comer, hasta las ${hhmm(c.fin)}. Empezá por la proteína y la verdura.`,d,h,null,'comidas');
  if(a.antes)add('antes',c.fin-30,'Quedan 30 minutos para comer','Cerrá con proteína si te falta.',c.inicio,'',null,'comidas');
  if(a.cierra)add('cierra',c.fin,'Empieza el ayuno',`Desde ahora: agua, mate, té o café, sin azúcar ni leche. ${c.fin>=1440?'Si falta, cerrá el día de ayer':'Cerrá el día'} en la app.`,c.inicio,'',null,'hoy');
  if(a.ent)for(let i=0;i<7;i++){const r=RUTINA[i];add('ent',c.ent,`A entrenar: ${r.t.toLowerCase()}`,r.tipo==='fuerza'?'Bloques de 10 minutos. Si te interrumpen, pausás y seguís.':'Es corto: arrancá y listo.',c.inicio,'',i,'entreno')}
  if(a.cafe)add('cafe',c.cafe,'Último mate o café','Desde ahora, agua o té de hierbas para dormir mejor.',c.inicio,'',null,'hoy');
  if(a.peso)add('peso',c.pesoH,'Hora de pesarte','En ayunas, después del baño y con poca ropa.',c.inicio,'',null,'hoy');
  return out}
export const nombresEj=EJ;
