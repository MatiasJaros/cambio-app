// Estado y reglas del día. Sin DOM, para poder probarlo.
import {EJ,RUTINA,fase} from './datos.js';
export const CORTE=300; // el día termina a las 05:00
export const AGUA=2500;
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
export const minDia=m=>m<CORTE?m+1440:m; // 01:30 pertenece al día anterior
export function ahora(d=new Date()){const m=d.getHours()*60+d.getMinutes();const f=iso(d);return m<CORTE?{f:mas(f,-1),m:m+1440}:{f,m}}
export const nuevo=()=>({v:1,cfg:null,dias:{},med:[],propios:[]});
export const semana=(S,f)=>Math.max(1,Math.floor(entre(S.cfg.inicio,f)/7)+1);
export function ventana(S,f){const d=S.dias[f];if(d&&d.win)return d.win;const c=S.cfg,s=semana(S,f);const ad=s===1?120:s===2?60:0;return[Math.max(CORTE,c.ini-ad),c.fin]}
export function pesoAct(S,f){let p=S.cfg.peso0;const k=Object.keys(S.dias).filter(x=>x<=f&&S.dias[x].peso).sort().slice(-7);if(k.length)p=k.reduce((s,x)=>s+S.dias[x].peso,0)/k.length;return p}
export function kcalMeta(S,f){const d=S.dias[f];if(d&&d.kcal)return d.kcal;const c=S.cfg;const b=10*pesoAct(S,f)+6.25*c.alt-5*c.edad+((c.sexo||PERS.sexo)==='f'?-161:5);return Math.max(1800,Math.round((b*1.35-850)/50)*50)}
// Lee el día sin crear nada; tocar() lo crea y congela horario y calorías de ese día.
export const dia=(S,f)=>S.dias[f]||{com:[],beb:[]};
export function tocar(S,f){if(!S.dias[f]){const win=ventana(S,f),kcal=kcalMeta(S,f);S.dias[f]={com:[],beb:[],win,kcal}}return S.dias[f]}
export const suma=(d,k)=>d.com.reduce((s,x)=>s+x[k],0);
export const agua=d=>d.beb.reduce((s,b)=>s+(b.ml||0),0);
export const rutinaDe=f=>RUTINA[deIso(f).getDay()];
export function planEntreno(S,f){const r=rutinaDe(f),fa=fase(semana(S,f));
  if(r.tipo==='fuerza')return{...r,fa,min:4+Math.round(r.b.length*fa.series*3.1)};
  if(r.tipo==='circuito')return{...r,fa,rondas:fa.rondas,on:40,off:20,min:1+r.c.length*fa.rondas};
  return{...r,fa,rondas:2,on:50,off:10,min:r.c.length*2}}
export function entrenoHecho(S,f){const e=dia(S,f).ent;if(!e)return false;if(e.fin)return true;const p=planEntreno(S,f);if(p.tipo!=='fuerza')return false;
  return p.b.flat().every(id=>{const s=(e.sets||{})[id]||[];return s.filter(x=>x&&x.ok).length>=p.fa.series})}
// estado: ok | mal | pend. Un día se cumple solo si los 10 puntos están ok.
export function puntos(S,f){const d=dia(S,f),[a,b]=ventana(S,f),K=kcalMeta(S,f),k=suma(d,'k'),g=suma(d,'g'),w=agua(d);
  const fuera=d.com.filter(x=>x.k>0&&(x.t<a||x.t>b)),rojos=d.com.filter(x=>x.v===0),pasado=f<ahora().f,cz=d.cerrado||pasado;
  const e=(ok,mal,pend='pend')=>mal?'mal':ok?'ok':cz?'mal':pend;
  return[
   {id:'peso',n:'Pesarme',x:d.peso?`${coma(d.peso)} kg`:'En ayunas, después del baño',s:e(!!d.peso)},
   {id:'sueno',n:'Anotar cuánto dormí',x:d.sueno?`${coma(d.sueno)} h${d.sueno<7?', apuntá a 7 o más':''}`:'Horas de anoche',s:e(!!d.sueno)},
   {id:'ayuno',n:'Cumplir el ayuno',x:d.malestar?'Cortado por malestar, no cuenta como falla':fuera.length?`Comiste a las ${hhmm(fuera[0].t)}`:`Comer solo de ${hhmm(a)} a ${hhmm(b)}`,s:e(d.cerrado&&d.com.length>0,fuera.length>0&&!d.malestar)},
   {id:'comidas',n:'Registrar las comidas',x:`${nComidas(d)} de 2 como mínimo`,s:e(nComidas(d)>=2)},
   {id:'kcal',n:'Calorías en rango',x:`${k} de ${K}`,s:e(k>=1400&&k>=K*.75&&k<=K*1.05,k>K*1.05)},
   {id:'prot',n:'Llegar a la proteína',x:`${g} de ${prot(S)} g`,s:e(g>=prot(S)-10)},
   {id:'rojos',n:'Nada prohibido',x:rojos.length?rojos[0].n:'Ningún alimento de la lista roja',s:e(d.cerrado,rojos.length>0)},
   {id:'agua',n:'Tomar agua',x:`${coma(w/1000)} de ${coma(AGUA/1000)} L`,s:e(w>=AGUA)},
   {id:'ent',n:'Entrenar',x:planEntreno(S,f).t,s:e(entrenoHecho(S,f))},
   {id:'cierre',n:'Cerrar el día',x:d.cerrado?'Cerrado':'Confirmo que anoté todo',s:e(!!d.cerrado)}];}
const nComidas=d=>d.com.filter(x=>x.k>30).map(x=>x.t).sort((a,b)=>a-b).reduce((s,t)=>t-s.u>45?{n:s.n+1,u:t}:{n:s.n,u:t},{n:0,u:-999}).n;
export const cumplido=(S,f)=>!!S.dias[f]&&puntos(S,f).every(p=>p.s==='ok');
export function racha(S,f){let n=cumplido(S,f)?1:0,x=mas(f,-1);while(x>=S.cfg.inicio&&cumplido(S,x)){n++;x=mas(x,-1)}return n}
export const coma=n=>String(Math.round(n*10)/10).replace('.',',');
export function metaPeso(S,f){const c=S.cfg,A=[[c.inicio,c.peso0],...metas(S)];
  for(let i=1;i<A.length;i++)if(f<=A[i][0]){const n=entre(A[i-1][0],A[i][0]);return n<=0?A[i][1]:A[i-1][1]+(A[i][1]-A[i-1][1])*Math.max(0,entre(A[i-1][0],f))/n}return A.at(-1)[1]}
// Avisos: el teléfono los repite solo; desde/hasta cubren las semanas de adaptación.
export function avisos(S){const c=S.cfg,out=[];if(!c)return out;const a=c.av;
  const add=(id,m,ti,tx,desde,hasta,dias,ir)=>{const sig=m>=1440;out.push({id,h:Math.floor(m/60)%24,m:m%60,ti,tx,desde:desde?mas(desde,sig?1:0):'',hasta:hasta?mas(hasta,sig?1:0):'',dias:dias==null?'':String(sig?(dias+1)%7:dias),ir})};
  const s2=mas(c.inicio,7),s3=mas(c.inicio,14),tr=[[c.inicio,mas(s2,-1),120],[s2,mas(s3,-1),60],[s3,'',0]];
  if(a.abre)for(const[d,h,ad]of tr)add('abre',Math.max(CORTE,c.ini-ad),'Se cortó el ayuno',`Ya podés comer, hasta las ${hhmm(c.fin)}. Empezá por la proteína y la verdura.`,d,h,null,'comidas');
  if(a.antes)add('antes',c.fin-30,'Quedan 30 minutos para comer','Cerrá con proteína si te falta.',c.inicio,'',null,'comidas');
  if(a.cierra)add('cierra',c.fin,'Empieza el ayuno','Desde ahora: agua, mate, té o café, sin azúcar ni leche. Cerrá el día en la app.',c.inicio,'',null,'hoy');
  if(a.ent)for(let i=0;i<7;i++){const r=RUTINA[i];add('ent',c.ent,`A entrenar: ${r.t.toLowerCase()}`,r.tipo==='fuerza'?'Bloques de 10 minutos. Si te interrumpen, pausás y seguís.':'Es corto: arrancá y listo.',c.inicio,'',i,'entreno')}
  if(a.cafe)add('cafe',c.cafe,'Último mate o café','Desde ahora, agua o té de hierbas para dormir mejor.',c.inicio,'',null,'hoy');
  if(a.peso)add('peso',c.pesoH,'Hora de pesarte','En ayunas, después del baño y con poca ropa.',c.inicio,'',null,'hoy');
  return out}
export const nombresEj=EJ;
