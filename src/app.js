// Only inside the Android app: files go to the phone's gallery, to the share sheet or straight into another app. Browsers never run this.
if(window.DMApp){const A=DMApp,put=async(b,name,how,text)=>{const id=A.start(name||'design.jpg',b.type||'image/jpeg',how,text||''),u=new Uint8Array(await b.arrayBuffer());for(let i=0;i<u.length;i+=196608)A.part(id,btoa(String.fromCharCode.apply(null,u.subarray(i,i+65536)).concat(String.fromCharCode.apply(null,u.subarray(i+65536,i+131072)),String.fromCharCode.apply(null,u.subarray(i+131072,i+196608)))));A.end(id)};
window.dma={put,has:w=>A.has(w)};
navigator.canShare=()=>true;navigator.share=async d=>{const f=d.files?.[0];if(f)await put(f,f.name,'share',d.text);else A.text([d.text,d.url].filter(Boolean).join('\n'))};
const down=a=>a.hasAttribute('download')&&/^(blob|data):/.test(a.href)&&(fetch(a.href).then(r=>r.blob()).then(b=>put(b,a.download,'save')),1),c0=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){down(this)||c0.call(this)};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[download]');if(a&&down(a))e.preventDefault()},true);
// The phone's back button closes what is open on top first.
window.dmaBack=()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return 1}const b=document.body.classList;if(b.contains('dzon')){history.state?.dz?history.back():document.querySelector('.dzk .btn')?.click();return 1}if(b.contains('making')){history.back();return 1}return 0};
addEventListener('DOMContentLoaded',()=>{const f=()=>A.full(/\b(dzon|making)\b/.test(document.body.className));new MutationObserver(f).observe(document.body,{attributes:true,attributeFilter:['class']});f()})}
