// Local acceptance only. Keep captures and timing traces in the private run folder.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const monitor=()=>{
 localStorage.setItem("appearance","system");
 const trace=window.findingTrace={moments:[],open:[],feedback:[],order:[],dialogs:0,seeks:[]};
 let seek;
 const observe=()=>{
   if(seek && Number(document.querySelector(".ec-replay")?.dataset.index)===seek.index && !document.querySelector("dialog[open]")){
     trace.seeks.push(performance.now()-seek.start);seek=null;
   }
 };
 window.Worker=class extends Worker{
   constructor(...args){
     super(...args);
     const send=this.postMessage.bind(this);
     this.postMessage=(m,...rest)=>{
       if(m.cmd==="moment"){trace.moments.push(m.value);seek={start:performance.now(),index:m.value.index}}
       send(m,...rest);
     };
     this.addEventListener("message",({data:v})=>{
       if(v.data?.support)trace.order.push([v.data.support.length,v.data.contrary.length]);
     });
   }
 };
 let start;
 document.addEventListener("click",e=>{
   if(!e.target.closest(".ec-finding-link"))return;
   start=performance.now();
   requestAnimationFrame(()=>trace.feedback.push(performance.now()-start));
 },true);
 new MutationObserver(()=>{
   observe();const open=document.querySelectorAll("dialog[open]");
   trace.dialogs=Math.max(open.length,trace.dialogs);
   if(start && document.querySelector(".ec-inspect")){trace.open.push(performance.now()-start);start=0}
 }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:["data-index","open"]});
};
module.exports=async(page,r,repeat,samples)=>{
 page.setDefaultTimeout(12000);
 const list=page.locator(".ec-findings[aria-label='Key Tactical Findings']:visible"),
 rows=list.locator(".ec-finding-link"), first=rows.first(), dialog=page.locator("dialog[open]:has(.ec-inspect)"),
 button=(name)=>dialog.getByRole("button",{name,exact:true});
 const wait=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
 const snap=async()=>{
   await page.waitForFunction(()=>window.capStats.settled===0);
   await wait();
   return {...await page.evaluate(()=>({dom:document.querySelectorAll("*").length,heap:performance.memory?.usedJSHeapSize??null,
     dialogs:document.querySelectorAll("dialog[open]").length,canvas:[...document.querySelectorAll("canvas")].reduce((s,c)=>s+c.width*c.height*4,0),
     workers:window.capStats.created-window.capStats.retired,pending:window.capStats.settled})),meter:samples.at(-1)};
 };
 const cdp=r.engine==="chromium"?await page.context().newCDPSession(page):null;
 if(cdp)await cdp.send("Performance.enable");
 async function memory(){
   if(!cdp)return;
   await cdp.send("Runtime.discardConsoleEntries");await cdp.send("HeapProfiler.collectGarbage");
   return Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.filter(m=>["Nodes","Documents","JSEventListeners","JSHeapUsedSize"].includes(m.name)).map(m=>[m.name,m.value]));
 }
 const prefix=await rows.allTextContents();
 assert.equal(prefix.length,3);
 const requests=[];
 page.on("request",q=>{if(q.method()==="POST"||/generation|provider|model|export/.test(q.url()))requests.push(q.method())});
 const open=async()=>{await first.press("Enter");await dialog.waitFor();await wait()};
 const close=async()=>{await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});await page.waitForFunction(()=>!history.state?.finding);await wait();assert(await first.evaluate(e=>e===document.activeElement))};
 r.step="prefix";
 await first.scrollIntoViewIfNeeded();
 for(let i=0;i<2;i++){
   await list.getByText("View all",{exact:true}).click();
   await list.getByRole("status").waitFor({state:"hidden"});
   const all=await rows.allTextContents();
   assert(all.length>3 && all.every(x=>/\d+\/100$/.test(x)));
   assert.deepEqual(all.slice(0,3),prefix);r.ranked=all.length;
   await list.getByText("Show less",{exact:true}).click();
   assert.deepEqual(await rows.allTextContents(),prefix);
   assert(await list.getByText("View all",{exact:true}).evaluate(e=>document.activeElement===e));
 }
 const read=async()=>dialog.locator(".ec-examples button[aria-pressed=true]").innerText();
 r.step="detail";
 await first.focus();const y=await page.evaluate(()=>scrollY);
 await open();
 assert.equal(await page.locator("dialog[open]").count(),1);
 assert.match(await dialog.innerText(),/Score \d+\/100/);
 assert(!/Reference score|No eligible counterexample|Patch |Multiple events can|recorded occurrence per/.test(await dialog.innerText()));
 r.units=await dialog.locator("dd").allTextContents();
 await dialog.locator("summary").click();
 await dialog.getByText(/Weighted sum/).waitFor();
 await dialog.locator("summary").click();
 const bookmark=await read();
 await button("Add to briefing").click();
 await button("Added to briefing").click();
 assert.equal(await button("Added to briefing").count(),1);
 const contrary=dialog.locator("button.contrary");
 if(await contrary.count()) await contrary.first().click();
 r.contrary=await contrary.count();
 const selected=await read();
 if(await dialog.locator(".ec-finding-link").count()){
   r.step="related";const original=await dialog.locator("h3").innerText();
   await dialog.locator(".ec-finding-link").first().press("Enter");
   await button("Back to previous finding").waitFor();
   assert.notEqual(await dialog.locator("h3").innerText(),original);
   if(await contrary.count()){
     await contrary.first().click();
     const contraryText=await read();
     assert.match(contraryText,/Contrary/);
     const index=Number((await dialog.locator(".ec-moment-list button").first().innerText()).match(/Event (\d+)/)[1]);
     await button("View Replay").click();
     const back=page.getByRole("button",{name:/^Return to /}).first();
     await back.waitFor();
     await page.waitForFunction(i=>Number(document.querySelector(".ec-replay")?.dataset.index)===i,index-1);
     await back.press("Enter");await dialog.waitFor();
     assert.equal(await read(),contraryText);r.contraryReturn=true;
   }
   await button("Back to previous finding").click();
   assert.equal(await read(),selected);r.related=true;
 }
 r.step="return";
 await close();
 assert.equal(await page.evaluate(()=>scrollY),y);
 if(r.n===1 && !r.warm){
   r.step="visual"; r.visual=[];
   const variants=[[1440,900],[360,800],[1920,1080],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[844,390],[720,450]];
   for(const [i,[width,height]] of variants.entries()){
     await page.setViewportSize({width,height});
     if(width===720)await page.evaluate(()=>document.documentElement.style.zoom="2");
     await page.emulateMedia({reducedMotion:i%2?"reduce":"no-preference",colorScheme:i%2?"dark":"light"});
     await first.scrollIntoViewIfNeeded();await wait();
     const check=async(el,tag)=>{
       const bounds=await el.evaluate(e=>({overflow:document.documentElement.scrollWidth-innerWidth,
         content:e.scrollWidth-e.clientWidth,rect:e.getBoundingClientRect().toJSON(),theme:document.documentElement.dataset.theme,
         controls:[...e.querySelectorAll("button")].map(b=>[b.scrollWidth-b.clientWidth,b.getBoundingClientRect().toJSON()])}));
       const contrast=await el.evaluate(e=>{
         const rgb=c=>c.match(/[\d.]+/g).map(Number);
         const lum=c=>c.slice(0,3).reduce((s,x,i)=>s+[0.2126,0.7152,0.0722][i]*(x<=10?x/3294.6:((x/255+.055)/1.055)**2.4),0);
         return Math.min(...[...e.querySelectorAll("button,strong,span,dt,dd,h3,p,summary")].filter(b=>b.getClientRects().length&&b.innerText.trim()).map(b=>{
            const c=lum(rgb(getComputedStyle(b).color));
            let bg=[0,0,0],weight=1;
            for(let p=b;p&&weight>0;p=p.parentElement){
              const v=rgb(getComputedStyle(p).backgroundColor),a=v[3]??1;
              bg=bg.map((x,i)=>x+v[i]*a*weight);weight*=1-a;
            }
            const base=lum(bg);return (Math.max(c,base)+.05)/(Math.min(c,base)+.05);
         }));
       });
       r.visual.push({width,height,tag,contrast,...bounds});
       assert(bounds.content<=1 && bounds.overflow<=1 && bounds.controls.every(c=>c[0]<=1));
       if(i<2){
         const file=path.join(process.env.TEMP,[r.engine,width,tag,Date.now()].join("-"));
         fs.writeFileSync(file+".txt",await el.ariaSnapshot());
         const a=await el.screenshot({path:file+".png",animations:"disabled"});
         const b=await el.screenshot({animations:"disabled"});
         assert(a.equals(b),"visual drift");
       }
     };
     assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),i%2?"dark":"light");
     await check(list,"top");
     if(r.engine==="webkit"&&width===360){
       await first.tap();await dialog.waitFor();r.touch=true;
     } else await open();
     await check(dialog,"detail");
     await page.keyboard.press("Shift+Tab");
     assert(await dialog.evaluate(d=>d.contains(document.activeElement)));
     await close();
   }
   await page.evaluate(()=>document.documentElement.style.zoom="");
   await page.setViewportSize({width:1440,height:900});
   await page.emulateMedia({reducedMotion:"no-preference",colorScheme:"light"});
 }
 r.step="cycles";
 if(r.engine==="chromium"){
   r.frames=await page.evaluate(async()=>{
     const values=[];let t;for(let i=0;i<=120;i++){const n=await new Promise(requestAnimationFrame);if(t!=null)values.push(n-t);t=n}
     return values;
   });
 }
 for(let i=0;i<(r.warm?repeat:1);i++){
   await first.scrollIntoViewIfNeeded();
   const cycle={before:await snap()};r.cycles.push(cycle);
   await list.getByText("View all",{exact:true}).click();await list.getByText("Show less",{exact:true}).click();
   await open();cycle.opened=await snap();
   const m=Number((await dialog.locator(".ec-moment-list button").first().innerText()).match(/Event (\d+)/)[1]);
   await button("View Replay").click();
   const back=page.getByRole("button",{name:/^Return to /}).first();
   await back.waitFor();
   await page.waitForFunction(index=>Number(document.querySelector(".ec-replay")?.dataset.index)===index,m-1);
   assert.equal(await page.evaluate(()=>window.findingTrace.moments.at(-1).index),m-1);
   cycle.replay=await snap();
   await back.press("Enter");await dialog.waitFor();
   await button("Open Analysis").click();
   const ret=page.getByText("Return to finding",{exact:true}).first();
   await ret.waitFor();cycle.analysis=await snap();
   await ret.click();await dialog.waitFor();await close();
   cycle.closed=await snap();cycle.released=await memory();
 }
 r.step="briefing";
 await page.evaluate(()=>location.hash="briefing");
 const brief=page.locator(".ec-paper .ec-finding-link");
 await brief.first().waitFor();
 assert.equal((await brief.allTextContents()).filter(t=>t===prefix[0]).length,1);
 assert.equal(await page.locator(".ec-paper").getByText("Selected evidence",{exact:true}).count(),1);

 await brief.first().waitFor();
 await brief.first().press("Enter");
 await dialog.waitFor();
 assert.equal(await read(),bookmark);
 await page.keyboard.press("Escape");
 await page.waitForFunction(()=>!history.state?.finding);
 await page.evaluate(()=>location.hash="analysis/replay");await first.waitFor();
 r.step="offline";
 await page.waitForFunction(()=>window.capStats.settled===0);
 await page.context().setOffline(true);
 try {await open();await close()} finally {await page.context().setOffline(false)}
 r.trace=await page.evaluate(()=>{const {moments,...x}=window.findingTrace;return {...x,momentCount:moments.length}});
 r.expenseRequests=requests.length;
 assert.equal(requests.length,0);
 assert.equal(r.trace.dialogs,1);
};

module.exports.monitor=monitor;
