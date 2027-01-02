import * as T from 'three';
const RAD=Math.PI/180, V=(a)=>new T.Vector3(a[0],a[1],a[2]);
const MUS=.44,PIER=.43,BRA=.29,ANT=.26;
// ---------- poses ----------
// x positivo = hacia afuera en cada lado. pie/mano: uno para ambos lados o [lado A, lado B].
const cuelga={u:[.14,-1,.02],f:[.06,-1,.14]};
const rack={u:[.25,-1,.35],f:[.05,1,.12]};
const arriba={u:[.22,1,.04],f:[-.12,1,.02]};
const pieB={t:[.13,.08,0],r:[.12,0,1],d:[.15,0,1]};
const P=(o)=>({p:[0,.95,0],r:[0,0,0],c:0,ct:0,h:0,mano:cuelga,pie:pieB,d:1,q:.2,...o});
const linea=(az,ay,g)=>{const a=g*RAD;return{p:[0,ay+.9*Math.sin(a),az+.9*Math.cos(a)],r:[90-g,0,0]}};
const ptas={d:[0,-1,.3],r:[0,-1,.2]};
const sent={p:[0,.52,-.32],r:[36,0,0],h:-20,pie:{...pieB,t:[.17,.08,0],r:[.35,0,1]}};
const sup=(o)=>P({p:[0,.12,0],r:[-90,0,0],pie:{t:[.13,.08,.42],r:[.1,1,.2],d:[.1,0,1]},...o});
const c4mano={t:[.2,.07,.47],r:[.4,0,-1]}, c4pie={t:[.11,.07,-.42],r:[0,-1,1],d:[0,-.1,-1]};
const cuatro=(o)=>P({p:[0,.53,0],r:[84,0,0],h:-15,mano:c4mano,pie:c4pie,...o});
const bis={p:[0,.88,-.24],r:[62,0,0],h:-25,pie:{...pieB,r:[.12,0,1]}};
const cae={u:[.05,-1,.03],f:[.03,-1,.06]};
const marchaF=(i)=>{const up={t:[.11,.52,.2],r:[.05,.4,1],d:[0,-.25,1]},ad={u:[.12,-1,.55],f:[-.1,.45,1]},at={u:[.15,-1,-.65],f:[0,-.5,1]};
  return P({pie:i?[pieB,up]:[up,pieB],mano:i?[ad,at]:[at,ad],d:.55,q:.05})};
const guardia={u:[.18,-1,.4],f:[-.25,1,.42]},golpe={u:[-.1,.04,1],f:[-.12,.02,1]};
const box={p:[0,.9,0],pie:[{t:[.12,.08,.22],r:[.1,0,1],d:[-.1,0,1]},{t:[.16,.08,-.22],r:[.3,0,1],d:[.4,0,1]}]};
const top=linea(-1.09,.13,45),apoyo={t:[.23,.75,.2],r:[.8,-.5,-.6]},pp={t:[.1,.13,-1.09],...ptas};
const zanA={t:[.12,.14,-.76],r:[0,-1,.6],d:[0,-1,.35]},zanP={p:[0,.56,-.34],r:[6,0,0]};
const br90=[.1,.56,.43],dbp={t:br90,r:[0,1,0],d:[0,.6,1]},dbx={t:[.1,.2,.82],r:[0,1,.1],d:[0,.7,1]},dba={u:[.03,1,0],f:[-.02,1,0]},dbs={u:[.1,.22,-1],f:[.02,.15,-1]};
const isqP=[{t:[.11,.08,.16],r:[0,1,1],d:[.05,.7,1]},{t:[.13,.08,-.14],r:[.1,0,1],d:[.15,0,1]}];
const flexP=[{t:[.12,.08,.46],r:[0,1,.6],d:[0,0,1]},{t:[.1,.07,-.45],r:[0,-1,.4],d:[0,-.1,-1]}];
const cintura={u:[.75,-.8,-.25],f:[-.9,-.55,.5]};
const E={
 marcha:{f:[marchaF(0),marchaF(1)],az:50},
 circulos:{lin:1,az:20,f:[...Array(8)].map((_,i)=>{const a=i*Math.PI/4,y=.3*Math.sin(a),z=.3*Math.cos(a);return P({mano:{u:[1,y,z],f:[1,y*1.1,z*1.1]},d:.24,q:0})})},
 gatovaca:{az:78,f:[cuatro({r:[106,0,0],c:-32,h:-28,d:1.8,q:.6}),cuatro({p:[0,.53,-.01],r:[58,0,0],c:50,h:30,d:1.8,q:.6})]},
 flexion:{az:68,prop:['banco'],f:[P({...top,mano:apoyo,pie:pp,d:1,q:.3}),P({...linea(-1.09,.13,36),mano:apoyo,pie:pp,d:2.4,q:.2})]},
 presshombro:{az:25,man:'x',f:[P({mano:{u:[.55,-.85,.2],f:[.02,1,.08]},d:1.8}),P({mano:arriba,d:1,q:.3})]},
 presspiso:{az:62,man:'x',prop:['mat'],f:[sup({mano:dba,d:1,q:.3}),sup({mano:{u:[.8,-.22,.5],f:[0,1,0]},d:2,q:.4})]},
 triceps:{az:62,man:'h',f:[P({mano:{u:[.12,1,.04],f:[-.1,1,0]},q:.3}),P({mano:{u:[.18,1,.1],f:[-.15,-.45,-1]},d:2})]},
 laterales:{az:15,man:'h',f:[P({}),P({mano:{u:[1,-.02,.12],f:[1,-.05,.25]},d:1.1,q:.4})],baja:2},
 deadbug:{az:62,prop:['mat'],f:[sup({mano:dba,pie:dbp,d:1.2}),sup({mano:[dbs,dba],pie:[dbp,dbx],d:1.5,q:.4}),sup({mano:dba,pie:dbp,d:1.2}),sup({mano:[dba,dbs],pie:[dbx,dbp],d:1.5,q:.4})]},
 sentadilla:{az:55,man:'h',prop:['silla'],f:[P({mano:rack,pie:sent.pie,d:1.1,q:.3}),P({...sent,mano:{u:[.2,-1,.75],f:[.02,1,.15]},d:2.2})]},
 puente:{az:68,prop:['mat'],f:[sup({mano:{t:[.34,.05,.06],r:[1,.3,0]},d:1.6}),sup({p:[0,.34,-.06],r:[-120,0,0],h:28,mano:{t:[.34,.05,.06],r:[1,.3,0]},d:1.1,q:1})]},
 rdl:{az:65,man:'x',f:[P({mano:{u:[.08,-1,.06],f:[.02,-1,.2]},q:.3}),P({p:[0,.9,-.26],r:[72,0,0],h:-25,mano:cae,d:2.2})]},
 talones:{az:62,man:'h',f:[P({q:.3}),P({p:[0,1.03,.03],pie:{t:[.13,.16,.03],r:[.1,0,1],d:[.12,-.85,1]},d:.9,q:.7})]},
 zancada:{az:62,f:[P({mano:cintura}),P({...zanP,mano:cintura,pie:[pieB,zanA],d:1.7}),P({mano:cintura}),P({...zanP,mano:cintura,pie:[zanA,pieB],d:1.7})]},
 plancha:{az:68,prop:['mat'],f:[0,.012].map(k=>P({p:[0,.275+k,0],r:[81,0,0],h:-8,mano:{u:[0,-1,.02],f:[-.25,-.02,1]},pie:{t:[.09,.14,-.85],...ptas},d:1.6,q:.1}))},
 remo:{az:58,man:'h',f:[P({...bis,mano:cae,d:1.8}),P({...bis,mano:{u:[.28,.28,-1],f:[-.1,-1,.12]},d:1,q:.6})]},
 remo1:{az:-55,man:'h',solo:1,prop:['silla2'],f:[0,1].map(k=>P({p:[0,.86,-.24],r:[70,0,0],h:-22,mano:[{t:[.16,.5,.32],r:[1,0,-.4]},k?{u:[.18,.3,-1],f:[-.05,-1,.15]}:cae],pie:[{t:[.12,.08,.05],r:[.1,0,1],d:[.1,0,1]},{t:[.15,.08,-.3],r:[.1,0,1],d:[.2,0,1]}],d:k?1:1.8,q:k?.6:.2}))},
 pajaros:{az:22,man:'h',f:[P({...bis,mano:cae,d:1.8}),P({...bis,mano:{u:[1,.12,.1],f:[1,.0,.2]},d:1.1,q:.5})]},
 curl:{az:40,man:'x',f:[P({mano:{u:[.1,-1,.03],f:[.06,-1,.12]},d:2.2}),P({mano:{u:[.1,-1,.1],f:[.02,.8,.6]},d:1.1,q:.4})]},
 martillo:{az:52,man:'h',f:[P({mano:{u:[.1,-1,.03],f:[.04,-1,.12]},d:2.2}),P({mano:{u:[.1,-1,.1],f:[.02,.8,.6]},d:1.1,q:.4})]},
 crunch:{az:66,prop:['mat'],f:[0,1].map(k=>sup({c:k?34:0,h:k?8:4,mano:{l:1,u:[.75,.68,.1],f:[-1,.12,.05]},d:k?1:1.6,q:k?.5:.2}))},
 boxeo:{az:38,f:[P({...box,r:[6,0,0],mano:guardia,d:.3,q:.12}),P({...box,r:[8,-10,0],ct:-24,mano:[golpe,guardia],d:.22,q:.06}),P({...box,r:[6,0,0],mano:guardia,d:.3,q:.12}),P({...box,r:[8,18,0],ct:30,mano:[guardia,golpe],d:.24,q:.06})]},
 thruster:{az:42,man:'x',f:[P({mano:rack,pie:sent.pie,d:.9,q:.1}),P({...sent,p:[0,.58,-.3],mano:{u:[.2,-1,.75],f:[.02,1,.15]},d:1.4,q:.1}),P({mano:rack,pie:sent.pie,d:.9,q:0}),P({mano:arriba,pie:sent.pie,d:.6,q:.25})]},
 birddog:{az:66,prop:['mat'],f:[cuatro({d:1.2}),cuatro({mano:[{t:[.2,.64,.97],r:[1,-.3,0]},c4mano],pie:[c4pie,{t:[.1,.54,-.85],r:[0,-1,.1],d:[0,-.6,-1]}],d:1.2,q:1}),cuatro({d:1.2}),cuatro({mano:[c4mano,{t:[.2,.64,.97],r:[1,-.3,0]}],pie:[{t:[.1,.54,-.85],r:[0,-1,.1],d:[0,-.6,-1]},c4pie],d:1.2,q:1})]},
 escalador:{az:66,prop:['banco'],f:[0,1].map(i=>{const k={t:[.1,.42,-.42],r:[0,.2,1],d:[0,-.8,.6]};return P({...top,mano:apoyo,pie:i?[pp,k]:[k,pp],d:1,q:.25})})},
 flexorcadera:{az:68,prop:['mat'],f:[P({p:[0,.53,0],mano:cintura,pie:flexP,d:1.6,q:.4}),P({p:[0,.49,.14],r:[-6,0,0],mano:cintura,pie:flexP,d:1.8,q:2})]},
 toracica:{az:35,prop:['mat'],f:[cuatro({d:1.7}),cuatro({ct:48,mano:[{t:[.42,1.06,.44],r:[.3,0,-1]},c4mano],d:1.8,q:1})]},
 nino:{az:66,prop:['mat'],f:[cuatro({d:2}),P({p:[0,.3,-.33],r:[101,0,0],h:6,mano:{t:[.2,.05,.6],r:[1,.2,0]},pie:{t:[.11,.07,-.42],r:[.35,-.28,1],d:[0,-.1,-1]},d:2.2,q:2.5})]},
 isquios:{az:68,f:[P({p:[0,.9,-.08],mano:{t:[.23,.9,.04],r:[1,0,-.6]},pie:isqP,d:1.6}),P({p:[0,.87,-.24],r:[52,0,0],h:-15,mano:{t:[.17,.57,.05],r:[1,.3,-.5]},pie:isqP,d:2,q:2})]},
};
// barra: 'm' va de mano a mano. banda: por dónde pasa la goma entre las dos manos.
const cu={u:[.1,-1,.03],f:[.06,-1,.12]},cu2={u:[.1,-1,.1],f:[.02,.8,.6]},paso={...pieB,t:[.13,.08,.02]};
Object.assign(E,{
 sentb:{az:125,barra:'m',prop:['silla'],f:[P({mano:{t:[.4,1.4,-.1],r:[.3,-1,-.5]},pie:sent.pie,d:1.1,q:.3}),P({...sent,mano:{t:[.4,.93,-.15],r:[.3,-1,-.5]},d:2.2})]},
 puenteb:{az:68,barra:'m',prop:['mat'],f:[sup({mano:{t:[.34,.3,-.02],r:[1,-.2,0]},d:1.6}),sup({p:[0,.34,-.06],r:[-120,0,0],h:28,mano:{t:[.34,.43,0],r:[1,-.2,0]},d:1.1,q:1})]},
 rdlb:{...E.rdl,man:0,barra:'m'},
 remob:{...E.remo,man:0,barra:'m',f:[P({...bis,mano:{u:[.12,-1,.03],f:[.03,-1,.06]},d:1.8}),P({...bis,mano:{u:[.32,.2,-1],f:[-.08,-1,.35]},d:1,q:.6})]},
 curlb:{...E.curl,man:0,barra:'m'},
 remobanda:{...E.remo,man:0,banda:'pies',f:E.remo.f.map(x=>({...x}))},
 curlbanda:{az:40,banda:'pies',f:[P({mano:cu,pie:paso,d:2.2}),P({mano:cu2,pie:paso,d:1.1,q:.4})]},
 aperturas:{az:28,banda:'frente',f:[P({mano:{u:[.02,-.08,1],f:[-.05,.02,1]},d:1.8}),P({mano:{u:[1,-.04,.5],f:[1,.02,.25]},d:1.1,q:.6})]},
 pressbanda:{az:48,banda:'espalda',f:[P({mano:{u:[.75,-.6,-.35],f:[-.15,.15,1]},pie:box.pie,d:1.8,q:.2}),P({mano:{u:[.02,-.06,1],f:[-.08,.04,1]},pie:box.pie,d:1,q:.3})]},
});
// Estiramientos del final. Lado A es el que se estira; con "~" al final del nombre, el maniquí muestra el otro lado.
const firmeP={...pieB,t:[.17,.08,0]},rodP={t:[.1,.42,.24],r:[0,1,-.9],d:[0,.3,1]},apP={t:[.13,.08,.46],r:[.1,1,.2],d:[.1,0,1]},lonP={t:[.1,.07,-1.08],r:[0,1,.1],d:[0,-.15,-1]};
Object.assign(E,{
 epecho:{az:38,f:[P({mano:{u:[.35,-1,0],f:[.15,-1,.1]},d:2}),P({c:-7,h:-5,mano:{u:[1,-.12,-.42],f:[1,.05,-.5]},d:2,q:4})]},
 ecruzado:{az:22,f:[P({mano:[{u:[-.1,-.2,1],f:[-.3,0,1]},{u:[.1,-1,.2],f:[-.3,.3,1]}],d:1.8}),P({mano:[{u:[-.85,-.02,.72],f:[-1,.03,.2]},{t:[-.04,1.36,.29],r:[.5,-1,.1]}],d:1.8,q:4})]},
 etriceps:{az:28,f:[P({mano:[{u:[.15,1,.04],f:[-.1,1,0]},{u:[.2,-1,.05],f:[0,-1,.2]}],d:1.8}),P({mano:[{u:[.1,1,-.04],f:[-.42,-1,-.3]},{t:[-.2,1.69,-.01],r:[1,.25,.15]}],d:2,q:4})]},
 ebiceps:{az:48,f:[P({d:1.8}),P({mano:[{u:[-.2,-.14,1],f:[-.2,-.04,1]},{t:[-.05,1.27,.47],r:[.6,-1,.2]}],d:1.8,q:4})]},
 elateral:{az:8,f:[P({pie:firmeP,mano:[{u:[.3,1,0],f:[0,1,0]},cintura],d:1.8}),P({p:[.03,.95,0],r:[0,0,17],pie:firmeP,mano:[{u:[-.25,1,.03],f:[-.75,1,.03]},cintura],d:2,q:4})]},
 egluteo:{az:66,prop:['mat'],f:[sup({pie:apP,mano:{t:[.34,.05,.06],r:[1,.3,0]},d:2}),sup({h:6,pie:[rodP,apP],mano:[{t:[.17,.48,-.06],r:[1,-.2,0]},{t:[-.04,.48,-.06],r:[1,-.2,0]}],d:2,q:4})]},
 esfinge:{az:66,prop:['mat'],f:[P({p:[0,.13,-.2],r:[86,0,0],c:-14,h:0,mano:{t:[.17,.05,.46],r:[.7,-.3,-1]},pie:lonP,d:2}),P({p:[0,.13,-.2],r:[86,0,0],c:-38,h:-12,mano:{t:[.17,.05,.42],r:[.2,-1,-.4]},pie:lonP,d:2,q:4})]},
 eflexor:{...E.flexorcadera},eisquios:{...E.isquios},
});
// ---------- interpolación ----------
const dos=(x)=>Array.isArray(x)?x:[x,x];
const norm=(f)=>({...f,mano:dos(f.mano),pie:dos(f.pie)});
for(const k in E)E[k].f=E[k].f.map(norm);
for(const k of['ecruzado','etriceps','ebiceps','elateral','egluteo','eflexor','eisquios'])E[k+'~']={...E[k],f:E[k].f.map(x=>({...x,p:[-x.p[0],x.p[1],x.p[2]],r:[x.r[0],-x.r[1],-x.r[2]],ct:-x.ct,mano:[x.mano[1],x.mano[0]],pie:[x.pie[1],x.pie[0]]}))};
const mix=(a,b,k)=>typeof a==='number'?a+(b-a)*k:Array.isArray(a)?a.map((x,i)=>mix(x,b[i],k)):Object.fromEntries(Object.keys(a).map(q=>[q,mix(a[q],b[q],k)]));
function poseEn(ej,t){
  const f=ej.f,tot=f.reduce((s,x)=>s+x.d+x.q,0);t%=tot;
  for(let i=0;i<f.length;i++){const a=f[(i+f.length-1)%f.length],b=f[i];
    if(t<b.d){let k=t/b.d;if(!ej.lin)k=k*k*(3-2*k);return mix(a,b,k)}
    t-=b.d;if(t<b.q)return b;t-=b.q}
  return f[0];
}
// ---------- cuerpo ----------
let R,esc,cam,M={},partes=[],props={},base,mats;
const Y=new T.Vector3(0,1,0);
const mesh=(g,mat,mus)=>{const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;m.userData.mus=mus;esc.add(m);partes.push(m);return m};
const elip=(x,y,z,mus,seg=24)=>{const g=new T.SphereGeometry(1,seg,18);g.scale(x,y,z);return mesh(g,mats.piel,mus)};
const hueso=(r1,r2,l,mus,panza=0)=>{ // perfil torneado, de arriba (r1) a abajo (r2)
  const pts=[];for(let i=0;i<=14;i++){const k=i/14;pts.push(new T.Vector2(r2+(r1-r2)*k+panza*Math.sin(Math.PI*Math.pow(k,.8)),(k-.5)*l))}
  return mesh(new T.LatheGeometry(pts,20),mats.piel,mus)};
function entre(m,a,b){m.position.addVectors(a,b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(Y,new T.Vector3().subVectors(a,b).normalize())}
function construir(){
  mats={piel:new T.MeshStandardMaterial({color:0x8b839c,roughness:.82}),musc:new T.MeshStandardMaterial({color:0x7d4fd6,roughness:.6,emissive:0x35127a,emissiveIntensity:.55}),
    art:new T.MeshStandardMaterial({color:0x4a4358,roughness:.7}),oro:new T.MeshStandardMaterial({color:0xc9a44c,roughness:.4,metalness:.55}),
    prop:new T.MeshStandardMaterial({color:0x2b2440,roughness:.9}),hierro:new T.MeshStandardMaterial({color:0x3a3548,roughness:.5,metalness:.4}),mat:new T.MeshStandardMaterial({color:0x33254f,roughness:1})};
  M.pel=elip(.158,.12,.12,'x');M.abd=elip(.158,.16,.122,'core');M.tor=elip(.205,.2,.135,'x');
  M.core=elip(.1,.15,.052,'core');M.pec=[1,-1].map(()=>elip(.1,.07,.034,'pecho'));M.lat=[1,-1].map(()=>elip(.09,.165,.055,'espalda'));
  M.glu=[1,-1].map(()=>elip(.09,.09,.085,'gluteo'));
  M.cue=hueso(.052,.062,.12,'x');M.cab=elip(.085,.118,.1,'x',30);
  M.lad=[1,-1].map(s=>({s,hom:elip(.078,.078,.078,'hombro'),bra:hueso(.056,.043,BRA,'brazoSup',.012),cod:elip(.043,.043,.043,'a'),ant:hueso(.044,.03,ANT,'antebrazo',.008),man:elip(.038,.055,.026,'x'),
    mus:hueso(.092,.058,MUS,'muslo',.01),rod:elip(.058,.058,.058,'a'),pie:hueso(.055,.036,PIER,'pantorrilla',.013),tob:elip(.038,.038,.038,'a'),pla:elip(.045,.036,.115,'x'),
    pesa:pesa()}));
  M.barra=hacerBarra();M.banda=hacerBanda();
  for(const m of partes)if(m.userData.mus==='a')m.material=mats.art;
  const caja=(x,y,z,px,py,pz,mt=mats.prop)=>{const m=new T.Mesh(new T.BoxGeometry(x,y,z),mt);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;return m};
  const g=(n,...ms)=>{const o=new T.Group();ms.forEach(m=>o.add(m));esc.add(o);props[n]=o;return o};
  const silla=(n,z,dir)=>g(n,caja(.46,.05,.42,0,.385,z),caja(.46,.5,.04,0,.66,z+dir*.2),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>caja(.04,.36,.04,a*.2,.18,z+b*.18)));
  silla('silla',-.5,-1);silla('silla2',.42,1);
  g('banco',caja(1.1,.69,.38,0,.345,.28));g('mat',caja(.72,.02,1.9,0,.005,0,mats.mat));
}
function pesa(){const o=new T.Group(),c=(r,h,y,mt)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,18),mt);m.position.y=y;m.castShadow=true;o.add(m)};
  c(.014,.2,0,mats.oro);[-1,1].forEach(s=>{c(.055,.05,s*.085,mats.hierro);c(.045,.02,s*.12,mats.hierro)});esc.add(o);return o}
// Barra larga (dos mancuernas unidas) y banda elástica con manijas
function hacerBarra(){const o=new T.Group(),c=(r,h,y,mt)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,20),mt);m.position.y=y;m.castShadow=true;o.add(m)};c(.015,1.16,0,mats.hierro);c(.02,.42,0,mats.oro);[-1,1].forEach(s=>{c(.1,.045,s*.47,mats.hierro);c(.1,.045,s*.53,mats.hierro)});esc.add(o);return o}
function hacerBanda(){const mt=new T.MeshStandardMaterial({color:0xe0813a,roughness:.55}),o={t:[...Array(5)].map(()=>new T.Mesh(new T.CylinderGeometry(.011,.011,1,10),mt)),n:[...Array(4)].map(()=>new T.Mesh(new T.SphereGeometry(.011,10,8),mt)),m:[0,1].map(()=>new T.Mesh(new T.CylinderGeometry(.018,.018,.13,14),mats.hierro))};[...o.t,...o.n,...o.m].forEach(m=>{m.castShadow=true;esc.add(m)});return o}
function goma(pts){const B=M.banda;B.t.forEach((m,i)=>{m.visible=i<pts.length-1;if(m.visible){entre(m,pts[i],pts[i+1]);m.scale.y=Math.max(.001,pts[i].distanceTo(pts[i+1]))}});B.n.forEach((m,i)=>{m.visible=i<pts.length-2;if(m.visible)m.position.copy(pts[i+1])})}
// Cinemática inversa de dos huesos
function ik(a,b,l1,l2,polo){const d=new T.Vector3().subVectors(b,a);let L=d.length();const mx=(l1+l2)*.9995;if(L>mx){d.multiplyScalar(mx/L);b=a.clone().add(d);L=mx}
  const u=d.clone().normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  const p=polo.clone().addScaledVector(u,-polo.dot(u)).normalize();return[a.clone().addScaledVector(u,x).addScaledVector(p,h),b]}
function posar(ej,q){
  const qp=new T.Quaternion().setFromEuler(new T.Euler(q.r[0]*RAD,q.r[1]*RAD,q.r[2]*RAD,'YXZ')),qt=qp.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(q.c*RAD,q.ct*RAD,0,'XYZ')));
  const p=V(q.p),en=(o,qq,a)=>V(a).applyQuaternion(qq).add(o),cin=en(p,qp,[0,.12,0]),pon=(m,o,qq,a)=>{m.position.copy(en(o,qq,a));m.quaternion.copy(qq)};
  const qm=qp.clone().slerp(qt,.5);
  pon(M.pel,p,qp,[0,0,0]);pon(M.abd,cin,qm,[0,.0,0]);pon(M.tor,cin,qt,[0,.2,0]);pon(M.core,cin,qm,[0,.02,.068]);pon(M.cue,cin,qt,[0,.41,0]);
  const qh=qt.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),q.h*RAD));pon(M.cab,en(cin,qt,[0,.43,0]),qh,[0,.12,.015]);
  M.lad.forEach((L,i)=>{const s=L.s,mx=(a)=>V([a[0]*s,a[1],a[2]]);
    pon(M.pec[i],cin,qt,[s*.088,.25,.1]);pon(M.lat[i],cin,qt,[s*.095,.17,-.078]);pon(M.glu[i],p,qp,[s*.075,-.035,-.06]);
    const cad=en(p,qp,[s*.095,-.04,0]),pi=q.pie[i],[ro,to]=ik(cad,mx(pi.t),MUS,PIER,mx(pi.r));
    entre(L.mus,cad,ro);L.rod.position.copy(ro);entre(L.pie,ro,to);L.tob.position.copy(to);
    const dp=mx(pi.d).normalize();L.pla.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dp);L.pla.position.copy(to).addScaledVector(dp,.06).add(new T.Vector3(0,-.035,0).applyQuaternion(L.pla.quaternion));
    const ho=en(cin,qt,[s*.215,.31,0]),ma=q.mano[i];let co,mu;
    if(ma.t)[co,mu]=ik(ho,mx(ma.t),BRA,ANT,mx(ma.r));
    else{const dir=(a)=>{const v=mx(a).normalize();return ma.l?v.applyQuaternion(qt):v};co=ho.clone().addScaledVector(dir(ma.u),BRA);mu=co.clone().addScaledVector(dir(ma.f),ANT)}
    L.hom.position.copy(ho);entre(L.bra,ho,co);L.cod.position.copy(co);entre(L.ant,co,mu);
    const da=new T.Vector3().subVectors(mu,co).normalize();entre(L.man,mu,mu.clone().addScaledVector(da,.1));
    L.pesa.visible=!!ej.man&&!(ej.solo&&i===0);
    if(L.pesa.visible){const x=new T.Vector3(1,0,0);let e=ej.man==='x'?x.addScaledVector(da,-da.x):new T.Vector3().crossVectors(da,x);if(e.lengthSq()<.01)e.set(0,0,1);L.pesa.quaternion.setFromUnitVectors(Y,e.normalize());L.pesa.position.copy(mu).addScaledVector(da,.055)}
    L.puno=mu.clone().addScaledVector(da,.055);L.da=da;L.suela=to.clone().add(new T.Vector3(0,-.065,.05));
  });
  const[A,B]=M.lad,b=M.banda;M.barra.visible=!!ej.barra;if(ej.barra)entre(M.barra,A.puno,B.puno);
  [...b.t,...b.n,...b.m].forEach(m=>{m.visible=false});
  if(ej.banda){const lado=s=>en(cin,qt,[s*.215,.2,.02]),atr=s=>en(cin,qt,[s*.1,.22,-.145]);
    goma(ej.banda==='pies'?[A.puno,A.suela,B.suela,B.puno]:ej.banda==='frente'?[A.puno,B.puno]:[A.puno,lado(1),atr(1),atr(-1),lado(-1),B.puno]);
    if(ej.banda!=='frente')[A,B].forEach((L,i)=>{const m=b.m[i],x=new T.Vector3(1,0,0);m.visible=true;x.addScaledVector(L.da,-L.da.x);if(x.lengthSq()<.01)x.set(0,0,1);m.quaternion.setFromUnitVectors(Y,x.normalize());m.position.copy(L.puno)})}
}
function iniciar(){
  if(R!==undefined)return !!R;
  try{R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){R=null;return false}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
  esc=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,20);
  esc.add(new T.HemisphereLight(0xd9ccff,0x1a1226,1.5));
  const s=new T.DirectionalLight(0xfff1dc,2.6);s.position.set(1.8,3.6,2.4);s.castShadow=true;s.shadow.mapSize.set(1024,1024);Object.assign(s.shadow.camera,{left:-1.6,right:1.6,top:2.2,bottom:-1.2});s.shadow.radius=5;s.shadow.normalBias=.02;esc.add(s);
  const c=new T.DirectionalLight(0x8a5cff,2.2);c.position.set(-2.5,2,-2.5);esc.add(c);
  const piso=new T.Mesh(new T.CircleGeometry(1.7,64),new T.MeshStandardMaterial({color:0x1b1626,roughness:1}));piso.rotation.x=-Math.PI/2;piso.position.y=-.006;piso.receiveShadow=true;esc.add(piso);
  construir();return true;
}
const zoom={};
function preparar(id){const ej=E[id],mus=(window.EJ_MUS&&window.EJ_MUS[id.replace('~','')])||[];
  for(const m of partes){const u=m.userData.mus;if(u!=='a')m.material=mus.includes(u)?mats.musc:mats.piel}
  for(const k in props)props[k].visible=(ej.prop||[]).includes(k);
  if(!zoom[id]){const b=new T.Box3();for(const f of ej.f){posar(ej,f);for(const m of partes)b.expandByPoint(m.position)}zoom[id]={c:b.getCenter(new T.Vector3()),r:Math.max(.62,b.getSize(new T.Vector3()).length()/2)}}
  return ej}
function encuadre(id,az,asp){const z=zoom[id],a=az*RAD,d=(z.r+.13)/Math.sin(15*RAD)/Math.min(1,Math.max(.75,asp))*.93,el=.2;
  cam.aspect=asp;cam.position.set(z.c.x+d*Math.sin(a)*Math.cos(el),z.c.y+d*Math.sin(el),z.c.z+d*Math.cos(a)*Math.cos(el));cam.lookAt(z.c);cam.updateProjectionMatrix()}
let raf=0,act=null;
export function parar(){cancelAnimationFrame(raf);raf=0;act=null;if(R&&R.domElement.parentNode)R.domElement.remove()}
export function mostrar(cont,id){
  parar();if(!E[id])return;if(!iniciar()){cont.textContent='Este teléfono no pudo abrir la demostración 3D.';return}
  const cv=R.domElement;cont.appendChild(cv);const w=cont.clientWidth,h=cont.clientHeight;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(w,h);
  const ej=preparar(id),st=act={az:ej.az,vel:1,pausa:false,t:0};let ant=0,x0=null;
  cv.style.touchAction='pan-y';cv.onpointerdown=e=>{x0=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(x0!==null){st.az-=(e.clientX-x0)*.6;x0=e.clientX}};cv.onpointerup=cv.onpointercancel=()=>{x0=null};
  const paso=(n)=>{if(act!==st)return;raf=requestAnimationFrame(paso);if(n-ant<30)return;const dt=Math.min(.1,(n-ant)/1000);ant=n;if(!cv.isConnected){parar();return}if(!st.pausa)st.t+=dt*st.vel;posar(ej,poseEn(ej,st.t));encuadre(id,st.az,w/h);R.render(esc,cam)};
  raf=requestAnimationFrame(paso);return st}
const fotos={};
export function foto(id,frame=1,w=168,h=168,az){const k=id+frame+w;if(fotos[k])return fotos[k];if(act||!iniciar())return '';
  const ej=preparar(id);R.setPixelRatio(1);R.setSize(w,h,false);posar(ej,ej.f[frame%ej.f.length]);encuadre(id,az??ej.az,w/h);R.render(esc,cam);return fotos[k]=R.domElement.toDataURL('image/png')}
// Comprueba que cada animación se pueda interpolar de punta a punta.
export function revisar(){const mal=[];for(const k in E){try{const T0=E[k].f.reduce((s,x)=>s+x.d+x.q,0);for(let t=0;t<T0;t+=.1)if(JSON.stringify(poseEn(E[k],t)).includes('null'))throw 0}catch(e){mal.push(k)}}return mal}
