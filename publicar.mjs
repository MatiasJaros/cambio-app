// Arma y firma el paquete que baja la app. Uso: node publicar.mjs <assets> <clave.pem> <salida>
import fs from 'fs';import crypto from 'crypto';import path from 'path';
const[,,dir,clave,sal]=process.argv,archivos={};
(function r(d,p){for(const n of fs.readdirSync(d)){const f=path.join(d,n);fs.statSync(f).isDirectory()?r(f,p+n+'/'):archivos[p+n]=fs.readFileSync(f).toString('base64')}})(dir,'');
const version=+fs.readFileSync(path.join(dir,'version.txt'),'utf8');
const datos=Buffer.from(JSON.stringify({tipo:'cambio2027-web',version,minApk:3,archivos}));
fs.mkdirSync(path.dirname(sal),{recursive:true});fs.writeFileSync(sal,Buffer.concat([Buffer.from(crypto.sign('sha256',datos,fs.readFileSync(clave)).toString('base64')+'\n'),datos]));console.log('versión',version,fs.statSync(sal).size,'bytes');
