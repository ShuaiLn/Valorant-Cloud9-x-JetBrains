// Actual IndexedDB, Web Locks, stream reader and Worker producer. Controlled pins.
const path=require("node:path"),fs=require("node:fs"),assert=require("node:assert/strict");
const req=require("module").createRequire(path.resolve("package.json"));
const fixture=`
let at="init";
const verify=(b)=>{if(!b)throw Error("assertion")};
const pin={path:"LICENSE.md",sha:"30d74d258442c7c65512eafab474568dd706c430",size:4};
const data=bytes.encode("test");
self.fetch=async()=>new Response(data);
async function testCase(step){
  const g={namespace:"a".repeat(64),material:"b".repeat(64),enabled:true,audience:"evaluation",revision:rev,until:now()+180,cacheUntil:now()+600,cutoff:now()+900,existingBudget:step!==0};
  at="s0";await connect(g);
  const old=await budget();
  if(step===0){
    const cursor=[];
    for(let i=0;i<5;i++){
      await source.file(pin);
      await put("directory/check"+i,data);
      cursor.push(await budget());
    }
    self.fetch=async()=>new Response(new ReadableStream({
      start(c){c.enqueue(data.slice(0,2));},
      async pull(){await new Promise(()=>{});}
    }));
    const lost=source.file(pin);
    while((await budget()).attempts<6)await new Promise(ok=>setTimeout(ok,10));
    return {step,cursor,held:await budget()};
  }
  if(step===1){
    verify(old.attempts===6&&old.received===24);
    at="s1";let reused=0;
    for(let i=0;i<11;i++){
      const key="directory/check"+i;
      at="s2";const previous=await read(key);
      if(previous)reused++;
      at="s3";await source.file(pin,previous);
      if(!previous)await put(key,data);
      const sid="test"+i;
      universe.push({sid,team:"T",mapId:"map",pending:false});
      scope=universe;
      at="s4";await rememberTracks({sid,version:"version"+i,maps:[]},data);
      at="s5";await keepSeries(sid,[{sid,mapId:"map",team:"T",round:1}]);
    }
    verify(scouting.size===10&&evidenceIndex.size===1&&trackCache.size===10);
    at="s6";const prior=await expand(evidenceIndex.get("test0").raw);
    verify(prior[0].sid==="test0"&&prior[0].round===1);
    const a={sid:"test1",version:"version1",maps:[{mapId:"map",rounds:[1]}]};
    active=a;
    at="s7";await put("index",bytes.encode(JSON.stringify(a)));
    await put(keyOf("map",1),data);
    async function candidate(mode){
      const index={sid:"test2",version:"version2",maps:a.maps};
      files.set("val/events_test2_grid.jsonl.zst",{sha:index.version});
      const items=new Map();
      const until=now()+100;
      items.set("index",await seal("index",bytes.encode(JSON.stringify(index)),until));
      const key=keyOf("map",1),last=await seal(key,bytes.encode("next"),until);
      if(mode==="corrupt")last.body=new ArrayBuffer(8);
      items.set(key,last);
      staged={id:"new",index,items,generation:generation+Number(mode==="stale"),scope:scopeRevision,previous:a.version,deadline:Date.now()+2000};
      return publish("new").catch(e=>e.message);
    }
    const failures=[];
    for(const mode of ["corrupt","stale"]){
      at="s8";failures.push(await candidate(mode));
      verify(active===a&&json(await read("index")).sid===a.sid&&!staged);
      verify(new TextDecoder().decode(await read(keyOf("map",1)))==="test");
    }
    at="s9";verify(await candidate("good")===true&&active.sid==="test2"&&json(await read("index")).sid===active.sid);
    at="s10";const before=await budget();
    verify(before.attempts===12&&before.received===48);
    for(let i=0;i<6;i++)await source.file(pin);
    const blocked=await source.file(pin).catch(e=>e.message);
    verify(blocked==="quota");
    return {step,old,reused,cursor:11,residents:scouting.size,failures,before,blocked,end:await budget()};
  }
  verify((await source.file(pin).catch(e=>e.message))==="quota");
  const expiry=grant.until;
  grant.until=now()-1;
  const expired=await read("index").catch(e=>e.message);
  grant.until=expiry;
  const denied=await connect({...g,namespace:"c".repeat(64)}).catch(e=>e.message);
  return {step,old,expired,denied};
}
self.onmessage=async({data})=>{
 try{self.postMessage({ok:await testCase(data)});}catch(e){self.postMessage({error:at+" "+e.message+" "+e.stack?.slice(0,240)});}
};`;
const js=req("esbuild").buildSync({stdin:{contents:fs.readFileSync("src/device-worker.ts","utf8")+fixture,resolveDir:path.resolve("src"),loader:"ts"},bundle:true,write:false}).outputFiles[0].text;
(async()=>{
for(const engine of process.argv[2]?[process.argv[2]]:["chromium","firefox","webkit"]){
 const browser=await req("playwright")[engine].launch();
 try{
  const page=await browser.newPage();
  await page.route("**/*",r=>r.fulfill(r.request().url().endsWith(".js")?{contentType:"text/javascript",body:js}:{contentType:"text/html",body:"<title>Offline</title>"}));
  await page.goto("http://127.0.0.1:5173/");
  const runs=[];
  for(let step=0;step<3;step++){
   if(step)await page.reload();
   const r=await page.evaluate(step=>new Promise((ok,no)=>{
     const w=new Worker("/worker.js");
     w.onerror=()=>no(Error("worker"));
     w.onmessage=e=>{w.terminate();ok(e.data)};
     setTimeout(()=>no(Error("deadline")),10000);
     w.postMessage(step);
   }),step);
   if(r.error)throw Error(engine+" step "+step+" "+r.error);
   runs.push(r.ok);
  }
  assert.deepEqual(runs[1].failures,["corrupt","cancelled"]);
  assert.deepEqual(runs[1].end,runs[2].old);
  assert.equal(runs[2].expired,"expired");
  assert.equal(runs[2].denied,"expired");
  fs.writeFileSync(path.join(process.env.TEMP,"acquire-"+engine+"-"+Date.now()+".json"),JSON.stringify({engine,version:browser.version(),runs}));
  console.log(engine,"PASS");
 }finally{await browser.close();}
}
})().catch(e=>{console.error(e);process.exitCode=1});
