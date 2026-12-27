// The 3D parts of the website: the pen that draws on the first screen, and the object on each service card.
// Built once with: cd tools/scene && npm i && npm run build   (writes public/scene.js)
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const RED=0xe01a22,OX=0x3a070d,ease=t=>1-Math.pow(1-t,4),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mat=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.62,...o});
const M={red:mat(RED),ox:mat(OX,{roughness:.2}),white:mat(0xffffff,{roughness:.35}),steel:mat(0xf3ece8,{metalness:1,roughness:.16,clearcoat:.4,envMapIntensity:1.35}),blush:mat(0xffb9b0)};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o},group=(...a)=>{const g=new T.Group();g.add(...a);return g};
const box=(w,h,d,r=.08)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),cyl=(a,b,h,s=48,o=false)=>new T.CylinderGeometry(a,b,h,s,1,o);
const ext=(s,d=.25,b=.05)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:24});g.center();return g};
const poly=p=>new T.Shape(p.map(q=>new T.Vector2(...q)));

/** A fountain pen nib: a flat drawing with its slit and breather hole, then bent like real sheet metal. */
function nib(){
 const s=new T.Shape();s.moveTo(0,-1.7);s.bezierCurveTo(.12,-1.2,.62,-.5,.66,.2);s.bezierCurveTo(.68,.7,.5,1.05,.42,1.5);s.lineTo(-.42,1.5);s.bezierCurveTo(-.5,1.05,-.68,.7,-.66,.2);s.bezierCurveTo(-.62,-.5,-.12,-1.2,0,-1.7);
 const h=new T.Path();h.absarc(0,.12,.13,0,Math.PI*2,true);s.holes.push(h);const l=poly([[-.013,-1.35],[.013,-1.35],[.016,-.04],[-.016,-.04]]);s.holes.push(l);
 const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:3,curveSegments:40}),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-x*x*.62)}g.computeVertexNormals();return g}
function pen(){
 const L=a=>new T.LatheGeometry(a.map(q=>new T.Vector2(...q)),72);
 return group(mesh(nib(),M.steel,0,0,.16),mesh(L([[0,-.75],[.1,-.7],[.3,.1],[.42,1.1],[.42,1.6]]),M.ox,0,0,-.1),
  mesh(L([[.4,1.28],[.52,1.3],[.56,1.4],[.56,1.62],[.52,1.7]]),M.steel),mesh(L([[.5,1.7],[.55,1.74],[.64,2.4],[.7,3.4],[.7,5.4],[.66,5.5]]),M.ox),mesh(L([[.7,5.5],[.76,5.53],[.76,5.72],[.7,5.75]]),M.steel),mesh(L([[.71,5.75],[.73,7],[.66,8.2],[.4,8.75],[0,8.85]]),M.ox))}

const env=r=>{const p=new T.PMREMGenerator(r),t=p.fromScene(new RoomEnvironment(),.03).texture;p.dispose();return t};
const make=(o={})=>{const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',...o});r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=.92;r.setClearColor(0,0);return r};

function hero(el){
 const r=make(),S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80);S.environment=env(r);el.append(r.domElement);
 const key=new T.DirectionalLight(0xffffff,2.2);key.position.set(4,6,7);const rim=new T.PointLight(0xff8f80,60);rim.position.set(-5,-1,3);S.add(key,rim);
 const world=new T.Group(),ring=new T.Group(),P=pen();S.add(world);world.add(ring,P);P.rotation.set(.12,.35,-.42);P.scale.setScalar(.82);
 // the line of ink: starts at the tip and winds out between the photos
 const pts=[];const tip=new T.Vector3(0,-1.72,.1).applyEuler(P.rotation).multiplyScalar(.82);for(let i=0;i<=90;i++){const k=i/90,a=k*Math.PI*4.1-1.9,d=k*3.1;pts.push(new T.Vector3(tip.x+Math.cos(a)*d-(Math.cos(-1.9)*0),tip.y-.05-Math.sin(k*Math.PI)*.55+k*1.9,tip.z+Math.sin(a)*d*.85))}
 const tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),420,.045,10),ink=mesh(tube,M.white,0,.55,0);ink.scale.z=1;world.add(ink);const N=tube.index.count;tube.setDrawRange(0,0);
 // photos
 const W=1.45,H=1.95,R=.09,sh=new T.Shape();sh.moveTo(-W/2+R,-H/2);sh.lineTo(W/2-R,-H/2);sh.quadraticCurveTo(W/2,-H/2,W/2,-H/2+R);sh.lineTo(W/2,H/2-R);sh.quadraticCurveTo(W/2,H/2,W/2-R,H/2);sh.lineTo(-W/2+R,H/2);sh.quadraticCurveTo(-W/2,H/2,-W/2,H/2-R);sh.lineTo(-W/2,-H/2+R);sh.quadraticCurveTo(-W/2,-H/2,-W/2+R,-H/2);
 const face=new T.ShapeGeometry(sh,8),uv=face.attributes.uv,fp=face.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,fp.getX(i)/W+.5,fp.getY(i)/H+.5);
 const slab=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.035,bevelThickness:.02,bevelSegments:3});slab.translate(0,0,-.025);
 const ld=new T.TextureLoader(),cover=(u,contain)=>{const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});ld.load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const a=t.image.width/t.image.height,b=W/H;
   if(contain){const c=document.createElement('canvas');c.width=512;c.height=688;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,688);const k=Math.min(440/t.image.width,600/t.image.height),w=t.image.width*k,h=t.image.height*k;x.drawImage(t.image,256-w/2,344-h/2,w,h);t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace}
   else if(a>b){t.repeat.set(b/a,1);t.offset.set((1-b/a)/2,0)}else{t.repeat.set(1,a/b);t.offset.set(0,(1-a/b)*.85)}m.map=t;m.needsUpdate=true});return m};
 const cards=JSON.parse(el.dataset.cards),n=cards.length,all=cards.map(([a,b],i)=>{const c=group(mesh(slab,M.white),mesh(face,cover(a),0,0,.047)),k=mesh(face,b?cover(b,true):M.red,0,0,-.047);k.rotation.y=Math.PI;c.add(k);const o=new T.Group();o.add(c);ring.add(o);c.userData={i,a:i/n*Math.PI*2,flip:0,to:0,had:!!b};return c});
 let w=0,h=0,wide=true;const fit=()=>{w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio,w<700?1.6:1.75));r.setSize(w,h,false);cam.aspect=w/h;wide=w/h>1.15;cam.position.set(0,.55,wide?13.2:w/h>.8?14.5:16.5);cam.lookAt(0,.15,0);if(wide)cam.setViewOffset(w,h,-w*.235,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()};
 new ResizeObserver(fit).observe(el);fit();
 // turn it by hand; each photo shows its "before" on the back
 let mx=0,my=0,sx=0,sy=0,spin=0,vel=.0016,down=null,moved=0;const host=el.closest('.hero'),ray=new T.Raycaster(),pt=new T.Vector2();
 host.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=(e.clientY-b.top)/b.height*2-1;if(down!=null){const d=e.clientX-down;down=e.clientX;moved+=Math.abs(d);vel=d*.00042*(w<700?2:1)}},{passive:true});
 host.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input'))return;down=e.clientX;moved=0},{passive:true});
 addEventListener('pointerup',e=>{if(down!=null&&moved<7){const b=el.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam);const x=ray.intersectObjects(all,true)[0];if(x){let o=x.object;while(o&&!o.userData.a&&o.userData.i==null)o=o.parent;if(o?.userData.had)o.userData.to=o.userData.to?0:1}}down=null},{passive:true});addEventListener('pointercancel',()=>down=null);
 let on=true,t0=0,auto=0;new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(el);
 const loop=t=>{if(el.isConnected)requestAnimationFrame(loop);if(!on||document.hidden||!w)return;t0||=t;const s=(t-t0)/1e3,open=ease(clamp(s/2.4)),sc=clamp(scrollY/(innerHeight||1));
  if(down==null)vel+=(.0016-vel)*.02;spin+=vel;sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
  world.rotation.set(sy*.1+sc*.35,sx*.22+(1-open)*-1.6,0);world.position.y=-sc*1.1;world.scale.setScalar((wide?1:.98)*(.75+.25*open));
  P.position.set(Math.sin(s*.7)*.05,(1-open)*4.5+Math.sin(s*.9)*.06+.55,0);P.rotation.y=.35+Math.sin(s*.5)*.18;
  tube.setDrawRange(0,Math.floor(N*ease(clamp((s-1)/3.4))/3)*3);ink.rotation.y=-spin*.5;
  // now and then one photo turns over by itself
  if(s>5&&s-auto>4.2){auto=s;const f=all.filter(c=>c.userData.had),c=f[Math.floor(s/4.2)%f.length];if(c){c.userData.to=1;setTimeout(()=>c.userData.to=0,2300)}}
  for(const c of all){const u=c.userData,a=u.a+spin,o=ease(clamp((s-.35-u.i*.11)/1.7)),rad=(wide?3.25:2.75)*o;c.position.set(Math.sin(a)*rad,Math.sin(a+u.i*1.7)*.28-Math.cos(a)*(wide?.95:.8)*o-.05+(1-o)*-3,Math.cos(a)*rad);u.flip+=(u.to-u.flip)*.07;c.rotation.set(Math.sin(s*.6+u.i)*.05,a*.55-Math.round(a*.55/(Math.PI*2))*Math.PI*2+u.flip*Math.PI,Math.sin(s*.5+u.i*2)*.05);
   // photos always look mostly at the visitor
   c.rotation.y=Math.sin(a)*.75+u.flip*Math.PI;c.scale.setScalar(Math.max(.001,o)*(wide?1:.92))}
  r.render(S,cam)};requestAnimationFrame(loop);
 r.domElement.addEventListener('webglcontextlost',()=>{document.documentElement.classList.remove('g3d')})}

const things={
 product(){return group(mesh(box(1.5,1.3,1.5,.09),M.red,0,-.12),mesh(box(1.62,.34,1.62,.09),M.red,0,.55),mesh(box(.3,1.33,1.54,.03),M.white,0,-.12),mesh(box(1.54,1.33,.3,.03),M.white,0,-.12),mesh(box(.32,.37,1.66,.03),M.white,0,.55),mesh(box(1.66,.37,.32,.03),M.white,0,.55),(()=>{const a=mesh(new T.TorusGeometry(.24,.075,14,36),M.white,-.24,.9);a.rotation.z=.5;a.scale.x=1.3;return a})(),(()=>{const a=mesh(new T.TorusGeometry(.24,.075,14,36),M.white,.24,.9);a.rotation.z=-.5;a.scale.x=1.3;return a})())},
 invite(){const w=1.9,h=1.2,back=mesh(box(w,h,.14,.05),M.ox,0,-.35,-.12),pocket=mesh(ext(poly([[-w/2,h/2],[0,-.06],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]]),.1,.03),M.red,0,-.35,.2),card=mesh(box(1.56,1.35,.08,.04),M.white,0,.32,.04),t=new T.Shape();t.moveTo(0,-.3);t.bezierCurveTo(-.52,.05,-.3,.38,0,.14);t.bezierCurveTo(.3,.38,.52,.05,0,-.3);return group(back,card,pocket,mesh(ext(t,.08,.04),M.red,0,.6,.14))},
 model(){const s=new T.Shape();s.moveTo(-.34,.95);s.quadraticCurveTo(0,.55,.34,.95);s.lineTo(1.12,.55);s.lineTo(.86,-.02);s.lineTo(.6,.1);s.lineTo(.6,-1);s.lineTo(-.6,-1);s.lineTo(-.6,.1);s.lineTo(-.86,-.02);s.lineTo(-1.12,.55);s.closePath();return group(mesh(ext(s,.3,.09),M.red),mesh(cyl(.2,.2,.08,40),M.white,.0,.05,.26).rotateX(Math.PI/2))},
 social(){const h=new T.Shape();h.moveTo(0,-.42);h.bezierCurveTo(-.7,.05,-.42,.5,0,.18);h.bezierCurveTo(.42,.5,.7,.05,0,-.42);const t=mesh(ext(poly([[-.25,0],[.2,0],[-.35,-.5]]),.3,.05),M.red,-.42,-.78);return group(mesh(box(1.9,1.35,.5,.25),M.red),t,mesh(ext(h,.12,.05),M.white,0,.02,.34))},
 video(){return group(mesh(box(1.2,2,.24,.12),M.ox),mesh(box(1.02,1.78,.06,.03),M.red,0,0,.12),mesh(ext(poly([[-.24,-.32],[-.24,.32],[.34,0]]),.12,.05),M.white,.02,0,.27))},
 aivideo(){const st=(r)=>{const s=new T.Shape();s.moveTo(0,r);for(const [x,y] of [[r,0],[0,-r],[-r,0],[0,r]])s.quadraticCurveTo(x*.1+0,y*.1,x,y);return s};return group(mesh(ext(st(1.05),.26,.07),M.red,-.1,-.08),mesh(ext(st(.42),.18,.05),M.white,.78,.72,.1),mesh(ext(st(.28),.16,.04),M.ox,-.82,.78,.05))},
 growth(){return group(...[.7,1.15,1.75].map((h,i)=>mesh(box(.46,h,.46,.09),[M.blush,M.red,M.ox][i],-.62+i*.62,h/2-.95)),mesh(ext(poly([[-.28,-.16],[.28,-.16],[0,.26]]),.14,.05),M.red,.62,1.18))},
 ads(){const a=mesh(cyl(.92,.3,1.15,56,true),mat(RED,{side:T.DoubleSide}),.28,.12);a.rotation.z=-Math.PI/2-.16+Math.PI;a.rotation.z=-Math.PI/2+.16;const r=mesh(new T.TorusGeometry(.92,.06,14,56),M.white,.85,.21);r.rotation.y=Math.PI/2;r.rotation.x=-.16;const b=mesh(cyl(.3,.3,.4,40),M.white,-.48,0);b.rotation.z=Math.PI/2+.16;const h=mesh(box(.24,.75,.24,.1),M.ox,-.42,-.55);h.rotation.z=.25;return group(a,r,b,h,mesh(new T.SphereGeometry(.2,24,18),M.ox,.55,.15))},
 seo(){const h=mesh(cyl(.13,.15,1.05,32),M.ox,.72,-.78);h.rotation.z=Math.PI/4;const g=mesh(cyl(.66,.66,.05,56),mat(0xffffff,{transparent:true,opacity:.35,roughness:.05}),-.16,.16);g.rotation.x=Math.PI/2;return group(mesh(new T.TorusGeometry(.7,.13,20,64),M.red,-.16,.16),g,h,mesh(box(.5,.1,.1,.05),M.red,-.16,.28),mesh(box(.34,.1,.1,.05),M.ox,-.24,.06))},
 content(){const p=(m,z,r)=>{const o=mesh(box(1.3,1.7,.1,.05),m,0,0,z);o.rotation.z=r;return o};return group(p(M.ox,-.3,.2),p(M.red,-.12,.09),p(M.white,.06,-.03),...[.45,.15,-.15,-.45].map((y,i)=>mesh(box(i?(i==3?.5:.86):.6,.1,.05,.02),i?M.blush:M.red,i==3||!i?-.17:0,y,.14)))},
 brand(){const g=nib();g.computeBoundingBox();const n=mesh(g,M.red,0,.06);n.scale.set(1.02,.68,1.6);return group(n,mesh(cyl(.5,.44,.3,48),M.ox,0,1.12,-.05))},
 web(){const c=mesh(ext(poly([[0,0],[.5,-.34],[.24,-.4],[.12,-.64]]),.1,.04),M.ox,.68,-.5,.28);return group(mesh(box(2.05,1.5,.2,.1),M.red),mesh(box(1.85,1,.08,.04),M.white,0,-.14,.1),...[-.82,-.62,-.42].map(x=>mesh(new T.SphereGeometry(.06,18,14),M.white,x,.56,.1)),mesh(box(.72,.6,.05,.03),M.blush,-.45,-.12,.15),mesh(box(.6,.1,.05,.02),M.red,.4,.08,.15),mesh(box(.6,.1,.05,.02),M.blush,.4,-.1,.15),c)},
 shoot(){const f=(a,b,h,m,z)=>{const o=mesh(cyl(a,b,h,56),m,0,-.08,z);o.rotation.x=Math.PI/2;return o};return group(mesh(box(2,1.3,.7,.16),M.red,0,-.08),mesh(box(.75,.34,.5,.1),M.red,0,.64),f(.52,.56,.3,M.white,.42),f(.44,.44,.36,M.ox,.45),f(.24,.24,.4,M.steel,.45),mesh(cyl(.13,.13,.16,28),M.white,-.66,.64),mesh(box(.28,.16,.06,.03),M.white,.7,.34,.34))},
 software(){const b=(x,y,r,m)=>{const o=mesh(box(.86,.22,.3,.1),m,x,y);o.rotation.z=r;return o};const q=.76;return group(b(-.76,.26,q,M.red),b(-.76,-.26,-q,M.red),b(.76,.26,-q,M.red),b(.76,-.26,q,M.red),(()=>{const o=mesh(box(.2,1.5,.3,.09),M.ox);o.rotation.z=-.3;return o})())},
 wedding(){const a=mesh(new T.TorusGeometry(.62,.1,20,64),M.steel,-.34,-.1),b=mesh(new T.TorusGeometry(.62,.1,20,64),M.red,.34,-.1);b.rotation.x=.9;const d=mesh(new T.OctahedronGeometry(.27),mat(0xffffff,{roughness:.02,flatShading:true}),-.34,.78);d.scale.y=.85;return group(a,b,d)}};
function icons(list){
 const Z=240,r=make({preserveDrawingBuffer:true}),S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,30);r.setSize(Z,Z,false);S.environment=env(r);cam.position.set(0,.4,7.7);cam.lookAt(0,.06,0);const k=new T.DirectionalLight(0xffffff,1.7);k.position.set(3,5,6);S.add(k);
 const items=list.map((el,i)=>{const c=document.createElement('canvas');c.width=c.height=Z;const g=(things[el.dataset['3d']]||things.brand)();g.visible=false;S.add(g);const o={el,c,x:c.getContext('2d'),g,on:false,h:0,to:0,s:0,i};new IntersectionObserver(e=>{o.on=e[0].isIntersecting},{rootMargin:'60px'}).observe(el);const a=el.closest('a');a.addEventListener('pointerenter',()=>o.to=1);a.addEventListener('pointerleave',()=>o.to=0);a.addEventListener('focus',()=>o.to=1);a.addEventListener('blur',()=>o.to=0);el.append(c);return o});
 let last=0,odd=0;const slow=matchMedia('(max-width:820px)').matches;
 const loop=t=>{requestAnimationFrame(loop);if(document.hidden)return;if(slow&&(odd^=1))return;const dt=Math.min(.05,(t-last)/1e3);last=t;
  for(const o of items){if(!o.on)continue;o.s=Math.min(1,o.s+dt*.9);o.h+=(o.to-o.h)*.09;const e=ease(o.s);o.g.visible=true;o.g.rotation.set(.24+Math.sin(t/1700+o.i)*.08-o.h*.1,-.5+Math.sin(t/2100+o.i*1.3)*.32+(1-e)*-3+o.h*Math.PI*2*ease(clamp(o.h)),0);o.g.scale.setScalar((.2+.8*e)*(1+o.h*.1));r.render(S,cam);o.g.visible=false;o.x.clearRect(0,0,Z,Z);o.x.drawImage(r.domElement,0,0);if(o.s>0)o.el.classList.add('ok')}};requestAnimationFrame(loop)}
try{const s=document.getElementById('stage');if(s)hero(s);const l=[...document.querySelectorAll('[data-3d]')];if(l.length){const go=()=>icons(l);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();go()}},{rootMargin:'400px'}).observe(l[0])}}catch(e){console.warn('3D off',e);document.documentElement.classList.remove('g3d')}
