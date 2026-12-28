const tf=require('@tensorflow/tfjs'),w=require('@tensorflow/tfjs-backend-wasm'),fs=require('fs'),sharp=require('sharp');
class MB extends tf.layers.Layer{constructor(){super({});this.beta=.2}call(i){return tf.mul(Array.isArray(i)?i[0]:i,this.beta)}static get className(){return 'MultiplyBeta'}}
const PS=s=>class extends tf.layers.Layer{constructor(){super({});this.s=s}computeOutputShape(i){return [i[0],i[1]&&i[1]*s,i[2]&&i[2]*s,3]}call(i){return tf.depthToSpace(Array.isArray(i)?i[0]:i,s,'NHWC')}static get className(){return `PixelShuffle${s}x`}};
tf.serialization.registerClass(MB);tf.serialization.registerClass(PS(2));
(async()=>{w.setWasmPaths(__dirname+'/node_modules/@tensorflow/tfjs-backend-wasm/dist/');await tf.setBackend('wasm');
const kind=process.argv[2],dir=`node_modules/@upscalerjs/esrgan-${kind}/models/x2/`,j=JSON.parse(fs.readFileSync(dir+'model.json'));
const bin=Buffer.concat(j.weightsManifest.flatMap(m=>m.paths).map(p=>fs.readFileSync(dir+p)));
const m=await tf.loadLayersModel({load:async()=>({modelTopology:j.modelTopology,weightSpecs:j.weightsManifest.flatMap(m=>m.weights),weightData:bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length)})});
for(const f of process.argv.slice(3)){const {data,info}=await sharp(f).removeAlpha().raw().toBuffer({resolveWithObject:true}),W=info.width,H=info.height,T=128,P=12,out=Buffer.alloc(W*H*12);const t0=Date.now();
 const img=tf.tensor3d(new Uint8Array(data),[H,W,3],'int32').toFloat();
 for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){const x0=Math.max(0,x-P),y0=Math.max(0,y-P),x1=Math.min(W,x+T+P),y1=Math.min(H,y+T+P);
  const r=tf.tidy(()=>m.predict(img.slice([y0,x0,0],[y1-y0,x1-x0,3]).expandDims(0)).squeeze([0]).clipByValue(0,255).round().toInt()),d=await r.data();r.dispose();const rw=(x1-x0)*2;
  for(let Y=y*2;Y<Math.min(H,y+T)*2;Y++)for(let X=x*2;X<Math.min(W,x+T)*2;X++){const a=((Y-y0*2)*rw+X-x0*2)*3,b=(Y*W*2+X)*3;out[b]=d[a];out[b+1]=d[a+1];out[b+2]=d[a+2]}}
 img.dispose();await sharp(out,{raw:{width:W*2,height:H*2,channels:3}}).png().toFile(f.replace(/\.\w+$/,'')+'-2x.png');console.log(f,(Date.now()-t0)/1000)}})().catch(e=>{console.error(e);process.exit(1)});
