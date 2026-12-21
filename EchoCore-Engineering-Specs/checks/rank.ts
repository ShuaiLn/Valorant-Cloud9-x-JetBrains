import { readFileSync } from "node:fs";
type Vector = (number | null)[];
const weights = [30,20,20,15,15];
function bounds(values: Vector) {
  if(values.length !== 5 || values.some(x => x !== null && (!Number.isInteger(x) || x < 0 || x > 1000000))) throw Error("Invalid units");
  if (values[1] === null || (values[0] === null && values[2] === null)) return null;
  const low=weights.reduce((s,w,i)=>s+w*(values[i]??0),0);
  const missing=weights.reduce((s,w,i)=>s+(values[i]===null?w:0),0);
  return [low,low+1000000*missing];
}
const vectors:Vector[]=JSON.parse(readFileSync(0,"utf8"));
const out=vectors.map(bounds);
const ids=vectors.map((_,i)=>i).filter(i=>out[i]!==null);
ids.sort((i,j)=>{
 const a=vectors[i],b=vectors[j];
 // The evidence transform is strictly increasing in effective support.
 return out[j]![0]-out[i]![0] || b.filter(x=>x!==null).length-a.filter(x=>x!==null).length ||
 b[1]!-a[1]! || (b[2]??-1)-(a[2]??-1) || i-j;
});
console.log(JSON.stringify({out,ids}));
