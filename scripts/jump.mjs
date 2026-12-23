// Bake real views of the sculpt and articulated footsteps for the HTML landing page.
// No WebGL context or game bundle is needed on the portfolio to animate him.
import {createCanvas} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {Group} from 'three';
import {inkStudio} from './ink.mjs';
const out=process.argv[2] ?? 'shots/jump', write=process.argv.includes('--write');
const target=write?'public/art':out;
const side=384, frames=40, cols=8;
// Keep the ink the same size on Wael as in the 1100px standing portrait.
// Oversample before packing so his eye whites and catchlights survive WebP.
const renderSide=side*2, halfHeight=1.72;
const inkScale=(renderSide/halfHeight)/(1100/1.63);
const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
const {Standing,Bed,V,draw,render}=await inkStudio(out);
const boy=new Standing(), pivot=new Group();
pivot.add(boy.g);
boy.g.position.y=-1.51;
if(!boy.rightFoot)throw Error('Cannot locate second foot');
for(const direction of [1,-1]){
  const key=direction===1?'right':'left';
  for(let i=0;i<frames;i++){
    const look=smooth(i/6), turning=smooth((i-2)/6);
    const walk=clamp((i-6)/13), crouch=smooth((i-19)/4);
    const air=clamp((i-23)/16), land=smooth((air-.19)/.81);
    const tilt=Math.sin(walk*2*Math.PI);
    if(i<=19)boy.stride(walk,.79);
    else boy.bend(crouch*(1-smooth(air/.23))+.96*Math.sin(air*Math.PI),smooth(air/.22));
    pivot.rotation.set(.04*turning+.14*crouch-.12*land,direction*turning*1.01*(1-land),.06*tilt+.78*land,'ZXY');
    boy.head.g.rotation.set(-.143+.13*look+.16*crouch,.074+direction*(.3*look-.32*turning)-.13*land,-.101+.065*tilt+.09*land,'YXZ');
    boy.head.mood=air>.27?'asleep':'awake';
    draw(pivot,key+i,[0,0,0],10,-.065,-.016,halfHeight,renderSide,renderSide,inkScale);
  }
}
const b=new Bed(),world={H:()=>0,free:()=>false};
b.put(0,0,Math.PI,world);
for(let i=0;i<90;i++) b.update(1/60,1.5,null,world,V(-4,3,1));
b.g.updateMatrixWorld(true);
const snuggle=new Group();
snuggle.attach(b.head);snuggle.attach(b.hugG);
draw(snuggle,'snuggle',[-.45,1.79,-.77],5.4,-1.05,.38,1.42,500,500);
const layers=render();
const check=createCanvas(6*200,3*200),c=check.getContext('2d');
c.fillStyle='#b8a3f3';c.fillRect(0,0,1200,600);
for(const [row,key] of ['right','left'].entries()){
  const atlas=createCanvas(side*cols,side*frames/cols),ctx=atlas.getContext('2d');
  ctx.imageSmoothingQuality='high';
  for(let i=0;i<frames;i++) ctx.drawImage(layers[key+i],side*(i%cols),side*Math.floor(i/cols),side,side);
  for(const [j,i] of [0,8,12,17,23,28,32,37].entries()){
    const m=row*8+j;c.drawImage(layers[key+i],200*(m%6),200*Math.floor(m/6),200,200);
  }
  writeFileSync(target+'/step-'+key+'.webp',atlas.toBuffer('image/webp',92));
}
writeFileSync(target+'/snuggle.webp',layers.snuggle.toBuffer('image/webp',94));
c.drawImage(layers.snuggle,800,400,200,200);
writeFileSync(out+'/review.png',check.toBuffer('image/png'));
console.log('Two 40-frame walks and the sleeping pose rendered.');
