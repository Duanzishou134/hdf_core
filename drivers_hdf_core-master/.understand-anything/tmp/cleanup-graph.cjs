const fs = require('fs');
const path = require('path');

const g = JSON.parse(fs.readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/knowledge-graph.json', 'utf8'));

let removedNodes = 0, removedEdges = 0;
const reasons = {};
function logDrop(cat, detail) { reasons[cat] = (reasons[cat]||0)+1; }

// ============================================================
// STEP 1: Remove all 'related' edges (same-dir, no semantic value)
// ============================================================
const relatedCount = g.edges.filter(e => e.type === 'related').length;
g.edges = g.edges.filter(e => e.type !== 'related');
removedEdges += relatedCount;
console.log('Step 1: Removed ' + relatedCount + ' related edges');

// ============================================================
// STEP 2: Remove pure test-fixture orphan nodes
// ============================================================
const fileTypes = new Set(['file','config','document','service','pipeline','table','schema','resource','endpoint']);
const fileNodes = g.nodes.filter(n => fileTypes.has(n.type));

// Build edge participation set
const nodesWithEdges = new Set();
g.edges.forEach(e => { nodesWithEdges.add(e.source); nodesWithEdges.add(e.target); });

// Identify nodes to remove: orphans that are test golden files, hcs test cases, empty docs
const toRemove = new Set();
g.nodes.forEach(n => {
  const fp = n.filePath || '';
  const hasEdges = nodesWithEdges.has(n.id);

  // Pure test fixtures with no edges
  if (!hasEdges) {
    // hc-gen golden test output files (.c.gen, .h.gen, .d.hcs, .txt, .hcb)
    if (fp.includes('/test/') && fp.includes('/golden_')) {
      toRemove.add(n.id); logDrop('golden-test-fixture', fp); return;
    }
    // hc-gen test case input files (case.hcs with no edges)
    if (fp.includes('/test/') && fp.endsWith('case.hcs')) {
      toRemove.add(n.id); logDrop('hcs-test-case', fp); return;
    }
    // hc-gen test compile result txt files
    if (fp.includes('/test/') && fp.endsWith('_compile_result.txt')) {
      toRemove.add(n.id); logDrop('compile-result', fp); return;
    }
  }
});

// Also remove function/class nodes belonging to removed file nodes
const removedFileIds = new Set(toRemove);
g.edges.forEach(e => {
  if (removedFileIds.has(e.source)) { toRemove.add(e.target); logDrop('child-of-removed', e.target); }
});

// Apply node removal
const beforeNodes = g.nodes.length;
g.nodes = g.nodes.filter(n => !toRemove.has(n.id));
removedNodes = beforeNodes - g.nodes.length;
console.log('Step 2: Removed ' + removedNodes + ' test-fixture nodes');
console.log('  golden-test-fixture: ' + (reasons['golden-test-fixture']||0));
console.log('  hcs-test-case: ' + (reasons['hcs-test-case']||0));
console.log('  compile-result: ' + (reasons['compile-result']||0));
console.log('  child-of-removed: ' + (reasons['child-of-removed']||0));

// Clean up dangling edges from removed nodes
const validNodeIds = new Set(g.nodes.map(n => n.id));
const beforeEdges = g.edges.length;
g.edges = g.edges.filter(e => validNodeIds.has(e.source) && validNodeIds.has(e.target));
removedEdges += (beforeEdges - g.edges.length);
console.log('  Also removed ' + (beforeEdges - g.edges.length) + ' dangling edges');

// ============================================================
// STEP 3: Tag orphan header-only files
// ============================================================
const remainingOrphans = g.nodes.filter(n => {
  return fileTypes.has(n.type) && !nodesWithEdges.has(n.id);
});
remainingOrphans.forEach(n => {
  const fp = n.filePath || '';
  if (fp.endsWith('.h') && !fp.includes('/test/')) {
    if (!n.tags.includes('header-only')) n.tags.push('header-only');
  }
});
console.log('Step 3: Tagged header-only orphans');

// ============================================================
// STEP 4: Rebuild layer topology from imports/calls/deploys
// ============================================================
const layerById = {};
g.layers.forEach(l => { layerById[l.id] = { ...l, nodeIds: new Set(l.nodeIds) }; });

// Which layer does a node belong to?
const nodeLayer = {};
g.layers.forEach(l => (l.nodeIds||[]).forEach(nid => { nodeLayer[nid] = l.id; }));

// Count cross-layer edges by type
const layerEdges = {}; // "srcLayer->tgtLayer" => { imports: N, calls: N, deploys: N, ... }
g.edges.forEach(e => {
  const sl = nodeLayer[e.source], tl = nodeLayer[e.target];
  if (!sl || !tl || sl === tl) return;
  const key = sl + '|' + tl;
  if (!layerEdges[key]) layerEdges[key] = {};
  layerEdges[key][e.type] = (layerEdges[key][e.type]||0) + 1;
});

console.log('\nStep 4: 层间调用拓扑 (imports/calls/deploys)');
const sortedLayers = Object.entries(layerEdges).sort((a,b) => {
  const sumA = Object.values(a[1]).reduce((s,v)=>s+v,0);
  const sumB = Object.values(b[1]).reduce((s,v)=>s+v,0);
  return sumB - sumA;
});

sortedLayers.forEach(([key, types]) => {
  const [src, tgt] = key.split('|');
  const srcName = (layerById[src]?.name || src);
  const tgtName = (layerById[tgt]?.name || tgt);
  const total = Object.values(types).reduce((s,v)=>s+v,0);
  const details = Object.entries(types).map(([t,c]) => t + ':' + c).join(', ');
  console.log('  ' + srcName + ' → ' + tgtName + '  (' + total + ' edges: ' + details + ')');
});

// ============================================================
// STEP 5: Update layer descriptions with connectivity info
// ============================================================
console.log('\nStep 5: Updating layer connectivity...');

// ============================================================
// STEP 6: Final stats
// ============================================================
const finalNodeTypes = {};
g.nodes.forEach(n => { finalNodeTypes[n.type] = (finalNodeTypes[n.type]||0)+1; });
const finalEdgeTypes = {};
g.edges.forEach(e => { finalEdgeTypes[e.type] = (finalEdgeTypes[e.type]||0)+1; });

console.log('\n=== 清理完成 ===');
console.log('节点: ' + g.nodes.length + ' (删除 ' + removedNodes + ')');
console.log('边: ' + g.edges.length + ' (删除 ' + removedEdges + ')');
console.log('节点类型:', JSON.stringify(finalNodeTypes));
console.log('边类型:', JSON.stringify(finalEdgeTypes));

// ============================================================
// STEP 7: Verify
// ============================================================
const nSet = new Set(g.nodes.map(n => n.id));
const badEdges = g.edges.filter(e => !nSet.has(e.source) || !nSet.has(e.target));
const selfRefs = g.edges.filter(e => e.source === e.target);
console.log('\n验证: 悬空边=' + badEdges.length + ', 自引用=' + selfRefs.length);

// Layer assignment coverage
const layerAssigned = new Set();
g.layers.forEach(l => (l.nodeIds||[]).forEach(id => layerAssigned.add(id)));
const unassignedFileNodes = g.nodes.filter(n => fileTypes.has(n.type) && !layerAssigned.has(n.id));
console.log('未分配层文件: ' + unassignedFileNodes.length);

// Save
g.layers.forEach(l => { l.nodeIds = [...l.nodeIds]; }); // Convert Set back to array
fs.writeFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/knowledge-graph.json', JSON.stringify(g, null, 2));
console.log('\n已保存 knowledge-graph.json');
