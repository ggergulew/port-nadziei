import {click,paper} from '../lib.mjs'; const V=(p,f,a)=>p.evaluate(f,a);
export default async ({page,shot,wait})=>{ await wait(1200); await click(page, await paper(page,1224,900,630,765-0)); await wait(200); await click(page, await paper(page,1224,900,330,765)); await wait(500); await shot('m1');
 await V(page,()=>__port.app.start('england')); await wait(900); await V(page,()=>__port.app.go('plaza')); await wait(900);
 const st=()=>V(page,()=>{const v=__port.world.camera.position.clone();__port.world.camera.getWorldPosition(v);return {x:v.x,y:v.y,z:v.z,yaw:__port.input.look.yaw,pitch:__port.input.look.pitch,spot:__port.app.spot,t:performance.now()}});
 let a=await st(); await page.mouse.move(480,200); await page.mouse.down({button:'right'}); await page.mouse.move(580,250,{steps:4}); await page.mouse.up({button:'right'}); let b=await st(); console.log('mysz w prawo i w dół: yaw',(b.yaw-a.yaw).toFixed(2),'pitch',(b.pitch-a.pitch).toFixed(2));
 await V(page,()=>{__port.input.look.yaw=0;__port.input.look.pitch=-.1});
 // zegar gry bywa wolny bez karty graficznej, więc mierzę drogę na sumę dt
 await V(page,()=>{const I=__port.input;});
 for (const run of [0,1]) { await V(page,()=>__port.app.go('plaza')); await wait(900); a=await st(); if(run) await page.keyboard.down('Shift'); await page.keyboard.down('s'); await wait(700); await page.keyboard.up('s'); if(run) await page.keyboard.up('Shift'); b=await st(); console.log(run?'bieg':'chod', (Math.hypot(b.x-a.x,b.z-a.z)/((b.t-a.t)/1000)).toFixed(1),'m/s', b.z.toFixed(1)); }
 // ściana i przejście na molo
 await V(page,()=>__port.app.go('map')); await wait(900); await page.keyboard.down('Shift'); await page.keyboard.down('d'); await wait(2500); await page.keyboard.up('d'); b=await st(); console.log('sciana gabinetu, x',b.x.toFixed(2),'z',b.z.toFixed(2),b.spot);
 await V(page,()=>__port.goTo(-5,0,-6,0,-.1)); await wait(900); await page.keyboard.down('w'); await wait(2600); await page.keyboard.up('w'); await page.keyboard.up('Shift'); b=await st(); console.log('bieg na molo z',b.z.toFixed(1),b.spot); await shot('m2');
 await V(page,()=>__port.goTo(9,0,-8,-Math.PI/2,-.1)); await wait(900); await page.keyboard.down('w'); await wait(4000); await page.keyboard.up('w'); b=await st(); console.log('rampa do fortu x',b.x.toFixed(1),'y',b.y.toFixed(1),b.spot);
};
