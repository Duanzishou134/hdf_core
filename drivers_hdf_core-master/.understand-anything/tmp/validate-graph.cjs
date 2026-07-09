const fs = require('fs');
const g = JSON.parse(fs.readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/knowledge-graph.json', 'utf8'));

const nodeById = {}; g.nodes.forEach(n => nodeById[n.id] = n);
const nodesByPath = {};
g.nodes.forEach(n => {
  if (n.filePath) { nodesByPath[n.filePath] = nodesByPath[n.filePath] || []; nodesByPath[n.filePath].push(n); }
});
const layerByNodeId = {};
g.layers.forEach(l => (l.nodeIds||[]).forEach(nid => layerByNodeId[nid] = l.id));

const fileTypes = new Set(['file','config','document','service','pipeline','table','schema','resource','endpoint']);
const fileNodes = g.nodes.filter(n => fileTypes.has(n.type));

let pass=0, fail=0, warn=0;
const failures = [], warnings = [];

function checkFile(fp, desc, source) {
  const found = (nodesByPath[fp] || []).filter(n => n.type==='file').length > 0;
  if (!found) failures.push({desc, fp, source});
  return found;
}

function checkDir(prefix, desc, source) {
  const found = fileNodes.filter(n => (n.filePath||'').startsWith(prefix));
  if (found.length === 0) failures.push({desc, path: prefix, source});
  return found.length > 0;
}

// CHECK 1: module-map.md
console.log('=== CHECK 1: module-map.md 目录归属 ===');
[
  ['framework/core/', '核心框架'],
  ['framework/support/platform/', '平台设备中间层'],
  ['framework/model/audio/', 'Audio驱动模型'],
  ['framework/model/display/', 'Display驱动模型'],
  ['framework/model/input/', 'Input驱动模型'],
  ['framework/model/sensor/', 'Sensor驱动模型'],
  ['framework/model/network/', 'WLAN驱动模型'],
  ['framework/model/usb/', 'USB驱动模型'],
  ['framework/model/storage/', 'Storage驱动模型'],
  ['framework/model/camera/', 'Camera驱动模型'],
  ['framework/model/misc/', 'Misc驱动模型'],
  ['framework/tools/hc-gen/', 'HCS编译器'],
  ['framework/tools/hdi-gen/', 'HDI代码生成器'],
  ['adapter/uhdf2/', '用户态适配'],
  ['adapter/khdf/linux/', 'Linux内核适配'],
  ['adapter/khdf/liteos/', 'LiteOS-A适配'],
  ['adapter/khdf/liteos_m/', 'LiteOS-M适配'],
  ['adapter/khdf/uniproton/', 'UniProton适配'],
  ['adapter/khdf/hongmeng/', 'HongMeng适配'],
  ['interfaces/inner_api/', '内部稳定API'],
].forEach(([prefix, desc]) => {
  if (checkDir(prefix, desc, 'module-map.md')) pass++; else fail++;
});
console.log('  CHECK 1: ' + pass + 'P ' + fail + 'F');

// CHECK 2: core-architecture.md key files
console.log('=== CHECK 2: core-architecture.md 关键实现文件 ===');
[
  'framework/core/manager/src/devmgr_service.c',
  'framework/core/host/src/devhost_service.c',
  'framework/core/manager/src/devsvc_manager.c',
  'framework/core/host/src/hdf_service_observer.c',
  'framework/core/host/src/hdf_driver_loader.c',
  'framework/core/host/src/hdf_device_token.c',
  'framework/core/host/src/hdf_power_manager.c',
  'framework/core/host/src/power_state_token.c',
  'framework/core/common/src/hdf_attribute.c',
  'adapter/uhdf2/manager/device_manager.c',
  'adapter/uhdf2/manager/src/devhost_service_proxy.c',
].forEach(fp => { if (checkFile(fp, fp, 'core-architecture.md')) pass++; else fail++; });
console.log('  CHECK 2: ' + pass + 'P ' + fail + 'F');

// CHECK 3: platform-driver-framework.md
console.log('=== CHECK 3: platform-driver-framework.md 三层结构 ===');
['gpio', 'i2c', 'spi', 'uart', 'pwm', 'adc', 'dac', 'rtc', 'watchdog', 'regulator'].forEach(dev => {
  const prefix = 'framework/support/platform/src/' + dev + '/';
  const found = fileNodes.filter(n => (n.filePath||'').startsWith(prefix));
  if (found.length >= 2) pass++;
  else if (found.length === 1) { warnings.push({desc: dev + ' only 1 file under platform/src/', path: prefix}); warn++; }
  else { failures.push({desc: dev + ' missing from graph', path: prefix, source: 'platform-driver-framework.md'}); fail++; }
});
console.log('  CHECK 3: ' + pass + 'P ' + fail + 'F ' + warn + 'W');

// CHECK 4: driver-models.md key files
console.log('=== CHECK 4: driver-models.md 模型关键文件 ===');
[
  'framework/model/audio/core/src/audio_core.c',
  'framework/model/display/driver/hdf_disp.c',
  'framework/model/input/driver/event_hub.c',
  'framework/model/input/driver/hdf_touch.c',
  'framework/model/sensor/driver/common/src/sensor_device_manager.c',
  'framework/model/network/wifi/core/module/wifi_module.c',
  'framework/model/usb/src/usb_ddk_pnp_loader.c',
  'framework/model/storage/src/mmc/mmc_core.c',
  'framework/model/storage/src/mtd/mtd_core.c',
].forEach(fp => { if (checkFile(fp, fp, 'driver-models.md')) pass++; else fail++; });
console.log('  CHECK 4: ' + pass + 'P ' + fail + 'F');

// CHECK 5: hcs-config-and-tools.md
console.log('=== CHECK 5: hcs-config-and-tools.md hc-gen编译器 ===');
[
  'framework/tools/hc-gen/src/lexer.cpp',
  'framework/tools/hc-gen/src/parser.cpp',
  'framework/tools/hc-gen/src/ast.cpp',
  'framework/tools/hc-gen/src/bytecode_gen.cpp',
  'framework/tools/hc-gen/src/macro_gen.cpp',
  'framework/tools/hc-gen/src/text_gen.cpp',
  'framework/tools/hc-gen/src/decompile_gen.cpp',
  'framework/utils/src/hcs_parser/device_resource_if.c',
  'interfaces/inner_api/utils/device_resource_if.h',
].forEach(fp => { if (checkFile(fp, fp, 'hcs-config-and-tools.md')) pass++; else fail++; });
console.log('  CHECK 5: ' + pass + 'P ' + fail + 'F');

// CHECK 6: hdi-ipc-and-sbuf.md
console.log('=== CHECK 6: hdi-ipc-and-sbuf.md 通信层 ===');
[
  'interfaces/inner_api/hdi/hdi_base.h',
  'interfaces/inner_api/hdi/devmgr_hdi.h',
  'interfaces/inner_api/ipc/hdf_remote_service.h',
  'interfaces/inner_api/utils/hdf_sbuf.h',
  'framework/utils/src/hdf_sbuf.c',
  'adapter/uhdf2/ipc/src/hdf_remote_adapter.cpp',
  'adapter/uhdf2/ipc/src/hdf_sbuf_impl_hipc.cpp',
].forEach(fp => { if (checkFile(fp, fp, 'hdi-ipc-and-sbuf.md')) pass++; else fail++; });
console.log('  CHECK 6: ' + pass + 'P ' + fail + 'F');

// CHECK 7: osal-and-kernel-adaptation.md
console.log('=== CHECK 7: osal-and-kernel-adaptation.md OSAL覆盖 ===');
[
  ['Linux', 'adapter/khdf/linux/osal/'],
  ['LiteOS-A', 'adapter/khdf/liteos/osal/'],
  ['LiteOS-M', 'adapter/khdf/liteos_m/osal/'],
  ['UniProton', 'adapter/khdf/uniproton/osal/'],
  ['HongMeng', 'adapter/khdf/hongmeng/osal/'],
].forEach(([name, prefix]) => {
  if (checkDir(prefix, name + ' OSAL', 'osal-and-kernel-adaptation.md')) pass++; else fail++;
});
console.log('  CHECK 7: ' + pass + 'P ' + fail + 'F');

// CHECK 8: Layer inter-connectivity
console.log('=== CHECK 8: 层间边密度 ===');
const layerEdges = {};
g.edges.forEach(e => {
  const sl = layerByNodeId[e.source], tl = layerByNodeId[e.target];
  if (sl && tl && sl !== tl) {
    const k = sl + '→' + tl;
    layerEdges[k] = (layerEdges[k]||0) + 1;
  }
});
Object.entries(layerEdges).sort((a,b) => b[1]-a[1]).slice(0,15).forEach(([k,v]) => console.log('  ' + k + ': ' + v));

// CHECK 9: 文件完整性（文件总数 vs scan结果）
console.log('=== CHECK 9: 文件覆盖完整性 ===');
const scanFiles = JSON.parse(fs.readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/intermediate/scan-result.json','utf8')).files;
const scanPaths = new Set(scanFiles.map(f => f.path));
const graphPaths = new Set(fileNodes.map(n => n.filePath).filter(Boolean));
const missingInGraph = [...scanPaths].filter(p => !graphPaths.has(p));
const extraInGraph = [...graphPaths].filter(p => !scanPaths.has(p));
console.log('  扫描文件数: ' + scanPaths.size);
console.log('  图谱文件节点数: ' + graphPaths.size);
console.log('  图谱缺失文件: ' + missingInGraph.length);
console.log('  图谱多余文件: ' + extraInGraph.length);
if (missingInGraph.length > 0) console.log('  缺失示例: ' + missingInGraph.slice(0, 5).join(', '));
if (extraInGraph.length > 0) console.log('  多余示例: ' + extraInGraph.slice(0, 5).join(', '));

// SUMMARY
console.log('');
console.log('========================================');
console.log('总 结');
console.log('========================================');
console.log('通过: ' + pass + '  失败: ' + fail + '  警告: ' + warn);
if (failures.length > 0) {
  console.log('');
  console.log('--- 失败项 (' + failures.length + ') ---');
  failures.forEach(f => console.log('  ❌ [' + (f.source||'') + '] ' + f.desc + ' — ' + (f.fp || f.path)));
}
if (warnings.length > 0) {
  console.log('');
  console.log('--- 警告项 (' + warnings.length + ') ---');
  warnings.forEach(w => console.log('  ⚠️ ' + w.desc + ' — ' + w.path));
}
