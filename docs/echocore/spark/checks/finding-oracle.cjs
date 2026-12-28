// Test-only. Derive the reference directly from permitted pre-merge round
// contributions. Nothing identifying a participant or a match leaves the Worker.
module.exports=async function oracle(rows,focus,reply){
 const json=JSON.stringify, eligible=new Map(), tested=new Map(), groups=new Map();
 const include=(map,k,u)=>{if(!map.has(k))map.set(k,new Set());map.get(k).add(u)};
 for(const r of rows){
   const c=r.contribution;
   const game=[r.sid,r.mapId];
   const base=[r.team,r.map,r.patch||game];
   const normal=json([...base,r.side==="Unknown"?[...game,r.round]:r.side,r.lineup?.split("|").sort()]);
   const context=k=>k==="lineup"?json(base):normal;
   const unit=k=>json([...game,r.team,k==="lineup"?null:r.round]);
   for(const [names,map] of [[c.eligible,eligible],[c.tested,tested]])
     for(const pool of names)include(map,json([context(pool),pool]),unit(pool));
   for(const f of c.facts){
     const k=json(["grid","observed-2",context(f.family),f.family,f.subject,f.phase,f.predicate]);
     if(!groups.has(k))groups.set(k,{units:new Map(),events:new Set(),family:f.family,phase:f.phase,direct:new Set(),context:new Set()});
     const g=groups.get(k);
     g.units.set(unit(f.family),r.sid);
     g.events.add(json([...game,r.round,f.eventId]));
     if(f.pool)g.pool=json([context(f.pool),f.pool]);
     f.direct.forEach(x=>g.direct.add(x));f.contextual.forEach(x=>g.context.add(x));
   }
 }
 const ranked=[];
 for(const [k,g] of groups){
   const denom=eligible.get(g.pool);
   if(!denom||["loadout","position"].includes(g.family))continue;
   const positive=[...g.units.keys()].filter(x=>denom.has(x)).length;
   if(!positive || (g.family==="lineup"&&positive<2) || (g.family==="utility"&&(!g.phase||positive<2)))continue;
   const perSeries=Object.values(Object.groupBy([...g.units.values()],sid=>sid));
   const squares=perSeries.reduce((n,x)=>n+x.length**2,0);
   const n=g.units.size**2/squares;
   const f=positive/denom.size,q=denom.size/tested.get(g.pool).size;
   const relevance=focus==="general"?0.5:g.direct.has(focus)?1:g.context.has(focus)?0.5:0;
   const a=BigInt(g.units.size**2),b=a+5n*BigInt(squares),t=BigInt(tested.get(g.pool).size),d=BigInt(denom.size);
   const numerator=40n*a*d*t+BigInt(40*positive)*b*t+30n*d*b*d+BigInt(30*relevance)*b*d*t;
   const denominator=2n*b*d*t;
   const lower=numerator/denominator,rest=numerator%denominator;
   const score=Number(lower)+(2n*rest>denominator || (2n*rest===denominator&&lower%2n!==0n)?1:0);
   const value=20*n/(n+5)+20*f+15*q+15*relevance;
   const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(json(k)));
   const id=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,"0")).join("");
   ranked.push({id,n,f,value,score,numerator,denominator,positive,total:denom.size,events:g.events.size});
 }
 ranked.sort((a,b)=>Number(b.numerator*a.denominator-a.numerator*b.denominator)||b.n-a.n||b.f-a.f||(a.id<b.id?-1:1));
 const expected=ranked[0];
 const summary={rounds:rows.length,dates:[...new Set(rows.map(x=>x.date))].sort(),population:groups.size,ranked:ranked.length,
   floatDifferences:ranked.filter(x=>x.score!==(x.value%1===0.5?2*Math.round((x.value-0.5)/2):Math.round(x.value))).map(x=>[ranked.indexOf(x),x.value,x.score]),
   top:ranked.slice(0,3).map(x=>x.score),positive:expected?.positive,total:expected?.total,events:expected?.events,
   pass:reply.population===groups.size&&reply.ranked===ranked.length&&reply.rows.every((x,i)=>ranked[i]?ranked[i].id===x.id&&ranked[i].score===x.score:x.score===null)};
 console.debug("SP06 "+json(summary));
 return ranked;
}
