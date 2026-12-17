import { createRequire } from 'module'; const { chromium } = createRequire('/')('playwright');
const out='/home/user/reshape/video/reel-src/site/';
const b=await chromium.launch();
async function shot(name,vp,dsf,url,opts={}){
  const ctx=await b.newContext({viewport:vp,deviceScaleFactor:dsf,locale:'ar-SA',isMobile:!!opts.mobile,hasTouch:!!opts.mobile,reducedMotion:opts.rm||'no-preference'});
  const p=await ctx.newPage();
  await p.goto(url,{waitUntil:'networkidle'});
  await p.waitForTimeout(1500);
  await p.screenshot({path:out+name+'-top.png'});
  const h=await p.evaluate(()=>document.documentElement.scrollHeight);
  console.log(name,'height',h);
  if(opts.steps){
    let i=0;
    for(let y=0;y<h;y+=vp.height){await p.evaluate(y=>window.scrollTo(0,y),y);await p.waitForTimeout(700);await p.screenshot({path:out+name+'-s'+String(i).padStart(2,'0')+'.png'});i++;}
  }
  await ctx.close();
}
await shot('m',{width:390,height:844},3,'http://localhost:3100/ar',{mobile:true,steps:true});
await shot('d',{width:1440,height:900},1.5,'http://localhost:3100/ar',{steps:true});
await b.close();
