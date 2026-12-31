import { begin } from '../lib.mjs';
// Pełna obsługa kontrolerami i dłońmi w emulatorze gogli
const V=(page,js,a)=>page.evaluate(js,a);
export const setup=()=>{ const D=IWER_DEVICE; D.controlMode='programmatic'; const T=__port.world, P=T.player; const A=__port.app;
 const w=ms=>new Promise(r=>setTimeout(r,ms)); const v=()=>P.position.clone(); const Q=()=>P.quaternion.clone();
 const src=(h)=>D.primaryInputMode==='hand'?D.hands[h]:D.controllers[h];
 // ustaw kontroler w świecie w punkcie from, celując w to
 const aim=(h,from,to)=>{ P.updateMatrixWorld(true); const f=v().set(...from), t=v().set(...to); P.worldToLocal(f); P.worldToLocal(t); const d=t.clone().sub(f).normalize(); const q=Q().setFromUnitVectors(v().set(0,0,-1),d); const s=src(h); s.position.set(f.x,f.y,f.z); s.quaternion.set(q.x,q.y,q.z,q.w); };
 const trig=(h,x)=>{ if(D.primaryInputMode==='hand') D.hands[h].updatePinchValue(x); else D.controllers[h].updateButtonValue('trigger',x); };
 const eye=()=>{const p=v(); T.camera.getWorldPosition(p); return p};
 const paper=(W,H,px,py)=>{let r=null;T.scene.traverse(o=>{const c=o.material?.map?.image;if(c&&c.width===W&&c.height===H&&o.geometry?.parameters?.width){o.updateWorldMatrix(true,false);const g=o.geometry.parameters;const q=v().set((px/W-.5)*g.width,(.5-py/H)*g.height,0).applyMatrix4(o.matrixWorld);r=[q.x,q.y,q.z]}});return r};
 const hand=(h)=>{const e=eye(); const f=v(); T.camera.getWorldDirection(f); const r=v().set(-f.z,0,f.x).normalize().multiplyScalar(h==='right'?.22:-.22); return [e.x+f.x*.3+r.x,e.y-.35,e.z+f.z*.3+r.z]};
 const click=async(to,h='right')=>{ aim(h,hand(h),to); await w(250); trig(h,1); await w(250); trig(h,0); await w(250); };
 const drag=async(a,b,h='right',n=5)=>{ const o=hand(h); aim(h,o,a); await w(300); trig(h,1); await w(250); for(let i=1;i<=n;i++){aim(h,o,a.map((q,k)=>q+(b[k]-q)*i/n)); await w(110);} trig(h,0); await w(300); };
 // chwyt z bliska: dłoń przenosi rzecz z a do b
 const carry=async(a,b,h='right',hold=0)=>{ aim(h,a,[a[0],a[1],a[2]-1]); await w(300); trig(h,1); await w(250); for(let i=1;i<=6;i++){const p=a.map((q,k)=>q+(b[k]-q)*i/6); aim(h,p,[p[0],p[1],p[2]-1]); await w(90);} await w(hold); trig(h,0); await w(300); };
 window.X={D,w,aim,trig,paper,click,drag,carry,hand,eye}; };
export default async ({page,shot,wait})=>{ await wait(1200); const hands=process.env.HANDS==='1'; await V(page,h=>{ IWER_DEVICE.controlMode='programmatic'; if(h) IWER_DEVICE.primaryInputMode='hand'; },hands);
 await page.click('#vr'); await wait(2500); await V(page,setup); const st=(n)=>V(page,n);
 console.log('tryb', await V(page,()=>[IWER_DEVICE.primaryInputMode,__port.input.pointers.map(p=>p.active).join()].join(' ')));
 await begin(page, 'england'); await wait(900); console.log('start',await V(page,()=>__port.app.playing));
 await V(page,()=>{__port.app.go('colony')}); await wait(900); 
 await V(page,async()=>{const a=X.paper(1680,1040,290,834);a[1]+=.05;await X.drag(a,X.paper(1680,1040,748,260))}); console.log('osadnik do ratusza',await V(page,()=>JSON.stringify(__port.app.g.people.filter(p=>p.job.b==='townhall').length))); await shot((hands?'h':'x')+'1');
 await V(page,()=>{__port.app.go('pier')}); await wait(900); await V(page,()=>X.click(X.paper(1050,1000,260,742))); await V(page,()=>X.drag(X.paper(1050,1000,150,900),X.paper(1050,1000,900,860),'right',12)); console.log('manifest',await V(page,()=>__port.app.g.ships[0].where)); await shot((hands?'h':'x')+'2');
 await V(page,()=>{__port.app.go('map')}); await wait(900); await V(page,()=>X.click([-2+1.215,1.13,6.65])); console.log('dzwon rok',await V(page,()=>__port.app.g.year)); 
 await V(page,()=>{__port.app.go('fort')}); await wait(900);
 console.log('ladowanie', await V(page,async()=>{const F=__port.fort,Y=2.6; const mz=()=>{const m=F.muzzle.position.clone();F.muzzle.getWorldPosition(m);return [m.x,m.y,m.z]}; const r=[]; await X.carry([25.25,Y+.63,-12.98],mz()); r.push(F.load); await X.carry([25.63,Y+.63,-12.98],mz()); r.push(F.load); await X.carry([25.15,Y+.96,-13.9],mz(),'right',2500); r.push(F.load); await X.w(1500); const m=F.muzzle.parent; const pt=(x,y,z)=>{const p=m.position.clone().set(x,y,z);m.updateMatrixWorld(true);m.localToWorld(p);return [p.x,p.y,p.z]}; const y0=F.yaw,s=pt(0,.16,1.22); await X.carry(s,[s[0]+.15,s[1]+.05,s[2]],'left'); r.push('celowanie '+y0+' -> '+F.yaw.toFixed(2)+'/'+F.pitch.toFixed(2)); const k=pt(.045,.4325,.36); await X.carry(k,k); await X.w(700); r.push('strzaly '+F.shots); return r.join(' | ')})); await shot((hands?'h':'x')+'3');
 if(!hands){ console.log('teleport i obrot',await V(page,async()=>{const P=__port.world.player; const e=X.eye(); X.aim('right',X.hand('right'),[e.x+1.6,2.6,e.z+.8]); X.D.controllers.right.updateAxes('thumbstick',0,-1); await X.w(500); X.D.controllers.right.updateAxes('thumbstick',0,0); await X.w(900); const e2=X.eye(); const y=P.rotation.y; X.D.controllers.right.updateAxes('thumbstick',1,0); await X.w(300); X.D.controllers.right.updateAxes('thumbstick',0,0); await X.w(300); return [e.x,e.z,e2.x,e2.z].map(q=>q.toFixed(2)).join()+' obrot '+((P.rotation.y-y)*57.3).toFixed(0)}));
 const inf=await V(page,()=>{const i=__port.world.renderer.info.render;return [i.calls,i.triangles]}); console.log('rysowanie',inf.join()); }
};
