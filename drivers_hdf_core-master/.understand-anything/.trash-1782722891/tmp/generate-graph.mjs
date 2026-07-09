// Reads extraction results and batch input to produce knowledge graph nodes and edges
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { dirname } from 'path';

const batchIndex = parseInt(process.argv[2]);
if (isNaN(batchIndex)) {
  console.error('Usage: node generate-graph.mjs <batchIndex>');
  process.exit(1);
}

const projectRoot = process.env.PROJECT_ROOT || 'D:/driver/drivers_hdf_core-master';
const extractPath = `${projectRoot}/.understand-anything/tmp/ua-file-extract-results-${batchIndex}.json`;
const inputPath = `${projectRoot}/.understand-anything/tmp/ua-file-analyzer-input-${batchIndex}.json`;
const outputDir = `${projectRoot}/.understand-anything/intermediate`;

if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

const extractData = JSON.parse(readFileSync(extractPath, 'utf8'));
const inputData = JSON.parse(readFileSync(inputPath, 'utf8'));
const batchImportData = inputData.batchImportData || {};

const nodes = [];
const edges = [];

// Significance filter helpers
function isSignificantFunction(fn, exports) {
  if (!fn || !fn.startLine || !fn.endLine) return false;
  const len = fn.endLine - fn.startLine + 1;
  if (len >= 10) return true;
  // Check if exported
  const isExported = exports ? exports.some(e => e.name === fn.name) : false;
  if (isExported) return true;
  return false;
}

function isSignificantClass(cls) {
  if (!cls) return false;
  const methodCount = (cls.methods || []).length;
  if (methodCount >= 2) return true;
  if (cls.startLine && cls.endLine) {
    const len = cls.endLine - cls.startLine + 1;
    if (len >= 20) return true;
  }
  return false;
}

// Process each file in the extraction results
for (const result of extractData.results) {
  const filePath = result.path;
  const fileName = filePath.split('/').pop();
  const isHeader = filePath.endsWith('.h');
  const isTest = filePath.includes('/test/');
  const isSample = filePath.includes('/sample/');

  // --- FILE NODE ---
  let complexity = 'simple';
  if (result.nonEmptyLines > 200) complexity = 'complex';
  else if (result.nonEmptyLines >= 50) complexity = 'moderate';

  let nodeType = 'file';
  const fc = result.fileCategory || 'code';
  if (fc === 'config') nodeType = 'config';
  else if (fc === 'docs') nodeType = 'document';
  else if (fc === 'infra') nodeType = 'service';
  else if (fc === 'data') nodeType = 'schema';

  // Determine tags
  const tags = [];
  if (isHeader) {
    tags.push('header-file', 'interface-definition');
  } else if (isTest) {
    tags.push('test', 'unit-test');
  } else if (isSample) {
    tags.push('sample', 'example');
  }

  if (filePath.includes('/host/')) tags.push('device-host');
  if (filePath.includes('/manager/')) tags.push('device-manager');
  if (filePath.includes('/shared/')) tags.push('shared-module');
  if (filePath.includes('/include/')) tags.push('public-api');
  if (filePath.includes('/src/')) tags.push('implementation');

  // Domain-specific tags
  if (filePath.includes('/audio/')) tags.push('audio-subsystem');
  if (filePath.includes('/wifi/')) tags.push('wifi-subsystem');
  if (filePath.includes('/bluetooth/')) tags.push('bluetooth-subsystem');
  if (filePath.includes('/camera/')) tags.push('camera-subsystem');
  if (filePath.includes('/net/')) tags.push('network-subsystem');
  if (filePath.includes('/ethernet/')) tags.push('ethernet-subsystem');
  if (filePath.includes('/platform/')) tags.push('platform-driver');
  if (filePath.includes('/osal')) tags.push('os-abstraction');
  if (filePath.includes('/utils/')) tags.push('utility');
  if (filePath.includes('/sec/')) tags.push('security');

  // Ensure we have 3-5 tags
  if (tags.length < 3) {
    if (isHeader) {
      if (!tags.includes('type-definition')) tags.push('type-definition');
    } else {
      if (!tags.includes('driver-framework')) tags.push('driver-framework');
    }
  }
  if (tags.length < 3) tags.push('hdf-core');

  // Trim to 5 max, but keep the most descriptive ones
  const finalTags = tags.slice(0, 5);

  // Summary based on file content
  let summary = '';
  if (isHeader) {
    if (filePath.includes('hdf_pm_reg')) summary = '定义了设备电源管理注册宏和电源状态注册相关接口，用于HDF电源管理框架的注册机制。';
    else if (filePath.includes('hdf_power_manager')) summary = '定义了电源管理器接口，包括PM任务队列管理和电源状态通知机制，用于设备电源状态管理。';
    else if (filePath.includes('hdf_service_observer')) summary = '定义了服务观察者接口，提供服务订阅、发布和记录管理功能，用于HDF服务状态监听。';
    else if (filePath.includes('hdf_service_subscriber')) summary = '定义了服务订阅者接口，用于管理服务订阅者的生命周期和回调通知。';
    else if (filePath.includes('power_state_token')) summary = '定义了电源状态令牌接口，提供唤醒锁管理和电源状态变更通知机制。';
    else if (filePath.includes('vdi_sample1_driver')) summary = 'VDI示例驱动1的头文件，声明了ModuleA结构体和VDI驱动包装接口。';
    else if (filePath.includes('vdi_sample1_symbol')) summary = 'VDI符号示例1的头文件，声明了ModuleA1结构体及相关VdiWrapper类型。';
    else if (filePath.includes('vdi_sample2_driver')) summary = 'VDI示例驱动2的头文件，声明了VdiSample和VdiWrapperB等C++驱动接口结构。';
    // framework/include/ headers - platform interface definitions
    else if (filePath.includes('include/audio/audio_codec_if')) summary = '定义音频编解码器（Codec）统一驱动接口，包括解码/编码控制、音量调节和音频通路配置等操作。';
    else if (filePath.includes('include/audio/audio_dai_if')) summary = '定义数字音频接口（DAI）统一驱动接口，包含DAI配置、通道设置、时钟控制和音频流参数配置。';
    else if (filePath.includes('include/audio/audio_dsp_if')) summary = '定义DSP（数字信号处理器）统一驱动接口，包含DSP编解码器服务管理、智能功放接口和代理管理。';
    else if (filePath.includes('include/audio/audio_platform_if')) summary = '定义音频平台统一驱动接口，包含平台初始化、流控制、DMA配置、音频路由和电源管理功能。';
    else if (filePath.includes('include/bluetooth')) summary = '定义蓝牙芯片统一驱动接口，包含蓝牙传输协议、芯片配置和芯片控制操作。';
    else if (filePath.includes('include/camera/camera_product')) summary = '定义摄像头产品级统一驱动接口，包含传感器、ISP和闪光灯配置及控制操作。';
    else if (filePath.includes('include/ethernet/eth_chip_driver')) summary = '定义以太网芯片驱动统一接口，包含MAC地址管理、芯片初始化和帧收发操作。';
    else if (filePath.includes('include/net/hdf_netbuf')) summary = '定义HDF网络缓冲区管理接口，包含netbuf的分配、释放、数据操作和队列管理功能。';
    else if (filePath.includes('include/net/net_device')) summary = '定义网络设备统一驱动接口，包含完整的Linux风格net_device操作结构体和网络设备管理API。';
    else if (filePath.includes('include/osal')) summary = '定义操作系统抽象层（OSAL）接口，包含文件操作、固件加载、IRQ管理、IO操作和字符设备等跨平台封装。';
    else if (filePath.includes('osal.h')) summary = '操作系统抽象层聚合头文件，统一引用所有OSAL子模块接口，为驱动提供跨平台OS调用。';
    // platform interface headers
    else if (filePath.includes('include/platform/adc_if')) summary = '定义ADC（模数转换器）统一驱动接口，包含ADC设备打开、读取和关闭操作。';
    else if (filePath.includes('include/platform/can_if')) summary = '定义CAN总线统一驱动接口，包含CAN控制器配置、消息收发和总线状态管理。';
    else if (filePath.includes('include/platform/clock_if')) summary = '定义时钟管理统一驱动接口，包含时钟源的使能、禁用、频率设置和获取操作。';
    else if (filePath.includes('include/platform/dac_if')) summary = '定义DAC（数模转换器）统一驱动接口，包含DAC设备打开、写入和关闭操作。';
    else if (filePath.includes('include/platform/emmc_if')) summary = '定义eMMC存储统一驱动接口，包含eMMC设备的初始化、读写、擦除和分区管理操作。';
    else if (filePath.includes('include/platform/gpio_if')) summary = '定义GPIO统一驱动接口，包含引脚方向设置、电平读写、中断配置和复用功能设置。';
    else if (filePath.includes('include/platform/hdmi_if')) summary = '定义HDMI统一驱动接口，包含显示模式设置、色彩空间配置、音频回传和EDID管理等完整HDMI操作集。';
    else if (filePath.includes('include/platform/i2c_if')) summary = '定义I2C总线统一驱动接口，包含I2C消息传输、设备地址配置和总线锁定机制。';
    else if (filePath.includes('include/platform/i2s_if')) summary = '定义I2S音频总线统一驱动接口，包含采样率、通道数、数据格式和主从模式配置。';
    else if (filePath.includes('include/platform/i3c_if')) summary = '定义I3C总线统一驱动接口，包含I3C CCC命令、私有读写和动态地址分配等完整I3C协议操作。';
    else if (filePath.includes('include/platform/mipi_csi_if')) summary = '定义MIPI CSI统一驱动接口，包含CSI数据传输、分辨率配置、虚拟通道和DPHY配置。';
    else if (filePath.includes('include/platform/mipi_dsi_if')) summary = '定义MIPI DSI统一驱动接口，包含DSI命令/视频模式、像素格式配置、中断管理和DPHY参数设置。';
    else if (filePath.includes('include/platform/mmc_if')) summary = '定义MMC/SD存储统一驱动接口，包含MMC/SD卡初始化、读写和命令传输操作。';
    else if (filePath.includes('include/platform/pcie_if')) summary = '定义PCIe总线统一驱动接口，包含PCIe设备扫描、配置空间访问、DMA传输和中断管理。';
    else if (filePath.includes('include/platform/pin_if')) summary = '定义引脚管理统一驱动接口，包含引脚功能配置和引脚组管理操作。';
    else if (filePath.includes('include/platform/platform_if')) summary = '定义平台设备基础驱动接口，提供平台设备的通用操作入口和设备属性访问。';
    else if (filePath.includes('include/platform/pwm_if')) summary = '定义PWM（脉宽调制）统一驱动接口，包含PWM通道配置、周期/占空比设置和使能控制。';
    else if (filePath.includes('include/platform/regulator_if')) summary = '定义电压调节器统一驱动接口，包含电压调节器的使能、禁用、电压设置和电流限制配置。';
    else if (filePath.includes('include/platform/rtc_base')) summary = '定义RTC基础数据结构，包含时间和日期结构体定义及RTC功能常量。';
    else if (filePath.includes('include/platform/rtc_if')) summary = '定义RTC（实时时钟）统一驱动接口，包含时间读取/设置、闹钟管理和中断配置。';
    else if (filePath.includes('include/platform/sdio_if')) summary = '定义SDIO统一驱动接口，包含SDIO设备初始化、命令传输、中断和块I/O操作。';
    else if (filePath.includes('include/platform/spi_if')) summary = '定义SPI总线统一驱动接口，包含SPI消息构造、传输配置、模式设置和全双工通信操作。';
    else if (filePath.includes('include/platform/timer_if')) summary = '定义硬件定时器统一驱动接口，包含定时器创建、启动、停止和周期配置操作。';
    else if (filePath.includes('include/platform/uart_if')) summary = '定义UART串口统一驱动接口，包含波特率配置、数据位/停止位设置、流控制和收发操作。';
    else if (filePath.includes('include/platform/watchdog_if')) summary = '定义看门狗统一驱动接口，包含看门狗的启动、停止、喂狗和超时时间配置操作。';
    // util/wifi headers
    else if (filePath.includes('include/utils/hcs_macro')) summary = '定义HCS配置解析宏工具集，提供从HCS配置源读取设备属性、服务和驱动信息的便捷宏。';
    else if (filePath.includes('include/utils/hdf_workqueue')) summary = '定义HDF工作队列接口，提供延迟工作、周期工作和一次性工作提交机制，支持异步任务处理。';
    else if (filePath.includes('include/wifi/hdf_ibus_intf')) summary = '定义WiFi内部总线接口，提供SDIO/USB等总线层的WiFi数据通路抽象。';
    else if (filePath.includes('include/wifi/hdf_wifi_event')) summary = '定义WiFi事件管理接口，包含WiFi驱动事件报告、状态通知和新设备扫描事件处理。';
    else if (filePath.includes('include/wifi/hdf_wifi_product')) summary = '定义WiFi产品级驱动接口，包含WiFi芯片特定操作的工厂方法和产品信息结构。';
    else if (filePath.includes('include/wifi/hdf_wlan_chipdriver_manager')) summary = '定义WLAN芯片驱动管理器接口，负责WiFi芯片驱动的注册、加载、卸载和能力查询。';
    else if (filePath.includes('include/wifi/hdf_wlan_power_manager')) summary = '定义WLAN电源管理器接口，为WiFi芯片提供低功耗状态管理和电源控制功能。';
    else if (filePath.includes('include/wifi/hdf_wlan_reset_manager')) summary = '定义WLAN复位管理器接口，提供WiFi芯片软复位和硬件复位机制。';
    else if (filePath.includes('include/wifi/wifi_inc')) summary = 'WiFi模块通用头文件，定义WiFi相关的状态枚举、结构体、类型别名和函数类型声明。';
    else if (filePath.includes('include/wifi/wifi_mac80211_ops')) summary = '定义WiFi MAC80211操作接口，提供完整的802.11协议栈软MAC操作集，包含信道切换、扫描、连接和密钥管理。';
    else if (filePath.includes('include/wifi/wifi_module_config')) summary = '定义WiFi模块配置接口，包含WiFi特性支持和能力配置的声明。';
    else if (filePath.includes('include/wifi/wifi_module')) summary = '定义WiFi模块主接口，包含WiFi模块的初始化、去初始化、状态管理和特性能力查询。';
    // audio model headers
    else if (filePath.includes('audio/common/include/audio_codec_base')) summary = '定义音频编解码器（Codec）基础接口，包含编解码器控制方法集和基类操作函数。';
    else if (filePath.includes('audio/common/include/audio_dai_base')) summary = '定义数字音频接口（DAI）基础接口，包含DAI的操作方法集和数据配置结构体。';
    else if (filePath.includes('audio/common/include/audio_dma_base')) summary = '定义音频DMA基础接口，包含DMA数据传输的方法集和缓冲区管理结构体。';
    else if (filePath.includes('audio/common/include/audio_driver_log')) summary = '音频驱动日志宏定义，提供音频子系统的统一日志打印接口和驱动名称宏。';
    else if (filePath.includes('audio/common/include/audio_dsp_base')) summary = '定义音频DSP基础接口，包含DSP操作函数指针集和DSP服务代理结构体。';
    else if (filePath.includes('audio/common/include/audio_platform_base')) summary = '定义音频平台基础接口，包含平台操作方法集、DMA管理、渲染/捕获控制和平台周期操作。';
    else if (filePath.includes('audio/core/include/audio_control')) summary = '定义音频控制接口，包含音量、增益、静音和编解码器按键事件的统一控制管理。';
    else if (filePath.includes('audio/core/include/audio_core')) summary = '定义音频核心模块接口，提供音频驱动的初始化入口和音频管理器生命周期管理。';
    else if (filePath.includes('audio/core/include/audio_host')) summary = '定义音频宿主（Host）接口，包含音频设备管理、流控制和编解码器/DAI/DMA/Platform绑定。';
    else if (filePath.includes('audio/core/include/audio_parse')) summary = '定义音频配置解析接口，从HCS/HCS宏配置源解析音频设备树和音频控件配置数据。';
    else if (filePath.includes('audio/dispatch/include/audio_control_dispatch')) summary = '定义音频控制派发接口，将音频控制命令从服务层派发到具体的编解码器驱动实现。';
    else if (filePath.includes('audio/dispatch/include/audio_stream_dispatch')) summary = '定义音频流派发接口，将音频流操作（播放/录音）从服务层派发到具体的驱动实现。';
    else if (filePath.includes('audio/hdmi/include')) summary = '定义HDMI音频编解码器接口，包含HDMI音频参数的获取/设置和编解码器操作方法集。';
    // devhost/devmgr shared headers
    else if (filePath.includes('shared/include/devhost_service_if')) summary = '定义设备宿主服务接口（对象基类），声明DevHost服务的抽象方法，由具体实现继承。';
    else if (filePath.includes('shared/include/device_token_if')) summary = '定义设备令牌接口（对象基类），声明DeviceToken的含虚方法，提供统一的令牌操作协议。';
    else if (filePath.includes('shared/include/devmgr_service_if')) summary = '定义设备管理器服务接口（对象基类），声明DevMgr服务的核心抽象方法集合。';
    else if (filePath.includes('shared/include/devsvc_manager_if')) summary = '定义设备服务管理器接口（对象基类），声明DevSvcManager服务的抽象方法。';
    else if (filePath.includes('shared/include/hdf_attribute_macro')) summary = '定义了HDF属性宏工具集，提供属性获取相关的宏定义，简化配置属性的读取操作。';
    else if (filePath.includes('shared/include/hdf_attribute_manager')) summary = '定义了HDF属性管理器接口，负责管理HDF设备属性的读写、解析和访问控制。';
    else if (filePath.includes('shared/include/hdf_object_manager')) summary = '定义了HDF对象管理器接口，提供对象的注册、查找和生命周期管理的基础设施。';
    else if (filePath.includes('shared/include/hdf_power_state')) summary = '定义了HDF电源状态相关数据结构和枚举，用于描述设备的电源状态转换。';
    else if (filePath.includes('shared/include/hdf_service_info')) summary = '定义了HDF服务信息结构体，描述设备发布服务的元数据（服务名、设备ID、策略等）。';
    else if (filePath.includes('shared/include/hdf_service_record')) summary = '定义了HDF服务记录结构体，对发布的服务进行追踪记录，包含设备和令牌信息。';
    else if (filePath.includes('shared/include/hdf_service_status_inner')) summary = '定义了服务状态变更内部数据结构，用于在内部模块间传递服务状态信息。';
    else if (filePath.includes('shared/include/power_state_token_if')) summary = '定义了电源状态令牌接口（对象基类），提供唤醒锁获取/释放和电源管理的抽象方法。';
    // manager headers
    else if (filePath.includes('manager/include/devhost_service_clnt')) summary = '定义DevHost服务客户端接口，提供设备宿主服务的客户端代理，管理宿主状态和客户端对象获取。';
    else if (filePath.includes('manager/include/device_token_clnt')) summary = '定义设备令牌客户端接口，提供DeviceToken的客户端代理，用于远程访问设备令牌信息。';
    else if (filePath.includes('manager/include/devmgr_service')) summary = '定义设备管理器服务接口，作为DevMgr服务的核心头文件，声明服务生命周期和操作函数。';
    else if (filePath.includes('manager/include/devsvc_listener_holder')) summary = '定义设备服务监听器持有者接口，管理服务状态监听器的注册、注销和事件分发。';
    else if (filePath.includes('manager/include/devsvc_manager_ext')) summary = '定义设备服务管理器扩展接口，提供DevSvcManager服务的扩展操作和能力增强。';
    else if (filePath.includes('manager/include/devsvc_manager')) summary = '定义设备服务管理器核心接口，提供完整的DevSvcManager服务操作声明。';
    else if (filePath.includes('manager/include/hdf_driver_installer')) summary = '定义驱动安装器接口，负责驱动的动态安装、注册和驱动包管理功能。';
    else if (filePath.includes('manager/include/hdf_host_info')) summary = '定义了宿主信息管理接口，封装设备宿主相关的元数据信息（宿主ID、名称等）。';
    else if (filePath.includes('manager/include/power_state_token_clnt')) summary = '定义电源状态令牌客户端接口，提供电源令牌的网络客户端代理，用于远程电源管理。';
    else if (filePath.includes('sec/include/hdf_sec')) summary = '定义HDF安全模块接口，提供安全相关的设备访问校验和能力控制功能。';
    // test headers
    else if (isTest && isHeader) summary = '单元测试辅助头文件，定义测试桩、模拟对象或测试数据常量。';
    else summary = 'C头文件，定义了HDF框架的核心数据结构和接口声明。';
  } else if (isTest) {
    if (filePath.includes('hdf_vdi_test')) summary = 'VDI驱动框架单元测试，验证VDI（虚拟驱动接口）加载、符号查找和模块生命周期功能。';
    else if (filePath.includes('hdf_ioservice_test')) summary = 'IO服务单元测试套件，验证HDF IO服务的远程通信、序列化和服务调用机制。';
    else if (filePath.includes('hdf_lite_manager_test')) summary = '轻量管理器单元测试，验证HDF Lite版本管理器的核心功能和行为。';
    else if (filePath.includes('hdf_pm_test')) summary = '电源管理单元测试，验证PM任务队列、电源状态转换和唤醒锁管理功能。';
    else if (filePath.includes('hdf_remote_adapter_test')) summary = '远程适配器单元测试，验证HDF远程设备访问适配器的网络通信和数据传输功能。';
    else if (filePath.includes('hdf_sbuf_test')) summary = '序列化缓冲区单元测试，验证HDF sbuf序列化/反序列化机制的完整性和正确性。';
    else if (filePath.includes('hdf_core_shared_test')) summary = '核心共享模块单元测试，验证HDF共享基础构件（对象管理、服务记录等）的功能。';
    else if (filePath.includes('devmgr_uevent_test')) summary = '设备管理器uevent事件单元测试，验证DevMgr的uevent事件处理和上报机制。';
    else summary = 'HDF框架的单元测试文件，验证核心驱动框架功能的正确性。';
  } else if (isSample) {
    summary = 'VDI驱动示例实现，展示如何使用HDF的VDI（虚拟驱动接口）机制实现驱动模块。';
  } else if (filePath.includes('devhost_service')) {
    summary = '设备宿主服务核心实现，负责设备的添加、删除、启动以及电源管理通知处理。';
  } else if (filePath.includes('devmgr_service_clnt')) {
    summary = '设备管理服务客户端实现，提供与DevMgr服务通信的客户端接口，包括设备附着和分离。';
  } else if (filePath.includes('devsvc_manager_clnt')) {
    summary = '设备服务管理客户端实现，提供服务注册、更新、订阅和移除的客户端代理接口。';
  } else if (filePath.includes('hdf_device_node')) {
    summary = '设备节点管理核心实现，负责设备节点的构造、启动、服务发布和电源状态监听管理。';
  } else if (filePath.includes('hdf_device_object')) {
    summary = '设备对象管理实现，提供设备对象的注册、注销、服务发布、电源管理和接口描述设置功能。';
  } else if (filePath.includes('hdf_device_token')) {
    summary = '设备令牌实现，管理设备令牌的构造、释放和内存回收。';
  } else if (filePath.includes('hdf_device.c')) {
    summary = 'HDF设备核心实现，管理设备的附着、分离、设备ID分配和设备节点生命周期。';
  } else if (filePath.includes('hdf_driver_loader')) {
    summary = '驱动加载器实现，负责动态加载和注册驱动入口，并提供驱动回收功能。';
  } else if (filePath.includes('hdf_load_vdi')) {
    summary = 'VDI加载实现，负责动态加载VDI共享库并获取VDI版本信息。';
  } else if (filePath.includes('hdf_observer_record')) {
    summary = '服务观察者记录管理实现，提供服务订阅者通知、记录比较和回收机制。';
  } else if (filePath.includes('hdf_power_manager')) {
    summary = '电源管理器实现，包含PM任务队列管理、电源状态任务调度和初始化逻辑。';
  } else if (filePath.includes('hdf_service_observer')) {
    summary = '服务观察者核心实现，管理服务订阅和发布，使用哈希表和互斥锁保证线程安全。';
  } else if (filePath.includes('hdf_service_subscriber')) {
    summary = '服务订阅者实现，管理订阅者的内存分配和回收。';
  } else if (filePath.includes('power_state_token')) {
    summary = '电源状态令牌实现，管理唤醒锁的获取/释放和电源状态转换（休眠/唤醒/打盹）。';
  } else if (filePath.includes('hdf_device_token')) {
    summary = '设备令牌实现，管理设备令牌的生命周期和内存释放。';
  } else if (filePath.includes('audio/common/src/audio_codec_base')) {
    summary = '音频编解码器（Codec）基础层实现，包含编解码器控制方法派发、寄存器读写和音量管理核心逻辑。';
  } else if (filePath.includes('audio/common/src/audio_dai_base')) {
    summary = '数字音频接口（DAI）基础层实现，提供DAI配置参数设置和通道控制的核心逻辑。';
  } else if (filePath.includes('audio/common/src/audio_dma_base')) {
    summary = '音频DMA基础层实现，管理DMA缓冲区的分配/释放和数据传输的周期控制。';
  } else if (filePath.includes('audio/common/src/audio_dsp_base')) {
    summary = '音频DSP基础层实现，提供DSP代理管理、服务注册和智能功放控制的核心逻辑。';
  } else if (filePath.includes('audio/common/src/audio_platform_base')) {
    summary = '音频平台基础层实现，包含平台渲染/捕获、DMA操作和平台周期驱动的完整实现。';
  } else if (filePath.includes('audio/core/src/audio_core')) {
    summary = '音频核心模块实现，管理音频驱动全局初始化、音频管理器生命周期和设备树解析入口。';
  } else if (filePath.includes('audio/core/src/audio_host')) {
    summary = '音频宿主（Host）实现，管理音频设备注册、编解码器/DAI/DMA绑定和音频流控制。';
  } else if (filePath.includes('audio/core/src/audio_parse')) {
    summary = '音频配置解析实现，负责从HCS配置文件解析音频设备树、编解码器定义和控件配置。';
  } else if (filePath.includes('audio/dispatch/src/audio_control_dispatch')) {
    summary = '音频控制派发实现，将音量/增益/静音控制从用户态派发到编解码器驱动层执行。';
  } else if (filePath.includes('audio/dispatch/src/audio_stream_dispatch')) {
    summary = '音频流派发实现，将播放/录音流操作从用户态派发到DAI/Platform驱动层执行。';
  } else if (filePath.includes('shared/src/hdf_device_info')) {
    summary = '设备信息服务实现，提供设备信息的初始化和设备信息访问功能。';
  } else if (filePath.includes('shared/src/hdf_io_service')) {
    summary = 'IO服务实现，提供HDF IO服务的核心功能和通信机制。';
  } else if (filePath.includes('shared/src/hdf_object_manager')) {
    summary = 'HDF对象管理器实现，提供对象注册、查找和引用计数的核心管理逻辑。';
  } else if (filePath.includes('shared/src/hdf_service_record')) {
    summary = '服务记录实现，提供服务记录的创建、查询和引用管理功能。';
  } else if (filePath.includes('shared/src/ioserstat_listener')) {
    summary = 'IO服务状态监听器实现，监听IO服务的连接状态变化并触发回调通知。';
  } else if (filePath.includes('shared/src/service_status')) {
    summary = '服务状态管理实现，维护和查询服务状态的变更与通知。';
  } else if (filePath.includes('shared/src/svcmgr_ioservice')) {
    summary = '服务管理器IO服务实现，提供服务管理器与底层IO服务之间的桥接通信能力。';
  } else if (filePath.includes('devhost_service_clnt.c')) {
    summary = '设备宿主服务客户端实现，提供设备状态的远程查询和宿主服务的客户端访问。';
  } else if (filePath.includes('servstat_listener_holder')) {
    summary = '服务状态监听器持有者实现，管理服务状态监听器的注册表和事件分发逻辑。';
  } else if (filePath.includes('devsvc_manager_ext.c')) {
    summary = '设备服务管理器扩展实现，提供服务管理器的扩展操作和增强能力。';
  } else if (filePath.includes('devsvc_manager.c')) {
    summary = '设备服务管理器核心实现，包含服务的注册、查询、订阅、状态跟踪和IPC通信。';
  } else if (filePath.includes('driver_manager.c')) {
    summary = '驱动管理器实现，负责驱动的注册、加载、卸载和驱动列表的统一管理。';
  } else if (filePath.includes('hdf_driver_installer.c')) {
    summary = '驱动安装器实现，提供驱动的动态安装、包管理和路径解析功能。';
  } else if (filePath.includes('hdf_host_info.c')) {
    summary = '宿主信息管理实现，提供设备宿主元数据的构造、访问和序列化功能。';
  } else if (filePath.includes('power_state_token_clnt.c')) {
    summary = '电源状态令牌客户端实现，提供电源令牌的远程代理访问能力。';
  } else if (filePath.includes('devmgr_service.c')) {
    summary = '设备管理器服务核心实现，包含设备管理器的完整生命周期、设备附着/分离和uevent管理。';
  } else if (filePath.includes('device_token_clnt.c')) {
    summary = '设备令牌客户端实现，提供设备令牌的远程查询和操作代理。';
  } else summary = 'HDF框架的核心实现文件。';

  // Node type
  const fileNodeType = isHeader && filePath.includes('/include/') ? 'file' : 'file';

  nodes.push({
    id: `file:${filePath}`,
    type: fileNodeType,
    name: fileName,
    filePath: filePath,
    summary: summary,
    tags: finalTags,
    complexity: complexity
  });

  // --- FUNCTION NODES ---
  const functions = result.functions || [];
  const exports = result.exports || [];
  const classes = result.classes || [];

  for (const fn of functions) {
    if (isSignificantFunction(fn, exports)) {
      const fnTags = [];
      const isExported = exports.some(e => e.name === fn.name);
      if (isExported) fnTags.push('exported-function');
      if (fn.name.includes('Construct') || fn.name.includes('Init')) fnTags.push('constructor');
      if (fn.name.includes('Destruct') || fn.name.includes('Release') || fn.name.includes('Free')) fnTags.push('destructor');
      if (fn.name.includes('Power') || fn.name.includes('Pm') || fn.name.includes('Wake')) fnTags.push('power-management');
      if (fn.name.includes('Service') || fn.name.includes('Publish') || fn.name.includes('Subscribe')) fnTags.push('service-management');
      if (fn.name.includes('Device') || fn.name.includes('Node') || fn.name.includes('Driver')) fnTags.push('device-management');

      if (fnTags.length < 2) fnTags.push('utility');

      let fnSummary = '';
      if (fn.name.includes('Construct')) fnSummary = `构造并初始化${fn.name.replace('Construct', '')}对象。`;
      else if (fn.name.includes('Destruct')) fnSummary = `析构并释放${fn.name.replace('Destruct', '')}对象的资源。`;
      else if (fn.name.includes('Init')) fnSummary = `初始化${fn.name.replace('Init', '')}系统组件。`;
      else if (fn.name.includes('Release') || fn.name.includes('Free')) fnSummary = `释放${fn.name.replace(/Release|Free/, '')}相关资源。`;
      else if (fn.name.includes('Add') || fn.name.includes('Register')) fnSummary = `注册或添加${fn.name.includes('Device') ? '设备' : ''}${fn.name.includes('Service') ? '服务' : ''}${fn.name.includes('Power') ? '电源监听器' : ''}到系统中。`;
      else if (fn.name.includes('Del') || fn.name.includes('Remove') || fn.name.includes('Unregister')) fnSummary = `从系统中移除${fn.name.includes('Device') ? '设备' : ''}${fn.name.includes('Service') ? '服务' : ''}${fn.name.includes('Power') ? '电源监听器' : ''}。`;
      else if (fn.name.includes('Publish')) fnSummary = `发布或广播${fn.name.includes('Local') ? '本地' : fn.name.includes('Public') ? '公共' : ''}服务到服务管理器。`;
      else if (fn.name.includes('Subscribe')) fnSummary = `订阅指定服务或事件，注册回调函数。`;
      else if (fn.name.includes('Attach')) fnSummary = `将设备节点或驱动附着到设备管理器。`;
      else if (fn.name.includes('Detach')) fnSummary = `将设备节点或驱动从设备管理器分离。`;
      else if (fn.name.includes('Launch') || fn.name.includes('Start')) fnSummary = `启动设备节点或服务。`;
      else if (fn.name.includes('Notify') || fn.name.includes('PowerStateChange')) fnSummary = `通知电源状态变化，驱动设备状态切换。`;
      else if (fn.name.includes('Acquire') && fn.name.includes('WakeLock')) fnSummary = `获取唤醒锁，防止设备进入休眠状态。`;
      else if (fn.name.includes('Release') && fn.name.includes('WakeLock')) fnSummary = `释放唤醒锁，允许设备进入休眠状态。`;
      else fnSummary = `${fn.name}的实现函数。`;

      nodes.push({
        id: `function:${filePath}:${fn.name}`,
        type: 'function',
        name: fn.name,
        filePath: filePath,
        lineRange: [fn.startLine, fn.endLine],
        summary: fnSummary,
        tags: fnTags.slice(0, 5),
        complexity: (fn.endLine - fn.startLine + 1) >= 30 ? 'moderate' : 'simple'
      });

      // contains edge
      edges.push({
        source: `file:${filePath}`,
        target: `function:${filePath}:${fn.name}`,
        type: 'contains',
        direction: 'forward',
        weight: 1.0
      });

      // exports edge if exported
      if (isExported) {
        edges.push({
          source: `file:${filePath}`,
          target: `function:${filePath}:${fn.name}`,
          type: 'exports',
          direction: 'forward',
          weight: 0.8
        });
      }
    }
  }

  // --- CLASS NODES ---
  for (const cls of classes) {
    if (isSignificantClass(cls)) {
      const clsIsExported = exports.some(e => e.name === cls.name);
      const clsTags = ['data-structure'];
      if (clsIsExported) clsTags.push('exported-type');

      nodes.push({
        id: `class:${filePath}:${cls.name}`,
        type: 'class',
        name: cls.name,
        filePath: filePath,
        lineRange: [cls.startLine, cls.endLine],
        summary: `定义了${cls.name}数据结构，包含字段: ${(cls.properties || []).join(', ')}。`,
        tags: clsTags.slice(0, 5),
        complexity: 'simple'
      });

      edges.push({
        source: `file:${filePath}`,
        target: `class:${filePath}:${cls.name}`,
        type: 'contains',
        direction: 'forward',
        weight: 1.0
      });

      if (clsIsExported) {
        edges.push({
          source: `file:${filePath}`,
          target: `class:${filePath}:${cls.name}`,
          type: 'exports',
          direction: 'forward',
          weight: 0.8
        });
      }
    }
  }

  // --- EXPORTS for unnamed/struct exports without node ---
  for (const exp of exports) {
    // Check if this export wasn't already handled by a function or class node
    const isFnExport = functions.some(f => f.name === exp.name && isSignificantFunction(f, exports));
    const isClsExport = classes.some(c => c.name === exp.name && isSignificantClass(c));
    if (!isFnExport && !isClsExport) {
      // This could be a type/struct export - create a class node for it
      const matchingClass = classes.find(c => c.name === exp.name);
      if (matchingClass) {
        // Export a class that isn't "significant" but is exported — still create the node
        const clsTags = ['data-structure', 'exported-type'];
        nodes.push({
          id: `class:${filePath}:${exp.name}`,
          type: 'class',
          name: exp.name,
          filePath: filePath,
          lineRange: matchingClass.startLine && matchingClass.endLine ? [matchingClass.startLine, matchingClass.endLine] : undefined,
          summary: `定义了${exp.name}结构体/类型。`,
          tags: clsTags,
          complexity: 'simple'
        });

        edges.push({
          source: `file:${filePath}`,
          target: `class:${filePath}:${exp.name}`,
          type: 'contains',
          direction: 'forward',
          weight: 1.0
        });

        edges.push({
          source: `file:${filePath}`,
          target: `class:${filePath}:${exp.name}`,
          type: 'exports',
          direction: 'forward',
          weight: 0.8
        });
      }
    }
  }

  // --- IMPORT EDGES ---
  const imports = batchImportData[filePath] || [];
  for (const imp of imports) {
    edges.push({
      source: `file:${filePath}`,
      target: `file:${imp}`,
      type: 'imports',
      direction: 'forward',
      weight: 0.7
    });
  }
}

// --- OUTPUT ---
const nodeCount = nodes.length;
const edgeCount = edges.length;
const maxNodesPerPart = 60;
const maxEdgesPerPart = 120;

if (nodeCount <= maxNodesPerPart && edgeCount <= maxEdgesPerPart) {
  writeFileSync(`${outputDir}/batch-${batchIndex}.json`, JSON.stringify({ nodes, edges }, null, 2));
  console.log(`Wrote batch-${batchIndex}.json: ${nodeCount} nodes, ${edgeCount} edges`);
} else {
  const parts = Math.ceil(Math.max(nodeCount / maxNodesPerPart, edgeCount / maxEdgesPerPart));

  // Sort files alphabetically
  const filePaths = [...new Set(nodes.filter(n => n.filePath).map(n => n.filePath))].sort();
  const chunkSize = Math.ceil(filePaths.length / parts);

  for (let k = 0; k < parts; k++) {
    const chunkFiles = new Set(filePaths.slice(k * chunkSize, (k + 1) * chunkSize));
    const partNodes = nodes.filter(n => !n.filePath || chunkFiles.has(n.filePath));
    const partNodeIds = new Set(partNodes.map(n => n.id));
    const partEdges = edges.filter(e => partNodeIds.has(e.source));

    writeFileSync(`${outputDir}/batch-${batchIndex}-part-${k + 1}.json`, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2));
    console.log(`Wrote batch-${batchIndex}-part-${k + 1}.json: ${partNodes.length} nodes, ${partEdges.length} edges`);
  }
}
