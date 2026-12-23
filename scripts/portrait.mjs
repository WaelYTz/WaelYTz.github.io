// Render the actual game sculpt. Only --write updates portfolio assets.
import {createCanvas} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {inkStudio} from './ink.mjs';
const out=process.argv[2] ?? 'shots/portrait';
const {Standing,Bed,V,draw,render}=await inkStudio(out);
const wael = new Standing();
const target=[0,1.51,0];
const portrait = name=>draw(wael.g,name,target,10,-.065,-.016,1.63,704,1100,1,
  name!=='wael-eyes' && name!=='wael-iris');
portrait('wael');
draw(wael.g,'angle',target,8,.71,.095);
draw(wael.g,'back',target,8,-2.6,.12);
draw(wael.g,'close',[0,2.28,0],10,-.06,.026,.81,736,720);
draw(wael.g,'icon',[.008,2.322,.002],10,-.053,-.016,.693,640,640);
const head = wael.head;
head.g.visible = false;
portrait('wael-body');
head.g.visible = true;
for (const child of wael.g.children) child.visible = child === head.g;
// Make separate passes without modifying the sculpt shared by the bed.
function parts(mesh) {
  const geo=mesh.geometry, attr=geo.getAttribute('aInfo'), ix=geo.index;
  return test => {
    if (!test) { geo.setIndex(ix); return; }
    const indices=[];
    for (let i=0;i<ix.count;i+=3) {
      if (test(Math.round(attr.getX(ix.getX(i))*255))) indices.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));
    }
    geo.setIndex(indices);
  };
}
// The cap and the two rows at the nape are behind the neck. In a single
// flattened head the bottom of these locks would cover the shirt collar.
const hair=head.g.children[0], locks=parts(hair);
const back=id=>id>=200 && id<=212;
head.w.visible=false;
locks(back);
portrait('wael-nape');
head.w.visible=true;
locks(id=>!back(id));

// Isolate the pupils so they can track the pointer behind the blink layers.
const filter = parts(head.w);
const iris = id => id === 33;
filter(id => !iris(id));
portrait('wael-face');
hair.visible = false;
filter(id => id === 32);
portrait('wael-eyes');
filter(iris);
portrait('wael-iris');
filter(); hair.visible = true;
head.blink(true);
portrait('wael-shut');
if (head.half) { head.blink(false); head.half(); portrait('wael-half'); }

for(const face of ['grin','wink','rascal','laugh','pout']) {
  head.express(face);
  portrait('wael-'+face);
}
locks();
const b=new Bed(),world={H:()=>0,free:()=>false};
b.put(0,0,Math.PI,world);
for(let i=0;i<90;i++) b.update(1/60,1.5,null,world,V(-4,3,1));
draw(b.g,'sleep',[-.45,1.79,-.77],5.4,-1.05,.38,1.42);
draw(b.g,'bed',[0,1.62,0],7.4,-1.15,.28,2.20,900,760);
b.who='awake';
for(let i=0;i<90;i++) b.update(1/60,1.5,null,world,V(-.3,3,6));
draw(b.g,'awake',[0,2.1,-.65],5.4,-.15,.22,1.42);
const layers=render();
const write = process.argv.includes('--write');
for(const [name,layer] of Object.entries(layers)){
  const dest=write&&(name.startsWith('wael')||name==='bed')?'public/art':out;
  writeFileSync(dest+'/'+name+'.webp',layer.toBuffer('image/webp',95));
}
const sheet=createCanvas(1488,500),ctx=sheet.getContext('2d');
const gradient=ctx.createLinearGradient(0,0,1488,440);
gradient.addColorStop(0,'#d7caff');gradient.addColorStop(1,'#ffecdc');
ctx.fillStyle=gradient;ctx.fillRect(0,0,1488,500);
ctx.drawImage(layers.close,0,0,512,500);
for(const [i,name] of ['wael','angle','sleep'].entries()) ctx.drawImage(layers[name],516+i*324,0,320,500);
writeFileSync(out+'/poses.png',sheet.toBuffer('image/png'));

if(write) {
  function icon(n,mask=false) {
    const tile=createCanvas(n,n),c=tile.getContext('2d');
    const wash=c.createLinearGradient(0,0,n,n);
    wash.addColorStop(0,'#8d75eb');wash.addColorStop(.72,'#e6d6ff');wash.addColorStop(1,'#ffd391');
    c.fillStyle=wash;c.fillRect(0,0,n,n);
    const inset=mask?.146*n:0;
    c.imageSmoothingQuality='high';
    c.drawImage(layers.icon,inset,inset,n-2*inset,n-2*inset);
    return tile;
  }
  const png=(n,mask=false)=>icon(n,mask).toBuffer('image/png');
  writeFileSync('public/icon-96.webp',icon(96).toBuffer('image/webp',97));
  for(const n of [192,512]) writeFileSync('public/icon-'+n+'.png',png(n));
  writeFileSync('public/icon-maskable-512.png',png(512,true));
  writeFileSync('public/apple-touch-icon.png',png(180));
  const sizes=[16,32,48];
  const header=Buffer.alloc(6+16*sizes.length);
  header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4);
  let offset=header.length;
  const files=sizes.map((n,i)=>{
    const bytes=png(n),row=6+i*16;
    header[row]=header[row+1]=n;
    header.writeUInt16LE(1,row+4);header.writeUInt16LE(32,row+6);
    header.writeUInt32LE(bytes.length,row+8);header.writeUInt32LE(offset,row+12);
    offset+=bytes.length;
    return bytes;
  });
  writeFileSync('public/favicon.ico',Buffer.concat([header,...files]));
}
