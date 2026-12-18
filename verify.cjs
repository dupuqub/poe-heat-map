// Run from the repo root with Node. No dependencies or network.
// Execute the page's computation layer with inert DOM objects.
const fs = require("node:fs"), assert = require("node:assert/strict");
const html = fs.readFileSync(process.argv[2] || "index.html","utf8");
const code = html.split("<script>")[1].split("</script>")[0];
const dummy = new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:dummy,apply:()=>dummy});
const document=dummy, window=dummy, Image=function(){}, localStorage=dummy, requestAnimationFrame=()=>{};
const legacy = !code.includes("function analyseLine");
const plan = legacy ? "" : code.slice(code.indexOf("function routeTable"),code.indexOf("var routes, routeKey"));
eval(code.split("function resize()")[0] + plan + "\nvar heatKey,sceneCacheKey,buildTargetCacheObj; ("+run.toString()+")()");

function run(){
  applyClassOverrides();
  computeHeat();
  const ids = Array.from({length:MAIN_NODE_COUNT},(_,i)=>i).filter(i=>nodeKind[i]<4);
  function verifyHeat(){
    const peak=Math.max(.0001,...ids.map(i=>legacy?nodeScore[i]:Math.abs(nodeScore[i])));
    function field(sign){
      const values=Float64Array.from(nodeScore,x=>Math.min(1,Math.max(0,sign*x)/peak));
      for(let step=0;step<30;step++){
        values.slice().forEach((v,i)=>{
          const next=v*(legacy?.86:.65);
          if(next<(legacy?.05:.08))return;
          for(const j of adj[i]) if(legacy?nodeKind[j]!==4:nodeKind[j]<4)values[j]=Math.max(values[j],next);
        });
      }
      return values;
    }
    const ref=field(1);
    if(!legacy){
      const cold=field(-1);
      ref.forEach((v,i)=>ref[i]=v-cold[i]);
      assert(ids.every(i=>Math.abs(ringHeat[i]-nodeScore[i]/peak)<1e-5));
      assert(edgeHeat.some(x=>x<0) && edgeHeat.some(x=>x>0));
      assert(heatBucket(-1)!==heatBucket(1));
      assert(ids.some(i=>ringHeat[i]<-.08));
    }
    const diff=ids.filter(i=>Math.abs(ref[i]-heatBase[i])>1e-5);
    const rings=ids.filter(i=>(legacy?heat[i]:Math.abs(ringHeat[i]))>.08);
    console.log({build:state.buildId,diff:diff.length,rings:rings.length,
      zero:rings.filter(i=>!nodeScore[i]).length,negative:rings.filter(i=>nodeScore[i]<0).length});
    if(!legacy){
      assert.equal(diff.length,0);
      assert(rings.every(i=>nodeScore[i]*ringHeat[i]>0));
      assert(ids.every(i=>Number.isFinite(heat[i])));
    }
  }
  verifyHeat();
  if(!legacy){
    const term=(i,t)=>nodeReasons[i].find(x=>x.term===t);
    assert(term(158,"armour").contrib<0);
    assert(term(728,"movement speed").contrib<0);
    assert.equal(term(373,"attack damage").mag,4);
    assert(!nodeReasons[364]?.some(x=>x.term==="block" && x.mag===80));
    assert(contribution(analyseLine("10% reduced Movement Speed Penalty while Blocking"),"movement speed",1,{}).contrib>0);
    const base=nodeScore.slice();
    const build=activeBuild(), oldTargets=build.targetNotables, oldLater=build.laterNotables;
    build.targetNotables=["Wide Barrier"];build.laterNotables=[];
    state.targets[158]=true;
    heatBaseKey=heatAppliedKey=null;
    computeHeat(); assert.deepEqual(base,nodeScore);
    build.targetNotables=oldTargets;build.laterNotables=oldLater;
    state.profile.shield=150; computeHeat(); assert.equal(term(373,"attack damage").mag,8);
    const b=bfs(), table=routeTable(b);
    for(const id of table.order){
      const path=pathTo(id,table).slice(1);
      assert.equal(path.length,b.dist[id]);
      assert(Math.abs(path.reduce((s,i)=>s+nodeScore[i],0)-table.sum[id])<1e-6);
      for(const j of adj[id])if(b.dist[j]===b.dist[id]-1)assert(table.sum[id]>=table.sum[j]+nodeScore[id]-1e-6);
    }
    const allocated=pathTo(365,b).slice(1);
    allocated.forEach(i=>state.allocated[i]=true);
    computeHeat();
    assert.equal(bfs().dist[365],0);
    assert.equal(routeTable(bfs()).sum[365],0);
    verifyHeat();
    state.allocated={};
    state.profile=readProfile();
    for(const build of BUILTIN_BUILDS.slice(1)){
      state.buildId=build.id; applyBuildClass(build);computeHeat();verifyHeat();
      if(build.id==="dagger-poison-shadow"){
        assert.equal(state.className,"Shadow");
        for(const name of build.targetNotables.concat(build.laterNotables)){
          const id=findNotable(name);
          assert(id>=0 && bfs().dist[id]>0 && nodeScore[id]>0,name);
        }
      }
    }
    state.buildId=null;computeHeat();assert(!ringHeat.some(Boolean));
  }
  const counts=new Uint16Array(N);
  masterySections.forEach(s=>s.memberIdx.forEach(i=>counts[i]++));
  console.log({distinct:counts.filter(x=>x>0).length,
    overlaps:counts.filter(x=>x>1).length,
    sectionsWithSharedMembers:masterySections.filter(s=>s.memberIdx.some(i=>counts[i]>1)).length});
  for(const [small,notable,threshold] of [[88.5,147,.55],[98,112,.6],[84,112.7,.6]]){
    if(small!==88.5){
      MASTERY_SIGMA={0:small,1:notable}; MASTERY_THRESHOLD=threshold;
      masterySections=buildMasterySections();
      masteryAreaStats={fragments:0,splitSections:0,holesKept:0,totalArea:0,maxFragmentArea:0};
      buildMasteryAreas();
    }
    let isolated=0,foreign=0,frames=0,failed=0,empty=0,samples=0;
    for(const s of masterySections){
      const inside=(x,y)=>s.rings.filter(r=>pointInRing(x,y,r)).length%2;
      const mem=s.memberIdx, [x0,y0,x1,y1]=s.bbox;
      for(const r of s.rings) if(mem.filter(i=>pointInRing(nodeX[i],nodeY[i],r)).length===1) isolated++;
      for(const i of nodesNearBBox(x0,y0,x1,y1,0))
        if(nodeKind[i]<4&&!mem.includes(i)&&inside(nodeX[i],nodeY[i]))foreign++;
      for(const i of mem){
        assert(nodeKind[i]<2);frames++;
        const r=nodeKind[i]?70.56:42.48;
        for(let k=0;k<360;k++){
          const a=k*Math.PI/180;
          if(!inside(nodeX[i]+r*Math.cos(a),nodeY[i]+r*Math.sin(a))){failed++;break;}
        }
      }
      for(let x=x0+10;x<x1;x+=20)for(let y=y0+10;y<y1;y+=20)if(inside(x,y)){
        samples++;
        if(!mem.some(i=>Math.hypot(x-nodeX[i],y-nodeY[i])<=(nodeKind[i]?141.12:84.96)))empty++;
      }
    }
    console.log({small,notable,threshold,frames,failed,isolated,foreign,
      multiple:counts.filter(x=>x>1).length,remotePercent:+(100*empty/samples).toFixed(2),...masteryAreaStats});
    assert.equal(failed,0);assert.equal(frames,2825);
  }
}
