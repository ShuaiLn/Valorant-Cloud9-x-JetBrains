"""Read-only offline checks for the EchoCore 3.1 documentation overlay."""
from pathlib import Path
import json, re, math, hashlib, graphlib, itertools
D=Path(__file__).resolve().parent
def read(name):return (D/name).read_text(encoding='utf-8')
def load(name):return json.loads(read(name))
def check(test, label):
    if not test:raise ValueError(label)
    print("PASS | "+label)
p=read('../UIUX plan.md')
check(p==read('EchoCore-Implementation-Plan-Revision-3.1.md')==read('EchoCore-Implementation-Plan.md'),'All three plan texts match')
for name in ['Delivery-and-Acceptance.md','Evidence-and-Storage.md','Endpoint-Matrix.md']:
    parts=re.split(r'(?=^## )',read(name).split('\n',2)[2],flags=re.M) if name.startswith('Delivery') else re.split(r'(?=^### )',read(name).split('\n',2)[2],flags=re.M)
    check(all(x.strip() in p for x in parts), name+' sections match the controlling plan')
panel=p.split('### 6.6 ')[1].split('### 6.7 ')[0]
order=['Modified Scenario','Scenario Comparison','Utility Coordination','Sensitivity Analysis','AI Interpretation','Timing Simulator','Reset Changes / Exit What-If']
check(re.findall(r'^(\d)\. \*\*(.*?)\*\*',panel,re.M)==[(str(i),v) for i,v in enumerate(order,1)] and re.search(r'^2\. .*Economy Simulation',panel,re.M),'Seven ordered controls and nested Economy Simulation')
check(all(x in p for x in ['Calculation Method','Simulations','Statistical Interval','Assumptions','Model Internals','Logs','Performance','Validation Records','Administrator Diagnostics','Simulation Details']),'Settings and administration scope')
text='\n'.join(f.read_text(encoding='utf8') for f in D.glob('*.md'))
check(not any(x in text for x in ['Both owner-triggered routes','Verify both paths before','Both automatic paths require','Do not expose statistical intervals.','No diagnostic panel.','Keep run histories, draw counts','current action and recovery only','even inside settings or accessible equivalents','No versioning or statistical panel.']),'Superseded restrictions removed')
g=load('Delivery-Graph.json')
pk={r['id']:r for r in g['packages']}
edges={i:set(v['hard'])|{j for j,w in pk.items() if w['stage']<v['stage']} for i,v in pk.items()}
sortedids=list(graphlib.TopologicalSorter(edges).static_order())
check(len(g['packages'])==len(pk)==13 and set(sortedids)==set(pk) and edges['EC-01']=={'EC-00'} and not edges['EC-00'] and 'VERIFY-RELEASE' not in pk,'EC-00 and 12 packages form an acyclic graph with stage barriers')
gate=g['developmentGate']
checks=['DEV','CONFIG','ISOLATION','PREVIEW']
check(gate['allOf']==checks and gate['next']=='EC-01' and gate['productionInspection']=='read-only' and all(gate[x] is False for x in ['historicalProductionEvidenceRequired','productionDeploymentTestRequired','productionMergeRequired']) and not g['releaseVerification']['blocksImplementation'],'Read-only Production binding and separate post-release verification')
for flags in itertools.product([True,False],repeat=5):
    status=dict(zip(checks+['productionEvidence'],flags))
    if all(status[k] for k in gate['allOf'])!=all(flags[:4]):raise ValueError(flags)
check(True,'32 specification gate combinations with and without Production evidence')
ledger=read('Progress.md')
check(all('| '+x+' | NOT_RUN |' in ledger and '| '+x+' |' in p for x in checks) and '| EC-00 | 0 | NOT_RUN |' in ledger and '| EC-01 | 1 | PLANNED | EC-00 |' in ledger and 'VERIFY-RELEASE · NOT_RUN' in ledger,'Ledger records pending checks and separate release')
check(all(pk[i][k] in p for i in ['EC-09','EC-11','EC-12'] for k in ['frontend','services','acceptance']),'Revised package cards agree with the graph')
trace=read('EchoCore-Requirements-Traceability.md')
ids=re.findall(r'^\| REQ-VISION-45-(\d+) ',trace,re.M)
check(len(ids)==len(set(ids))==95,'95 distinct traceability items')
defs=load('EchoCore.schema.json')['$defs']
api=load('EchoCore.openapi.json')
props=defs['Simulation']['properties']
check(len(defs)==len(api['components']['schemas'])==61 and {'method','draws','baselineIntervalPct','intervalPct','assumptions','editedPct','baselinePct','changePp'}<=props.keys(),'Simulation field coverage in existing 61-definition contract')
m=load('metrics.json')
check(len(m['methods'])==45 and m['common'].strip() in read('Metric-Registry.md'),'Shared metric text and 45 methods')
def bounds(k,n):
    z=1.95996398454
    rate=k/n
    return [round(100*(rate+z*z/(2*n)+sign*z*math.sqrt(rate*(1-rate)/n+z*z/(4*n*n)))/(1+z*z/n),1) for sign in (-1,1)]
check(round(100*(7-3)/(10-3),1)==57.1 and bounds(60,100)==[50.2,69.1] and bounds(80,100)==[71.1,86.7] and '50.2–69.1%' in p and '71.1–86.7%' in p,'Uniform calculation and two independent Wilson arithmetic checks')
check(all((d:=line.split('  ',1)) and hashlib.sha256((D/d[1]).read_bytes()).hexdigest()==d[0] for line in read('SHA256SUMS.txt').splitlines() if line),'Specification checksums')
