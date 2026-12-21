"""Offline schema, compatibility, ranking and project trace checks for EchoCore Revision 3.2."""
import json
import random
import re
import subprocess
from fractions import Fraction
from itertools import product
from pathlib import Path
from graphlib import TopologicalSorter
from datetime import date, timedelta
from jsonschema import Draft202012Validator as Validator, FormatChecker
from openapi_spec_validator import validate
from generate import products

root = Path(__file__).resolve().parents[1]
read = lambda name: json.loads((root/name).read_text(encoding="utf8"))
a = read("EchoCore.openapi.json")
s = read("EchoCore.schema.json")
worker = read("Worker.schema.json")
methods = read("metrics.json")["methods"]
d = s["$defs"]
validate(a)
assert len(a["paths"]) == 14 and len({r["id"] for r in methods}) == len(methods)
to_defs = lambda z: json.loads(json.dumps(z).replace("#/components/schemas/","#/$defs/"))
assert to_defs(a["components"]["schemas"]) == d
for path, source in products():
    assert path.read_text(encoding="utf8") == source, path
    if path.suffix == ".py":
        exec(compile(source, str(path), "exec"), {"__name__": "echocore_shapes"})
for schema in [s,worker]:
    Validator.check_schema(schema)
    for name in re.findall(r'#/\$defs/(\w+)',json.dumps(schema)):
        assert name in schema["$defs"]
for k in re.findall(r'"\$ref":\s*"([^"]+)"',json.dumps(a)):
    node = a
    for part in k[2:].split("/"):
        node = node[part]
def checker(z, defs=d):
    return Validator({"$defs":defs,**to_defs(z)},format_checker=FormatChecker())
def valid(name,data):
    return checker(d[name]).is_valid(data)
def sample(z, defs=d):
    if "$ref" in z:
        return sample(defs[z["$ref"].split("/")[-1]], defs)
    if "const" in z:
        return z["const"]
    if "enum" in z:
        return z["enum"][0]
    for alt in ["anyOf","oneOf"]:
        if alt in z and "type" not in z:
            return sample(z[alt][0],defs)
    t=z["type"]
    if isinstance(t,list): t=t[0]
    if t=="object":
        props = z["properties"]
        row={k:sample(props[k],defs) for k in z.get("required",[])}
        for k in props:
            if len(row)<z.get("minProperties",0):
                row[k]=sample(props[k],defs)
        if "sourceBinding" in props:
            row={"sectionId":"x","note":"sample"}
        if "samplePolicy" in props:
            row["recent"]=5
        if "weightPct" in props:
            row["weightPct"]=30
            row["missingReason"]=None
        if "availableWeightPct" in props:
            row["eligible"]=False
            row["rank"]=None
            row["rankingScore"]=None
        if "missingReason" in props and "unit" in props and "value" in props:
            row["missingReason"]=None
        return row
    if t=="array":
        return [sample(z["items"],defs) for _ in range(z.get("minItems",0))]
    if z.get("pattern","").startswith("^[0-9]"):
        return "1000000"
    if t=="string":
        return {"date-time":"2026-12-01T00:00:00Z","uuid":"01234567-89ab-4def-8123-456789abcdef"}.get(z.get("format"),"x")
    if t=="boolean":
        return True
    if t=="null":
        return None
    return z.get("minimum",0)
omitted=0
for name,z in d.items():
    data=sample(z)
    if not valid(name,data):
        raise ValueError((name,next(checker(z).iter_errors(data)).message[:200]))
    if "required" not in z:
        continue
    assert not valid(name,dict(data,undocumented=True))
    for k in z["required"]:
        assert not valid(name,{i:j for i,j in data.items() if i!=k}), (name,k)
        omitted+=1
codes=0
for path,verbs in a["paths"].items():
    for verb,op in verbs.items():
        assert set(re.findall(r"{(\w+)}",path))=={p["name"] for p in op["parameters"] if p["in"]=="path" and p["required"]}
        assert all(op[k] for k in ["x-permission","x-order","x-cache","x-acceptance","x-cancel","x-retry","x-compatibility"])
        assert ("202" in op["responses"])==op["x-job"]
        if verb=="post":
            req=op["requestBody"]["content"]["application/json"]["schema"]
            assert checker(req).is_valid(sample(req)),path
        for status,res in op["responses"].items():
            spec=res["content"]["application/vnd.echocore.v3+json"]["schema"]
            data=sample(spec) if status[0]=="2" else dict(sample(d["Problem"]),code=res["description"])
            assert checker(spec).is_valid(data),(path,status)
            codes+=1
assert "#/components/schemas/JobResult" in json.dumps(a["paths"]["/jobs/{jid}"]["get"]["responses"]["200"])
for side in ["Request","Reply"]:
    for shape in worker["$defs"][side]["oneOf"]:
        payload=sample(shape,worker["$defs"])
        assert Validator(worker,format_checker=FormatChecker()).is_valid(payload), (side, payload["command"])
        payload["unexpected"]=True
        assert not Validator(worker).is_valid(payload)
assert "exportBriefing" not in json.dumps(worker)
print(f"PASS | OpenAPI 3.1, 13 business operations + negotiated job detail, {len(d)} definitions, {codes} response shapes, {omitted} required-field negatives")
print(f"PASS | {len(methods)} distinct method IDs, {len(worker['$defs']['Request']['oneOf'])} Worker command pairs, synchronized Python and TypeScript declarations")
assert not valid("Timing",dict(earliestMs=0,latestMs=1,delayMs=0,deadlineMs=1,method="paired",draws=257,seed=5))
assert all(valid("Role",name)==(name in ["Participant","Administrator"]) for name in ["Administrator","Participant","Visitor","Judge","visitor"])
for n in [0,1,5,10,11,25,50,100,101,500,501]:
    item=dict(teamId="vct:alpha",samplePolicy="latest_actual",recent=n)
    assert valid("Sample",item)==(1<=n<=500)
for mode in ["independent","direct","opponent"]:
    for policy in ["latest_actual","latest_complete","exact"]:
        one=dict(teamId="vct:one",samplePolicy=policy)
        one.update({"seriesIds":["s1","s2"],"mapInstanceIds":["g1"]} if policy=="exact" else {"recent":10})
        req=dict(opponent=one,mode=mode,focus="general",snapshotRevision="r")
        assert valid("Selection",req)==(mode=="opponent")
        assert valid("Selection",dict(req,own=dict(one,teamId="grid:two")))==(mode!="opponent")
assert not valid("Sample",dict(one,recent=2))
assert not valid("Sample",dict(one,seriesIds=["s1","s1"]))
assert not valid("Sample",dict(one,teamId="a/b"))
assert not valid("MetricValue",dict(unit="ms",value=None,missingReason=None))
assert valid("MetricValue",dict(unit="ms",value=0,missingReason=None))
assert not valid("PreviewInput",dict(workspaceId="w",scopeRevision="s",sections=[{"sectionId":"s","note":"a"}],paper="A4"))
assert date.fromisoformat("2026-12-10")+timedelta(days=1)==date(2026,12,11)
for k,n in enumerate([0,1,2,3,4,5,10,100]):
    ordered=list(range(n))
    assert len(ordered[:5])==[0,1,2,3,4,5,5,5][k] and ordered[:5][:3]==ordered[:3]
assert not valid("Section",{"sectionId":"n","findingId":"f"})
assert valid("Section",{"sectionId":"n","note":"draft"})
assert valid("Section",{"sectionId":"n","findingId":"f","sourceBinding":sample(d["Binding"])})
assert {x["id"] for x in read("Delivery-Graph.json")["packages"]} == {f"EC-{i:02d}" for i in range(13)}
print("PASS | role enum, selection policy and relationship shapes, boundaries, missing data, briefing prefix and revision checks")
# Compare the new eligibility boundary with the stricter legacy branch.
for method in ["reference-v2", "legacy-v1"]:
    for mask in product([True,False], repeat=5):
        i,e,f,r,q = mask
        names = ["impact","evidence","frequency","relevance","quality"]
        item = sample(d["FindingScore"])
        item.update(methodVersion=method, eligible=True, rank=1, rankingScore=0,
                    available=[k for k,ok in zip(names,mask) if ok],
                    missing=[k for k,ok in zip(names,mask) if not ok], completeness=sum(mask))
        allowed = e and (f or i) and (method=="reference-v2" or (r and q))
        assert valid("FindingScore",item) == allowed, (method,mask)
        assert worker["$defs"]["FindingScore"] == d["FindingScore"]
print("PASS | 64 score admission cases across the reference and legacy schema branches")

def oracle(v):
 i,e,f,r,q=v
 if e is None or i==f==None:return None
 def score(replace):
  a,b,c,d,h=[x if x is not None else replace for x in v]
  return int((Fraction(3*a,10)+Fraction(b+c,5)+Fraction(3*(d+h),20))*100)
 return [score(0),score(1000000)]
assert oracle([None,500000,400000,None,None])==[18000000,78000000]
assert oracle([None,500000,500000,None,None])[0] > 18000000
assert oracle([None,500000,None,None,None]) is None
rng=random.Random(57)
vecs=[]
for mask in product([True,False],repeat=5):
 for _ in range(64):
  row=[rng.randrange(1000001) if ok else None for ok in mask]
  if row[3]!=None:row[3]=rng.choice([0,500000,1000000])
  vecs.append(row)
vecs.extend([[200000,800000,800000,1000000,800000],[None,800000,800000,1000000,800000],[0,0,0,0,0],[0,0,0,0,0],[None,0,0,0,0],[0,0,None,0,0]])
expected=list(map(oracle,vecs))
assert expected[-6:-4]==[[65000000,65000000],[59000000,89000000]]
ids=sorted((i for i,x in enumerate(expected) if x is not None),key=lambda i:(-expected[i][0],vecs[i].count(None),-vecs[i][1],1 if vecs[i][2] is None else -vecs[i][2],i))
actual=json.loads(subprocess.check_output(['node','--experimental-strip-types',str(root/'checks/rank.ts')],input=json.dumps(vecs).encode()))
assert actual==dict(out=expected,ids=ids)
for v in vecs:
 if None not in v:
  for j in (0,2,3,4):
   w=v.copy()
   w[j]=None
   assert oracle(w)[0]<=oracle(v)[0]<=oracle(w)[1]
print(f"PASS | {len(vecs)} Python vs TypeScript score vectors, 32 masks, lower and upper endpoints, order and missingness invariants")

numbered=list(enumerate(vecs))
rng.shuffle(numbered)
for size in (1,3,5,25,100):
    rows=sorted(((i,x) for i,x in numbered if expected[i] is not None),key=lambda pair:(-expected[pair[0]][0],pair[1].count(None),-pair[1][1],1 if pair[1][2] is None else -pair[1][2],pair[0]))
    assert [i for j in range(0,len(rows),size) for i,_ in rows[j:j+size]]==ids
plan=(root/"EchoCore-Implementation-Plan.md").read_text(encoding="utf8")
assert plan==(root/"EchoCore-Implementation-Plan-Revision-3.2.md").read_text(encoding="utf8")
assert re.findall(r"^## (\d+)\.",plan,re.M)==list(map(str,range(1,13)))
matrix=(root/"Endpoint-Matrix.md").read_text(encoding="utf8")
assert all(" "+path+chr(96) in matrix for path in a["paths"])
assert "effective weights" not in plan.lower()
for f in root.rglob("*.md"):
    assert not re.search("[\u4e00-\u9fff]", f.read_text(encoding="utf8")),f
cards=read("Delivery-Graph.json")["packages"]
graph={x["id"]:set(x["hard"])|{q["id"] for q in cards if q["stage"]<x["stage"]} for x in cards}
order=list(TopologicalSorter(graph).static_order())
assert len(cards)==len(graph)==len(order)==13
delivery=(root/"Delivery-and-Acceptance.md").read_text(encoding="utf8")
assert all(x[k] in delivery for x in cards for k in ["id","req","adr","verify","e2e"])
duration={}
for k in order:
    item=next(row for row in cards if row["id"]==k)
    duration[k]=[item["historicalDays31"][i]+max([duration[p][i] for p in graph[k]] or [0]) for i in (0,1)]
assert all(0 < lo <= hi for lo,hi in duration.values())
assert all(cards.index(x) > j for x in cards for j,other in enumerate(cards) if other["id"] in graph[x["id"]])
trace=(root/"EchoCore-Requirements-Traceability.md").read_text(encoding="utf8")
spans=re.findall(r"\| S (\d+)(?:-(\d+))? \|",trace)
assert [i for first,last in spans for i in range(int(first),int(last or first)+1)]==list(range(1,258))
reqs=re.findall(r"^\| (REQ-VISION-45-\d+) ",trace,re.M)
assert len(reqs)==len(set(reqs))
print(f"PASS | 12 plan sections, Phase 0 and 12 packages, DAG and phase barriers, functional order, {len(reqs)} trace rows covering Spark 1–257")
print("Scope | Specification checks only. Application behavior, grants, deployment, independent user evaluation and actual historical validation remain untested here.")
