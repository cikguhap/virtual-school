import fs from 'fs';
for (const k of ['L','P']) {
  const A=(await import('file:///home/claude/virtual-school/baharu/aset/b-asas'+k+'.js')).default, e=A.L.find(e=>e.nama==='body');
  const buf=(s,T)=>{const b=Buffer.from(s,'base64');return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
  const p=buf(e.p,Uint16Array),u=buf(e.u,Int16Array),I=buf(e.i,e.b?Uint32Array:Uint16Array);
  fs.writeFileSync(k+'.json',JSON.stringify({P:Array.from(p,(v,i)=>v*e.s+e.a[i%3]),U:Array.from(u,v=>v*e.us),I:Array.from(I)}));
}
