#!/usr/bin/env node
/**
 * Graph Topology Analyzer for Tour Builder
 * Computes: fan-in/out ranking, entry points, BFS traversal, clusters, node summary index
 */

const fs = require('fs');
const path = require('path');

function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node ua-tour-analyze.js <input.json> <output.json>');
    process.exit(1);
  }

  const inputPath = args[0];
  const outputPath = args[1];

  let data;
  try {
    data = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  } catch (e) {
    console.error('Failed to read input:', e.message);
    process.exit(1);
  }

  const { nodes, edges, layers } = data;
  if (!nodes || !edges) {
    console.error('Input must contain nodes and edges arrays.');
    process.exit(1);
  }

  // Build node lookup: id -> node
  const nodeMap = new Map();
  for (const n of nodes) {
    nodeMap.set(n.id, n);
  }

  const nodeIds = new Set(nodes.map(n => n.id));

  // ==================== A. Fan-In Ranking ====================
  const fanIn = new Map();
  for (const n of nodes) {
    fanIn.set(n.id, 0);
  }
  for (const e of edges) {
    if (nodeIds.has(e.target)) {
      fanIn.set(e.target, (fanIn.get(e.target) || 0) + 1);
    }
  }
  const fanInRanking = [...fanIn.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([id, count]) => ({
      id,
      fanIn: count,
      name: nodeMap.get(id)?.name || id
    }));

  // ==================== B. Fan-Out Ranking ====================
  const fanOut = new Map();
  for (const n of nodes) {
    fanOut.set(n.id, 0);
  }
  for (const e of edges) {
    if (nodeIds.has(e.source)) {
      fanOut.set(e.source, (fanOut.get(e.source) || 0) + 1);
    }
  }
  const fanOutRanking = [...fanOut.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([id, count]) => ({
      id,
      fanOut: count,
      name: nodeMap.get(id)?.name || id
    }));

  // ==================== C. Entry Point Candidates ====================
  const entryPointPatterns = [
    'index.ts', 'index.js', 'main.ts', 'main.js', 'app.ts', 'app.js',
    'server.ts', 'server.js', 'mod.rs', 'main.go', 'main.py', 'main.rs',
    'manage.py', 'app.py', 'wsgi.py', 'asgi.py', 'run.py', '__main__.py',
    'Application.java', 'Main.java', 'Program.cs', 'config.ru', 'index.php',
    'App.swift', 'Application.kt', 'main.cpp', 'main.c'
  ];

  // Compute fan-out percentiles
  const fanOutValues = [...fanOut.values()].sort((a, b) => a - b);
  const fanOut90th = fanOutValues[Math.floor(fanOutValues.length * 0.9)] || 0;

  // Compute fan-in percentiles
  const fanInValues = [...fanIn.values()].sort((a, b) => a - b);
  const fanIn25th = fanInValues[Math.floor(fanInValues.length * 0.25)] || 0;

  const entryCandidates = [];
  for (const n of nodes) {
    let score = 0;
    const name = n.name || '';
    const filePath = n.filePath || '';

    // Code file patterns
    if (n.type === 'file') {
      const baseName = path.basename(filePath);
      if (entryPointPatterns.includes(baseName)) {
        score += 3;
      }
      // At project root or one level deep
      const depth = filePath.split('/').length;
      // Check if it's in framework/... root or src/... one-level
      if (depth <= 4) { // e.g., framework/core/host/src/host_main.c or framework/core/manager/src/devmgr_service.c
        score += 1;
      }
      // High fan-out (top 10%)
      if ((fanOut.get(n.id) || 0) >= fanOut90th) {
        score += 1;
      }
      // Low fan-in (bottom 25%)
      if ((fanIn.get(n.id) || 0) <= fanIn25th) {
        score += 1;
      }
    }

    // Documentation files
    if (n.type === 'document') {
      if (name === 'README.md' && (filePath === 'README.md' || filePath === 'README_ZH.md' || filePath === 'README_en.md')) {
        score += 5;
      } else if (name.endsWith('.md') && filePath.split('/').length <= 2) {
        score += 2;
      }
    }

    if (score > 0) {
      entryCandidates.push({
        id: n.id,
        score,
        name: n.name,
        summary: n.summary || ''
      });
    }
  }
  entryCandidates.sort((a, b) => b.score - a.score);
  const topEntryCandidates = entryCandidates.slice(0, 5);

  // ==================== D. BFS Traversal ====================
  // Find top code entry point (skip documentation)
  const topCodeEntry = topEntryCandidates.find(c => nodeMap.get(c.id)?.type === 'file');
  let bfsResult = { startNode: null, order: [], depthMap: {}, byDepth: {} };

  if (topCodeEntry) {
    const startNode = topCodeEntry.id;
    // Build adjacency: source -> [targets]
    const adj = new Map();
    for (const n of nodes) {
      adj.set(n.id, []);
    }
    for (const e of edges) {
      if (!adj.has(e.source)) continue;
      if (nodeIds.has(e.target) && (e.type === 'imports' || e.type === 'calls')) {
        adj.get(e.source).push(e.target);
      }
    }

    // BFS
    const visited = new Set();
    const queue = [{ id: startNode, depth: 0 }];
    visited.add(startNode);
    const order = [];
    const depthMap = {};
    const byDepth = {};

    while (queue.length > 0) {
      const { id, depth } = queue.shift();
      order.push(id);
      depthMap[id] = depth;
      if (!byDepth[depth]) byDepth[depth] = [];
      byDepth[depth].push(id);

      const neighbors = adj.get(id) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push({ id: neighbor, depth: depth + 1 });
        }
      }
    }

    bfsResult = { startNode, order, depthMap, byDepth };
  }

  // ==================== E. Non-Code File Inventory ====================
  const nonCodeFiles = {
    documentation: [],
    infrastructure: [],
    data: [],
    config: []
  };

  for (const n of nodes) {
    if (n.type === 'document') {
      nonCodeFiles.documentation.push({
        id: n.id,
        name: n.name,
        summary: n.summary || ''
      });
    } else if (n.type === 'service' || n.type === 'pipeline' || n.type === 'resource') {
      nonCodeFiles.infrastructure.push({
        id: n.id,
        name: n.name,
        summary: n.summary || ''
      });
    } else if (n.type === 'table' || n.type === 'schema' || n.type === 'endpoint') {
      nonCodeFiles.data.push({
        id: n.id,
        name: n.name,
        summary: n.summary || ''
      });
    } else if (n.type === 'config') {
      nonCodeFiles.config.push({
        id: n.id,
        name: n.name,
        summary: n.summary || ''
      });
    }
  }

  // ==================== F. Tightly Coupled Clusters ====================
  // Build bidirectional edge set
  const edgePairs = new Set();
  const adjMap = new Map(); // source -> Set of targets (for all edges)
  for (const n of nodes) {
    adjMap.set(n.id, new Set());
  }
  for (const e of edges) {
    if (nodeIds.has(e.source) && nodeIds.has(e.target)) {
      adjMap.get(e.source).add(e.target);
      const key = e.source + '|' + e.target;
      const revKey = e.target + '|' + e.source;
      if (edgePairs.has(revKey)) {
        // Bidirectional pair found
      }
      edgePairs.add(key);
    }
  }

  // Find bidirectional pairs
  const bidirectional = new Set();
  const pairEdges = new Map(); // sorted key -> edge count
  for (const e of edges) {
    if (!nodeIds.has(e.source) || !nodeIds.has(e.target)) continue;
    const revKey = e.target + '|' + e.source;
    if (edgePairs.has(revKey)) {
      const pairKey = [e.source, e.target].sort().join('||');
      bidirectional.add(e.source);
      bidirectional.add(e.target);
      pairEdges.set(pairKey, (pairEdges.get(pairKey) || 0) + 1);
    }
  }

  // Start with bidirectional pairs as seed clusters
  const clusterSeeds = [];
  const added = new Set();
  const pairKeys = [...pairEdges.entries()].sort((a, b) => b[1] - a[1]);

  for (const [pairKey, edgeCnt] of pairKeys) {
    const [a, b] = pairKey.split('||');
    // Check if this forms a new cluster or expands existing
    let found = false;
    for (const cluster of clusterSeeds) {
      const connA = cluster.nodes.has(a) ? 1 : 0;
      const connB = cluster.nodes.has(b) ? 1 : 0;
      if (connA + connB >= 1 && cluster.nodes.size < 5) {
        cluster.nodes.add(a);
        cluster.nodes.add(b);
        cluster.edgeCount += edgeCnt;
        found = true;
        break;
      }
    }
    if (!found && clusterSeeds.length < 15) {
      const c = { nodes: new Set([a, b]), edgeCount: edgeCnt };
      clusterSeeds.push(c);
    }
  }

  // Expand clusters: add nodes connecting to 2+ existing members
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const cluster of clusterSeeds) {
      if (cluster.nodes.size >= 5) continue;
      for (const [nid, neighbors] of adjMap) {
        if (cluster.nodes.has(nid)) continue;
        let connections = 0;
        for (const member of cluster.nodes) {
          if (neighbors.has(member) || (adjMap.get(member)?.has(nid))) {
            connections++;
          }
        }
        if (connections >= 2) {
          cluster.nodes.add(nid);
          cluster.edgeCount += connections;
          expanded = true;
          if (cluster.nodes.size >= 5) break;
        }
      }
    }
  }

  const clusters = clusterSeeds
    .filter(c => c.nodes.size >= 2 && c.nodes.size <= 5)
    .sort((a, b) => b.edgeCount - a.edgeCount)
    .slice(0, 10)
    .map(c => ({
      nodes: [...c.nodes],
      edgeCount: c.edgeCount
    }));

  // ==================== G. Layer List ====================
  const layersOutput = {
    count: layers ? layers.length : 0,
    list: layers ? layers.map(l => ({ id: l.id, name: l.name, description: l.description || '' })) : []
  };

  // ==================== H. Node Summary Index ====================
  const nodeSummaryIndex = {};
  for (const n of nodes) {
    nodeSummaryIndex[n.id] = {
      name: n.name || path.basename(n.filePath || n.id),
      type: n.type,
      summary: n.summary || '',
      filePath: n.filePath || ''
    };
  }

  // ==================== Write Output ====================
  const output = {
    scriptCompleted: true,
    entryPointCandidates: topEntryCandidates,
    fanInRanking,
    fanOutRanking,
    bfsTraversal: bfsResult,
    nonCodeFiles,
    clusters,
    layers: layersOutput,
    nodeSummaryIndex,
    totalNodes: nodes.length,
    totalEdges: edges.length
  };

  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
  console.log('Analysis complete. Output written to:', outputPath);
  console.log('Nodes:', nodes.length, 'Edges:', edges.length);
  console.log('Top entry point:', topEntryCandidates[0]?.name, '(score:', topEntryCandidates[0]?.score + ')');
  console.log('BFS nodes visited:', bfsResult.order.length);
  console.log('Clusters found:', clusters.length);
}

main();
