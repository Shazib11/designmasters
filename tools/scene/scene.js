// The 3D objects of the website and the app. They are drawn once, on the developer's computer, into small pictures:
// cd tools/scene && npm i && npm run build && python3 render.py   Visitors never download a 3D engine.
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const RED=0x137a55,OX=0x0a2c21;
const mat=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.62,...o});
const M={red:mat(RED),ox:mat(OX,{roughness:.2}),white:mat(0xffffff,{roughness:.35}),steel:mat(0xf3ece8,{metalness:1,roughness:.16,clearcoat:.4,envMapIntensity:1.35}),blush:mat(0xf2e16b),lac:mat(0xf2e16b,{roughness:.22})};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o},group=(...a)=>{const g=new T.Group();g.add(...a);return g};
const box=(w,h,d,r=.08)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),cyl=(a,b,h,s=48,o=false)=>new T.CylinderGeometry(a,b,h,s,1,o);
const ext=(s,d=.25,b=.05)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:24});g.center();return g};
const poly=p=>new T.Shape(p.map(q=>new T.Vector2(...q)));

/** A fountain pen nib: a flat drawing with its slit and breather hole, then bent like real sheet metal. */
function nib(){
 const s=new T.Shape();s.moveTo(0,-1.7);s.bezierCurveTo(.12,-1.2,.62,-.5,.66,.2);s.bezierCurveTo(.68,.7,.5,1.05,.42,1.5);s.lineTo(-.42,1.5);s.bezierCurveTo(-.5,1.05,-.68,.7,-.66,.2);s.bezierCurveTo(-.62,-.5,-.12,-1.2,0,-1.7);
 const h=new T.Path();h.absarc(0,.12,.13,0,Math.PI*2,true);s.holes.push(h);const l=poly([[-.013,-1.35],[.013,-1.35],[.016,-.04],[-.016,-.04]]);s.holes.push(l);
 const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:3,curveSegments:40}),p=g.attributes.position;
 const n=g.attributes.normal,f=[];for(let i=0;i<p.count;i++)f.push(Math.abs(n.getZ(i))>.95?Math.sign(n.getZ(i)):0);for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-x*x*.62)}g.computeVertexNormals();
 // light the flat sides as the smooth curve they stand for, not as the triangles they are made of
 for(let i=0;i<p.count;i++)if(f[i]){const x=p.getX(i),l=Math.hypot(1.24*x,1);n.setXYZ(i,f[i]*1.24*x/l,0,f[i]/l)}return g}
function pen(){
 const L=(a,soft)=>new T.LatheGeometry(soft?new T.SplineCurve(a.map(q=>new T.Vector2(...q))).getPoints(70).map(v=>new T.Vector2(Math.max(0,v.x),v.y)):a.map(q=>new T.Vector2(...q)),96);
 return group(mesh(nib(),M.steel,0,0,.16),mesh(L([[0,-.75],[.1,-.7],[.3,.1],[.42,1.1],[.42,1.6]]),M.ox,0,0,-.1),
  mesh(L([[.4,1.28],[.52,1.3],[.56,1.4],[.56,1.62],[.52,1.7]]),M.steel),mesh(L([[.5,1.7],[.55,1.74],[.64,2.4],[.7,3.4],[.7,5.4],[.68,5.5]],1),M.lac),mesh(L([[.7,5.5],[.76,5.53],[.76,5.72],[.7,5.75]]),M.steel),mesh(L([[.71,5.75],[.73,7],[.66,8.2],[.36,8.72],[0,8.85]],1),M.lac))}

const env=r=>{const p=new T.PMREMGenerator(r),t=p.fromScene(new RoomEnvironment(),.03).texture;p.dispose();return t};
const make=(o={})=>{const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',...o});r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=.92;r.setClearColor(0,0);return r};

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
/** Draws one object on a transparent picture. */
window.shoot=(id,w,h)=>{const r=make({preserveDrawingBuffer:true}),S=new T.Scene();r.setSize(w,h,false);S.environment=env(r);const k=new T.DirectionalLight(0xffffff,1.7);k.position.set(3,5,6);S.add(k);let cam;
 if(id=='pen'){const P=pen();P.rotation.set(.1,.42,-.4);S.add(P);cam=new T.PerspectiveCamera(24,w/h,.1,80);const o=new T.Vector3(2.15,3.1,0);cam.position.set(o.x,o.y,25);cam.lookAt(o)}
 else{const g=things[id]();g.rotation.set(.24,-.5,0);S.add(g);cam=new T.PerspectiveCamera(26,w/h,.1,30);cam.position.set(0,.4,7.7);cam.lookAt(0,.06,0)}
 r.render(S,cam);const u=r.domElement.toDataURL();r.dispose();return u};window.ids=Object.keys(things);
