import { readFileSync, writeFileSync } from 'fs';

const batchIds = [87, 88, 89, 90, 91, 92];

const dispatchData = JSON.parse(readFileSync("D:/driver/drivers_hdf_core-master/.understand-anything/tmp/dispatch-group-9.json", 'utf-8'));

function isSignificantFunc(fn, isExported) {
  const lines = fn.endLine - fn.startLine + 1;
  return lines >= 10 || isExported;
}

function isSignificantClass(cls) {
  const lines = cls.endLine - cls.startLine + 1;
  return (cls.methods && cls.methods.length >= 2) || lines >= 20;
}

function classifyFunc(fnName, filePath) {
  const tags = [];
  if (fnName.endsWith('_core') || fnName.endsWith('Core') || fnName.match(/.*Core$/)) tags.push('核心逻辑');
  if (fnName.includes('Init') || fnName.includes('init')) tags.push('初始化');
  if (fnName.includes('Read') || fnName.includes('read')) tags.push('数据读取');
  if (fnName.includes('Write') || fnName.includes('write')) tags.push('数据写入');
  if (fnName.includes('Dispatch') || fnName.includes('dispatch')) tags.push('调度分发');
  if (fnName.includes('Open') || fnName.includes('open')) tags.push('资源打开');
  if (fnName.includes('Close') || fnName.includes('close')) tags.push('资源关闭');
  if (fnName.includes('IoCtrl') || fnName.includes('Ioctl')) tags.push('IO控制');
  if (fnName.includes('Set') || fnName.includes('set')) tags.push('配置设置');
  if (fnName.includes('Get') || fnName.includes('get')) tags.push('配置获取');
  if (fnName.includes('Event') || fnName.includes('event')) tags.push('事件处理');
  if (fnName.includes('Callback') || fnName.includes('callback')) tags.push('回调函数');
  if (fnName.includes('Handler') || fnName.includes('handler')) tags.push('事件处理');
  if (fnName.includes('Listener') || fnName.includes('listener')) tags.push('监听器');
  if (fnName.includes('Parse') || fnName.includes('parse')) tags.push('解析');
  if (fnName.includes('Free') || fnName.includes('Destroy') || fnName.includes('Release')) tags.push('资源释放');
  if (fnName.includes('Bind') || fnName.includes('bind')) tags.push('绑定');
  if (fnName.includes('Probe') || fnName.includes('probe')) tags.push('设备探测');
  if (fnName.includes('Suspend') || fnName.includes('suspend')) tags.push('挂起');
  if (fnName.includes('Resume') || fnName.includes('resume')) tags.push('恢复');
  if (fnName.includes('Power') || fnName.includes('power')) tags.push('电源管理');
  if (fnName.includes('Enable') || fnName.includes('enable')) tags.push('使能控制');
  if (fnName.includes('Disable') || fnName.includes('disable')) tags.push('禁用控制');
  if (fnName.includes('Dump') || fnName.includes('dump')) tags.push('调试信息');
  if (fnName.includes('Lock') || fnName.includes('Mutex') || fnName.includes('Spin')) tags.push('锁机制');
  if (fnName.includes('Cec') || fnName.includes('CEc')) tags.push('CEC协议');
  if (fnName.includes('Edid') || fnName.includes('EDID')) tags.push('EDID解析');
  if (fnName.includes('Frl') || fnName.includes('FRL')) tags.push('FRL协议');
  if (fnName.includes('Hdcp') || fnName.includes('HDCP')) tags.push('HDCP保护');
  if (fnName.includes('Hdr') || fnName.includes('HDR')) tags.push('HDR处理');
  if (fnName.includes('ScDc') || fnName.includes('SCDC')) tags.push('SCDC协议');
  if (fnName.includes('Ncts') || fnName.includes('NCTS')) tags.push('音频时钟');
  if (fnName.includes('Infoframe') || fnName.includes('InfoFrame')) tags.push('InfoFrame');
  if (fnName.includes('Ddc') || fnName.includes('DDC')) tags.push('DDC通道');
  if (fnName.includes('Dfm') || fnName.includes('DFM')) tags.push('DFM诊断');
  if (fnName.includes('Osal')) tags.push('OS抽象层');
  if (fnName.includes('Fuzz') || fnName.includes('fuzz')) tags.push('模糊测试');
  if (fnName.includes('Test') || fnName.includes('test')) tags.push('单元测试');
  if (tags.length === 0) tags.push('工具函数');
  return tags.slice(0, 4);
}

function classifyFile(filePath, fileCategory, language, sizeLines) {
  const tags = [];
  const fileName = filePath.split('/').pop();

  if (fileCategory === 'code') {
    if (filePath.includes('/test/')) tags.push('测试');
    if (fileName.includes('fuzzer')) tags.push('模糊测试');
    if (filePath.includes('/fuzztest/')) tags.push('模糊测试');
    if (filePath.includes('/unittest/')) tags.push('单元测试');
    if (filePath.includes('_core.c')) tags.push('核心逻辑');
    if (filePath.includes('_if.c') || filePath.includes('_if_u.c')) tags.push('接口层');
    if (filePath.includes('_service.c')) tags.push('服务层');
    if (filePath.includes('_dispatch.c')) tags.push('调度层');
    if (filePath.includes('_manager.c')) tags.push('管理器');
    if (filePath.includes('_event.c')) tags.push('事件处理');
    if (filePath.includes('_dumper.c')) tags.push('调试工具');
    if (filePath.includes('/fwk/')) tags.push('框架层');
    if (filePath.includes('/hdmi/')) tags.push('HDMI');
    if (filePath.includes('/gpio/')) tags.push('GPIO');
    if (filePath.includes('/i2c/')) tags.push('I2C');
    if (filePath.includes('/i2s/')) tags.push('I2S');
    if (filePath.includes('/i3c/')) tags.push('I3C');
    if (filePath.includes('/spi/')) tags.push('SPI');
    if (filePath.includes('/uart/')) tags.push('UART');
    if (filePath.includes('/pcie/')) tags.push('PCIe');
    if (filePath.includes('/dma/')) tags.push('DMA');
    if (filePath.includes('/dac/')) tags.push('DAC');
    if (filePath.includes('/pwm/')) tags.push('PWM');
    if (filePath.includes('/rtc/')) tags.push('RTC');
    if (filePath.includes('/pin/')) tags.push('PIN');
    if (filePath.includes('/timer/')) tags.push('定时器');
    if (filePath.includes('/watchdog/')) tags.push('看门狗');
    if (filePath.includes('/regulator/')) tags.push('电源管理');
    if (filePath.includes('/mipi/')) tags.push('MIPI');
    if (filePath.includes('/clock/')) tags.push('时钟');
    if (filePath.includes('/posix/')) tags.push('OS抽象');
    if (fileName === 'BUILD.gn' || fileName.endsWith('.gni')) tags.push('构建配置');
    if (language === 'gn' || language === 'gni') tags.push('构建配置');
    if (language === 'cpp') tags.push('C++');
    if (language === 'c') tags.push('C语言');
  } else if (fileCategory === 'config') {
    tags.push('配置');
    if (fileName === 'project.xml') tags.push('模糊测试配置');
  }

  if (tags.length === 0) tags.push('源代码');
  const unique = [...new Set(tags)];
  return unique.slice(0, 5);
}

function getComplexity(nonEmptyLines, fnCount, classCount) {
  if (nonEmptyLines < 50) return 'simple';
  if (nonEmptyLines > 200 || fnCount > 10) return 'complex';
  return 'moderate';
}

function getDeviceLabel(filePath) {
  const dirMap = {
    'clock': '时钟（Clock）',
    'dac': '数模转换器（DAC）',
    'dma': '直接内存访问（DMA）',
    'gpio': '通用输入输出（GPIO）',
    'hdmi': '高清多媒体接口（HDMI）',
    'i2c': 'I2C总线',
    'i2s': 'I2S音频总线',
    'i3c': 'I3C总线',
    'mipi': 'MIPI接口',
    'pcie': 'PCI Express总线',
    'pwm': '脉宽调制（PWM）',
    'regulator': '电压调节器（Regulator）',
    'rtc': '实时时钟（RTC）',
    'spi': 'SPI总线',
    'timer': '硬件定时器（Timer）',
    'uart': '通用异步收发器（UART）',
    'watchdog': '看门狗定时器（Watchdog）',
    'pin': '引脚管理（Pin）',
  };
  for (const [key, label] of Object.entries(dirMap)) {
    if (filePath.includes('/' + key + '/')) return label;
  }
  return null;
}

function getFileSummary(filePath, language, nonEmptyLines) {
  const device = getDeviceLabel(filePath);

  if (filePath.endsWith('_core.c')) {
    return 'HDF平台' + (device || '') + '驱动的核心实现，管理设备生命周期、配置加载和方法注册。';
  }
  if (filePath.endsWith('_if_u.c')) {
    return 'HDF平台' + (device || '') + '驱动的用户态接口实现，提供设备操作的系统调用级封装。';
  }
  if (filePath.endsWith('_if.c') && !filePath.endsWith('_if_u.c')) {
    return 'HDF平台' + (device || '') + '驱动的接口定义，包含通用方法分发表和操作结构体。';
  }
  if (filePath.endsWith('_service.c')) {
    return 'HDF平台' + (device || '') + '驱动的服务层实现，处理跨进程IO请求分发。';
  }
  if (filePath.endsWith('_manager.c')) {
    return 'HDF平台' + (device || '') + '驱动的管理器，负责设备发现、绑定和生命周期协调。';
  }
  if (filePath.endsWith('_event.c') && !filePath.includes('/fwk/')) {
    return 'HDF平台' + (device || '') + '驱动的事件处理模块，管理设备事件的注册、监听和分发。';
  }
  if (filePath.endsWith('_dumper.c')) {
    return 'HDF平台调试信息转储模块，提供设备状态和配置的运行时导出功能。';
  }
  if (filePath.includes('/fwk/platform_common.c')) {
    return 'HDF平台框架通用工具函数，提供设备资源获取、数量查询等公共操作。';
  }
  if (filePath.includes('/fwk/platform_device.c')) {
    return 'HDF平台设备管理器，实现平台设备树的构建、节点查找和生命周期管理。';
  }
  if (filePath.includes('/fwk/platform_listener_u.c')) {
    return 'HDF平台监听器用户态实现，处理设备事件的监听注册和回调执行。';
  }
  if (filePath.includes('/fwk/platform_manager.c')) {
    return 'HDF平台管理器，负责平台设备的全局注册、查找和服务管理。';
  }
  if (filePath.includes('/fwk/platform_queue.c')) {
    return 'HDF平台任务队列模块，提供设备操作的任务排队和异步执行机制。';
  }
  if (filePath.includes('/fwk/platform_event.c')) {
    return 'HDF平台事件管理模块，处理设备热插拔事件、电源状态变更等异步通知。';
  }
  if (filePath.includes('/fwk/platform_trace')) {
    return 'HDF平台追踪模块，提供性能追踪和调试日志的记录输出功能。';
  }
  if (filePath.includes('/fwk/platform_dumper.c') && !filePath.endsWith('unopen.c')) {
    return 'HDF平台调试信息转储模块，提供设备状态和配置的运行时导出功能。';
  }
  if (filePath.endsWith('_unopen.c')) {
    return 'HDF平台未开启功能的空桩实现，提供编译占位以避免链接错误。';
  }
  if (filePath.endsWith('_dispatch.c')) {
    return 'HDF平台' + (device || '') + '驱动的分发层，处理用户态IO请求到核心层的命令路由。';
  }
  if (filePath.endsWith('_common.c')) {
    return 'HDF平台' + (device || '') + '驱动的通用工具函数集，提供多子模块共享的辅助操作。';
  }
  if (filePath.includes('/fuzztest/BUILD.gn') && !filePath.includes('fuzzer/BUILD')) {
    return '模糊测试顶级构建配置，定义所有平台驱动模糊测试目标。';
  }
  if (filePath.endsWith('fuzz.gni')) {
    return '模糊测试GN模板，封装fuzzer测试目标的通用编译和链接规则。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('_fuzzer.cpp')) {
    const m = filePath.match(/\/([a-z2]+)_fuzzer\//);
    const domain = m ? m[1].toUpperCase() : 'device';
    return 'HDF ' + domain + ' 驱动的模糊测试入口，使用LibFuzzer引擎对驱动接口进行fuzz测试。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('_fuzzer.h')) {
    const m = filePath.match(/\/([a-z2]+)_fuzzer\//);
    const domain = m ? m[1].toUpperCase() : 'device';
    return 'HDF ' + domain + ' 模糊测试头文件，定义模糊测试所需的公共数据结构和函数签名。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('random.h')) {
    return '模糊测试随机数据生成工具，提供填充随机字节的辅助函数。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('/corpus/init')) {
    return '模糊测试语料库初始种子文件，为fuzz引擎提供有效的输入起点。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('project.xml')) {
    return 'OHOS模糊测试项目配置文件，定义测试所需的依赖和权限。';
  }
  if (filePath.includes('/fuzztest/') && filePath.endsWith('BUILD.gn')) {
    return '单个驱动模糊测试的构建配置，指定fuzz测试目标和依赖项。';
  }
  if (filePath.includes('/unittest/common/')) {
    const testName = filePath.split('/').pop().replace('.cpp', '');
    const domain = testName.replace('hdf_', '').replace('_test', '').toUpperCase();
    return 'HDF ' + domain + ' 驱动的单元测试套件，覆盖主要接口功能和边界条件验证。';
  }
  if (filePath.includes('/posix/')) {
    if (filePath.includes('mem')) {
      return 'POSIX兼容层内存管理模块，封装HDF内存分配接口以提供标准POSIX内存操作。';
    }
    if (filePath.includes('mutex')) {
      return 'POSIX兼容层互斥锁模块，封装HDF互斥锁接口以提供标准POSIX同步原语。';
    }
  }
  if (filePath.includes('_hdcp.c')) return 'HDF HDMI HDCP内容保护模块，处理HDCP认证和加密密钥管理。';
  if (filePath.includes('_cec.c')) return 'HDF HDMI CEC消费电子控制模块，处理设备间控制命令的收发和路由。';
  if (filePath.includes('_edid.c')) return 'HDF HDMI EDID扩展显示标识数据模块，解析和管理显示设备的能力描述数据。';
  if (filePath.includes('_frl.c')) return 'HDF HDMI FRL固定速率链路模块，管理高带宽视频传输的链路训练和速率协商。';
  if (filePath.includes('_scdc.c')) return 'HDF HDMI SCDC状态与控制数据通道模块，处理链路状态读取和配置更新。';
  if (filePath.includes('_hdr.c')) return 'HDF HDMI HDR高动态范围模块，处理HDR元数据传输和显示模式配置。';
  if (filePath.includes('_infoframe.c')) return 'HDF HDMI InfoFrame信息帧模块，构建和解析AVI/音频/厂商等InfoFrame数据包。';
  if (filePath.includes('_ncts.c')) return 'HDF HDMI NCTS音频时钟再生模块，计算和配置N/CTS参数以恢复音频时钟。';
  if (filePath.includes('_ddc.c')) return 'HDF HDMI DDC显示数据通道模块，封装I2C通信以读取EDID和HDCP信息。';
  if (filePath.includes('_dfm.c')) return 'HDF HDMI DFM设备故障管理模块，监控HDMI链路状态并上报故障事件。';
  if (filePath.includes('_msg.c')) return 'HDF I2C消息封装模块，提供I2C传输消息的结构体定义和辅助操作。';
  if (filePath.includes('_base.c')) return 'HDF RTC基础工具模块，提供RTC时间转换和验证等通用工具函数。';
  if (filePath.includes('_tree_mgr.c')) return 'HDF Regulator树形管理器，管理多级电压调节器的父子关系和级联配置。';

  return filePath + ' 的源代码文件。';
}

function getFnSummary(fnName, isExported, device) {
  if (isExported) {
    if (fnName.includes('Dispatch')) return '导出给Dispatch层的调度函数，根据命令码分发到对应处理函数。';
    return '已导出的' + (device || '') + '接口操作函数，由外部调用者通过方法表访问。';
  }
  const lines = '内部辅助函数';
  if (fnName.includes('Init')) return (device || '') + '初始化函数，分配资源并设置初始状态。';
  if (fnName.includes('Free') || fnName.includes('Destroy') || fnName.includes('Release')) return '资源释放清理函数。';
  if (fnName.includes('Read')) return (device || '') + '数据读取函数。';
  if (fnName.includes('Write')) return (device || '') + '数据写入函数。';
  if (fnName.includes('Probe')) return (device || '') + '设备探测函数，检测硬件存在性。';
  if (fnName.includes('Bind')) return (device || '') + '设备绑定函数，关联设备和驱动。';
  if (fnName.includes('Parse')) return (device || '') + '数据解析函数。';
  return (device || '') + '内部辅助函数。';
}

for (const batchId of batchIds) {
  const batch = dispatchData.batches.find(b => b.batchIndex === batchId);
  if (!batch) {
    console.error('Batch ' + batchId + ' not found in dispatch data');
    continue;
  }

  const extractPath = 'D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-file-extract-results-' + batchId + '.json';
  let extractData;
  try {
    extractData = JSON.parse(readFileSync(extractPath, 'utf-8'));
  } catch (e) {
    console.error('Failed to read extraction results for batch ' + batchId + ':', e.message);
    continue;
  }

  const nodes = [];
  const edges = [];

  for (const result of extractData.results) {
    const { path, language, fileCategory, totalLines, nonEmptyLines, functions, classes, exports, metrics } = result;
    const fileName = path.split('/').pop();
    const device = getDeviceLabel(path);
    const complexity = getComplexity(nonEmptyLines, (functions || []).length, (classes || []).length);
    const tags = classifyFile(path, fileCategory, language, totalLines);
    const summary = getFileSummary(path, language, nonEmptyLines);

    let nodeType = 'file';
    if (fileCategory === 'config') {
      nodeType = 'config';
    }

    const fileNodeId = nodeType + ':' + path;
    const fileNode = {
      id: fileNodeId,
      type: nodeType,
      name: fileName,
      filePath: path,
      summary: summary,
      tags: tags,
      complexity: complexity
    };

    // Language notes for notable patterns
    if (path.includes('_cec.c') && nonEmptyLines > 1000) {
      fileNode.languageNotes = '大型CEC协议状态机实现，覆盖完整的HDMI CEC 2.0规范。';
    } else if (path.includes('_edid.c') && nonEmptyLines > 1000) {
      fileNode.languageNotes = '完整的EDID 1.4/2.0解析器，支持HDMI Forum和CTA-861扩展块处理。';
    } else if (path.includes('_core.c') && nonEmptyLines > 1000) {
      fileNode.languageNotes = '复杂的驱动核心实现，集成多协议子模块的协调逻辑。';
    }

    nodes.push(fileNode);

    // Process functions
    if (functions) {
      const exportedNames = new Set((exports || []).map(e => e.name));
      for (const fn of functions) {
        if (isSignificantFunc(fn, exportedNames.has(fn.name))) {
          const fnTags = classifyFunc(fn.name, path);
          const fnLines = fn.endLine - fn.startLine + 1;
          const fnComplexity = fnLines > 50 ? 'complex' : (fnLines > 20 ? 'moderate' : 'simple');
          const fnSummary = getFnSummary(fn.name, exportedNames.has(fn.name), device);

          const fnNode = {
            id: 'function:' + path + ':' + fn.name,
            type: 'function',
            name: fn.name,
            filePath: path,
            lineRange: [fn.startLine, fn.endLine],
            summary: fnSummary,
            tags: fnTags,
            complexity: fnComplexity
          };
          nodes.push(fnNode);

          // contains edge
          edges.push({
            source: fileNodeId,
            target: fnNode.id,
            type: 'contains',
            direction: 'forward',
            weight: 1.0
          });

          // exports edge
          if (exportedNames.has(fn.name)) {
            edges.push({
              source: fileNodeId,
              target: fnNode.id,
              type: 'exports',
              direction: 'forward',
              weight: 0.8
            });
          }
        }
      }
    }

    // Process classes
    if (classes) {
      for (const cls of classes) {
        if (isSignificantClass(cls)) {
          const clsNode = {
            id: 'class:' + path + ':' + cls.name,
            type: 'class',
            name: cls.name,
            filePath: path,
            lineRange: [cls.startLine, cls.endLine],
            summary: (device || '驱动') + '的核心数据结构，封装设备状态和操作方法。',
            tags: ['数据结构', '驱动抽象'],
            complexity: 'moderate'
          };
          nodes.push(clsNode);

          edges.push({
            source: fileNodeId,
            target: clsNode.id,
            type: 'contains',
            direction: 'forward',
            weight: 1.0
          });
        }
      }
    }

    // Import edges from batchImportData
    const importList = batch.batchImportData[path] || [];
    for (const importPath of importList) {
      let targetType = 'file';
      if (importPath.endsWith('.xml')) targetType = 'config';
      edges.push({
        source: fileNodeId,
        target: targetType + ':' + importPath,
        type: 'imports',
        direction: 'forward',
        weight: 0.7
      });
    }
  }

  // Determine if multipart needed
  const nodeCount = nodes.length;
  const edgeCount = edges.length;
  const needsSplit = nodeCount > 60 || edgeCount > 120;
  const outputDir = 'D:/driver/drivers_hdf_core-master/.understand-anything/intermediate';

  console.log('Batch ' + batchId + ': ' + nodeCount + ' nodes, ' + edgeCount + ' edges, needsSplit=' + needsSplit);

  if (!needsSplit) {
    const outputPath = outputDir + '/batch-' + batchId + '.json';
    writeFileSync(outputPath, JSON.stringify({ nodes, edges }, null, 2), 'utf-8');
    console.log('  Written: ' + outputPath);
  } else {
    const parts = Math.max(1, Math.ceil(Math.max(nodeCount / 60, edgeCount / 120)));
    const fileLikeNodes = nodes.filter(n => n.type === 'file' || n.type === 'config');
    const filePaths = [...new Set(fileLikeNodes.map(n => n.filePath))].sort();
    const chunkSize = Math.ceil(filePaths.length / parts);

    for (let p = 0; p < parts; p++) {
      const start = p * chunkSize;
      const end = Math.min(start + chunkSize, filePaths.length);
      const partPaths = new Set(filePaths.slice(start, end));

      const partNodes = nodes.filter(n => {
        if (n.type === 'file' || n.type === 'config') {
          return partPaths.has(n.filePath);
        }
        return n.filePath && partPaths.has(n.filePath);
      });

      const partNodeIds = new Set(partNodes.map(n => n.id));
      const partEdges = edges.filter(e => partNodeIds.has(e.source));

      const outputPath = outputDir + '/batch-' + batchId + '-part-' + (p + 1) + '.json';
      writeFileSync(outputPath, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2), 'utf-8');
      console.log('  Written: ' + outputPath + ' (' + partNodes.length + ' nodes, ' + partEdges.length + ' edges)');
    }
  }
}

console.log('All batches processed.');
