#!/usr/bin/env node
/**
 * Phase 2: Layer Assignment
 * Uses structural analysis results to assign every file node to exactly one architectural layer.
 */

const fs = require('fs');

const results = JSON.parse(fs.readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-arch-results.json', 'utf-8'));
const input = JSON.parse(fs.readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-arch-input.json', 'utf-8'));

const { directoryGroups } = results;

// ── Layer Definitions ────────────────────────────────────────────
// Each layer defines which directory groups to include

const layerDefs = [
  {
    id: 'layer:core',
    name: '核心框架层',
    description: 'HDF驱动框架核心基础设施，包含驱动宿主管理、设备管理器、驱动加载器、服务管理、公共头文件定义及共享工具函数，是整个驱动子系统的运行基础。',
    groups: ['framework/core', 'framework/include', 'framework/utils']
  },
  {
    id: 'layer:model',
    name: '设备模型层',
    description: '各类硬件设备的驱动模型实现，涵盖音频（Audio）、摄像头（Camera）、显示（Display）、输入（Input）、杂项（Misc/传感器/Sensor）、网络（Network/WiFi/Bluetooth）、存储（Storage）及USB等设备域的总线抽象与驱动框架。',
    groups: ['framework/model']
  },
  {
    id: 'layer:platform',
    name: '平台支撑层',
    description: '操作系统抽象层（OSAL）与平台外设驱动（GPIO、I2C、SPI、UART、RTC、Watchdog等），为设备模型层提供统一的底层平台接口，隔离不同操作系统的差异。',
    groups: ['framework/support', 'adapter/platform']
  },
  {
    id: 'layer:adapter-kernel',
    name: '内核适配层',
    description: 'HDF内核态适配实现，包含Linux内核与LiteOS内核的驱动框架适配代码、Makefile构建文件及平台相关配置，将HDF核心框架桥接到具体操作系统内核。',
    groups: ['adapter/khdf']
  },
  {
    id: 'layer:adapter-user',
    name: '用户态适配层',
    description: 'HDF用户态适配实现（uhdf与uhdf2），提供用户空间驱动框架的适配层，包含用户态驱动宿主、服务代理及设备通信机制，实现用户态与内核态驱动的统一管理。',
    groups: ['adapter/uhdf', 'adapter/uhdf2']
  },
  {
    id: 'layer:tools',
    name: '开发者工具层',
    description: 'HDF配套开发工具集，包含HCS配置编译器（hc-gen，将HCS配置源文件编译为二进制字节码及C/头文件）、HDI接口生成工具（hdi-gen）及驱动调试工具（hdf_dbg），支撑驱动的配置管理与接口代码生成。',
    groups: ['framework/tools']
  },
  {
    id: 'layer:api',
    name: '内部API层',
    description: 'HDF内部API接口定义头文件，为驱动开发者提供统一的编程接口规范，包含驱动基础类型定义、设备操作接口声明及服务调用契约。',
    groups: ['interfaces/inner_api']
  },
  {
    id: 'layer:verification',
    name: '验证与示例层',
    description: '单元测试用例与示例驱动代码，覆盖核心框架、设备模型及适配层的功能验证；示例代码展示典型驱动的开发模式，供开发者参考学习。',
    groups: ['framework/test', 'framework/sample']
  },
  {
    id: 'layer:infrastructure',
    name: '项目基础设施层',
    description: '项目级配置、构建系统入口、文档、许可证及社区治理文件，包括bundle.json打包描述、OAT合规声明、GN构建入口、README文档及ISSUE/PR模板等。',
    groups: ['(root)', '.claude', '.gitee', '.gitcode', '.understand-anything', 'framework/(config-root)', 'adapter/(config-root)']
  }
];

// ── Assemble nodeIds for each layer ──────────────────────────────
const layers = [];
const assignedNodeIds = new Set();

for (const def of layerDefs) {
  const nodeIds = [];
  for (const group of def.groups) {
    if (directoryGroups[group]) {
      for (const nid of directoryGroups[group]) {
        nodeIds.push(nid);
        if (assignedNodeIds.has(nid)) {
          console.error(`WARNING: Duplicate assignment for ${nid}`);
        }
        assignedNodeIds.add(nid);
      }
    } else {
      console.error(`WARNING: Group "${group}" not found in directoryGroups`);
    }
  }

  if (nodeIds.length === 0) {
    console.error(`ERROR: Layer "${def.id}" has no files!`);
  }

  layers.push({
    id: def.id,
    name: def.name,
    description: def.description,
    nodeIds
  });
}

// ── Verify coverage ──────────────────────────────────────────────
const allInputIds = new Set(input.fileNodes.map(n => n.id));
const unassigned = [];
for (const nid of allInputIds) {
  if (!assignedNodeIds.has(nid)) {
    unassigned.push(nid);
  }
}

if (unassigned.length > 0) {
  console.error(`ERROR: ${unassigned.length} nodes unassigned! First 10:`);
  for (const nid of unassigned.slice(0, 10)) {
    console.error(`  ${nid}`);
  }
  process.exit(1);
}

// Check for extra assignments
const extraIds = [];
for (const nid of assignedNodeIds) {
  if (!allInputIds.has(nid)) {
    extraIds.push(nid);
  }
}
if (extraIds.length > 0) {
  console.error(`ERROR: ${extraIds.length} extra node IDs assigned (not in input)!`);
  for (const nid of extraIds.slice(0, 5)) {
    console.error(`  ${nid}`);
  }
}

// Summary
console.error(`\nLayer assignments:`);
let total = 0;
for (const layer of layers) {
  console.error(`  ${layer.id} (${layer.name}): ${layer.nodeIds.length} files`);
  total += layer.nodeIds.length;
}
console.error(`  TOTAL: ${total} / ${allInputIds.size} (input had ${allInputIds.size})`);

if (total !== allInputIds.size) {
  console.error(`ERROR: Total assigned (${total}) != input total (${allInputIds.size})`);
  process.exit(1);
}

// ── Write output ─────────────────────────────────────────────────
const outputPath = process.argv[2] || 'D:/driver/drivers_hdf_core-master/.understand-anything/intermediate/layers.json';
fs.writeFileSync(outputPath, JSON.stringify(layers, null, 2), 'utf-8');
console.error(`\nWrote layers to ${outputPath}`);
process.exit(0);
