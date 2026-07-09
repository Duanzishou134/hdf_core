// Knowledge graph generator for batches 75-80
// Reads extraction results and produces graph nodes/edges

import { readFileSync, writeFileSync } from 'fs';

const PROJECT_ROOT = 'D:/driver/drivers_hdf_core-master';
const TMP = PROJECT_ROOT + '/.understand-anything/tmp';
const OUT = PROJECT_ROOT + '/.understand-anything/intermediate';

function loadExtract(batchIndex) {
  return JSON.parse(readFileSync(TMP + '/ua-file-extract-results-' + batchIndex + '.json', 'utf8'));
}

function loadDispatch() {
  return JSON.parse(readFileSync(TMP + '/dispatch-group-7.json', 'utf8'));
}

function fileName(path) {
  return path.split('/').pop();
}

function dirName(path) {
  const parts = path.split('/');
  return parts.slice(parts.length - 2, parts.length - 1)[0] || '';
}

function complexity(lines, nonEmpty, funcCount, classCount) {
  if (nonEmpty > 500 || funcCount > 25) return 'complex';
  if (nonEmpty > 150 || funcCount > 8) return 'moderate';
  return 'simple';
}

function complexityForFunc(len) {
  if (len > 50) return 'complex';
  if (len > 20) return 'moderate';
  return 'simple';
}

// File-level analysis maps: path -> {summary, tags, languageNotes}
function buildAnalysis() {
  const a = {};

  // ============ BATCH 75 ============
  // Audio HDMI
  a['framework/model/audio/hdmi/src/audio_hdmi_codec_adapter.c'] = {
    summary: 'HDMI音频编解码器驱动适配层，实现HDF驱动框架的Bind/Init/Release生命周期接口，注册HDMI音频Codec和Dai设备。',
    tags: ['audio-driver', 'hdmi-codec', 'driver-adapter', 'hdf-entry'],
  };
  a['framework/model/audio/hdmi/src/audio_hdmi_codec_linux.c'] = {
    summary: 'HDMI音频Codec的Linux平台适配层，实现platform_driver结构的probe函数，负责HDMI音频设备的探测与初始化。',
    tags: ['audio-driver', 'hdmi-codec', 'linux-platform', 'device-probe'],
  };
  a['framework/model/audio/hdmi/src/audio_hdmi_codec_ops.c'] = {
    summary: 'HDMI音频Codec核心操作实现，包含设备初始化、DAI启动/关闭、硬件参数配置、静音流控制、寄存器读写以及CEA声道分配表解析。',
    tags: ['audio-driver', 'hdmi-codec', 'dai-ops', 'codec-operations', 'cea-speaker-allocation'],
  };

  // Audio SAPM
  a['framework/model/audio/sapm/include/audio_sapm.h'] = {
    summary: '音频SAPM（系统音频电源管理）模块头文件，定义音频组件、路径、控件、电源序列等核心数据结构与宏。',
    tags: ['audio-power-management', 'sapm', 'header-only', 'type-definition'],
    languageNotes: '使用C语言实现的音频电源管理框架，采用组件树和路径图模型来管理音频子系统的上下电序列。',
  };
  a['framework/model/audio/sapm/src/audio_sapm.c'] = {
    summary: '音频SAPM核心实现，提供音频组件电源管理、路径状态切换、Mixer/Mux控件管理、电源序列调度及休眠/待机状态转换。',
    tags: ['audio-power-management', 'sapm', 'power-sequencing', 'mixer-control', 'core-implementation'],
    languageNotes: '实现了完整的音频电源管理状态机，支持动态路径检测、组件电源监控和定时器驱动的电源序列执行。',
  };
  a['framework/model/audio/sapm/test/unittest/common/audio_sapm_test.cpp'] = {
    summary: '音频SAPM模块的C++单元测试框架，基于gtest定义AudioSapmTest测试夹具类。',
    tags: ['test', 'unit-test', 'cpp', 'gtest', 'audio-sapm'],
  };

  // Audio USB headers
  a['framework/model/audio/usb/include/audio_usb_codec_ops.h'] = {
    summary: 'USB音频Codec操作接口头文件，声明USB音频Codec设备初始化函数原型。',
    tags: ['audio-usb', 'codec-ops', 'header-only', 'interface'],
  };
  a['framework/model/audio/usb/include/audio_usb_dma_ops.h'] = {
    summary: 'USB音频DMA操作接口头文件，声明DMA缓冲区分配、释放、通道配置及数据传输函数原型。',
    tags: ['audio-usb', 'dma-ops', 'header-only', 'interface'],
  };
  a['framework/model/audio/usb/include/audio_usb_endpoints.h'] = {
    summary: 'USB音频端点管理接口头文件，声明端点启动/停止、URB准备/回收及端点参数设置函数原型。',
    tags: ['audio-usb', 'endpoint-management', 'header-only', 'interface'],
  };
  a['framework/model/audio/usb/include/audio_usb_linux.h'] = {
    summary: 'USB音频Linux平台适配头文件，定义USB音频驱动结构体、设备ID表和USB驱动注册宏。',
    tags: ['audio-usb', 'linux-platform', 'header-only', 'type-definition'],
  };
  a['framework/model/audio/usb/include/audio_usb_mixer.h'] = {
    summary: 'USB音频混音器接口头文件，声明USB音频混音器创建和销毁函数。',
    tags: ['audio-usb', 'mixer', 'header-only', 'interface'],
  };
  a['framework/model/audio/usb/include/audio_usb_parse_interface.h'] = {
    summary: 'USB音频接口解析头文件，声明USB音频接口描述符解析函数原型及音频格式信息结构体。',
    tags: ['audio-usb', 'interface-parsing', 'header-only', 'type-definition'],
  };
  a['framework/model/audio/usb/include/audio_usb_validate_desc.h'] = {
    summary: 'USB音频描述符验证头文件，定义USB描述符验证器结构体及各类描述符校验函数原型。',
    tags: ['audio-usb', 'descriptor-validation', 'header-only', 'type-definition'],
  };

  // Audio USB source
  a['framework/model/audio/usb/src/audio_usb_codec_adapter.c'] = {
    summary: 'USB音频Codec驱动适配层，实现HDF驱动框架的Bind/Init/Release接口，注册USB音频Codec和Dai设备。',
    tags: ['audio-usb', 'codec-adapter', 'driver-adapter', 'hdf-entry'],
  };
  a['framework/model/audio/usb/src/audio_usb_codec_ops.c'] = {
    summary: 'USB音频Codec操作实现，提供Codec设备和DAI设备初始化函数。',
    tags: ['audio-usb', 'codec-ops', 'device-init'],
  };
  a['framework/model/audio/usb/src/audio_usb_dma_adapter.c'] = {
    summary: 'USB音频DMA驱动适配层，实现HDF驱动框架的Bind/Init/Release接口，注册USB音频DMA设备操作。',
    tags: ['audio-usb', 'dma-adapter', 'driver-adapter', 'hdf-entry'],
  };
  a['framework/model/audio/usb/src/audio_usb_dma_ops.c'] = {
    summary: 'USB音频DMA操作核心实现，包含DMA缓冲区管理、端点配置、URB准备/提交/回收、数据传输及暂停/恢复控制。',
    tags: ['audio-usb', 'dma-ops', 'buffer-management', 'urb-handling', 'data-transfer'],
    languageNotes: '实现了完整的USB音频DMA引擎，支持播放和捕获双向数据传输，包含端点同步和分组大小协商逻辑。',
  };
  a['framework/model/audio/usb/src/audio_usb_endpoints.c'] = {
    summary: 'USB音频端点管理实现，处理端点启动/停止、URB队列管理、同步端点参数设置、数据包格式化及端点参数配置。',
    tags: ['audio-usb', 'endpoint-management', 'urb-queue', 'sync-endpoint', 'pcm-format'],
    languageNotes: '支持隐式反馈同步端点和自适应端点，实现了完整的USB音频端点生命周期管理。',
  };
  a['framework/model/audio/usb/src/audio_usb_linux.c'] = {
    summary: 'USB音频Linux平台适配实现，包含USB音频驱动加载/初始化、设备探测/断开、USB ID获取等平台相关操作。',
    tags: ['audio-usb', 'linux-platform', 'usb-driver', 'device-probe'],
  };
  a['framework/model/audio/usb/src/audio_usb_mixer.c'] = {
    summary: 'USB音频混音器完整实现，包含混音器元素初始化、控件值获取/设置、Feature Unit/Mixer Unit/Selector Unit解析、控件名称管理及混音器创建/销毁。',
    tags: ['audio-usb', 'mixer', 'control-management', 'feature-unit', 'selector-unit'],
    languageNotes: '支持UAC1/UAC2/UAC3多版本混音器规范，实现了完整的USB音频控件拓扑解析和管理框架。',
  };
  a['framework/model/audio/usb/src/audio_usb_parse_interface.c'] = {
    summary: 'USB音频接口描述符解析实现，解析音频格式类型、采样率、端点属性及音频控制接口描述符。',
    tags: ['audio-usb', 'interface-parsing', 'format-detection', 'sample-rate'],
    languageNotes: '支持PCM、AC-3等多种音频格式类型的解析，实现了采样率协商和格式配置逻辑。',
  };
  a['framework/model/audio/usb/src/audio_usb_validate_desc.c'] = {
    summary: 'USB音频描述符验证实现，校验UAC各版本的头描述符、Feature Unit、Mixer Unit、Processing Unit和Selector Unit的合法性。',
    tags: ['audio-usb', 'descriptor-validation', 'uac-compliance', 'descriptor-checking'],
    languageNotes: '支持UAC1/UAC2/UAC3三个版本的描述符校验，实现了完整的USB音频描述符合规性检查框架。',
  };

  // Camera buffer_manager headers
  a['framework/model/camera/buffer_manager/include/buffer_queue.h'] = {
    summary: '相机缓冲区队列头文件，定义缓冲区队列管理相关数据结构（如BufferQueue类型）和接口声明。',
    tags: ['camera', 'buffer-management', 'header-only', 'type-definition'],
  };
  a['framework/model/camera/buffer_manager/include/camera_buffer_manager.h'] = {
    summary: '相机缓冲区管理器头文件，声明相机缓冲区分配、释放、队列操作等管理接口。',
    tags: ['camera', 'buffer-management', 'header-only', 'interface'],
  };
  a['framework/model/camera/buffer_manager/include/camera_buffer.h'] = {
    summary: '相机缓冲区头文件，定义相机缓冲区数据结构及相关操作函数原型。',
    tags: ['camera', 'buffer', 'header-only', 'type-definition'],
  };

  // ============ BATCH 76 ============
  a['framework/model/camera/buffer_manager/src/buffer_queue.c'] = {
    summary: '相机缓冲区队列实现，提供缓冲区队列的启动/停止、内存检查、缓冲区分配/释放/请求及准备操作。',
    tags: ['camera', 'buffer-queue', 'memory-management', 'buffer-operations'],
  };
  a['framework/model/camera/buffer_manager/src/camera_buffer_manager.c'] = {
    summary: '相机缓冲区管理器实现，提供缓冲区队列初始化、请求、查询、返回、获取及流控开关等完整管理功能。',
    tags: ['camera', 'buffer-manager', 'queue-management', 'stream-control'],
  };
  a['framework/model/camera/buffer_manager/src/camera_buffer.c'] = {
    summary: '相机缓冲区核心实现，支持MMAP、UserPtr、DMA三种内存模式的缓冲区分配/释放/准备，以及缓冲区同步和格式转换。',
    tags: ['camera', 'buffer-operations', 'mmap', 'dma-buffer', 'memory-mode'],
    languageNotes: '支持V4L2三种内存映射模式（MMAP/UserPtr/DMABuf），实现了完整的相机缓冲区生命周期管理。',
  };

  a['framework/model/camera/core/include/camera_core.h'] = {
    summary: '相机核心模块头文件，声明相机设备初始化、释放及配置获取等核心接口函数。',
    tags: ['camera', 'core', 'header-only', 'interface'],
  };
  a['framework/model/camera/core/src/camera_core.c'] = {
    summary: '相机核心模块实现，提供HDF相机驱动框架的Bind/Init/Release接口、设备初始化/去初始化及接口管理功能。',
    tags: ['camera', 'core', 'driver-lifecycle', 'device-management', 'hdf-entry'],
  };

  // Camera device_impl headers
  for (const dev of ['common_device', 'flash', 'isp', 'lens', 'sensor', 'stream', 'uvc', 'vcm']) {
    const nameMap = {
      common_device: '通用设备', flash: '闪光灯', isp: 'ISP图像处理器', lens: '镜头',
      sensor: '传感器', stream: '流', uvc: 'UVC视频类', vcm: '音圈马达'
    };
    a['framework/model/camera/device_impl/include/camera_' + dev + '.h'] = {
      summary: '相机' + nameMap[dev] + '设备头文件，声明' + nameMap[dev] + '相关的配置操作接口和数据结构。',
      tags: ['camera', 'device-impl', dev.replace('_','-'), 'header-only', 'interface'],
    };
  }

  // Camera device_impl sources
  a['framework/model/camera/device_impl/src/camera_common_device.c'] = {
    summary: '相机通用设备实现，提供设备电源操作、子设备配置填充、查询配置、枚举设备和获取/设置配置功能。',
    tags: ['camera', 'common-device', 'power-control', 'config-management'],
  };
  for (const dev of ['flash', 'lens', 'vcm']) {
    const nameMap = {flash:'闪光灯', lens:'镜头', vcm:'音圈马达'};
    a['framework/model/camera/device_impl/src/camera_' + dev + '.c'] = {
      summary: '相机' + nameMap[dev] + '设备实现，提供查询/获取/设置配置及枚举设备命令处理，支持配置ID合法性检查。',
      tags: ['camera', dev + '-device', 'config-ops', 'command-handler'],
    };
  }
  a['framework/model/camera/device_impl/src/camera_isp.c'] = {
    summary: '相机ISP图像处理器设备实现，提供查询/获取/设置ISP配置及枚举设备命令处理，支持扩展配置ID检查。',
    tags: ['camera', 'isp-device', 'config-ops', 'command-handler', 'image-processing'],
  };
  a['framework/model/camera/device_impl/src/camera_sensor.c'] = {
    summary: '相机传感器设备实现，提供查询/获取/设置传感器配置及枚举设备命令处理。',
    tags: ['camera', 'sensor-device', 'config-ops', 'command-handler'],
  };
  a['framework/model/camera/device_impl/src/camera_stream.c'] = {
    summary: '相机流设备实现，提供完整的流操作：格式获取/设置、裁剪、帧率控制、枚举格式、缓冲区请求/查询、队列管理及流开关控制。',
    tags: ['camera', 'stream-device', 'format-control', 'buffer-queue', 'stream-io'],
    languageNotes: '实现了V4L2风格的视频流接口，支持格式枚举、帧间隔查询、缓冲区队列操作和流开关控制。',
  };
  a['framework/model/camera/device_impl/src/camera_uvc.c'] = {
    summary: '相机UVC设备实现，提供UVC设备操作检查、查询/获取/设置配置及枚举设备命令处理。',
    tags: ['camera', 'uvc-device', 'config-ops', 'command-handler'],
  };

  a['framework/model/camera/device_manager/include/camera_device_manager.h'] = {
    summary: '相机设备管理器头文件，定义相机设备工厂、设备结构体和设备驱动管理器相关数据结构与接口。',
    tags: ['camera', 'device-manager', 'header-only', 'type-definition', 'factory-pattern'],
  };
  a['framework/model/camera/device_manager/src/camera_device_manager.c'] = {
    summary: '相机设备管理器实现，提供相机设备注册/注销、设备表管理、驱动工厂注册及管理器初始化/去初始化。',
    tags: ['camera', 'device-manager', 'device-registry', 'factory-registration'],
  };

  a['framework/model/camera/dispatch/include/camera_dispatch.h'] = {
    summary: '相机命令分发头文件，声明相机命令分发函数原型。',
    tags: ['camera', 'dispatch', 'header-only', 'interface'],
  };
  a['framework/model/camera/dispatch/src/camera_dispatch.c'] = {
    summary: '相机命令分发实现，提供相机设备打开/关闭、电源管理及各设备命令的统一分发路由功能。',
    tags: ['camera', 'dispatch', 'command-routing', 'device-operations'],
    languageNotes: '实现了统一的相机命令分发框架，将所有相机子设备操作通过命令表路由到对应的设备实现。',
  };

  // ============ BATCH 77 ============
  a['framework/model/camera/event/include/camera_event.h'] = {
    summary: '相机事件模块头文件，声明相机设备添加/删除及事件发送函数。',
    tags: ['camera', 'event', 'header-only', 'interface'],
  };
  a['framework/model/camera/event/src/camera_event.c'] = {
    summary: '相机事件模块实现，提供相机设备热插拔事件的添加、删除和发送功能。',
    tags: ['camera', 'event', 'hotplug', 'device-event'],
  };

  a['framework/model/camera/parser/include/camera_config_parser.h'] = {
    summary: '相机配置解析器头文件，定义相机配置根结构体及各类设备配置解析函数原型。',
    tags: ['camera', 'config-parser', 'header-only', 'type-definition'],
    languageNotes: '定义了完整的相机配置数据模型，涵盖Sensor、ISP、VCM、Lens、Flash、Stream等所有子设备配置结构。',
  };
  a['framework/model/camera/parser/src/camera_config_parser.c'] = {
    summary: '相机配置解析器实现，解析HCS配置树中的相机设备配置，包括各子设备配置和设备列表配置。',
    tags: ['camera', 'config-parser', 'hcs-config', 'device-config'],
    languageNotes: '基于HDF配置子系统(HCS)解析相机设备树配置，支持多设备实例配置的层次化解析。',
  };

  a['framework/model/camera/utils/include/camera_utils.h'] = {
    summary: '相机工具函数头文件，声明相机ID管理、权限检查、设备信息获取等辅助函数。',
    tags: ['camera', 'utility', 'header-only', 'interface'],
  };
  a['framework/model/camera/utils/src/camera_utils.c'] = {
    summary: '相机工具函数实现，提供相机ID分配/回收、权限验证、设备数量统计、帧率校验、设备信息查询等辅助功能。',
    tags: ['camera', 'utility', 'id-management', 'permission-check', 'device-info'],
  };

  // Display
  a['framework/model/display/driver/adapter_soc/hi35xx_disp.c'] = {
    summary: '海思Hi35xx平台显示驱动适配层，实现MIPI DSI初始化、LCD引脚复用配置、像素时钟/数据速率计算及硬件初始化。',
    tags: ['display-driver', 'hi35xx', 'mipi-dsi', 'lcd-config', 'soc-adapter', 'hdf-entry'],
    languageNotes: '针对海思Hi35xx SoC平台的显示子系统适配，包含MIPI DSI接口初始化和多种LCD位宽（6/8/24bit）的引脚复用配置。',
  };
  a['framework/model/display/driver/adapter_soc/hi35xx_disp.h'] = {
    summary: '海思Hi35xx显示驱动头文件，定义MIPI DSI配置、LCD引脚复用、面板信息等平台相关数据结构。',
    tags: ['display-driver', 'hi35xx', 'header-only', 'type-definition'],
  };

  a['framework/model/display/driver/hdf_disp.c'] = {
    summary: 'HDF显示框架核心驱动，提供面板注册、显示开关、背光控制、电源管理、ESD检测恢复及命令分发功能。',
    tags: ['display-driver', 'hdf-display', 'panel-management', 'backlight', 'esd-recovery'],
    languageNotes: '实现了完整的显示面板管理框架，包括ESD（静电放电）检测与恢复机制、电源状态管理和背光PWM控制。',
  };
  a['framework/model/display/driver/hdf_disp.h'] = {
    summary: 'HDF显示框架头文件，定义面板管理器、显示管理器、电源状态和ESD检测相关的核心数据结构与宏。',
    tags: ['display-driver', 'hdf-display', 'header-only', 'type-definition'],
  };

  a['framework/model/display/driver/hdf_drm_panel.c'] = {
    summary: 'HDF DRM面板驱动实现，提供DRM框架下的面板准备/取消准备、使能/禁能、模式获取及sysfs属性接口。',
    tags: ['display-driver', 'drm-panel', 'linux-drm', 'sysfs', 'hdf-entry'],
    languageNotes: '桥接HDF显示框架与Linux DRM子系统，通过drm_panel_funcs接口将HDF面板驱动注册到DRM核心。',
  };
  a['framework/model/display/driver/hdf_drm_panel.h'] = {
    summary: 'HDF DRM面板头文件，声明DRM面板操作函数原型。',
    tags: ['display-driver', 'drm-panel', 'header-only', 'interface'],
  };

  // Panel drivers
  a['framework/model/display/driver/panel/ili9881_st_5p5.c'] = {
    summary: 'ILI9881 ST 5.5寸LCD面板驱动，实现面板初始化命令序列发送、上电/下电、GPIO控制和MIPI DSI命令配置。',
    tags: ['display-driver', 'panel-driver', 'ili9881', 'mipi-panel', 'hdf-entry'],
  };
  a['framework/model/display/driver/panel/ili9881_st_5p5.h'] = {
    summary: 'ILI9881 ST 5.5寸面板驱动头文件，定义DSI命令描述符和面板复位时序参数。',
    tags: ['display-driver', 'panel-driver', 'ili9881', 'header-only'],
  };
  a['framework/model/display/driver/panel/ili9881c_boe.c'] = {
    summary: 'ILI9881C BOE面板驱动，实现京东方ILI9881C面板的命令发送、GPIO时序控制、面板上下电及初始化。',
    tags: ['display-driver', 'panel-driver', 'ili9881c', 'boe-panel', 'hdf-entry'],
  };
  a['framework/model/display/driver/panel/ili9881c_boe.h'] = {
    summary: 'ILI9881C BOE面板驱动头文件，定义DSI命令描述符和GPIO时序配置结构体。',
    tags: ['display-driver', 'panel-driver', 'ili9881c', 'header-only'],
  };
  a['framework/model/display/driver/panel/mipi_icn9700.c'] = {
    summary: 'MIPI ICN9700面板驱动，实现ICN9700面板的初始化、开关控制、LCD复位及ESD检测功能。',
    tags: ['display-driver', 'panel-driver', 'icn9700', 'mipi-panel', 'esd-check', 'hdf-entry'],
  };
  a['framework/model/display/driver/panel/ssp_st7789.c'] = {
    summary: 'SSP ST7789 SPI面板驱动，实现ST7789 SPI接口面板的9位SPI写入、LCD复位、开关控制和背光设置。',
    tags: ['display-driver', 'panel-driver', 'st7789', 'spi-panel', 'hdf-entry'],
    languageNotes: '通过SPI接口驱动ST7789 LCD控制器，使用9位SPI写入模式（1位D/C + 8位数据）发送命令。',
  };
  a['framework/model/display/driver/panel/ssp_st7789.h'] = {
    summary: 'SSP ST7789面板驱动头文件，定义LCD命令描述符和面板数据结构。',
    tags: ['display-driver', 'panel-driver', 'st7789', 'header-only'],
  };

  // Input
  a['framework/model/input/driver/input_bus_ops/input_i2c_ops.c'] = {
    summary: '输入子系统I2C总线操作实现，提供通过I2C总线读取和写入输入设备寄存器的功能。',
    tags: ['input-driver', 'i2c-bus', 'bus-operations', 'register-io'],
  };
  a['framework/model/input/driver/input_bus_ops/input_i2c_ops.h'] = {
    summary: '输入子系统I2C总线操作头文件，声明I2C读写函数原型。',
    tags: ['input-driver', 'i2c-bus', 'header-only', 'interface'],
  };

  a['framework/model/input/driver/input_config_parser.c'] = {
    summary: '输入配置解析器实现，解析HCS配置中的红外、按键、编码器、触摸屏等输入设备的板级配置和属性。',
    tags: ['input-driver', 'config-parser', 'hcs-config', 'touch-config'],
    languageNotes: '解析复杂的触摸屏电源序列配置（上电/下电时序），支持多段延时和GPIO状态控制的电源管理。',
  };
  a['framework/model/input/driver/input_config.h'] = {
    summary: '输入配置头文件，定义输入设备的板级配置、总线配置、引脚配置、电源序列和触摸芯片配置数据结构。',
    tags: ['input-driver', 'config', 'header-only', 'type-definition'],
    languageNotes: '定义了完整的输入设备配置数据模型，包含电源序列的精细时序控制（延时+GPIO操作对）。',
  };

  // Touchscreen
  a['framework/model/input/driver/touchscreen/touch_ft5406.c'] = {
    summary: '敦泰FT5406触摸屏驱动，实现芯片初始化/检测/挂起/恢复、触点数据解析、固件更新和能力设置功能。',
    tags: ['input-driver', 'touchscreen', 'ft5406', 'focaltech', 'hdf-entry'],
  };
  a['framework/model/input/driver/touchscreen/touch_ft5406.h'] = {
    summary: 'FT5406触摸屏驱动头文件，定义FT5406芯片配置、寄存器地址和触点数据结构。',
    tags: ['input-driver', 'touchscreen', 'ft5406', 'header-only'],
  };

  // ============ BATCH 78 ============
  a['framework/model/input/driver/touchscreen/touch_ft5x06.c'] = {
    summary: '敦泰FT5x06系列触摸屏驱动，实现芯片识别（支持多种FT5x06型号）、触点数据解析、数据引脚选择和能力设置。',
    tags: ['input-driver', 'touchscreen', 'ft5x06', 'focaltech', 'multi-model', 'hdf-entry'],
  };
  a['framework/model/input/driver/touchscreen/touch_ft5x06.h'] = {
    summary: 'FT5x06触摸屏驱动头文件，定义FT5x06系列芯片的配置参数和寄存器映射。',
    tags: ['input-driver', 'touchscreen', 'ft5x06', 'header-only'],
  };
  a['framework/model/input/driver/touchscreen/touch_ft6336.c'] = {
    summary: '敦泰FT6336触摸屏驱动，实现FT6336芯片的初始化/检测/挂起/恢复、触点数据解析和数据处理。',
    tags: ['input-driver', 'touchscreen', 'ft6336', 'focaltech', 'hdf-entry'],
  };
  a['framework/model/input/driver/touchscreen/touch_ft6336.h'] = {
    summary: 'FT6336触摸屏驱动头文件，定义FT6336芯片配置参数和寄存器地址。',
    tags: ['input-driver', 'touchscreen', 'ft6336', 'header-only'],
  };
  a['framework/model/input/driver/touchscreen/touch_gt911.c'] = {
    summary: '汇顶GT911触摸屏驱动，实现芯片初始化/检测/挂起/恢复、版本识别、触点数据解析、固件更新和能力设置。',
    tags: ['input-driver', 'touchscreen', 'gt911', 'goodix', 'firmware-update', 'hdf-entry'],
  };
  a['framework/model/input/driver/touchscreen/touch_gt911.h'] = {
    summary: 'GT911触摸屏驱动头文件，定义GT911芯片的配置参数、寄存器映射和固件信息结构体。',
    tags: ['input-driver', 'touchscreen', 'gt911', 'header-only'],
  };

  // dsoftbus
  a['framework/model/misc/dsoftbus/include/hdf_dsoftbus_driver.h'] = {
    summary: '分布式软总线驱动头文件，声明HDF软总线驱动的事件广播和命令分发接口。',
    tags: ['misc', 'dsoftbus', 'header-only', 'interface'],
  };
  a['framework/model/misc/dsoftbus/include/module_manager.h'] = {
    summary: '模块管理器头文件，声明软总线模块的命令分发和管理接口。',
    tags: ['misc', 'dsoftbus', 'module-manager', 'header-only', 'interface'],
  };
  a['framework/model/misc/dsoftbus/include/wlan_param_monitor.h'] = {
    summary: 'WLAN参数监控头文件，声明软总线WLAN参数监控初始化和处理函数。',
    tags: ['misc', 'dsoftbus', 'wlan-monitor', 'header-only', 'interface'],
  };
  a['framework/model/misc/dsoftbus/src/hdf_dsoftbus_driver.c'] = {
    summary: '分布式软总线驱动实现，提供HDF驱动框架的Bind/Init/Release接口及事件广播和命令分发功能。',
    tags: ['misc', 'dsoftbus', 'driver-adapter', 'event-broadcast', 'hdf-entry'],
  };
  a['framework/model/misc/dsoftbus/src/module_manager.c'] = {
    summary: '模块管理器实现，提供软总线模块的命令分发、模块管理器初始化和去初始化功能。',
    tags: ['misc', 'dsoftbus', 'module-manager', 'command-dispatch'],
  };
  a['framework/model/misc/dsoftbus/src/wlan_param_monitor.c'] = {
    summary: 'WLAN参数监控实现，提供WLAN参数请求处理和参数监控初始化功能。',
    tags: ['misc', 'dsoftbus', 'wlan-monitor', 'parameter-processing'],
  };

  // Light
  a['framework/model/misc/light/driver/include/light_driver.h'] = {
    summary: '灯光驱动头文件，定义灯光设备信息、灯光效果配置、命令处理列表等核心数据结构与宏。',
    tags: ['misc', 'light-driver', 'header-only', 'type-definition'],
    languageNotes: '支持多种灯光效果类型（闪烁、呼吸、常亮等）和灯光定时器驱动的亮度渐变控制。',
  };
  a['framework/model/misc/light/driver/src/light_driver.c'] = {
    summary: '灯光驱动实现，提供灯光信息解析、GPIO写入、亮度更新、定时器管理、多灯光控制及HDF驱动框架接口。',
    tags: ['misc', 'light-driver', 'gpio-control', 'timer-driven', 'brightness', 'hdf-entry'],
    languageNotes: '使用定时器驱动的PWM模拟实现灯光亮度渐变，支持多个灯光同时独立控制。',
  };

  // Vibrator
  a['framework/model/misc/vibrator/driver/include/vibrator_driver_type.h'] = {
    summary: '振动器驱动类型定义头文件，定义振动效果类型、振动器信息、触觉配置等核心数据结构和枚举。',
    tags: ['misc', 'vibrator', 'type-definition', 'header-only'],
    languageNotes: '支持多种振动模式：一次性振动、周期性振动、预置效果振动和自定义触觉效果。',
  };
  a['framework/model/misc/vibrator/driver/include/vibrator_driver.h'] = {
    summary: '振动器驱动头文件，声明振动器操作注册、启动/停止、效果设置等核心驱动接口。',
    tags: ['misc', 'vibrator', 'header-only', 'interface'],
  };
  a['framework/model/misc/vibrator/driver/include/vibrator_haptic.h'] = {
    summary: '振动器触觉反馈头文件，定义触觉效果数据结构、时序配置和触觉播放控制接口。',
    tags: ['misc', 'vibrator', 'haptic', 'header-only', 'type-definition'],
  };
  a['framework/model/misc/vibrator/driver/include/vibrator_parser.h'] = {
    summary: '振动器配置解析头文件，声明振动器HCS配置解析函数。',
    tags: ['misc', 'vibrator', 'config-parser', 'header-only', 'interface'],
  };
  a['framework/model/misc/vibrator/driver/src/vibrator_driver.c'] = {
    summary: '振动器驱动核心实现，提供振动器操作注册、单次/效果振动控制、状态查询、调制参数使能及HDF驱动框架接口。',
    tags: ['misc', 'vibrator', 'effect-control', 'modulation', 'hdf-entry'],
    languageNotes: '支持启动调制参数（强度/频率可调），实现了完整的振动器生命周期和多种振动模式调度。',
  };
  a['framework/model/misc/vibrator/driver/src/vibrator_haptic.c'] = {
    summary: '振动器触觉反馈实现，解析触觉效果配置、处理触觉时序、启动/停止触觉播放及触觉数据生命周期管理。',
    tags: ['misc', 'vibrator', 'haptic', 'effect-parsing', 'timer-driven'],
    languageNotes: '实现了基于时序数组的触觉效果播放引擎，支持多段触觉序列的定时器驱动执行。',
  };
  a['framework/model/misc/vibrator/driver/src/vibrator_parser.c'] = {
    summary: '振动器配置解析器实现，解析HCS配置中的振动器属性、设备信息和总线配置。',
    tags: ['misc', 'vibrator', 'config-parser', 'hcs-config'],
  };

  // Network common
  a['framework/model/network/common/netdevice/net_device_impl.h'] = {
    summary: '网络设备实现头文件，定义网络设备接口操作集和网络设备实现结构体。',
    tags: ['network', 'net-device', 'header-only', 'type-definition', 'interface'],
  };
  a['framework/model/network/common/netdevice/net_device.c'] = {
    summary: '网络设备核心实现，提供网络设备添加/删除/去初始化、接口地址/MAC设置、收发数据及DHCP控制功能。',
    tags: ['network', 'net-device', 'interface-management', 'dhcp', 'mac-address'],
    languageNotes: '实现了完整的Linux网络设备接口管理框架，支持多网卡实例注册和网络接口状态管理。',
  };

  // Ethernet
  a['framework/model/network/ethernet/include/eth_device.h'] = {
    summary: '以太网设备头文件，定义以太网设备结构体、MAC/PHY配置参数和以太网操作接口。',
    tags: ['network', 'ethernet', 'header-only', 'type-definition'],
  };
  a['framework/model/network/ethernet/src/eth_chip_driver.c'] = {
    summary: '以太网芯片驱动注册实现，提供以太网芯片驱动工厂注册到全局芯片驱动管理器的功能。',
    tags: ['network', 'ethernet', 'chip-driver', 'driver-registration', 'factory-pattern'],
  };

  // ============ BATCH 79 ============
  a['framework/model/network/ethernet/src/eth_device.c'] = {
    summary: '以太网设备实现，解析以太网MAC/PHY/设备实例配置及HCS属性配置，提供网络接口名称获取和设备释放功能。',
    tags: ['network', 'ethernet', 'config-parsing', 'hcs-config', 'device-release'],
  };
  a['framework/model/network/ethernet/src/hdf_eth_core.c'] = {
    summary: 'HDF以太网核心驱动，实现以太网MAC接口初始化、设备初始化/去初始化及HDF驱动框架Bind/Init/Release接口。',
    tags: ['network', 'ethernet', 'core-driver', 'mac-interface', 'hdf-entry'],
    languageNotes: '作为HDF以太网子系统的主入口驱动，负责协调芯片驱动和网络设备层的初始化流程。',
  };

  // WiFi bus interfaces
  a['framework/model/network/wifi/bus/hdf_ibus_intf.c'] = {
    summary: 'WiFi内部总线接口实现，定义内部总线操作的基础框架。',
    tags: ['wifi', 'bus-interface', 'internal-bus'],
  };
  a['framework/model/network/wifi/bus/hdf_pcie_intf.c'] = {
    summary: 'WiFi PCIe总线接口实现，定义PCIe设备基类结构体，提供PCIe总线操作的抽象接口。',
    tags: ['wifi', 'bus-interface', 'pcie', 'type-definition'],
  };
  a['framework/model/network/wifi/bus/hdf_sdio_intf.c'] = {
    summary: 'WiFi SDIO总线接口实现，提供SDIO总线相关的WiFi设备操作框架。',
    tags: ['wifi', 'bus-interface', 'sdio'],
  };
  a['framework/model/network/wifi/bus/hdf_usb_intf.c'] = {
    summary: 'WiFi USB总线接口实现，提供USB总线相关的WiFi设备操作框架。',
    tags: ['wifi', 'bus-interface', 'usb'],
  };

  // WiFi core components
  a['framework/model/network/wifi/core/components/eapol/eapol.c'] = {
    summary: 'WiFi EAPOL协议处理实现，提供EAPOL帧的启用/禁用、发送/接收、队列处理及EAPOL数据结构生命周期管理。',
    tags: ['wifi', 'eapol', 'authentication', 'frame-handling', 'queue-management'],
  };
  a['framework/model/network/wifi/core/components/eapol/eapol.h'] = {
    summary: 'EAPOL组件头文件，定义EAPOL接口结构体和EAPOL数据结构。',
    tags: ['wifi', 'eapol', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/core/components/p2p/p2p.c'] = {
    summary: 'WiFi P2P（WiFi Direct）组件实现，提供P2P连接管理的核心功能。',
    tags: ['wifi', 'p2p', 'wifi-direct', 'peer-to-peer'],
  };
  a['framework/model/network/wifi/core/components/p2p/p2p.h'] = {
    summary: 'P2P组件头文件，声明P2P功能接口。',
    tags: ['wifi', 'p2p', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/core/components/softap/ap.c'] = {
    summary: 'WiFi软AP（SoftAP）组件实现，提供WiFi热点模式的启动、停止和客户端管理功能。',
    tags: ['wifi', 'softap', 'access-point', 'hotspot'],
  };
  a['framework/model/network/wifi/core/components/softap/ap.h'] = {
    summary: '软AP组件头文件，声明WiFi热点模式接口。',
    tags: ['wifi', 'softap', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/core/components/sta/sta.c'] = {
    summary: 'WiFi STA（站点）组件实现，提供WiFi客户端模式的连接、扫描、断开和信号管理功能。',
    tags: ['wifi', 'sta', 'station-mode', 'client'],
  };
  a['framework/model/network/wifi/core/components/sta/sta.h'] = {
    summary: 'STA组件头文件，声明WiFi客户端模式接口。',
    tags: ['wifi', 'sta', 'header-only', 'interface'],
  };

  a['framework/model/network/wifi/core/hdf_wifi_core.c'] = {
    summary: 'HDF WiFi核心驱动，实现WiFi总线初始化、设备初始化/去初始化、接口管理、电源/复位流程及驱动框架生命周期接口。',
    tags: ['wifi', 'core-driver', 'bus-init', 'device-lifecycle', 'power-management', 'hdf-entry'],
    languageNotes: '作为HDF WiFi子系统的主入口驱动，协调总线适配、芯片驱动加载、接口初始化和设备扫描等流程。',
  };
  a['framework/model/network/wifi/core/hdf_wifi_core.h'] = {
    summary: 'HDF WiFi核心头文件，声明WiFi核心初始化和设备管理接口。',
    tags: ['wifi', 'core-driver', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/core/hdf_wlan_sdio.h'] = {
    summary: 'WiFi SDIO接口专用头文件，定义SDIO相关的WiFi操作宏和结构体。',
    tags: ['wifi', 'sdio', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/core/module/wifi_feature.c'] = {
    summary: 'WiFi特性模块实现，提供WiFi功能特性的注册和管理框架。',
    tags: ['wifi', 'feature-module', 'feature-management'],
  };

  // WiFi headers
  a['framework/model/network/wifi/include/hdf_wifi_cmd.h'] = {
    summary: 'WiFi命令定义头文件，定义WiFi控制命令码、命令结构体和事件类型枚举。',
    tags: ['wifi', 'command-definition', 'header-only', 'type-definition'],
    languageNotes: '定义了大量WiFi控制面的命令码和数据结构，包括扫描、连接、断开、信号获取等操作的消息格式。',
  };
  a['framework/model/network/wifi/include/hdf_wifi_config.h'] = {
    summary: 'WiFi配置头文件，定义WiFi设备配置参数结构体和配置宏。',
    tags: ['wifi', 'configuration', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/include/hdf_wlan_config.h'] = {
    summary: 'WLAN配置头文件，定义WLAN设备实例配置、STA/AP/P2P模块配置等顶层配置结构体。',
    tags: ['wifi', 'wlan-config', 'header-only', 'type-definition'],
  };

  // WiFi platform headers
  a['framework/model/network/wifi/platform/include/flow_control.h'] = {
    summary: 'WiFi流量控制头文件，定义WiFi数据流的流控队列、流控参数和流控操作接口。',
    tags: ['wifi', 'flow-control', 'header-only', 'type-definition'],
    languageNotes: '实现了WiFi数据路径的流量控制机制，支持优先级队列和反压控制。',
  };
  a['framework/model/network/wifi/platform/include/hdf_wlan_priority_queue.h'] = {
    summary: 'WLAN优先级队列头文件，声明优先级队列的创建、销毁和操作接口。',
    tags: ['wifi', 'priority-queue', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/platform/include/hdf_wlan_queue.h'] = {
    summary: 'WLAN通用队列头文件，声明WLAN平台使用的通用队列数据结构。',
    tags: ['wifi', 'queue', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/platform/include/hdf_wlan_services.h'] = {
    summary: 'WLAN服务定义头文件，声明WiFi平台服务的服务ID和消息格式定义。',
    tags: ['wifi', 'service-definition', 'header-only', 'type-definition'],
  };

  // ============ BATCH 80 ============
  a['framework/model/network/wifi/platform/include/hdf_wlan_utils.h'] = {
    summary: 'WLAN工具函数头文件，声明网络设备更新、接口名称获取和设备释放等平台工具函数。',
    tags: ['wifi', 'utility', 'header-only', 'interface'],
  };

  // WiFi message subsystem headers
  a['framework/model/network/wifi/platform/include/message/message_config.h'] = {
    summary: '消息系统配置头文件，定义消息节点配置、分发器配置和消息路由配置参数。',
    tags: ['wifi', 'message-system', 'configuration', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/platform/include/message/message_dispatcher.h'] = {
    summary: '消息分发器头文件，声明本地消息分发器的创建、启动、关闭和消息处理接口。',
    tags: ['wifi', 'message-system', 'dispatcher', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/platform/include/message/message_router_inner.h'] = {
    summary: '消息路由器内部头文件，定义消息路由器的内部数据结构（节点表、服务表）和内部操作接口。',
    tags: ['wifi', 'message-system', 'router-internal', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/platform/include/message/message_router.h'] = {
    summary: '消息路由器头文件，声明消息路由器启动/关闭、服务注册/注销和消息发送接口。',
    tags: ['wifi', 'message-system', 'router', 'header-only', 'interface'],
  };
  a['framework/model/network/wifi/platform/include/message/message_types.h'] = {
    summary: '消息类型定义头文件，定义消息上下文、消息映射器、服务信息和节点信息等核心消息数据结构。',
    tags: ['wifi', 'message-system', 'type-definition', 'header-only'],
  };
  a['framework/model/network/wifi/platform/include/message/shared_obj.h'] = {
    summary: '共享对象头文件，定义跨进程共享对象的引用计数管理和操作接口。',
    tags: ['wifi', 'message-system', 'shared-object', 'header-only', 'type-definition'],
  };
  a['framework/model/network/wifi/platform/include/message/sidecar.h'] = {
    summary: 'Sidecar通信代理头文件，定义消息服务的Sidecar代理接口，支持同步/异步/单向消息发送和节点生命周期管理。',
    tags: ['wifi', 'message-system', 'sidecar', 'rpc-proxy', 'header-only', 'type-definition'],
    languageNotes: '实现了跨进程消息通信的代理模式，支持三种消息发送方式：同步调用、异步回调、单向通知。',
  };

  // WiFi platform sources
  a['framework/model/network/wifi/platform/src/hdf_wifi_event.c'] = {
    summary: 'WiFi事件处理实现，提供WiFi事件的接收、分发和处理框架。',
    tags: ['wifi', 'event-handling', 'event-distribution'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_chipdriver_manager.c'] = {
    summary: 'WLAN芯片驱动管理器实现，提供芯片驱动工厂注册和芯片驱动管理器去初始化功能。',
    tags: ['wifi', 'chip-driver', 'driver-manager', 'factory-registration'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_config_parser.c'] = {
    summary: 'WLAN配置解析器完整实现，解析STA/AP/P2P/PHY/电源/复位/总线/芯片等全部WLAN子系统HCS配置。',
    tags: ['wifi', 'config-parser', 'hcs-config', 'wlan-config'],
    languageNotes: '实现了WLAN全子系统配置的层次化解析，涵盖STA、AP、P2P、MAC80211、PHY、电源管理、芯片驱动等多个配置域。',
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_power_manager.c'] = {
    summary: 'WLAN电源管理器实现，提供WiFi芯片的电源激活/去激活、上电/下电控制及电源管理器资源释放。',
    tags: ['wifi', 'power-management', 'chip-power', 'power-control'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_priority_queue.c'] = {
    summary: 'WLAN优先级队列实现，提供优先级队列的销毁和元素压入操作。',
    tags: ['wifi', 'priority-queue', 'data-structure'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_product.c'] = {
    summary: 'WLAN产品管理实现，提供WiFi设备添加、产品初始化/去初始化及广播事件发送功能。',
    tags: ['wifi', 'product-management', 'device-registration', 'event-broadcast'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_reset_manager.c'] = {
    summary: 'WLAN复位管理器实现，提供WiFi芯片复位操作和复位管理器资源释放功能。',
    tags: ['wifi', 'reset-manager', 'chip-reset'],
  };
  a['framework/model/network/wifi/platform/src/hdf_wlan_utils.c'] = {
    summary: 'WLAN工具函数实现，提供网络设备更新、平台接口名称获取和平台网络设备释放功能。',
    tags: ['wifi', 'utility', 'net-device', 'platform-utils'],
  };

  // Message subsystem implementations
  a['framework/model/network/wifi/platform/src/message/message_dispatcher.c'] = {
    summary: '消息分发器实现，提供本地消息分发器的创建/销毁、消息上下文管理、同步/异步消息处理及分发器线程管理。',
    tags: ['wifi', 'message-system', 'dispatcher', 'thread-management', 'async-messaging'],
    languageNotes: '实现了生产者-消费者模式的消息分发器，支持同步和异步两种消息处理模式，使用独立线程运行分发循环。',
  };
  a['framework/model/network/wifi/platform/src/message/message_router.c'] = {
    summary: '消息路由器核心实现，提供服务注册/注销、节点管理、消息路由发送及路由器启动/关闭功能。',
    tags: ['wifi', 'message-system', 'router', 'service-registry', 'message-routing'],
    languageNotes: '实现了完整的消息路由框架，支持本地和远程服务的注册/发现，以及跨节点的消息路由转发。',
  };
  a['framework/model/network/wifi/platform/src/message/nodes/local_node.c'] = {
    summary: '本地消息节点实现，提供本地节点的消息发送、请求/响应处理、服务关闭及节点创建/销毁功能。',
    tags: ['wifi', 'message-system', 'local-node', 'request-response'],
  };
  a['framework/model/network/wifi/platform/src/message/sidecar.c'] = {
    summary: 'Sidecar通信代理实现，提供服务ID/命令提取、消息分发、同步/异步/单向消息发送及服务销毁功能。',
    tags: ['wifi', 'message-system', 'sidecar', 'rpc-proxy', 'message-dispatch'],
  };

  // Sensor
  a['framework/model/sensor/driver/als/sensor_als_driver.c'] = {
    summary: '环境光传感器(ALS)驱动实现，提供ALS芯片操作注册、传感器使能/禁能、数据读取、扩展寄存器配置解析及HDF驱动框架接口。',
    tags: ['sensor', 'als', 'ambient-light', 'register-config', 'hdf-entry'],
    languageNotes: '支持扩展寄存器组配置（按时间/增益分组），实现了传感器模式切换、批量采样和选项设置功能。',
  };
  a['framework/model/sensor/driver/als/sensor_als_driver.h'] = {
    summary: 'ALS驱动头文件，定义ALS驱动数据结构、传感器寄存器配置组和操作接口。',
    tags: ['sensor', 'als', 'header-only', 'type-definition'],
  };
  a['framework/model/sensor/driver/barometer/sensor_barometer_driver.c'] = {
    summary: '气压传感器驱动实现，提供气压计芯片操作注册、传感器使能/禁能、定时器驱动数据采集及HDF驱动框架接口。',
    tags: ['sensor', 'barometer', 'pressure-sensor', 'timer-driven', 'hdf-entry'],
  };
  a['framework/model/sensor/driver/barometer/sensor_barometer_driver.h'] = {
    summary: '气压传感器驱动头文件，定义气压计驱动数据结构和操作接口。',
    tags: ['sensor', 'barometer', 'header-only', 'type-definition'],
  };
  a['framework/model/sensor/driver/common/include/sensor_config_controller.h'] = {
    summary: '传感器配置控制器头文件，声明传感器通用配置控制接口。',
    tags: ['sensor', 'config-controller', 'header-only', 'interface'],
  };

  return a;
}

function buildGraph(batchIndex, extractData, importData) {
  const analysis = buildAnalysis();
  const nodes = [];
  const edges = [];
  const filePaths = new Set();

  for (const r of extractData.results) {
    const path = r.path;
    filePaths.add(path);
    const info = analysis[path] || {};
    const name = fileName(path);
    const comp = complexity(r.totalLines, r.nonEmptyLines, (r.functions || []).length, (r.classes || []).length);

    // Determine tags
    let tags = info.tags || [];
    if (tags.length === 0) {
      tags = ['c-driver', 'hdf-module'];
      if (path.includes('/include/')) tags.push('header-only', 'interface');
      else if (path.includes('/test/')) tags.push('test');
      else tags.push('implementation');
    }

    // File node
    const fileNode = {
      id: 'file:' + path,
      type: 'file',
      name: name,
      filePath: path,
      summary: info.summary || ('HDF驱动框架组件文件：' + name),
      tags: tags,
      complexity: comp,
    };
    if (info.languageNotes) fileNode.languageNotes = info.languageNotes;
    nodes.push(fileNode);

    // Function nodes (significant: >=10 lines or exported)
    const exportedNames = new Set((r.exports || []).map(e => e.name));
    for (const f of (r.functions || [])) {
      const fLen = f.endLine - f.startLine + 1;
      const isExported = exportedNames.has(f.name);
      if (fLen >= 10 || isExported) {
        const fTags = [];
        if (f.name.includes('Init') || f.name.includes('Bind') || f.name.includes('Release')) fTags.push('lifecycle');
        if (f.name.includes('Driver')) fTags.push('driver');
        if (f.name.includes('Parse') || f.name.includes('Config')) fTags.push('config-parsing');
        if (f.name.includes('Power') || f.name.includes('Sleep') || f.name.includes('Standby')) fTags.push('power-management');
        if (f.name.includes('Chip') || f.name.includes('Detect') || f.name.includes('Probe')) fTags.push('device-probe');
        if (f.name.includes('Read') || f.name.includes('Write') || f.name.includes('Get') || f.name.includes('Set')) fTags.push('register-io');
        if (f.name.includes('Dma') || f.name.includes('Buf') || f.name.includes('Urb')) fTags.push('data-transfer');
        if (f.name.includes('Start') || f.name.includes('Stop') || f.name.includes('Enable') || f.name.includes('Disable')) fTags.push('device-control');
        if (f.name.includes('Dispatch') || f.name.includes('Cmd') || f.name.includes('Handle')) fTags.push('command-handler');
        if (f.name.includes('Thread') || f.name.includes('Timer') || f.name.includes('Callback')) fTags.push('async');
        if (f.name.includes('Test') || f.name.includes('SetUp') || f.name.includes('TearDown')) fTags.push('test');
        if (fTags.length === 0) fTags.push('utility');

        // Use Chinese tags for common patterns
        const cnTags = [];
        if (f.name.match(/Init|Bind|Release/)) cnTags.push('生命周期');
        if (f.name.match(/Parse|Config/)) cnTags.push('配置解析');
        if (f.name.match(/Power|Sleep|Standby/)) cnTags.push('电源管理');
        if (f.name.match(/Read|Write|Get|Set/)) cnTags.push('寄存器操作');
        if (f.name.match(/Start|Stop|Enable|Disable/)) cnTags.push('设备控制');
        if (f.name.match(/Dispatch|Cmd|Handle/)) cnTags.push('命令处理');
        if (cnTags.length === 0) cnTags.push('工具函数');

        nodes.push({
          id: 'function:' + path + ':' + f.name,
          type: 'function',
          name: f.name,
          filePath: path,
          lineRange: [f.startLine, f.endLine],
          summary: f.name + '——' + cnTags.join('、') + '函数，位于' + name + '第' + f.startLine + '-' + f.endLine + '行。',
          tags: fTags,
          complexity: complexityForFunc(fLen),
        });
        // contains edge
        edges.push({
          source: 'file:' + path,
          target: 'function:' + path + ':' + f.name,
          type: 'contains',
          direction: 'forward',
          weight: 1.0,
        });
        // exports edge if exported
        if (isExported) {
          edges.push({
            source: 'file:' + path,
            target: 'function:' + path + ':' + f.name,
            type: 'exports',
            direction: 'forward',
            weight: 0.8,
          });
        }
      }
    }

    // Class nodes (significant: >=2 methods or >=20 lines)
    for (const c of (r.classes || [])) {
      const cLen = c.endLine - c.startLine + 1;
      const methodCount = (c.methods || []).length;
      const isExported = exportedNames.has(c.name);
      if ((cLen >= 20 || methodCount >= 2 || isExported) && cLen > 1) {
        const cTags = [];
        if (c.name.includes('Driver') || c.name.includes('Entry')) cTags.push('driver', 'hdf-entry');
        else if (c.name.includes('Ops') || c.name.includes('Interface')) cTags.push('interface', 'operations');
        else if (c.name.includes('Data') || c.name.includes('Info') || c.name.includes('Config')) cTags.push('data-model', 'type-definition');
        else if (c.name.includes('Manager') || c.name.includes('Factory')) cTags.push('manager', 'factory');
        else cTags.push('data-model');

        nodes.push({
          id: 'class:' + path + ':' + c.name,
          type: 'class',
          name: c.name,
          filePath: path,
          lineRange: [c.startLine, c.endLine],
          summary: c.name + '——结构体/类型定义，位于' + name + '。',
          tags: cTags,
          complexity: cLen > 100 ? 'complex' : (cLen > 40 ? 'moderate' : 'simple'),
        });
        // contains edge
        edges.push({
          source: 'file:' + path,
          target: 'class:' + path + ':' + c.name,
          type: 'contains',
          direction: 'forward',
          weight: 1.0,
        });
        // exports edge if exported
        if (isExported) {
          edges.push({
            source: 'file:' + path,
            target: 'class:' + path + ':' + c.name,
            type: 'exports',
            direction: 'forward',
            weight: 0.8,
          });
        }
      }
    }

    // Import edges from batchImportData
    const imports = importData[path] || [];
    for (const imp of imports) {
      edges.push({
        source: 'file:' + path,
        target: 'file:' + imp,
        type: 'imports',
        direction: 'forward',
        weight: 0.7,
      });
    }

    // calls edges from callGraph (only for project-internal calls)
    for (const cg of (r.callGraph || [])) {
      // Only emit calls edges for project-internal calls (skip known external/OS functions)
      const callee = cg.callee;
      const isExternal = /^(HDF_LOG|Osal|DevSvc|LOS_|memset|memcpy|malloc|free|printf|snprintf|strcmp|strncpy|strlen|strstr|atoi|abs|min|max|container_of|DList|HdfSList|HdfSBuf|Platform|__|PRI|HdfDevice|Devmgr|Device|Driver|HdfGet|HdfService|HdfIoService|HdfDevice|HTrim)/.test(callee);
      if (!isExternal) {
        // Look for callee in same file
        const calleeFunc = (r.functions || []).find(f => f.name === callee);
        if (calleeFunc) {
          edges.push({
            source: 'function:' + path + ':' + cg.caller,
            target: 'function:' + path + ':' + callee,
            type: 'calls',
            direction: 'forward',
            weight: 0.8,
          });
        }
      }
    }
  }

  return { nodes, edges };
}

// Main: process all batches
const dispatch = loadDispatch();

for (const batch of dispatch.batches) {
  const bi = batch.batchIndex;
  console.log('Processing batch ' + bi + '...');

  const extractData = loadExtract(bi);
  const importData = batch.batchImportData || {};

  const { nodes, edges } = buildGraph(bi, extractData, importData);

  console.log('  Nodes: ' + nodes.length + ', Edges: ' + edges.length);

  // Check if we need to split
  if (nodes.length <= 60 && edges.length <= 120) {
    const outPath = OUT + '/batch-' + bi + '.json';
    writeFileSync(outPath, JSON.stringify({ nodes, edges }, null, 2));
    console.log('  Wrote single file: ' + outPath);
  } else {
    // Need to split
    const parts = Math.ceil(Math.max(nodes.length / 60, edges.length / 120));
    // Group files alphabetically
    const filePaths = [...new Set(nodes.map(n => n.filePath).filter(Boolean))].sort();
    const filesPerPart = Math.ceil(filePaths.length / parts);

    for (let p = 0; p < parts; p++) {
      const partFiles = new Set(filePaths.slice(p * filesPerPart, (p + 1) * filesPerPart));
      const partNodes = nodes.filter(n => !n.filePath || partFiles.has(n.filePath));
      const partNodeIds = new Set(partNodes.map(n => n.id));
      const partEdges = edges.filter(e => partNodeIds.has(e.source));

      const outPath = OUT + '/batch-' + bi + '-part-' + (p + 1) + '.json';
      writeFileSync(outPath, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2));
      console.log('  Wrote part ' + (p + 1) + '/' + parts + ': ' + outPath + ' (' + partNodes.length + ' nodes, ' + partEdges.length + ' edges)');
    }
  }
}

console.log('Done.');
