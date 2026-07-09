#!/usr/bin/env node
/**
 * Extract file-level nodes, import edges, and all file-level edges
 * from the assembled graph JSON. Produces the input for the arch analyzer.
 */

const fs = require('fs');

const assembledPath = process.argv[2];
const outputPath = process.argv[3];

if (!assembledPath || !outputPath) {
  console.error('Usage: node ua-extract-input.js <assembled-graph.json> <output.json>');
  process.exit(1);
}

const FILE_LEVEL_TYPES = new Set([
  'file', 'config', 'document', 'service',
  'pipeline', 'table', 'schema', 'resource', 'endpoint'
]);

console.error(`Reading ${assembledPath}...`);
const raw = fs.readFileSync(assembledPath, 'utf-8');
const graph = JSON.parse(raw);

// Extract file-level nodes
const fileNodes = [];
const fileNodeIdSet = new Set();

for (const node of graph.nodes) {
  if (FILE_LEVEL_TYPES.has(node.type)) {
    fileNodes.push({
      id: node.id,
      type: node.type,
      name: node.name || node.label || '',
      filePath: node.filePath || node.path || '',
      summary: node.summary || '',
      tags: node.tags || []
    });
    fileNodeIdSet.add(node.id);
  }
}

console.error(`Extracted ${fileNodes.length} file-level nodes (out of ${graph.nodes.length} total nodes)`);

// Count by type
const typeCounts = {};
for (const n of fileNodes) {
  typeCounts[n.type] = (typeCounts[n.type] || 0) + 1;
}
console.error('File-level nodes by type:', JSON.stringify(typeCounts));

// Extract import edges (only between file-level nodes)
const importEdges = [];
// Extract all edges (only between file-level nodes)
const allEdges = [];

for (const edge of graph.edges) {
  // Only include edges where both source and target are file-level nodes
  if (fileNodeIdSet.has(edge.source) && fileNodeIdSet.has(edge.target)) {
    allEdges.push({
      source: edge.source,
      target: edge.target,
      type: edge.type,
      direction: edge.direction || 'forward',
      weight: edge.weight || 1
    });

    if (edge.type === 'imports') {
      importEdges.push({
        source: edge.source,
        target: edge.target,
        type: edge.type
      });
    }
  }
}

console.error(`Extracted ${importEdges.length} import edges`);
console.error(`Extracted ${allEdges.length} total file-level edges`);

// Count allEdges by type
const edgeTypeCounts = {};
for (const e of allEdges) {
  edgeTypeCounts[e.type] = (edgeTypeCounts[e.type] || 0) + 1;
}
console.error('File-level edges by type:', JSON.stringify(edgeTypeCounts));

const output = {
  fileNodes,
  importEdges,
  allEdges
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
console.error(`Wrote ${outputPath}`);
console.error('Done.');
process.exit(0);
