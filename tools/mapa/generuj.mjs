// Rysuje zarys Ameryki Północnej z Natural Earth (domena publiczna) jako siatkę liter terenu. Uruchom w pustym folderze po: npm i world-atlas topojson-client d3-geo. Wynik trafia do src/core/america.ts.
import fs from 'fs'; import {feature} from 'topojson-client'; import {geoConicEqualArea,geoContains} from 'd3-geo';
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json')); const land=feature(w,w.objects.land);
const polys=(land.features?land.features:[land]).flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(p=>p[0]).map(p=>({p,b:[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))]})).filter(q=>q.b[0]<-20&&q.b[3]>5);
const inLand=([x,y])=>polys.some(({p,b})=>{if(x<b[0]||x>b[1]||y<b[2]||y>b[3])return false;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,d]=p[i],[e,f]=p[j];if((d>y)!==(f>y)&&x<(e-a)*(y-d)/(f-d)+a)c=!c;}return c;});
const W=64,H=50; const pr=geoConicEqualArea().parallels([20,60]).rotate([96,0]).center([0,42]).scale(52).translate([30.5,25]);
let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647;
const lakes=[[47.6,-88,4.2,1.1],[43.8,-87,1.3,2.4],[45,-82.6,1.8,1.6],[42.2,-81.2,2.2,.8],[43.7,-77.9,1.9,.7],[61.8,-114,3.2,1],[66,-120.5,2.6,1.1],[52.2,-97.7,1.2,2]];
const river=[[43.9,-76.8],[45,-74.8],[46,-73],[47,-71],[48.3,-69],[49,-66.5],[49.3,-64]];
const near=(la,lo)=>{let b=9;for(let i=0;i<river.length-1;i++)for(let t=0;t<=1;t+=.1){const y=river[i][0]+(river[i+1][0]-river[i][0])*t,x=river[i][1]+(river[i+1][1]-river[i][1])*t;b=Math.min(b,Math.hypot(la-y,(lo-x)*.7));}return b;};
const between=(v,a,b)=>v>a&&v<b; const rows=[];
for(let y=0;y<H;y++){let row='';for(let x=0;x<W;x++){const ll=pr.invert([x+.5,y+.5]);let [lo,la]=ll; let n=0; for(const dx of[.2,.5,.8])for(const dy of[.2,.5,.8]){const p=pr.invert([x+dx,y+dy]); if(p[0]<-20&&p[0]>-169.5&&p[1]>7.3&&p[1]<78&&!(p[1]<12.8&&p[0]>-77.2)&&inLand(p))n++;}
 let c='~'; if(n>=5||(n>=3&&la<24)){ const lake=lakes.some(([a,b,rx,ry])=>((lo-b)/rx)**2+((la-a)/ry)**2<1)||(near(la,lo)<.75); if(lake)c='~'; else {
  const k=r(); const rock=-105.5-(la-35)*.55; // oś Gór Skalistych
  const wc=la>49?-123-(la-49)*.9:la>42?-121.5:la>34?-119.5+(42-la)*.35*.5:-110+(34-la)*-.0; // Kaskady, Sierra Nevada
  const app=-81.5+(la-36)*1.05; // oś Appalachów
  if(between(la,60,90)&&!(lo<-140&&la<65))c= k<.12?'h':k<.2?'m':'t'; else if(lo<-40&&lo>-60&&la>60)c='t';
  else if(between(la,31,61)&&Math.abs(lo-rock)<2.6)c=k<.7?'M':'h'; else if(between(la,34,62)&&Math.abs(lo-wc)<1.7)c=k<.55?'M':'h';
  else if(between(la,33,45.5)&&Math.abs(lo-app)<1.5)c=k<.25?'M':'h';
  else if(between(la,17,31)&&Math.abs(lo-(-105.5+(27-la)*.95))<2.1)c=k<.6?'M':'h'; // Sierra Madre
  else if(la<17&&lo>-93&&k<.4)c='h';
  else if(between(la,27,41)&&lo<rock+1&&lo>-119)c=k<.72?'d':'h'; else if(between(la,24,31)&&lo<-101)c='d';
  else if(la>55)c=k<.22?'m':k<.35?'h':k<.6?'t':'g'; else if(between(la,49,61)&&lo>-97)c=k<.25?'m':'g';
  else if(between(la,30,54)&&between(lo,rock+2.4,-95.5))c=k<.85?'r':'p'; 
  else if(la<31.5)c=k<.2?'m':'s'; else if(la<36)c=k<.55?'p':k<.8?'s':'r'; else if(la<43)c=k<.6?'p':k<.8?'r':'g'; else c=k<.6?'g':k<.85?'p':'h'; if(lo<wc&&la>42&&c==='g')c='g'; }}
 row+=c;} rows.push(row);}
fs.writeFileSync('rows.json',JSON.stringify(rows)); console.log(rows.map((q,i)=>String(i).padStart(2)+' '+q).join('\n'));
for(const [n,lo,la] of [['england',-76.3,37],['france',-71.2,46.8],['spain',-81.3,29.9],['dutch',-74,40.7],['Boston',-71,42.3],['Halifax',-63.6,44.6],['NewOrleans',-90,29.9],['Veracruz',-96.1,19.2],['SanFrancisco',-122.4,37.8],['Vancouver',-123,49.3],['Hawana',-82.4,23.1],['Panama',-79.5,9],['Detroit',-83,42.3],['Sitka',-135,57]])console.log(n,pr([lo,la]).map(q=>q.toFixed(1)).join());
