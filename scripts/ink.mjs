// Render Three geometry with the portfolio's own shaders in a standalone OpenGL context.
// Node exports the scene, uv runs a browser-free renderer, then Skia encodes the files.
import { build } from 'esbuild';
import { createCanvas, ImageData } from '@napi-rs/canvas';
import { pathToFileURL } from 'node:url';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { PerspectiveCamera } from 'three';

export async function inkStudio(out) {
  mkdirSync(out,{recursive:true});
  const dir = mkdtempSync(resolve(out,'buffers-'));
  const file = name => resolve(dir,name);
  await build({
    stdin:{contents:`
      export {Standing,Head} from './src/game/core/wael';
      export {Bed} from './src/game/core/bed';
      export {V} from './src/game/gfx/geo';
      export {P,U,INK,PV,PF,PALETTES,applyPalette} from './src/game/gfx/ink';
    `, resolveDir: process.cwd()},
    outfile:file('studio.mjs'),bundle:true,platform:'node',format:'esm',external:['three']
  });
  const api = await import(pathToFileURL(file('studio.mjs')));
  const {P,U,INK,PV,PF,V,PALETTES,applyPalette} = api;
  applyPalette({...PALETTES.calm,shade:'#b596d8',key:[-.3,.65,.62]});
  P.uL.value.forEach(v=>v.set(0,-99,0,0));
  const material=INK.solid;
  const model={
    gv:material.vertexShader,gf:material.fragmentShader,pv:PV,
    pf:PF.replace('o=vec4(col,1.);','o=vec4(col,1.-step(.99999,dd));'),
    draws:[], count:0,
  };
  const store = new Map();
  writeFileSync(file('noise.bin'),U.tZ.value.image.data);
  function buffer(geometry) {
    // Blinks and masks share the same vertices with different index buffers.
    const key = geometry.index;
    const position=geometry.getAttribute('position');
    const cached=store.get(key);
    if(cached && cached.version===position.version) return cached.id;
    const id = model.count++;
    const attrs=['position','normal','color','aInfo','uv'].map(k=>geometry.getAttribute(k));
    const data = new Float32Array(attrs[0].count * 14);
    let j=0;
    for(let i=0;i<attrs[0].count;i++) for(const a of attrs) {
      for(let c=0;c<a.itemSize;c++) data[j++]=a.array[i*a.itemSize+c];
    }
    writeFileSync(file(id+'.v'),data);
    writeFileSync(file(id+'.i'),new Uint32Array(key.array));
    store.set(key,{id,version:position.version});
    return id;
  }
  function uniform(uniforms) {
    const result={};
    for(const [name,{value:v}] of Object.entries(uniforms)) {
      if(v===null || v.isTexture) continue;
      result[name]=typeof v==='number' ? v : Array.isArray(v) ? v.flatMap(x=>x.toArray()) : v.toArray();
    }
    return result;
  }
  function draw(root,name,target,distance,yaw=0,pitch=.04,halfHeight=1.63,width=704,height=1100,inkScale=1,outline=false) {
    const size = [width*2,height*2];
    const cam = new PerspectiveCamera(2*Math.atan(halfHeight/distance)*180/Math.PI,width/height,.3,260);
    const look=V(...target);
    cam.position.copy(look).addScaledVector(V(Math.sin(yaw),pitch,Math.cos(yaw)),distance);
    cam.lookAt(look); cam.updateMatrixWorld();
    U.uCam.value.copy(cam.position); U.uT.value=1;
    P.uF.value=1; P.uS.value=2.35*inkScale;
    P.uR.value.set(...size);
    P.uIVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();
    const geometry = {...uniform(material.uniforms),viewMatrix:cam.matrixWorldInverse.toArray(),projectionMatrix:cam.projectionMatrix.toArray()};
    const meshes=[];
    root.updateMatrixWorld(true);
    root.traverseVisible(o=>{
      if(o.isMesh && o.geometry.index) meshes.push({matrix:o.matrixWorld.toArray(),index:buffer(o.geometry)});
    });
    model.draws.push({name,size,geometry,ink:uniform(P),meshes,outline});
  }
  function render() {
    try {
      writeFileSync(file('scene.json'), JSON.stringify(model));
      execFileSync('uv',['run','--no-project','--python','3.11','--script','scripts/ink_gl.py',dir],{windowsHide:true,stdio:'inherit'});
      const layers = {};
      for(const {name,size:[w,h]} of model.draws) {
        const raw = readFileSync(file(name+'.rgba'));
        const input = createCanvas(w,h);
        input.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw.buffer,raw.byteOffset,raw.length),w,h),0,0);
        const canvas = createCanvas(w/2,h/2), ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality='high'; ctx.translate(0,h/2);ctx.scale(.5,-.5);ctx.drawImage(input,0,0);
        layers[name]=canvas;
      }
      return layers;
    } finally {
      // Only remove the unique scratch directory allocated by this run under the output path.
      if (dir.startsWith(resolve(out,'buffers-'))) rmSync(dir,{recursive:true,force:true});
    }
  }
  return {...api, draw, render};
}
