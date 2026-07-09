#!/usr/bin/env node
/**
 * Phase 1: Structural Analysis Script
 * Analyzes file paths and import edges to compute structural patterns
 * that inform layer identification.
 */

const fs = require('fs');

const inputPath = process.argv[2];
const outputPath = process.argv[3];

if (!inputPath || !outputPath) {
  console.error('Usage: node ua-arch-analyze.js <input.json> <output.json>');
  process.exit(1);
}

// ── Load Input ──────────────────────────────────────────────────
const input = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
const { fileNodes, importEdges, allEdges } = input;

const fileNodeMap = new Map();
for (const fn of fileNodes) {
  fileNodeMap.set(fn.id, fn);
}

// ── A. Directory Grouping ───────────────────────────────────────
// Determine if there's a common prefix
function longestCommonPrefix(strs) {
  if (strs.length === 0) return '';
  let prefix = strs[0];
  for (let i = 1; i < strs.length; i++) {
    while (strs[i].indexOf(prefix) !== 0) {
      prefix = prefix.substring(0, prefix.length - 1);
      if (prefix === '') return '';
    }
  }
  // Trim to the last '/'
  const lastSlash = prefix.lastIndexOf('/');
  return lastSlash >= 0 ? prefix.substring(0, lastSlash + 1) : '';
}

const allPaths = fileNodes.map(n => n.filePath).filter(p => p);
const commonPrefix = longestCommonPrefix(allPaths);
console.error('Common path prefix:', JSON.stringify(commonPrefix));

// Group files by directory
const directoryGroups = {}; // groupName -> [nodeId]

function getGroupKey(filePath) {
  const relPath = commonPrefix ? filePath.substring(commonPrefix.length) : filePath;
  if (!relPath || relPath === '') return '(root)';
  const parts = relPath.split('/');
  const firstSegment = parts[0] || '(root)';

  // Root-level file (no subdirectory)
  if (parts.length === 1) {
    return '(root)';
  }

  // For hidden/dot dirs at root, group by the dir itself
  if (firstSegment.startsWith('.')) {
    return firstSegment;
  }

  // For large top-level dirs, group at second level
  // Files directly in the dir (depth=2) go into a '(root-files)' sub-group
  if (firstSegment === 'framework' || firstSegment === 'adapter') {
    if (parts.length === 2) {
      return firstSegment + '/(config-root)';
    }
    return firstSegment + '/' + parts[1];
  }
  if (firstSegment === 'interfaces') {
    if (parts.length === 2) {
      return firstSegment + '/(config-root)';
    }
    return firstSegment + '/' + parts[1];
  }

  // For other top-level dirs, just use the first segment
  return firstSegment;
}

for (const fn of fileNodes) {
  const fp = fn.filePath || fn.id.replace(/^[^:]+:/, '');
  const group = getGroupKey(fp);
  if (!directoryGroups[group]) directoryGroups[group] = [];
  directoryGroups[group].push(fn.id);
}

console.error('Directory groups:', Object.keys(directoryGroups).length);
console.error('Groups:', JSON.stringify(Object.fromEntries(
  Object.entries(directoryGroups).map(([k, v]) => [k, v.length])
)));

// ── B. Node Type Grouping ──────────────────────────────────────
const nodeTypeGroups = {};
for (const fn of fileNodes) {
  if (!nodeTypeGroups[fn.type]) nodeTypeGroups[fn.type] = [];
  nodeTypeGroups[fn.type].push(fn.id);
}
console.error('Node type groups:', JSON.stringify(Object.fromEntries(
  Object.entries(nodeTypeGroups).map(([k, v]) => [k, v.length])
)));

// ── C. Import Adjacency Matrix (fan-in, fan-out) ────────────────
const fileFanOut = {};
const fileFanIn = {};
const adjacencyList = {}; // source -> Set of targets

// Initialize
for (const fn of fileNodes) {
  fileFanOut[fn.id] = 0;
  fileFanIn[fn.id] = 0;
  adjacencyList[fn.id] = new Set();
}

// Build import adjacency
for (const edge of importEdges) {
  if (fileNodeMap.has(edge.source) && fileNodeMap.has(edge.target)) {
    adjacencyList[edge.source].add(edge.target);
  }
}

for (const [src, targets] of Object.entries(adjacencyList)) {
  fileFanOut[src] = targets.size;
  for (const tgt of targets) {
    fileFanIn[tgt] = (fileFanIn[tgt] || 0) + 1;
  }
}

// ── D. Cross-Category Dependency Analysis ──────────────────────
// Count edges by type between node type groups
const crossCategoryEdges = [];
const ccMatrix = {}; // "fromType->toType:edgeType" -> count

for (const edge of allEdges) {
  const srcNode = fileNodeMap.get(edge.source);
  const tgtNode = fileNodeMap.get(edge.target);
  if (!srcNode || !tgtNode) continue;

  const key = `${srcNode.type}->${tgtNode.type}:${edge.type}`;
  ccMatrix[key] = (ccMatrix[key] || 0) + 1;
}

for (const [key, count] of Object.entries(ccMatrix)) {
  // Parse "fromType->toType:edgeType"
  const match = key.match(/^(.+?)->(.+?):(.+)$/);
  if (match) {
    crossCategoryEdges.push({
      fromType: match[1],
      toType: match[2],
      edgeType: match[3],
      count
    });
  }
}

console.error('Cross-category edge types found:', crossCategoryEdges.length);

// ── E. Inter-Group Import Frequency ─────────────────────────────
const groupToGroupImports = {}; // "fromGroup->toGroup" -> count

// Build a map: nodeId -> group
const nodeToGroup = {};
for (const [group, nodeIds] of Object.entries(directoryGroups)) {
  for (const nid of nodeIds) {
    nodeToGroup[nid] = group;
  }
}

for (const edge of importEdges) {
  const fromGroup = nodeToGroup[edge.source];
  const toGroup = nodeToGroup[edge.target];
  if (!fromGroup || !toGroup || fromGroup === toGroup) continue;
  const key = `${fromGroup}->${toGroup}`;
  groupToGroupImports[key] = (groupToGroupImports[key] || 0) + 1;
}

const interGroupImports = [];
for (const [key, count] of Object.entries(groupToGroupImports)) {
  const [from, to] = key.split('->');
  interGroupImports.push({ from, to, count });
}
interGroupImports.sort((a, b) => b.count - a.count);

// ── F. Intra-Group Import Density ───────────────────────────────
const intraGroupDensity = {};

for (const [group, nodeIds] of Object.entries(directoryGroups)) {
  const nodeIdSet = new Set(nodeIds);
  let internalEdges = 0;
  let totalEdges = 0;

  for (const edge of importEdges) {
    const fromGroup = nodeToGroup[edge.source];
    const toGroup = nodeToGroup[edge.target];
    if (fromGroup !== group && toGroup !== group) continue;

    if (fromGroup === group && toGroup === group) {
      internalEdges++;
      totalEdges++;
    } else if (fromGroup === group || toGroup === group) {
      totalEdges++;
    }
  }

  intraGroupDensity[group] = {
    internalEdges,
    totalEdges,
    density: totalEdges > 0 ? internalEdges / totalEdges : 0
  };
}

// ── G. Directory Pattern Matching ───────────────────────────────
const PATTERN_MAP = {
  // Directory name patterns
  'routes': 'api', 'api': 'api', 'controllers': 'api', 'endpoints': 'api',
  'handlers': 'api', 'routers': 'api', 'controller': 'api', 'blueprints': 'api',
  'serializers': 'api',
  'services': 'service', 'core': 'service', 'lib': 'service', 'domain': 'service',
  'logic': 'service', 'composables': 'service', 'signals': 'service',
  'internal': 'service', 'src/main/java': 'service', 'mailers': 'service',
  'jobs': 'service', 'channels': 'service',
  'models': 'data', 'db': 'data', 'data': 'data', 'persistence': 'data',
  'repository': 'data', 'entities': 'data', 'entity': 'data', 'migrations': 'data',
  'sql': 'data', 'database': 'data', 'schema': 'data',
  'components': 'ui', 'views': 'ui', 'pages': 'ui', 'ui': 'ui',
  'layouts': 'ui', 'screens': 'ui',
  'middleware': 'middleware', 'plugins': 'middleware', 'interceptors': 'middleware',
  'guards': 'middleware',
  'utils': 'utility', 'helpers': 'utility', 'common': 'utility',
  'shared': 'utility', 'tools': 'utility', 'pkg': 'utility',
  'templatetags': 'utility',
  'config': 'config', 'constants': 'config', 'env': 'config', 'settings': 'config',
  'management': 'config', 'commands': 'config',
  '__tests__': 'test', 'test': 'test', 'tests': 'test', 'spec': 'test',
  'specs': 'test', 'src/test/java': 'test',
  'types': 'types', 'interfaces': 'types', 'contracts': 'types', 'dtos': 'types',
  'dto': 'types', 'request': 'types', 'response': 'types',
  'hooks': 'hooks',
  'store': 'state', 'state': 'state', 'reducers': 'state', 'actions': 'state',
  'slices': 'state',
  'assets': 'assets', 'static': 'assets', 'public': 'assets',
  'cmd': 'entry', 'bin': 'entry',
  'docs': 'documentation', 'documentation': 'documentation', 'wiki': 'documentation',
  'deploy': 'infrastructure', 'deployment': 'infrastructure', 'infra': 'infrastructure',
  'infrastructure': 'infrastructure', 'docker': 'infrastructure',
  'k8s': 'infrastructure', 'kubernetes': 'infrastructure', 'helm': 'infrastructure',
  'charts': 'infrastructure', 'terraform': 'infrastructure', 'tf': 'infrastructure',
  '.github': 'ci-cd', '.gitlab': 'ci-cd', '.circleci': 'ci-cd',
  // HDF-specific patterns
  'model': 'data',       // device models
  'sample': 'ui',        // sample/demo code
  'support': 'service',  // platform support layer
  'include': 'types',    // header files / interfaces
  'adapter': 'service',  // adapter layer
  'khdf': 'service',     // kernel HDF
  'uhdf': 'service',     // user-space HDF
  'uhdf2': 'service',    // user-space HDF v2
  'platform': 'service', // platform layer
  'inner_api': 'api',    // inner API interfaces
};

const patternMatches = {};

// Also check file-level patterns
function matchFilePattern(filePath, name) {
  // Test files
  if (/\.(test|spec)\./.test(name) || /^test_/.test(name) || /_test\./.test(name) ||
      /Test\.(java|cs|php)$/.test(name) || /_spec\.rb$/.test(name) || /Tests\.cs$/.test(name)) {
    return 'test';
  }
  // TypeScript declarations
  if (/\.d\.ts$/.test(name)) return 'types';
  // Entry points
  if (/^(index\.(ts|js|tsx|jsx))$/.test(name) || name === '__init__.py') return 'entry';
  if (name === 'manage.py') return 'entry';
  if (name === 'wsgi.py' || name === 'asgi.py') return 'config';
  if (name === 'main.go' && /cmd\//.test(filePath)) return 'entry';
  if ((name === 'main.rs' || name === 'lib.rs') && /^src\//.test(filePath)) return 'entry';
  if (name === 'Application.java' || name === 'Program.cs') return 'entry';
  if (name === 'config.ru') return 'entry';
  // Config files
  if (/^(Cargo\.toml|go\.mod|Gemfile|pom\.xml|build\.gradle|composer\.json)$/.test(name)) return 'config';
  // Infrastructure
  if (/^Dockerfile/.test(name) || /^docker-compose/.test(name)) return 'infrastructure';
  if (/\.tf$/.test(name) || /\.tfvars$/.test(name)) return 'infrastructure';
  if (/^Makefile$/.test(name)) return 'infrastructure';
  // CI/CD
  if (/^(\.github\/workflows\/|\.gitlab-ci\.yml|Jenkinsfile)/.test(filePath)) return 'ci-cd';
  // Data
  if (/\.sql$/.test(name)) return 'data';
  // Types
  if (/\.(graphql|gql|proto)$/.test(name)) return 'types';
  // Documentation
  if (/\.(md|rst)$/.test(name) && !/^README/.test(name)) return 'documentation';

  return null;
}

for (const [group, nodeIds] of Object.entries(directoryGroups)) {
  // Try matching the last segment of the group path
  const lastSeg = group.split('/').pop();
  if (PATTERN_MAP[lastSeg]) {
    patternMatches[group] = PATTERN_MAP[lastSeg];
  } else {
    // Check file-level patterns for files in this group
    const fileMatches = {};
    for (const nid of nodeIds) {
      const fn = fileNodeMap.get(nid);
      if (!fn) continue;
      const fp = fn.filePath || '';
      const name = fn.name || '';
      const match = matchFilePattern(fp, name);
      if (match) {
        fileMatches[match] = (fileMatches[match] || 0) + 1;
      }
    }
    // Use the most common file-level match
    if (Object.keys(fileMatches).length > 0) {
      const bestMatch = Object.entries(fileMatches).sort((a, b) => b[1] - a[1])[0][0];
      patternMatches[group] = bestMatch;
    }
  }
}

// ── H. Deployment Topology Detection ────────────────────────────
const deploymentTopology = {
  hasDockerfile: false,
  hasCompose: false,
  hasK8s: false,
  hasTerraform: false,
  hasCI: false,
  infraFiles: []
};

for (const fn of fileNodes) {
  const name = fn.name || '';
  const fp = fn.filePath || '';

  if (/^Dockerfile/i.test(name)) {
    deploymentTopology.hasDockerfile = true;
    deploymentTopology.infraFiles.push(fp);
  }
  if (/^docker-compose/.test(name)) {
    deploymentTopology.hasCompose = true;
    deploymentTopology.infraFiles.push(fp);
  }
  if (/\.(ya?ml)$/.test(name) && /\b(k8s|kubernetes|deployment|service|ingress|configmap)\b/i.test(fp)) {
    deploymentTopology.hasK8s = true;
    deploymentTopology.infraFiles.push(fp);
  }
  if (/\.tf$/.test(name)) {
    deploymentTopology.hasTerraform = true;
    deploymentTopology.infraFiles.push(fp);
  }
  if (/\.github\/workflows/i.test(fp) || /\.gitlab-ci\.yml/i.test(fp) || /Jenkinsfile/i.test(fp)) {
    deploymentTopology.hasCI = true;
    deploymentTopology.infraFiles.push(fp);
  }
  // Look for BUILD.gn files (GN build system for OpenHarmony)
  if (name === 'BUILD.gn' || name === '*.gn') {
    if (!deploymentTopology.infraFiles.includes(fp)) {
      deploymentTopology.infraFiles.push(fp);
    }
  }
}

// ── I. Data Pipeline Detection ───────────────────────────────────
const dataPipeline = {
  schemaFiles: [],
  migrationFiles: [],
  dataModelFiles: [],
  apiHandlerFiles: []
};

for (const fn of fileNodes) {
  const fp = fn.filePath || '';
  const name = fn.name || '';
  const tags = fn.tags || [];

  // Schema files
  if (/\.(sql|graphql|gql|proto|prisma)$/.test(name) ||
      /schema/i.test(fp) ||
      tags.some(t => /schema|ddl/i.test(t))) {
    dataPipeline.schemaFiles.push(fp);
  }

  // Migration files
  if (/migrat/i.test(fp) || tags.some(t => /migration/i.test(t))) {
    dataPipeline.migrationFiles.push(fp);
  }

  // Data model files (hcs config files, ORM models)
  if (/\.hcs$/i.test(name) ||
      /model/i.test(fp) ||
      tags.some(t => /data-model|entity|model|orm/i.test(t))) {
    dataPipeline.dataModelFiles.push(fp);
  }

  // API handler files
  if (/dispatch|handler|api|endpoint|route/i.test(fp) ||
      tags.some(t => /api-handler|handler|endpoint|dispatch/i.test(t))) {
    dataPipeline.apiHandlerFiles.push(fp);
  }
}

// ── J. Documentation Coverage ───────────────────────────────────
const docCoverage = {
  groupsWithDocs: 0,
  totalGroups: Object.keys(directoryGroups).length,
  coverageRatio: 0,
  undocumentedGroups: []
};

// Build set of files referenced in documents edges
const documentedNodeIds = new Set();
for (const edge of allEdges) {
  if (edge.type === 'documents') {
    documentedNodeIds.add(edge.target);
  }
}

for (const [group, nodeIds] of Object.entries(directoryGroups)) {
  // Check if any node in this group is documented
  const hasDoc = nodeIds.some(nid => documentedNodeIds.has(nid));
  // Also check for README files in the group
  const hasReadme = nodeIds.some(nid => {
    const fn = fileNodeMap.get(nid);
    return fn && /^README/i.test(fn.name || '');
  });

  if (hasDoc || hasReadme) {
    docCoverage.groupsWithDocs++;
  } else {
    docCoverage.undocumentedGroups.push(group);
  }
}

docCoverage.coverageRatio = docCoverage.totalGroups > 0
  ? docCoverage.groupsWithDocs / docCoverage.totalGroups
  : 0;

// ── K. Dependency Direction ──────────────────────────────────────
const dependencyDirection = [];

// For each pair of groups with imports, determine dominant direction
const pairDirections = {}; // "groupA<->groupB" -> { AtoB: count, BtoA: count }
for (const entry of interGroupImports) {
  const { from, to, count } = entry;
  const pairKey = [from, to].sort().join('<->');
  if (!pairDirections[pairKey]) {
    pairDirections[pairKey] = {};
  }
  pairDirections[pairKey][`${from}->${to}`] = count;
}

for (const [pairKey, counts] of Object.entries(pairDirections)) {
  const [g1, g2] = pairKey.split('<->');
  const g1toG2 = counts[`${g1}->${g2}`] || 0;
  const g2toG1 = counts[`${g2}->${g1}`] || 0;

  if (g1toG2 > g2toG1) {
    dependencyDirection.push({ dependent: g1, dependsOn: g2 });
  } else if (g2toG1 > g1toG2) {
    dependencyDirection.push({ dependent: g2, dependsOn: g1 });
  }
  // If equal, skip (bidirectional)
}

// ── File Stats ──────────────────────────────────────────────────
const filesPerGroup = {};
for (const [group, nodeIds] of Object.entries(directoryGroups)) {
  filesPerGroup[group] = nodeIds.length;
}

const nodeTypeCounts = {};
for (const fn of fileNodes) {
  nodeTypeCounts[fn.type] = (nodeTypeCounts[fn.type] || 0) + 1;
}

// ── Assemble Output ─────────────────────────────────────────────
const output = {
  scriptCompleted: true,
  directoryGroups,
  nodeTypeGroups,
  crossCategoryEdges,
  interGroupImports,
  intraGroupDensity,
  patternMatches,
  deploymentTopology,
  dataPipeline,
  docCoverage,
  dependencyDirection,
  fileStats: {
    totalFileNodes: fileNodes.length,
    filesPerGroup,
    nodeTypeCounts
  },
  fileFanIn,
  fileFanOut
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
console.error(`Wrote results to ${outputPath}`);
console.error('Script completed successfully.');
process.exit(0);
