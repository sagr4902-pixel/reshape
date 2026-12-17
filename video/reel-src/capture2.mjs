import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const out='/home/user/reshape/video/reel-src/site/';
const b=await chromium.launch();
const vp={width:390,height:844};
const ctx=await b.newContext({viewport:vp,deviceScaleFactor:3,locale:'ar-SA',isMobile:true,hasTouch:true});
const p=await ctx.newPage();
await p.goto('http://localhost:3100/ar',{waitUntil:'networkidle'});
await p.waitForTimeout(1200);
const info=await p.evaluate(()=>{const h=document.querySelector('header');const r=h.getBoundingClientRect();const cs=getComputedStyle(h);return {h:r.height,pos:cs.position,ids:[...document.querySelectorAll('section[id],div[id^="s-"]')].map(e=>[e.id,Math.round(e.getBoundingClientRect().top+scrollY)])}});
console.log(JSON.stringify(info));
await p.screenshot({path:out+'hdr.png',clip:{x:0,y:0,width:390,height:Math.ceil(info.h)}});
// scroll through to trigger reveals / lazy images
const H=await p.evaluate(()=>document.documentElement.scrollHeight);
for(let y=0;y<H;y+=400){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(250);}
await p.addStyleTag({content:'header{visibility:hidden!important}'});
const tile=780; let i=0;
for(let y=0;y<Math.min(H,9400);y+=tile){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(450);
  const sy=await p.evaluate(()=>scrollY);
  await p.screenshot({path:out+'t'+String(i).padStart(2,'0')+'.png',clip:{x:0,y:0,width:390,height:tile}});console.log(i,y,sy);i++;}
await b.close();
