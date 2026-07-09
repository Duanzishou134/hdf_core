// Process extraction results into knowledge graph nodes and edges
import { readFileSync, writeFileSync } from 'fs';

const extractFile = process.argv[2];
const batchIndex = parseInt(process.argv[3]);
const inputData = JSON.parse(readFileSync(process.argv[4], 'utf8'));
const batchImportData = inputData.batchImportData || {};

const data = JSON.parse(readFileSync(extractFile, 'utf8'));

const nodes = [];
const edges = [];

// Collect all files we need to create nodes for
const allFilePaths = new Set();
for (const r of data.results) {
  allFilePaths.add(r.path);
}

function makeFileNode(path, result) {
  const lang = result.language;
  const cat = result.fileCategory;
  const totalLines = result.totalLines;
  const nonEmptyLines = result.nonEmptyLines;
  const m = result.metrics || {};
  const fns = result.functions || [];
  const classes = result.classes || [];
  const exports = result.exports || [];

  // Determine node type based on fileCategory
  let nodeType = 'file';
  if (cat === 'config') nodeType = 'config';
  else if (cat === 'docs') nodeType = 'document';
  else if (cat === 'infra') nodeType = 'service';
  else if (cat === 'data') nodeType = 'schema';
  else nodeType = 'file';

  // Override for specific patterns
  const baseName = path.split('/').pop();
  if (path.includes('BUILD.gn') || path.endsWith('.gni')) nodeType = 'config';
  if (path.endsWith('CMakeLists.txt')) nodeType = 'config';
  if (path.endsWith('Makefile')) nodeType = 'infra';

  let complexity = 'simple';
  if (nonEmptyLines > 200) complexity = 'complex';
  else if (nonEmptyLines > 50) complexity = 'moderate';

  // Determine summary and tags
  let summary = '';
  let tags = [];

  const isTest = path.includes('/test/') || baseName.includes('_test.') || baseName.includes('_test.h');
  const isHeader = path.endsWith('.h') && lang === 'c';
  const isEntry = baseName.includes('_entry_test');
  const isVirtual = path.includes('/virtual/');
  const isMini = path.includes('/mini/');

  if (isTest && isEntry) {
    const deviceName = baseName.replace('hdf_', '').replace('_entry_test.c', '').replace('_entry_test.h', '');
    if (isHeader) {
      summary = `${deviceName.toUpperCase()}设备驱动测试入口头文件，定义测试入口函数签名及所需的类型声明。`;
      tags = ['test', 'header', '驱动程序', '单元测试', '平台驱动'];
    } else {
      summary = `${deviceName.toUpperCase()}设备驱动测试入口实现，调用相应测试执行函数进行驱动功能验证。`;
      tags = ['test', '入口点', '驱动程序', '单元测试', '平台驱动'];
    }
  } else if (isTest && isHeader) {
    if (path.includes('/usb/')) {
      summary = 'USB驱动测试头文件，定义USB测试相关的数据结构、函数声明和测试用例配置。';
      tags = ['test', 'header', 'usb驱动', '单元测试', '类型定义'];
    } else if (path.includes('/platform/')) {
      const area = path.includes('/common/') ? '通用平台' : '平台';
      summary = `${area}驱动测试头文件，声明测试函数和测试数据结构。`;
      tags = ['test', 'header', '平台驱动', '单元测试', '驱动程序'];
    } else if (path.includes('/pm/')) {
      summary = '电源管理驱动测试头文件，定义PM测试函数声明和测试用例支持结构。';
      tags = ['test', 'header', '电源管理', '单元测试'];
    } else if (path.includes('/sensor/')) {
      summary = '传感器驱动测试头文件，声明传感器测试接口和测试数据定义。';
      tags = ['test', 'header', '传感器', '单元测试'];
    } else if (path.includes('/wifi/')) {
      summary = 'WiFi驱动测试头文件，定义WiFi测试函数声明和测试配置。';
      tags = ['test', 'header', 'wifi驱动', '单元测试'];
    } else {
      summary = '驱动测试头文件，声明测试相关函数签名和数据结构。';
      tags = ['test', 'header', '单元测试', '驱动程序'];
    }
  } else if (isTest && isVirtual) {
    if (isMini) {
      const dev = baseName.replace('_mini_virtual.c', '');
      summary = `${dev.toUpperCase()}驱动小型虚拟实现，提供简化的驱动接口模拟以支持测试场景。`;
      tags = ['test', '虚拟驱动', '模拟', '单元测试', dev + '驱动'];
    } else {
      const dev = baseName.replace('_virtual.c', '').replace('_linux_', '_');
      summary = `${dev.toUpperCase()}虚拟驱动实现，模拟硬件设备行为用于驱动框架测试验证。`;
      tags = ['test', '虚拟驱动', '模拟', '单元测试', '平台驱动'];
    }
  } else if (isTest && path.includes('tools/hc-gen/test')) {
    if (path.endsWith('/case.hcs')) {
      const dirName = path.split('/').slice(-2, -1)[0] || '';
      summary = `HCS编译器测试用例输入：${dirName}测试场景的HCS配置源文件。`;
      tags = ['test', 'hcs编译器', '测试用例', '配置源'];
    } else if (path.includes('golden_binary_compile_result.txt')) {
      summary = 'HCS编译器Golden参考输出：二进制编译模式的预期编译结果状态。';
      tags = ['test', 'hcs编译器', 'golden文件', '编译验证'];
    } else if (path.includes('golden_text_compile_result.txt')) {
      summary = 'HCS编译器Golden参考输出：文本编译模式的预期编译结果状态。';
      tags = ['test', 'hcs编译器', 'golden文件', '编译验证'];
    } else if (path.endsWith('.gen')) {
      summary = 'HCS编译器Golden参考输出：自动生成代码，用于验证编译器代码生成的正确性。';
      tags = ['test', 'hcs编译器', 'golden文件', '代码生成'];
    } else if (path.endsWith('.hcs') && path.includes('golden')) {
      summary = 'HCS编译器Golden参考输出：反编译HCS文件的预期结果。';
      tags = ['test', 'hcs编译器', 'golden文件', '反编译'];
    } else if (path.endsWith('.hcb')) {
      summary = 'HCS编译器Golden参考输出：二进制编译产物的预期结果文件。';
      tags = ['test', 'hcs编译器', 'golden文件', '二进制'];
    } else {
      summary = 'HCS编译器测试参考文件。';
      tags = ['test', 'hcs编译器', '测试'];
    }
  } else if (isTest) {
    if (path.includes('/usb/')) {
      if (baseName.includes('raw_io')) {
        summary = 'USB Raw I/O测试实现，包含USB原始设备SDK接口的完整测试用例集，覆盖初始化、设备管理、配置和传输操作。';
        tags = ['test', 'usb驱动', 'io测试', '单元测试'];
      } else if (baseName.includes('raw_test')) {
        summary = 'USB Raw API测试实现，验证USB原始设备操作的各类SDK接口。';
        tags = ['test', 'usb驱动', 'raw-api', '单元测试'];
      } else if (baseName.includes('usb_test')) {
        summary = 'USB设备驱动测试主实现，包含USB设备管理接口的全面测试。';
        tags = ['test', 'usb驱动', '设备管理', '单元测试'];
      } else {
        summary = 'USB驱动单元测试入口，调度各USB测试用例执行。';
        tags = ['test', '入口点', 'usb驱动', '单元测试'];
      }
    } else if (path.includes('/platform/common/')) {
      const dev = baseName.replace('_test.c', '');
      summary = `${dev.toUpperCase()}平台驱动测试实现，验证${dev}设备驱动的功能正确性和接口行为。`;
      tags = ['test', '平台驱动', dev + '驱动', '单元测试'];
    } else if (path.includes('/platform/config/')) {
      summary = 'CAN测试配置实现，为CAN驱动测试提供所需的配置数据。';
      tags = ['test', '配置', 'can驱动', '单元测试'];
    } else if (path.includes('/pm/')) {
      summary = '电源管理驱动测试实现，验证HDF PM驱动框架的挂起、恢复和电源状态管理功能。';
      tags = ['test', '电源管理', '驱动程序', '单元测试'];
    } else if (path.includes('/sensor/')) {
      summary = '传感器驱动测试实现，验证HDF传感器框架的数据采集和上报功能。';
      tags = ['test', '传感器', '驱动程序', '单元测试'];
    } else if (path.includes('/uevent/')) {
      summary = '设备管理uevent测试实现，验证设备热插拔事件的注册、上报和处理机制。';
      tags = ['test', 'uevent', '设备管理', '单元测试'];
    } else if (path.includes('/hcs_parser/')) {
      summary = 'HCS宏测试用例集，验证HCS配置解析器对各种宏定义的处理能力。';
      tags = ['test', 'hcs', '配置解析', '单元测试', '宏处理'];
    } else if (path.includes('/wifi/')) {
      summary = 'WiFi驱动测试实现，验证WiFi模块驱动的初始化和网络接口功能。';
      tags = ['test', 'wifi驱动', '网络', '单元测试'];
    } else {
      summary = '驱动单元测试实现，验证驱动框架功能的正确性。';
      tags = ['test', '单元测试', '驱动程序'];
    }
  } else if (path.includes('tools/hc-gen')) {
    if (baseName === 'BUILD.gn') {
      summary = 'HC-Gen HCS编译器构建配置，定义编译目标和依赖关系。';
      tags = ['构建系统', '配置', 'hcs编译器', 'gn'];
    } else if (baseName === 'CMakeLists.txt') {
      summary = 'HC-Gen CMake构建配置，支持跨平台C++编译。';
      tags = ['构建系统', '配置', 'hcs编译器', 'cmake'];
    } else if (baseName.endsWith('.gni')) {
      summary = 'HC-Gen GN导入模板文件，提供HCS编译相关的GN变量和模板定义。';
      tags = ['构建系统', '模板', 'hcs编译器', 'gn'];
    } else if (baseName.endsWith('.py')) {
      summary = 'HCS构建信息Python脚本，处理HCS文件的编译信息生成和版本管理。';
      tags = ['构建系统', '脚本', 'hcs编译器', 'python'];
    } else if (baseName === 'Makefile') {
      summary = 'HC-Gen项目Makefile构建文件，定义编译规则和多目标构建。';
      tags = ['构建系统', 'infrastructure', 'hcs编译器'];
    } else if (baseName === 'generator.h') {
      summary = 'HC-Gen代码生成器头文件，定义HCS编译器后端代码生成接口。';
      tags = ['代码生成', 'header', 'hcs编译器', '编译器'];
    } else if (baseName === 'token.cpp') {
      summary = 'HC-Gen词法分析Token实现，定义HCS源码的词法单元数据结构。';
      tags = ['词法分析', '编译器', 'hcs编译器', 'cpp'];
    } else if (baseName === 'token.h') {
      summary = 'HC-Gen Token头文件，声明词法分析的Token类型和接口。';
      tags = ['词法分析', 'header', 'hcs编译器'];
    } else if (baseName.endsWith('.hcs') || baseName.endsWith('.gen') || baseName.endsWith('.hcb')) {
      if (path.includes('/case.hcs')) {
        summary = `HCS编译器测试用例输入：${baseName.replace('.hcs', '')}场景的HCS配置源文件。`;
        tags = ['test', 'hcs', '测试用例', '配置源'];
      } else if (path.includes('/golden.')) {
        const ext = baseName.split('.').pop();
        summary = `HCS编译器Golden参考输出：${ext}格式的预期编译结果文件。`;
        tags = ['test', 'hcs', 'golden文件', '测试参考'];
      } else {
        summary = 'HCS编译器测试结果参考文件。';
        tags = ['test', 'hcs', '测试参考'];
      }
    } else {
      summary = 'HC-Gen HCS编译器工具文件，用于HCS配置文件的编译和代码生成。';
      tags = ['hcs编译器', '工具', '配置'];
    }
  } else if (isHeader && (path.includes('/usb/host/include/'))) {
    summary = 'USB主机驱动测试头文件，定义USB测试场景的数据结构、接口声明和常量。';
    tags = ['test', 'header', 'usb驱动', '类型定义'];
  } else {
    // Generic fallback
    if (isHeader) {
      summary = `C语言头文件，${path.includes('include') ? '声明公开接口和类型定义' : '声明内部类型和函数原型'}。`;
      tags = ['header', 'c', '类型定义'];
    } else {
      summary = `${lang.toUpperCase()}源代码文件，实现驱动测试功能。`;
      tags = ['c', '驱动程序', '单元测试'];
    }
  }

  // Base name for node name
  const name = baseName;

  return {
    id: `${nodeType}:${path}`,
    type: nodeType,
    name,
    filePath: path,
    summary,
    tags: [...new Set(tags)].slice(0, 5),
    complexity,
    ...(lang === 'c' && isTest ? { languageNotes: 'OpenHarmony HDF驱动测试代码，遵循HDF驱动框架测试规范，使用HDF_LOG系列宏进行日志输出。' } : {}),
  };
}

// Process each file
for (const result of data.results) {
  // Create file node
  const fileNode = makeFileNode(result.path, result);
  nodes.push(fileNode);

  // Create function nodes (significance filter: exported or 10+ lines)
  const fns = result.functions || [];
  for (const fn of fns) {
    const fnLines = fn.endLine - fn.startLine + 1;
    const isExported = (result.exports || []).some(e => e.name === fn.name);
    if (fnLines >= 10 || isExported) {
      const fnNode = {
        id: `function:${result.path}:${fn.name}`,
        type: 'function',
        name: fn.name,
        filePath: result.path,
        lineRange: [fn.startLine, fn.endLine],
        summary: generateFunctionSummary(fn.name, result.path, fnLines),
        tags: generateFunctionTags(fn.name, result.path),
        complexity: fnLines > 50 ? 'complex' : (fnLines > 20 ? 'moderate' : 'simple'),
      };
      nodes.push(fnNode);

      // contains edge
      edges.push({
        source: fileNode.id,
        target: fnNode.id,
        type: 'contains',
        direction: 'forward',
        weight: 1.0,
      });

      // exports edge if exported
      if (isExported) {
        edges.push({
          source: fileNode.id,
          target: fnNode.id,
          type: 'exports',
          direction: 'forward',
          weight: 0.8,
        });
      }
    }
  }

  // Create class nodes (significance filter: 2+ methods or 20+ lines)
  const classes = result.classes || [];
  for (const cls of classes) {
    const clsLines = cls.endLine - cls.startLine + 1;
    const methodCount = (cls.methods || []).length;
    const propCount = (cls.properties || []).length;
    if (methodCount >= 2 || clsLines >= 20 || propCount >= 3) {
      const clsNode = {
        id: `class:${result.path}:${cls.name}`,
        type: 'class',
        name: cls.name,
        filePath: result.path,
        lineRange: [cls.startLine, cls.endLine],
        summary: `${cls.name}结构体/类定义，${propCount > 0 ? `包含${propCount}个属性字段` : ''}${methodCount > 0 ? `和${methodCount}个方法` : ''}，用于${result.path.includes('virtual') ? '驱动虚拟实现的设备状态管理' : '驱动测试的数据组织'}。`,
        tags: ['数据结构', '类型定义', result.path.includes('virtual') ? '虚拟驱动' : '测试'],
        complexity: 'simple',
      };
      nodes.push(clsNode);

      edges.push({
        source: fileNode.id,
        target: clsNode.id,
        type: 'contains',
        direction: 'forward',
        weight: 1.0,
      });
    }
  }

  // Import edges (1:1 emission from batchImportData)
  const imports = batchImportData[result.path] || [];
  for (const imp of imports) {
    edges.push({
      source: fileNode.id,
      target: `file:${imp}`,
      type: 'imports',
      direction: 'forward',
      weight: 0.7,
    });
  }
}

function generateFunctionSummary(fnName, filePath, lineCount) {
  if (fnName.startsWith('Check') || fnName.startsWith('Test')) {
    return `测试用例函数，验证${fnName.replace(/^Check|Test/g, '').replace(/\d+$/, '')}相关接口在${lineCount > 30 ? '多' : ''}种场景下的行为正确性。`;
  }
  if (fnName.includes('TestEntry') || fnName.includes('UnitTestEntry') || fnName.includes('TestEntry')) {
    return `HDF驱动单元测试入口函数，负责初始化测试环境并调度对应的测试用例集执行。`;
  }
  if (fnName.startsWith('Virtual') && fnName.includes('Init')) {
    return `虚拟设备初始化函数，解析设备资源配置并注册虚拟设备到HDF驱动框架。`;
  }
  if (fnName.startsWith('Virtual') && fnName.includes('Release')) {
    return `虚拟设备释放函数，从HDF框架中注销设备并释放分配的资源。`;
  }
  if (fnName.startsWith('Virtual') && fnName.includes('ReadDrs')) {
    return `读取并解析设备资源配置节点，提取设备驱动所需的配置参数。`;
  }
  if (fnName.startsWith('Virtual') && fnName.includes('ParseAndInit')) {
    return `解析设备资源配置并初始化单个虚拟设备实例，包括资源分配和框架注册。`;
  }
  if (fnName.startsWith('Virtual') && fnName.includes('RemoveByNode')) {
    return `根据配置节点移除对应的虚拟设备实例，执行资源清理和框架注销操作。`;
  }
  if (fnName.includes('Callback') || fnName.includes('Handle')) {
    return `回调/事件处理函数，处理${lineCount > 20 ? '异步' : ''}IO操作完成或中断事件的响应逻辑。`;
  }
  if (fnName.startsWith('Usb') || fnName.startsWith('Acm')) {
    return `USB设备操作函数，实现USB ${fnName.includes('Raw') ? '原始' : ''}设备的管理和通信功能。`;
  }
  return `驱动接口实现函数，${lineCount > 30 ? '包含复杂的' : ''}业务逻辑处理。`;
}

function generateFunctionTags(fnName, filePath) {
  const tags = [];
  if (filePath.includes('/test/')) tags.push('测试');
  if (fnName.includes('Test') || fnName.includes('Check')) tags.push('测试用例');
  if (fnName.includes('Init')) tags.push('初始化');
  if (fnName.includes('Release') || fnName.includes('Remove') || fnName.includes('Exit')) tags.push('资源管理');
  if (fnName.includes('Callback') || fnName.includes('Handle')) tags.push('回调');
  if (fnName.includes('Read') || fnName.includes('Write')) tags.push('io操作');
  if (fnName.includes('Parse') || fnName.includes('ReadDrs')) tags.push('配置解析');
  if (fnName.includes('Virtual')) tags.push('虚拟设备');
  if (fnName.includes('Entry')) tags.push('入口点');
  if (filePath.includes('/usb/')) tags.push('usb');
  if (tags.length === 0) tags.push('工具函数');
  return [...new Set(tags)].slice(0, 5);
}

// Write output
const output = { nodes, edges };

// Check if split needed
const nodeCount = nodes.length;
const edgeCount = edges.length;

if (nodeCount <= 60 && edgeCount <= 120) {
  writeFileSync(
    `D:/driver/drivers_hdf_core-master/.understand-anything/intermediate/batch-${batchIndex}.json`,
    JSON.stringify(output, null, 2)
  );
  console.log(`Written batch-${batchIndex}.json: ${nodeCount} nodes, ${edgeCount} edges`);
} else {
  // Split needed - sort by path and chunk
  const parts = Math.ceil(Math.max(nodeCount / 60, edgeCount / 120));
  // Group nodes by filePath
  const fileGroups = {};
  for (const n of nodes) {
    const fp = n.filePath || '';
    if (!fileGroups[fp]) fileGroups[fp] = [];
    fileGroups[fp].push(n);
  }
  const sortedFiles = Object.keys(fileGroups).sort();
  const chunkSize = Math.ceil(sortedFiles.length / parts);

  for (let k = 0; k < parts; k++) {
    const chunkFiles = new Set(sortedFiles.slice(k * chunkSize, (k + 1) * chunkSize));
    const partNodes = nodes.filter(n => chunkFiles.has(n.filePath || ''));
    const partNodeIds = new Set(partNodes.map(n => n.id));
    const partEdges = edges.filter(e => partNodeIds.has(e.source));

    writeFileSync(
      `D:/driver/drivers_hdf_core-master/.understand-anything/intermediate/batch-${batchIndex}-part-${k + 1}.json`,
      JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2)
    );
    console.log(`Written batch-${batchIndex}-part-${k + 1}.json: ${partNodes.length} nodes, ${partEdges.length} edges`);
  }
}
