const fs = require('fs');

function splitBatch(bi) {
    const inPath = '.understand-anything/intermediate/batch-' + bi + '.json';
    const data = JSON.parse(fs.readFileSync(inPath, 'utf-8'));
    const nodes = data.nodes;
    const edges = data.edges;

    const nCount = nodes.length;
    const eCount = edges.length;

    if (nCount <= 60 && eCount <= 120) {
        console.log('Batch ' + bi + ': no split needed (' + nCount + ' nodes, ' + eCount + ' edges)');
        return;
    }

    const parts = Math.ceil(Math.max(nCount / 60, eCount / 120));

    // Collect unique file paths from nodes, sorted alphabetically
    const filePaths = [...new Set(nodes.map(n => n.filePath).filter(Boolean))].sort();

    // Chunk files into parts groups
    const filesPerPart = Math.ceil(filePaths.length / parts);
    const fileGroups = [];
    for (let i = 0; i < filePaths.length; i += filesPerPart) {
        fileGroups.push(new Set(filePaths.slice(i, i + filesPerPart)));
    }

    // Build nodeId -> node map for quick lookup
    const nodeMap = new Map();
    nodes.forEach(n => nodeMap.set(n.id, n));

    // For each part, collect nodes belonging to those files, and edges sourced from those nodes
    for (let k = 0; k < fileGroups.length; k++) {
        const fileSet = fileGroups[k];
        const partNodes = nodes.filter(n => fileSet.has(n.filePath) || !n.filePath);
        const partNodeIds = new Set(partNodes.map(n => n.id));
        const partEdges = edges.filter(e => partNodeIds.has(e.source));

        const outPath = '.understand-anything/intermediate/batch-' + bi + '-part-' + (k + 1) + '.json';
        fs.writeFileSync(outPath, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2));
        console.log('Batch ' + bi + '-part-' + (k+1) + ': ' + partNodes.length + ' nodes, ' + partEdges.length + ' edges');
    }

    // Remove the unsplit file
    fs.unlinkSync(inPath);
    console.log('Batch ' + bi + ': split into ' + fileGroups.length + ' parts, original deleted');
}

for (const bi of [117,118,119,120,121,122]) {
    splitBatch(bi);
}
