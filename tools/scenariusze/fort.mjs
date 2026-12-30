import {click,drag,paper} from '../lib.mjs'; const V=(page,js,a)=>page.evaluate(js,a);
export default async ({page,shot,wait})=>{ await wait(1200); await click(page, await paper(page,1224,900,200,600)); await wait(700);
 await V(page,()=>{__port.app.g.artillery=4;__port.app.g.levels.fort=1;__port.app.refresh();__port.app.go('fort')}); await wait(900); await shot('f1');
 const mz=()=>V(page,()=>{const o=__port.fort.muzzle;const v=o.position.clone();o.getWorldPosition(v);return [v.x,v.y,v.z]}); const Y=2.6; const L=()=>V(page,()=>__port.fort.load);
 const load=async()=>{ await drag(page,[25.25,Y+.63,-12.98],await mz()); const a=await L(); await drag(page,[25.63,Y+.63,-12.98],await mz()); const b=await L(); await drag(page,[25.15,Y+.96,-13.6],await mz(),6,3000); return [a,b,await L()].join(' > '); };
 console.log('ladowanie', await load()); await wait(1200); await shot('f2');
 const sp=()=>V(page,()=>{let r;__port.world.scene.traverse(o=>{});return [__port.fort.yaw,__port.fort.pitch]}); const a=await sp(); const knob=[24,Y+.9,-13.1]; 
 const sc=await V(page,()=>{const f=__port.fort,m=f.muzzle.parent;const v=m.position.clone().set(0,.16,1.22);m.updateMatrixWorld(true);m.localToWorld(v);return [v.x,v.y,v.z]}); await drag(page,sc,[sc[0]+.25,sc[1]+.1,sc[2]]); console.log('drag',a,await sp());
 const wk=()=>V(page,()=>{const m=__port.fort.muzzle.parent;const v=m.position.clone().set(.045,.4325,.36);m.updateMatrixWorld(true);m.localToWorld(v);return [v.x,v.y,v.z]}); await click(page,await wk()); await wait(900); console.log('strzal',await V(page,()=>__port.fort.shots),await L()); await shot('f3');
 // bitwa: autopilot celuje przez API, strzela lontem
 await V(page,()=>{const g=__port.app.g;g.raid={kind:'pirates',ships:2,troops:2,x:9,y:5,arrived:true};__port.app.refresh()}); await wait(1500); console.log('bitwa',await V(page,()=>__port.app.battle)); await wait(3000); await shot('f4');
 await V(page,()=>{ const F=__port.fort; for(let i=0;i<30*14;i++) F.update(1/30,i/30) }); await wait(300); await shot('f5');
 const r=await V(page,()=>{ const F=__port.fort; let t=20,n=0,cool=0; for(;t<200&&__port.app.battle;t+=1/30){ F.update(1/30,t); cool-=1/30; const f=F.foes.find(f=>f.alive); if(f&&cool<=0){ F.load='ready'; const d=Math.hypot(f.x-24,f.z+13.5), tf=d/60; const x=f.x+f.dir*3*tf; const D=Math.hypot(x-24,f.z+13.5); const h=-1.15+3-3.34; const q=62**4-9.8*(9.8*D*D+2*h*62*62); F.aim(Math.atan2(-(x-24),-(f.z+13.35)),Math.atan((62*62-Math.sqrt(q))/(9.8*D))); F.update(0.001,t); F.fire(); n++; cool=14; } } return {t:Math.round(t),n,hp:F.hp,sunk:F.sunk,raid:__port.app.g.raid,battles:__port.app.g.stats.battles,notes:__port.app.notes.map(n=>n.text)} }); console.log('wynik',JSON.stringify(r)); await wait(1200); await shot('f6');
};
