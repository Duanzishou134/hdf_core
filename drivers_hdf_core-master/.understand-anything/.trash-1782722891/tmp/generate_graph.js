const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = 'D:/driver/drivers_hdf_core-master';
const TMP = path.join(PROJECT_ROOT, '.understand-anything', 'tmp');
const INTERMEDIATE = path.join(PROJECT_ROOT, '.understand-anything', 'intermediate');

// Load dispatch data for batch listing
const dispatch = JSON.parse(fs.readFileSync(path.join(TMP, 'dispatch-group-1.json'), 'utf8'));

// Semantic knowledge about the OpenHarmony HDF project - used to generate summaries and tags
// Key: file path, Value: { summary, tags }
const fileKnowledge = {
  // Batch 6: Input driver subsystem
  'framework/model/input/driver/event_hub.c': {
    summary: '输入事件分发中枢，实现事件包的缓存、组装与上报机制，将设备产生的事件通过工作队列异步发送至HDF框架。',
    tags: ['input-event', 'event-dispatch', 'work-queue', 'hotplug']
  },
  'framework/model/input/driver/event_hub.h': {
    summary: '输入事件中心头文件，定义各类输入事件的上报接口（ReportAbs、ReportKey、ReportRel等），供输入设备驱动调用。',
    tags: ['input-event', 'header', 'api-interface']
  },
  'framework/model/input/driver/hdf_encoder.c': {
    summary: '旋转编码器输入设备驱动实现，包括GPIO中断响应、编码器状态检测与输入事件上报、设备注册与生命周期管理。',
    tags: ['input-driver', 'encoder', 'gpio-interrupt', 'hdf-driver']
  },
  'framework/model/input/driver/hdf_encoder.h': {
    summary: '旋转编码器驱动头文件，定义编码器驱动私有数据结构和设备配置接口。',
    tags: ['input-driver', 'header', 'encoder']
  },
  'framework/model/input/driver/hdf_hid_adapter.c': {
    summary: 'HID设备适配层实现，提供HID设备注册/注销、输入能力配置、设备信息查询、事件缓存与上报等完整功能。',
    tags: ['input-driver', 'hid-adapter', 'device-management', 'event-reporting']
  },
  'framework/model/input/driver/hdf_hid_adapter.h': {
    summary: 'HID适配器头文件，定义HID输入设备的属性结构、能力位图、缓存信息结构等核心数据结构。',
    tags: ['input-driver', 'hid', 'header', 'data-model']
  },
  'framework/model/input/driver/hdf_infrared.c': {
    summary: '红外输入设备驱动实现，通过GPIO中断捕获红外信号，解析NEC协议数据并转换为按键输入事件上报。',
    tags: ['input-driver', 'infrared', 'gpio-interrupt', 'ir-decoder']
  },
  'framework/model/input/driver/hdf_infrared.h': {
    summary: '红外输入设备驱动头文件，声明红外驱动入口函数及红外按键映射结构。',
    tags: ['input-driver', 'header', 'infrared']
  },
  'framework/model/input/driver/hdf_input_device_manager.c': {
    summary: '输入设备管理器核心实现，管理所有输入设备的注册、注销、设备ID分配、事件缓冲队列及热插拔通知机制。',
    tags: ['input-manager', 'device-management', 'hotplug', 'service']
  },
  'framework/model/input/driver/hdf_input_device_manager.h': {
    summary: '输入设备管理器头文件，定义输入设备结构体、输入管理器结构体及所有管理接口函数声明。',
    tags: ['input-manager', 'header', 'data-model', 'api-interface']
  },
  'framework/model/input/driver/hdf_key.c': {
    summary: '按键（Key）输入设备驱动实现，通过GPIO中断检测按键事件，实现消抖处理和按键值的输入事件上报。',
    tags: ['input-driver', 'key', 'gpio-interrupt', 'debounce']
  },
  'framework/model/input/driver/hdf_key.h': {
    summary: '按键驱动头文件，定义按键驱动私有数据结构和驱动的静态绑定入口。',
    tags: ['input-driver', 'header', 'key']
  },
  'framework/model/input/driver/hdf_touch.c': {
    summary: '触摸屏输入设备驱动完整实现（超过1200行），含电源时序管理、GPIO复位、I2C通信、触摸数据解析、多种触摸手势支持等。',
    tags: ['input-driver', 'touchscreen', 'i2c', 'power-management', 'gesture']
  },
  'framework/model/input/driver/hdf_touch.h': {
    summary: '触摸屏驱动头文件，定义触摸芯片驱动结构、时序配置结构、触摸设备结构及所有触摸操作接口。',
    tags: ['input-driver', 'touchscreen', 'header', 'data-model']
  },

  // Batch 7: OSAL unit tests
  'framework/test/unittest/osal/osal_all_test.c': {
    summary: 'OSAL层综合单元测试入口文件，汇总所有OSAL测试用例（文件、链表、工作队列等），提供统一的测试注册与执行框架。',
    tags: ['test', 'unit-test', 'osal', 'test-entry']
  },
  'framework/test/unittest/osal/osal_case_cmd_test.h': {
    summary: 'OSAL测试用例命令执行头文件，定义通用测试用例运行函数和参数化测试宏，提供标准化的测试调度接口。',
    tags: ['test', 'unit-test', 'osal', 'header', 'test-framework']
  },
  'framework/test/unittest/osal/osal_file_test.c': {
    summary: 'OSAL文件操作API单元测试，验证文件打开、关闭、读写等与内核文件系统交互的接口正确性。',
    tags: ['test', 'unit-test', 'osal', 'file-operations']
  },
  'framework/test/unittest/osal/osal_file_test.h': {
    summary: 'OSAL文件测试头文件，定义文件操作测试用例的函数原型。',
    tags: ['test', 'unit-test', 'header', 'osal']
  },
  'framework/test/unittest/osal/osal_get_case_test.c': {
    summary: 'OSAL测试用例获取器，提供测试用例的动态获取与枚举机制。',
    tags: ['test', 'unit-test', 'osal', 'test-framework']
  },
  'framework/test/unittest/osal/osal_get_case_test.h': {
    summary: 'OSAL测试用例获取器头文件，声明测试用例获取与注册的接口函数。',
    tags: ['test', 'unit-test', 'header', 'osal']
  },
  'framework/test/unittest/osal/osal_list_test.c': {
    summary: 'OSAL双向链表操作单元测试，验证链表初始化、插入、删除、遍历等核心数据结构的正确性。',
    tags: ['test', 'unit-test', 'osal', 'linked-list']
  },
  'framework/test/unittest/osal/osal_list_test.h': {
    summary: 'OSAL链表测试头文件，定义链表测试用例的函数原型。',
    tags: ['test', 'unit-test', 'header', 'osal']
  },
  'framework/test/unittest/osal/osal_test_case_def.h': {
    summary: 'OSAL测试用例定义文件，以宏的形式批量定义所有OSAL测试用例的元数据（用例名称、优先级、测试函数指针）。',
    tags: ['test', 'unit-test', 'osal', 'test-definition']
  },
  'framework/test/unittest/osal/osal_test_entry.c': {
    summary: 'OSAL测试程序入口，初始化测试框架并依次调度各个OSAL测试用例的执行。',
    tags: ['test', 'unit-test', 'osal', 'test-entry', 'entry-point']
  },
  'framework/test/unittest/osal/osal_test_entry.h': {
    summary: 'OSAL测试入口头文件，声明测试入口函数。',
    tags: ['test', 'unit-test', 'header', 'osal']
  },
  'framework/test/unittest/osal/osal_work_test.c': {
    summary: 'OSAL工作队列操作单元测试，验证工作队列的创建、调度、销毁等异步执行机制的正确性。',
    tags: ['test', 'unit-test', 'osal', 'work-queue']
  },
  'framework/test/unittest/osal/osal_work_test.h': {
    summary: 'OSAL工作队列测试头文件，定义工作队列测试用例的函数原型。',
    tags: ['test', 'unit-test', 'header', 'osal']
  },

  // Batch 8: HDI-gen tool
  'framework/tools/hdi-gen/codegen/code_generator.h': {
    summary: 'HDI代码生成器接口定义，声明代码生成的抽象基类，支持根据AST生成C/C++服务端、客户端及Passthrough代码。',
    tags: ['hdi-gen', 'code-generation', 'header', 'tool']
  },
  'framework/tools/hdi-gen/hash/hash.h': {
    summary: 'HDI哈希工具接口定义，用于生成接口版本哈希值以验证IDL与实现的一致性。',
    tags: ['hdi-gen', 'hash', 'header', 'tool']
  },
  'framework/tools/hdi-gen/main.cpp': {
    summary: 'HDI-gen命令行工具主入口，解析命令行参数并调度预处理、解析、代码生成等各阶段执行。',
    tags: ['hdi-gen', 'entry-point', 'cli-tool', 'compiler']
  },
  'framework/tools/hdi-gen/parser/parser.h': {
    summary: 'HDI IDL解析器接口定义，提供IDL文件的词法和语法分析能力，生成可供代码生成器使用的AST。',
    tags: ['hdi-gen', 'parser', 'idl', 'header', 'tool']
  },
  'framework/tools/hdi-gen/preprocessor/preprocessor.h': {
    summary: 'HDI预处理器接口定义，负责IDL文件的预处理阶段，包括宏展开和文件包含解析。',
    tags: ['hdi-gen', 'preprocessor', 'header', 'tool']
  },
  'framework/tools/hdi-gen/util/file.h': {
    summary: '文件操作工具类接口，封装文件读写、路径处理等通用文件系统操作，供HDI-gen各模块使用。',
    tags: ['hdi-gen', 'file-util', 'utility', 'header']
  },
  'framework/tools/hdi-gen/util/logger.h': {
    summary: '日志工具接口定义，提供统一的错误、警告、调试信息输出接口，支持格式化日志打印。',
    tags: ['hdi-gen', 'logger', 'utility', 'header']
  },
  'framework/tools/hdi-gen/util/options.h': {
    summary: '命令行选项解析器，管理HDI-gen工具的所有命令行参数定义、解析和查询，支持帮助与版本信息输出。',
    tags: ['hdi-gen', 'cli-options', 'tool', 'header']
  },

  // Batch 9: MIPI DSI
  'adapter/khdf/linux/platform/mipi_dsi/mipi_dsi_define.h': {
    summary: 'MIPI DSI协议宏定义头文件，定义DSI数据包类型、错误码、命令模式等协议常量和数据结构。',
    tags: ['mipi-dsi', 'protocol', 'header', 'display']
  },
  'adapter/khdf/linux/platform/mipi_dsi/mipi_tx_dev.c': {
    summary: 'MIPI DSI发送设备核心抽象层实现，提供设备注册、配置、命令发送等通用操作框架。',
    tags: ['mipi-dsi', 'platform-driver', 'display', 'device-abstraction']
  },
  'adapter/khdf/linux/platform/mipi_dsi/mipi_tx_dev.h': {
    summary: 'MIPI DSI发送设备头文件，定义通用的MIPI TX设备操作结构和回调接口。',
    tags: ['mipi-dsi', 'header', 'display']
  },
  'adapter/khdf/linux/platform/mipi_dsi/mipi_tx_hi35xx.c': {
    summary: '海思Hi35xx平台MIPI DSI发送器驱动完整实现（超过1300行），包含PHY配置、时序计算、命令模式/视频模式切换等硬件控制逻辑。',
    tags: ['mipi-dsi', 'platform-driver', 'hisilicon', 'display', 'hardware-control']
  },
  'adapter/khdf/linux/platform/mipi_dsi/mipi_tx_hi35xx.h': {
    summary: '海思Hi35xx MIPI TX驱动头文件，定义平台特定的寄存器偏移、PHY配置参数和私有数据结构。',
    tags: ['mipi-dsi', 'header', 'hisilicon', 'display']
  },
  'adapter/khdf/linux/platform/mipi_dsi/mipi_tx_reg.h': {
    summary: 'MIPI DSI发送器寄存器定义文件，详细列出所有硬件寄存器的偏移地址、位域定义和访问宏。',
    tags: ['mipi-dsi', 'register-map', 'header', 'hardware']
  },

  // Batch 10: Audio common unit tests
  'framework/model/audio/common/test/unittest/common/audio_codec_base_test.cpp': {
    summary: '音频Codec基础功能单元测试，验证音频编解码器接口的初始化、配置获取与控制通路。',
    tags: ['test', 'unit-test', 'audio', 'codec', 'cpp']
  },
  'framework/model/audio/common/test/unittest/common/audio_common_test.h': {
    summary: '音频模块通用测试头文件，定义测试所需的公共宏、被测函数声明和包含路径。',
    tags: ['test', 'unit-test', 'audio', 'header']
  },
  'framework/model/audio/common/test/unittest/common/audio_dai_base_test.cpp': {
    summary: '音频DAI（数字音频接口）基础功能单元测试，验证DAI接口的初始化与数据通路配置。',
    tags: ['test', 'unit-test', 'audio', 'dai', 'cpp']
  },
  'framework/model/audio/common/test/unittest/common/audio_dma_base_test.cpp': {
    summary: '音频DMA基础功能单元测试，验证DMA通道的申请、配置、数据传输与释放流程。',
    tags: ['test', 'unit-test', 'audio', 'dma', 'cpp']
  },
  'framework/model/audio/common/test/unittest/common/audio_dsp_base_test.cpp': {
    summary: '音频DSP基础功能单元测试，验证DSP模块的初始化与控制接口。',
    tags: ['test', 'unit-test', 'audio', 'dsp', 'cpp']
  },
  'framework/model/audio/common/test/unittest/common/audio_platform_base_test.cpp': {
    summary: '音频平台基础功能单元测试（最大的音频公共测试文件），综合验证音频平台层的各类操作接口。',
    tags: ['test', 'unit-test', 'audio', 'platform', 'cpp']
  },

  // Batch 11: HCS parser unit tests
  'framework/test/unittest/utils/hcs_parser/unittest/hcs_config_test.c': {
    summary: 'HCS配置解析综合单元测试（超过1100行），全面验证配置树的构建、查找、属性读取、数据转换等功能。',
    tags: ['test', 'unit-test', 'hcs-parser', 'configuration', 'large-test']
  },
  'framework/test/unittest/utils/hcs_parser/unittest/hcs_config_test.h': {
    summary: 'HCS配置测试头文件，声明HCS配置测试用例函数和测试辅助宏。',
    tags: ['test', 'unit-test', 'hcs-parser', 'header']
  },
  'framework/test/unittest/utils/hcs_parser/unittest/hcs_macro_cases.h': {
    summary: 'HCS宏测试用例定义，以宏形式批量定义HCS解析器的参数化测试场景。',
    tags: ['test', 'unit-test', 'hcs-parser', 'test-definition']
  },
  'framework/test/unittest/utils/hcs_parser/unittest/hcs_parser_test.c': {
    summary: 'HCS解析器测试入口文件，初始化解析器测试环境并调度各个测试用例执行。',
    tags: ['test', 'unit-test', 'hcs-parser', 'test-entry']
  },
  'framework/test/unittest/utils/hcs_parser/unittest/hcs_parser_test.h': {
    summary: 'HCS解析器测试头文件，定义解析器测试所需的包含和公共声明。',
    tags: ['test', 'unit-test', 'hcs-parser', 'header']
  },

  // Batch 12: Regulator adapter
  'adapter/khdf/linux/platform/regulator/regulator_adapter.c': {
    summary: '电压调节器（Regulator）适配器核心实现，封装Linux内核regulator框架，提供电压获取/设置、使能/禁用、模式切换等操作。',
    tags: ['regulator', 'platform-driver', 'power-management', 'linux-adapter']
  },
  'adapter/khdf/linux/platform/regulator/regulator_adapter.h': {
    summary: '电压调节器适配器头文件，定义regulator操作句柄和适配器接口声明。',
    tags: ['regulator', 'header', 'linux-adapter']
  },
  'adapter/khdf/linux/platform/regulator/regulator_adapter_consumer.c': {
    summary: '电压调节器消费者适配器实现，封装消费者侧的regulator获取和使用流程，简化上层驱动的电源管理调用。',
    tags: ['regulator', 'consumer', 'linux-adapter', 'power-management']
  },
  'adapter/khdf/linux/platform/regulator/regulator_adapter_consumer.h': {
    summary: '电压调节器消费者适配器头文件，声明消费者侧regulator获取接口。',
    tags: ['regulator', 'consumer', 'header', 'linux-adapter']
  },

  // Batch 13: UHDF2 sample driver
  'adapter/uhdf2/host/test/unittest/sample_driver/sample_driver.cpp': {
    summary: 'UHDF2示例驱动实现，演示基于UHDF2框架的标准驱动开发模式，包含驱动入口注册和基本回调实现。',
    tags: ['test', 'sample', 'uhdf2-driver', 'cpp', 'example']
  },
  'adapter/uhdf2/host/test/unittest/sample_driver/sample_hdi.h': {
    summary: '示例HDI接口定义头文件，以IDL风格声明示例服务的接口方法和参数类型，供服务端实现和客户端调用。',
    tags: ['test', 'hdi', 'header', 'sample', 'api-interface']
  },
  'adapter/uhdf2/host/test/unittest/sample_driver/sample_hdi_service.cpp': {
    summary: '示例HDI服务实现，实现sample_hdi.h中定义的接口方法，处理客户端IPC请求并返回响应。',
    tags: ['test', 'hdi-service', 'cpp', 'sample', 'ipc']
  },
  'adapter/uhdf2/host/test/unittest/sample_driver/sample_hdi_service_stub.cpp': {
    summary: '示例HDI服务Stub实现，负责IPC消息的解包/封包、参数序列化与反序列化，连接客户端和实际服务实现。',
    tags: ['test', 'hdi-stub', 'cpp', 'sample', 'ipc', 'serialization']
  },

  // Batch 14: Audio core unit tests
  'framework/model/audio/core/test/unittest/common/audio_common_test.h': {
    summary: '音频核心模块通用测试头文件，定义音频核心层测试所需的功能函数声明和环境搭建宏。',
    tags: ['test', 'unit-test', 'audio-core', 'header']
  },
  'framework/model/audio/core/test/unittest/common/audio_core_test.cpp': {
    summary: '音频核心服务综合单元测试，验证音频核心模块的初始化、状态管理、设备枚举等核心功能。',
    tags: ['test', 'unit-test', 'audio-core', 'cpp']
  },
  'framework/model/audio/core/test/unittest/common/audio_host_test.cpp': {
    summary: '音频Host管理器单元测试，验证音频Host的创建、设备管理、生命周期控制功能。',
    tags: ['test', 'unit-test', 'audio-core', 'host']
  },
  'framework/model/audio/core/test/unittest/common/audio_parse_test.cpp': {
    summary: '音频配置解析单元测试，验证从HCS配置中解析音频设备树和路由信息的功能。',
    tags: ['test', 'unit-test', 'audio-core', 'hcs-parsing']
  },

  // Batch 15: Sensor accelerometer driver
  'framework/model/sensor/driver/accel/sensor_accel_driver.c': {
    summary: '加速度传感器驱动实现，通过SPI/I2C总线读取加速度数据，实现传感器数据上报和校准功能。',
    tags: ['sensor-driver', 'accelerometer', 'spi', 'data-reporting']
  },
  'framework/model/sensor/driver/accel/sensor_accel_driver.h': {
    summary: '加速度传感器驱动头文件，定义加速度计私有数据结构、寄存器映射和配置参数。',
    tags: ['sensor-driver', 'accelerometer', 'header']
  },
  'framework/model/sensor/driver/accel/sensor_gravity_driver.c': {
    summary: '重力传感器驱动实现，基于加速度计数据计算重力分量，提供重力向量数据上报。',
    tags: ['sensor-driver', 'gravity', 'data-fusion']
  },
  'framework/model/sensor/driver/accel/sensor_gravity_driver.h': {
    summary: '重力传感器驱动头文件，定义重力传感器私有数据结构和上报接口声明。',
    tags: ['sensor-driver', 'gravity', 'header']
  },

  // Batch 16: HCS parser (uhdf2 utils)
  'adapter/uhdf2/utils/src/hcs_parser/hcs_blob_load.c': {
    summary: 'HCS Blob加载器实现，负责从设备树Blob（二进制设备配置）中加载和验证HCS配置数据。',
    tags: ['hcs-parser', 'blob-loader', 'device-tree', 'uhdf2']
  },
  'adapter/uhdf2/utils/src/hcs_parser/hcs_blob_load.h': {
    summary: 'HCS Blob加载器头文件，声明Blob加载和校验接口函数。',
    tags: ['hcs-parser', 'header', 'uhdf2']
  },
  'adapter/uhdf2/utils/src/hcs_parser/hcs_dm_parser.c': {
    summary: 'HCS设备管理器解析器实现，将Blob中的配置数据转换为内部设备管理结构，支持设备属性和服务节点的遍历解析。',
    tags: ['hcs-parser', 'device-manager', 'uhdf2', 'configuration']
  },

  // Batch 17: Backlight driver
  'framework/model/display/driver/backlight/hdf_bl.c': {
    summary: '背光设备驱动核心实现，封装背光亮度的设置/获取接口，支持多级亮度等级管理和背光状态控制。',
    tags: ['display-driver', 'backlight', 'brightness', 'hdf-driver']
  },
  'framework/model/display/driver/backlight/hdf_bl.h': {
    summary: '背光驱动头文件，定义背光设备结构和驱动接口声明。',
    tags: ['display-driver', 'backlight', 'header']
  },
  'framework/model/display/driver/backlight/pwm_bl.c': {
    summary: 'PWM背光驱动实现，通过PWM信号占空比调节屏幕背光亮度，实现线性/非线性亮度映射。',
    tags: ['display-driver', 'backlight', 'pwm', 'hardware-control']
  },

  // Batch 18: LCD kit
  'framework/model/display/driver/lcdkit/lcdkit_parse_config.c': {
    summary: 'LCD套件配置解析器实现，解析LCD面板的时序参数、电源序列、Gamma校正等面板配置数据。',
    tags: ['display-driver', 'lcd', 'configuration', 'panel-timing']
  },
  'framework/model/display/driver/lcdkit/lite_lcdkit.c': {
    summary: '轻量级LCD套件实现，提供LCD面板的初始化、命令发送、背光控制等核心面板操作功能。',
    tags: ['display-driver', 'lcd', 'lightweight', 'panel-control']
  },
  'framework/model/display/driver/lcdkit/lite_lcdkit.h': {
    summary: '轻量级LCD套件头文件，定义LCD面板命令结构、面板信息结构和套件操作接口。',
    tags: ['display-driver', 'lcd', 'header', 'lightweight']
  },

  // Batch 19: WiFi base module
  'framework/model/network/wifi/core/module/wifi_base.c': {
    summary: 'WiFi基础模块核心实现（超过1800行），涵盖WiFi芯片初始化、特性管理、AP/STA模式切换、功率管理等完整功能。',
    tags: ['wifi-driver', 'core-module', 'network', 'large-module', 'feature-management']
  },
  'framework/model/network/wifi/core/module/wifi_base.h': {
    summary: 'WiFi基础模块头文件，定义WiFi特性标志位、模块上下文结构等核心声明。',
    tags: ['wifi-driver', 'header', 'core-module']
  },
  'framework/model/network/wifi/core/module/wifi_module.c': {
    summary: 'WiFi模块注册与驱动入口实现，向HDF框架注册WiFi驱动并初始化模块级资源。',
    tags: ['wifi-driver', 'entry-point', 'module-init']
  },

  // Batch 20: WiFi QoS flow control
  'framework/model/network/wifi/platform/src/qos/flow_control.c': {
    summary: 'WiFi QoS流量控制模块实现，负责数据流的优先级调度、带宽限制和流量整形，保证高优先级业务的服务质量。',
    tags: ['wifi-driver', 'qos', 'flow-control', 'traffic-shaping']
  },
  'framework/model/network/wifi/platform/src/qos/flow_control_task.c': {
    summary: 'QoS流量控制任务执行器实现，将流量控制策略转化为周期性的调度任务并执行。',
    tags: ['wifi-driver', 'qos', 'task-scheduler']
  },
  'framework/model/network/wifi/platform/src/qos/flow_control_task.h': {
    summary: 'QoS流量控制任务头文件，声明任务初始化和调度接口。',
    tags: ['wifi-driver', 'qos', 'header']
  },

  // Batch 21: UART sample
  'framework/sample/platform/uart/dispatch/hello_uart_dispatch.c': {
    summary: 'UART示例分发程序，演示如何使用HDF UART接口实现简单的"Hello UART"串口通信示例。',
    tags: ['sample', 'uart', 'example', 'demo']
  },
  'framework/sample/platform/uart/dispatch/uart_if.c': {
    summary: 'UART接口示例实现，封装UART的打开、配置、读写操作，演示HDF UART API的标准用法。',
    tags: ['sample', 'uart', 'api-interface', 'example']
  },
  'framework/sample/platform/uart/dispatch/uart_if.h': {
    summary: 'UART示例接口头文件，声明示例UART操作的函数原型和数据结构。',
    tags: ['sample', 'uart', 'header']
  },

  // Batch 22: WiFi message unit tests
  'framework/test/unittest/model/network/wifi/unittest/message/hdf_message_test.h': {
    summary: 'WiFi消息模块通用测试头文件，定义消息测试的公共宏、数据结构和方法声明。',
    tags: ['test', 'unit-test', 'wifi', 'message', 'header']
  },
  'framework/test/unittest/model/network/wifi/unittest/message/hdf_queue_test.c': {
    summary: 'HDF消息队列单元测试，验证消息队列的创建、入队、出队、销毁等核心操作的正确性。',
    tags: ['test', 'unit-test', 'wifi', 'message-queue']
  },
  'framework/test/unittest/model/network/wifi/unittest/message/hdf_single_node_message_test.c': {
    summary: 'HDF单节点消息传递单元测试，验证单进程/单节点内的消息发送、接收与回调机制。',
    tags: ['test', 'unit-test', 'wifi', 'message', 'ipc']
  },

  // Batch 23: ADC unit tests
  'framework/test/unittest/platform/common/adc_driver_test.c': {
    summary: 'ADC驱动接口单元测试，验证ADC驱动的基本设备操作和驱动入口函数的正确性。',
    tags: ['test', 'unit-test', 'adc', 'driver']
  },
  'framework/test/unittest/platform/common/adc_test.c': {
    summary: 'ADC服务接口综合单元测试，验证ADC通道读取、精度配置、采样率设置等功能的正确性。',
    tags: ['test', 'unit-test', 'adc', 'service']
  },
  'framework/test/unittest/platform/common/adc_test.h': {
    summary: 'ADC测试头文件，定义ADC测试用例函数声明和测试数据参数。',
    tags: ['test', 'unit-test', 'adc', 'header']
  },

  // Batch 24: Clock unit tests
  'framework/test/unittest/platform/common/clock_driver_test.c': {
    summary: '时钟驱动接口单元测试，验证时钟驱动的基本操作和驱动注册机制。',
    tags: ['test', 'unit-test', 'clock', 'driver']
  },
  'framework/test/unittest/platform/common/clock_test.c': {
    summary: '时钟服务接口综合单元测试，验证时钟频率的设置/获取、时钟使能/禁用等功能。',
    tags: ['test', 'unit-test', 'clock', 'service', 'frequency']
  },
  'framework/test/unittest/platform/common/clock_test.h': {
    summary: '时钟测试头文件，定义时钟测试用例函数声明和测试辅助宏。',
    tags: ['test', 'unit-test', 'clock', 'header']
  },

  // Batch 25: DAC unit tests
  'framework/test/unittest/platform/common/dac_driver_test.c': {
    summary: 'DAC驱动接口单元测试，验证DAC驱动的基本设备操作和驱动入口函数的正确性。',
    tags: ['test', 'unit-test', 'dac', 'driver']
  },
  'framework/test/unittest/platform/common/dac_test.c': {
    summary: 'DAC服务接口综合单元测试，验证DAC数值写入、精度配置等模拟输出功能的正确性。',
    tags: ['test', 'unit-test', 'dac', 'service', 'analog']
  },
  'framework/test/unittest/platform/common/dac_test.h': {
    summary: 'DAC测试头文件，定义DAC测试用例函数声明。',
    tags: ['test', 'unit-test', 'dac', 'header']
  },

  // Batch 26: GPIO unit tests
  'framework/test/unittest/platform/common/gpio_driver_test.c': {
    summary: 'GPIO驱动接口单元测试，验证GPIO驱动的设备管理入口和驱动注册机制。',
    tags: ['test', 'unit-test', 'gpio', 'driver']
  },
  'framework/test/unittest/platform/common/gpio_test.c': {
    summary: 'GPIO服务接口综合单元测试（超过550行），验证GPIO的读写、方向设置、中断配置等完整功能。',
    tags: ['test', 'unit-test', 'gpio', 'service', 'interrupt']
  },
  'framework/test/unittest/platform/common/gpio_test.h': {
    summary: 'GPIO测试头文件，定义GPIO测试用例函数声明和测试参数结构。',
    tags: ['test', 'unit-test', 'gpio', 'header']
  },

  // Batch 27: I3C unit tests
  'framework/test/unittest/platform/common/i3c_driver_test.c': {
    summary: 'I3C驱动接口单元测试，验证I3C驱动的设备管理和驱动注册机制。',
    tags: ['test', 'unit-test', 'i3c', 'driver']
  },
  'framework/test/unittest/platform/common/i3c_test.c': {
    summary: 'I3C总线服务综合单元测试，验证I3C设备扫描、CCC命令、读写传输等功能。',
    tags: ['test', 'unit-test', 'i3c', 'service', 'bus']
  },
  'framework/test/unittest/platform/common/i3c_test.h': {
    summary: 'I3C测试头文件，定义I3C测试用例函数声明和传输参数结构。',
    tags: ['test', 'unit-test', 'i3c', 'header']
  },

  // Batch 28: PCIe bus unit tests
  'framework/test/unittest/platform/common/pcie_bus_driver_test.c': {
    summary: 'PCIe总线驱动接口单元测试，验证PCIe总线驱动的入口和设备管理机制。',
    tags: ['test', 'unit-test', 'pcie', 'bus', 'driver']
  },
  'framework/test/unittest/platform/common/pcie_bus_test.c': {
    summary: 'PCIe总线服务综合单元测试，验证PCIe总线枚举、设备发现、配置空间读写等功能。',
    tags: ['test', 'unit-test', 'pcie', 'bus', 'enumeration']
  },
  'framework/test/unittest/platform/common/pcie_bus_test.h': {
    summary: 'PCIe总线测试头文件，定义总线测试用例函数声明。',
    tags: ['test', 'unit-test', 'pcie', 'header']
  },

  // Batch 29: PCIe device unit tests
  'framework/test/unittest/platform/common/pcie_driver_test.c': {
    summary: 'PCIe设备驱动接口单元测试，验证PCIe设备驱动的注册和基础操作。',
    tags: ['test', 'unit-test', 'pcie', 'device', 'driver']
  },
  'framework/test/unittest/platform/common/pcie_test.c': {
    summary: 'PCIe设备服务综合单元测试，验证PCIe设备的BAR空间映射、DMA传输、MSI中断等功能。',
    tags: ['test', 'unit-test', 'pcie', 'device', 'dma']
  },
  'framework/test/unittest/platform/common/pcie_test.h': {
    summary: 'PCIe设备测试头文件，定义PCIe测试用例函数声明。',
    tags: ['test', 'unit-test', 'pcie', 'header']
  },

  // Batch 30: Pin unit tests
  'framework/test/unittest/platform/common/pin_driver_test.c': {
    summary: 'Pin驱动接口单元测试，验证Pin控制驱动的注册和设备管理机制。',
    tags: ['test', 'unit-test', 'pin', 'driver']
  },
  'framework/test/unittest/platform/common/pin_test.c': {
    summary: 'Pin控制服务综合单元测试，验证Pin的复用功能设置、上下拉配置、驱动强度调整等功能。',
    tags: ['test', 'unit-test', 'pin', 'service', 'pinmux']
  },
  'framework/test/unittest/platform/common/pin_test.h': {
    summary: 'Pin测试头文件，定义Pin测试用例函数声明和Pin类型枚举。',
    tags: ['test', 'unit-test', 'pin', 'header']
  },

  // Batch 31: PWM unit tests
  'framework/test/unittest/platform/common/pwm_driver_test.c': {
    summary: 'PWM驱动接口单元测试，验证PWM驱动的注册和设备管理。',
    tags: ['test', 'unit-test', 'pwm', 'driver']
  },
  'framework/test/unittest/platform/common/pwm_test.c': {
    summary: 'PWM服务接口综合单元测试，验证PWM的频率设置、占空比调节、极性配置和使能控制等功能。',
    tags: ['test', 'unit-test', 'pwm', 'service', 'duty-cycle']
  },
  'framework/test/unittest/platform/common/pwm_test.h': {
    summary: 'PWM测试头文件，定义PWM测试用例函数声明和PWM配置参数结构。',
    tags: ['test', 'unit-test', 'pwm', 'header']
  },

  // Batch 32: RTC unit tests
  'framework/test/unittest/platform/common/rtc_driver_test.c': {
    summary: 'RTC驱动接口单元测试，验证RTC驱动的注册和设备管理入口。',
    tags: ['test', 'unit-test', 'rtc', 'driver']
  },
  'framework/test/unittest/platform/common/rtc_test.c': {
    summary: 'RTC服务接口综合单元测试（近700行），验证RTC时间读写、闹钟设置、唤醒定时器等功能。',
    tags: ['test', 'unit-test', 'rtc', 'service', 'alarm']
  },
  'framework/test/unittest/platform/common/rtc_test.h': {
    summary: 'RTC测试头文件，定义RTC测试用例函数声明、时间结构体和测试参数宏。',
    tags: ['test', 'unit-test', 'rtc', 'header']
  },

  // Batch 33: SPI unit tests
  'framework/test/unittest/platform/common/spi_driver_test.c': {
    summary: 'SPI驱动接口单元测试，验证SPI设备驱动的注册和基础SPI设备管理。',
    tags: ['test', 'unit-test', 'spi', 'driver']
  },
  'framework/test/unittest/platform/common/spi_test.c': {
    summary: 'SPI服务接口综合单元测试（超过550行），验证SPI的传输模式、时钟配置、全双工/半双工读写等功能。',
    tags: ['test', 'unit-test', 'spi', 'service', 'transfer']
  },
  'framework/test/unittest/platform/common/spi_test.h': {
    summary: 'SPI测试头文件，定义SPI测试用例函数声明和传输配置结构。',
    tags: ['test', 'unit-test', 'spi', 'header']
  },

  // Batch 34: Timer unit tests
  'framework/test/unittest/platform/common/timer_driver_test.c': {
    summary: '定时器驱动接口单元测试，验证定时器驱动的注册和基础设备管理。',
    tags: ['test', 'unit-test', 'timer', 'driver']
  },
  'framework/test/unittest/platform/common/timer_test.c': {
    summary: '定时器服务接口综合单元测试，验证定时器的创建、启动、停止、周期模式和超时回调等功能。',
    tags: ['test', 'unit-test', 'timer', 'service', 'timeout']
  },
  'framework/test/unittest/platform/common/timer_test.h': {
    summary: '定时器测试头文件，定义定时器测试用例函数声明和定时器句柄类型。',
    tags: ['test', 'unit-test', 'timer', 'header']
  },

  // Batch 35: UART unit tests
  'framework/test/unittest/platform/common/uart_driver_test.c': {
    summary: 'UART驱动接口单元测试，验证UART设备驱动的注册和设备管理入口。',
    tags: ['test', 'unit-test', 'uart', 'driver']
  },
  'framework/test/unittest/platform/common/uart_test.c': {
    summary: 'UART服务接口综合单元测试，验证UART的波特率设置、数据位配置、流控和收/发数据等功能。',
    tags: ['test', 'unit-test', 'uart', 'service', 'serial']
  },
  'framework/test/unittest/platform/common/uart_test.h': {
    summary: 'UART测试头文件，定义UART测试用例函数声明和波特率/属性配置结构。',
    tags: ['test', 'unit-test', 'uart', 'header']
  },

  // Batch 36: Watchdog unit tests
  'framework/test/unittest/platform/common/watchdog_driver_test.c': {
    summary: '看门狗驱动接口单元测试，验证看门狗驱动的注册和基础设备管理。',
    tags: ['test', 'unit-test', 'watchdog', 'driver']
  },
  'framework/test/unittest/platform/common/watchdog_test.c': {
    summary: '看门狗服务接口综合单元测试，验证看门狗的启动、喂狗、超时设置和状态获取等功能。',
    tags: ['test', 'unit-test', 'watchdog', 'service', 'timeout']
  },
  'framework/test/unittest/platform/common/watchdog_test.h': {
    summary: '看门狗测试头文件，定义看门狗测试用例函数声明和超时参数。',
    tags: ['test', 'unit-test', 'watchdog', 'header']
  },

  // Batch 37: PCIe entry tests
  'framework/test/unittest/platform/entry/hdf_pcie_bus_entry_test.c': {
    summary: 'PCIe总线测试入口文件，提供PCIe总线模块统一测试用例的注册和调度入口。',
    tags: ['test', 'unit-test', 'pcie', 'entry-point']
  },
  'framework/test/unittest/platform/entry/hdf_pcie_entry_test.c': {
    summary: 'PCIe设备测试入口文件，提供PCIe设备模块统一测试用例的注册和调度入口。',
    tags: ['test', 'unit-test', 'pcie', 'entry-point']
  },
  'framework/test/unittest/platform/entry/hdf_pcie_entry_test.h': {
    summary: 'PCIe测试入口头文件，声明测试注册函数。',
    tags: ['test', 'unit-test', 'pcie', 'header']
  },

  // Batch 38: HCS parser (framework utils)
  'framework/utils/src/hcs_parser/hcs_generate_tree.c': {
    summary: 'HCS配置树生成器实现，将HCS解析结果转换为内部配置节点树结构，支持设备的递归展开和属性注入。',
    tags: ['hcs-parser', 'tree-generator', 'configuration', 'device-tree']
  },
  'framework/utils/src/hcs_parser/hcs_generate_tree.h': {
    summary: 'HCS配置树生成器头文件，声明生成设备配置树的接口函数。',
    tags: ['hcs-parser', 'header', 'configuration']
  },
  'framework/utils/src/hcs_parser/hcs_parser.c': {
    summary: 'HCS解析器模块入口，提供HCS配置解析的统一API接口，调用底层解析和树生成功能。',
    tags: ['hcs-parser', 'entry-point', 'configuration']
  },

  // Batch 39: Root config/docs
  'OAT.xml': {
    summary: 'OpenAtom开源合规性声明文件，定义项目的许可证信息、第三方依赖和合规检查排除规则。',
    tags: ['configuration', 'compliance', 'license', 'open-source']
  },
  'README.md': {
    summary: 'HDF驱动子系统英文项目概览文档，介绍HDF框架的核心能力、架构设计、目录结构和快速入门指南。',
    tags: ['documentation', 'overview', 'readme', 'entry-point']
  },
  'README_zh.md': {
    summary: 'HDF驱动子系统中文项目概览文档，详细介绍HDF框架的驱动模型、配置管理和跨平台能力。',
    tags: ['documentation', 'overview', 'readme', 'chinese', 'entry-point']
  },
  'bundle.json': {
    summary: 'OpenHarmony Bundle描述文件，定义HDF子系统的元数据、依赖项、构建配置和API声明。',
    tags: ['configuration', 'bundle', 'build-system', 'metadata']
  },

  // Batch 40: Adapter config/docs
  'adapter/OAT.xml': {
    summary: 'Adapter目录开源合规性声明文件，定义适配器层各模块的许可证和合规检查配置。',
    tags: ['configuration', 'compliance', 'license', 'adapter']
  },
  'adapter/README.md': {
    summary: 'Adapter层英文说明文档，介绍HDF外设适配器层的架构和Linux/用户态适配器的组织方式。',
    tags: ['documentation', 'adapter', 'readme']
  },
  'adapter/README_zh.md': {
    summary: 'Adapter层中文说明文档，介绍HDF外设适配器层的架构和各平台适配器的组织方式。',
    tags: ['documentation', 'adapter', 'readme', 'chinese']
  },

  // Batch 41: Linux adapter config/docs/infra
  'adapter/khdf/linux/Makefile': {
    summary: 'Linux内核态HDF适配器构建文件，定义内核模块的编译规则、源文件列表和编译标志。',
    tags: ['build-system', 'makefile', 'linux-kernel', 'infrastructure']
  },
  'adapter/khdf/linux/OAT.xml': {
    summary: 'Linux内核态适配器开源合规声明文件，定义Linux内核适配器的许可证信息。',
    tags: ['configuration', 'compliance', 'license', 'linux-kernel']
  },
  'adapter/khdf/linux/README.md': {
    summary: 'Linux内核态HDF适配器英文说明文档，介绍Linux适配器的目录结构、编译方法和驱动适配流程。',
    tags: ['documentation', 'linux-kernel', 'adapter', 'readme']
  },
  'adapter/khdf/linux/README_zh.md': {
    summary: 'Linux内核态HDF适配器中文说明文档，介绍Linux适配器的目录结构和驱动适配流程。',
    tags: ['documentation', 'linux-kernel', 'adapter', 'readme', 'chinese']
  },
  'adapter/khdf/linux/patch_hdf.sh': {
    summary: 'HDF Linux内核补丁脚本，用于将HDF驱动框架代码注入Linux内核源码树，支持指定项目名称和芯片架构。',
    tags: ['script', 'patch', 'linux-kernel', 'deployment', 'shell']
  },
};

// Helper to get tags for functions/classes based on file context and function name
function getFunctionKnowledge(filePath, funcName) {
  const fileInfo = fileKnowledge[filePath];
  const fileTags = fileInfo ? fileInfo.tags : [];
  const filePathLower = filePath.toLowerCase();
  const funcNameLower = funcName.toLowerCase();

  // Determine a function-specific summary
  let summary = '';
  let tags = [];

  // Common driver lifecycle functions
  if (funcNameLower.includes('init')) {
    summary = `驱动初始化函数，负责设备资源配置、硬件初始化和驱动级数据结构的创建。`;
    tags = ['driver-init', 'initialization'];
  } else if (funcNameLower.includes('release') || funcNameLower.includes('destroy')) {
    summary = `驱动资源释放函数，负责回收初始化阶段分配的内存、关闭硬件设备并清理状态。`;
    tags = ['driver-release', 'cleanup'];
  } else if (funcNameLower.includes('bind')) {
    summary = `驱动绑定函数，将驱动与HDF设备对象建立关联并注册设备服务接口。`;
    tags = ['driver-bind', 'service-registration'];
  } else if (funcNameLower.includes('dispatch') || funcNameLower.includes('ioctl')) {
    summary = `驱动命令分发函数，根据客户端传入的命令码路由到对应的处理函数执行具体操作。`;
    tags = ['command-dispatch', 'ioctl-handler'];
  } else if (funcNameLower.includes('register')) {
    summary = `设备注册函数，将输入/传感器等设备注册到HDF设备管理框架中并分配设备ID。`;
    tags = ['device-registration', 'hdf-device'];
  } else if (funcNameLower.includes('unregister')) {
    summary = `设备注销函数，从HDF设备管理框架中移除设备并释放相关资源。`;
    tags = ['device-unregistration', 'cleanup'];
  } else if (funcNameLower.includes('irq') || funcNameLower.includes('handle')) {
    summary = `中断处理函数，响应GPIO硬件中断，读取中断状态并触发相应的数据采集与上报流程。`;
    tags = ['interrupt-handler', 'gpio'];
  } else if (funcNameLower.includes('report') || funcNameLower.includes('event')) {
    summary = `事件上报函数，将采集到的输入事件数据封装后通过HDF框架上报给上层应用。`;
    tags = ['event-reporting', 'data-reporting'];
  } else if (funcNameLower.includes('get') || funcNameLower.includes('query')) {
    summary = `属性查询函数，从设备或驱动数据结构中获取指定属性的当前值。`;
    tags = ['getter', 'query'];
  } else if (funcNameLower.includes('set') || funcNameLower.includes('config')) {
    summary = `属性配置函数，设置设备或驱动的指定参数/状态。`;
    tags = ['setter', 'configuration'];
  } else if (funcNameLower.includes('read') || funcNameLower.includes('recv')) {
    summary = `数据读取函数，从硬件设备或总线接口读取数据。`;
    tags = ['data-read', 'io'];
  } else if (funcNameLower.includes('write') || funcNameLower.includes('send')) {
    summary = `数据写入函数，向硬件设备或总线接口写入数据或命令。`;
    tags = ['data-write', 'io'];
  } else if (funcNameLower.includes('alloc') || funcNameLower.includes('create')) {
    summary = `资源分配函数，动态分配设备所需的内存缓冲区或创建内核对象。`;
    tags = ['memory-allocation', 'resource-management'];
  } else if (funcNameLower.includes('free') || funcNameLower.includes('delete') || funcNameLower.includes('remove')) {
    summary = `资源释放函数，释放之前分配的内存缓冲区或销毁内核对象。`;
    tags = ['memory-free', 'cleanup'];
  } else if (funcNameLower.includes('test') || funcNameLower.includes('check')) {
    summary = `测试/检查函数，验证设备状态或数据有效性的条件判断逻辑。`;
    tags = ['validation', 'check'];
  } else if (funcNameLower.includes('main')) {
    summary = `程序主入口函数，解析命令行参数并调度各功能阶段（预处理、解析、代码生成）的执行流程。`;
    tags = ['entry-point', 'main'];
  } else if (funcNameLower.includes('power') || funcNameLower.includes('vcc') || funcNameLower.includes('vci')) {
    summary = `电源管理函数，控制设备的供电时序和电压状态切换。`;
    tags = ['power-management', 'pmu'];
  } else if (funcNameLower.includes('reset')) {
    summary = `设备复位函数，执行硬件GPIO复位序列以重新初始化芯片状态。`;
    tags = ['chip-reset', 'gpio'];
  } else if (funcNameLower.includes('timer')) {
    summary = `定时器相关函数，处理定时器回调或管理超时机制。`;
    tags = ['timer', 'timeout'];
  } else if (funcNameLower.includes('cache')) {
    summary = `缓存管理函数，管理HID设备信息的缓存存储与查询。`;
    tags = ['cache', 'data-storage'];
  } else {
    // Default based on file context
    if (filePathLower.includes('test')) {
      summary = `测试用例函数，对特定API/功能进行单元测试验证，包含测试前置条件准备、执行被测操作和结果断言。`;
      tags = ['test-case', 'unit-test'];
    } else if (filePathLower.includes('driver')) {
      summary = `驱动内部函数，属于${filePathLower.includes('input') ? '输入' : filePathLower.includes('sensor') ? '传感器' : filePathLower.includes('display') ? '显示' : filePathLower.includes('audio') ? '音频' : filePathLower.includes('wifi') ? 'WiFi' : '设备'}驱动模块的组成部分。`;
      tags = ['driver-internal', 'helper'];
    } else if (filePathLower.includes('adapter')) {
      summary = `适配器层函数，封装底层平台接口以适配HDF统一驱动框架的调用规范。`;
      tags = ['adapter', 'wrapper'];
    } else if (filePathLower.includes('tool') || filePathLower.includes('hdi-gen')) {
      summary = `HDI代码生成工具内部函数，属于IDL编译流程的特定处理阶段。`;
      tags = ['tool-internal', 'hdi-gen'];
    } else {
      summary = `${funcName}函数的实现，属于HDF驱动框架的业务逻辑组成部分。`;
      tags = ['helper', 'internal'];
    }
  }

  return { summary, tags };
}

function getComplexity(nonEmptyLines) {
  if (nonEmptyLines < 50) return 'simple';
  if (nonEmptyLines < 200) return 'moderate';
  return 'complex';
}

function isFunctionSignificant(func, exports) {
  const exportedNames = new Set((exports || []).map(e => e.name));
  // Exported functions are always significant
  if (exportedNames.has(func.name)) return true;
  // Functions with 10+ lines
  const lineCount = func.endLine - func.startLine + 1;
  if (lineCount >= 10) return true;
  return false;
}

function isClassSignificant(cls, exports) {
  const exportedNames = new Set((exports || []).map(e => e.name));
  if (exportedNames.has(cls.name)) return true;
  if (cls.methods && cls.methods.length >= 2) return true;
  const lineCount = cls.endLine - cls.startLine + 1;
  if (lineCount >= 20) return true;
  return false;
}

function processBatch(batchIndex) {
  // Read extraction results
  const extractPath = path.join(TMP, `ua-file-extract-results-${batchIndex}.json`);
  if (!fs.existsSync(extractPath)) {
    console.error(`Missing extraction results for batch ${batchIndex}`);
    return { nodes: [], edges: [] };
  }
  const extractData = JSON.parse(fs.readFileSync(extractPath, 'utf8'));

  // Read input data for import info
  const inputPath = path.join(TMP, `ua-file-analyzer-input-${batchIndex}.json`);
  const inputData = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const batchImportData = inputData.batchImportData || {};

  const nodes = [];
  const edges = [];
  const seenIds = new Set();  // Track created node IDs to avoid duplicates

  function addNode(node) {
    if (seenIds.has(node.id)) return false;
    seenIds.add(node.id);
    nodes.push(node);
    return true;
  }

  for (const result of extractData.results) {
    const filePath = result.path;
    const fileName = path.basename(filePath);

    // Determine node type based on fileCategory
    let nodeType = 'file';
    if (result.fileCategory === 'config') nodeType = 'config';
    else if (result.fileCategory === 'docs') nodeType = 'document';
    else if (result.fileCategory === 'infra') {
      if (fileName.toLowerCase().includes('makefile') || fileName.toLowerCase().includes('cmake')) nodeType = 'file';
      else nodeType = 'service';
    }
    else if (result.fileCategory === 'script') nodeType = 'file';
    else if (result.fileCategory === 'data') nodeType = 'schema';
    else if (result.fileCategory === 'markup') nodeType = 'file';

    // File knowledge
    const know = fileKnowledge[filePath] || {};
    const summary = know.summary || `${fileName} — HDF驱动子系统文件，属于${filePath.split('/')[0]}层组件。`;
    const tags = know.tags || ['hdf', 'driver-framework'];
    const complexity = getComplexity(result.nonEmptyLines || result.totalLines);

    // Create file node
    addNode({
      id: `${nodeType}:${filePath}`,
      type: nodeType,
      name: fileName,
      filePath: filePath,
      summary: summary,
      tags: tags,
      complexity: complexity
    });

    // Function nodes (for code files)
    if (result.functions && result.functions.length > 0) {
      const exports = result.exports || [];
      for (const func of result.functions) {
        if (!isFunctionSignificant(func, exports)) continue;
        const know = getFunctionKnowledge(filePath, func.name);

        addNode({
          id: `function:${filePath}:${func.name}`,
          type: 'function',
          name: func.name,
          filePath: filePath,
          lineRange: [func.startLine, func.endLine],
          summary: know.summary,
          tags: know.tags,
          complexity: getComplexity(func.endLine - func.startLine + 1)
        });

        // contains edge
        edges.push({
          source: `${nodeType}:${filePath}`,
          target: `function:${filePath}:${func.name}`,
          type: 'contains',
          direction: 'forward',
          weight: 1.0
        });

        // exports edge (if exported)
        if (exports.some(e => e.name === func.name)) {
          edges.push({
            source: `${nodeType}:${filePath}`,
            target: `function:${filePath}:${func.name}`,
            type: 'exports',
            direction: 'forward',
            weight: 0.8
          });
        }
      }
    }

    // Class nodes (for code files)
    if (result.classes && result.classes.length > 0) {
      const exports = result.exports || [];
      for (const cls of result.classes) {
        if (!isClassSignificant(cls, exports)) continue;
        // Skip the HdfDriverEntry struct which is really just a macro-based registration
        if (cls.name === 'HdfDriverEntry' && !cls.methods.length) continue;

        addNode({
          id: `class:${filePath}:${cls.name}`,
          type: 'class',
          name: cls.name,
          filePath: filePath,
          lineRange: [cls.startLine, cls.endLine],
          summary: cls.name === 'InfraredKey' ? '红外按键映射结构体，定义红外遥控器每个按键的编码值与对应Linux输入键值的映射关系。' : `${cls.name}数据结构定义。`,
          tags: cls.name === 'InfraredKey' ? ['data-model', 'infrared', 'key-mapping'] : ['data-model', 'struct'],
          complexity: 'simple'
        });

        // contains edge
        edges.push({
          source: `${nodeType}:${filePath}`,
          target: `class:${filePath}:${cls.name}`,
          type: 'contains',
          direction: 'forward',
          weight: 1.0
        });

        // exports edge
        if (exports.some(e => e.name === cls.name)) {
          edges.push({
            source: `${nodeType}:${filePath}`,
            target: `class:${filePath}:${cls.name}`,
            type: 'exports',
            direction: 'forward',
            weight: 0.8
          });
        }
      }
    }

    // imports edges
    const imports = batchImportData[filePath] || [];
    for (const imp of imports) {
      edges.push({
        source: `${nodeType}:${filePath}`,
        target: `file:${imp}`,
        type: 'imports',
        direction: 'forward',
        weight: 0.7
      });
    }

    // For non-code files, add appropriate edges
    if (result.fileCategory === 'config' || result.fileCategory === 'docs' || result.fileCategory === 'infra' || result.fileCategory === 'script') {
      // For docs like README, add 'documents' edge
      if (result.fileCategory === 'docs' && (fileName.toLowerCase().includes('readme') || fileName.toLowerCase().includes('contributing'))) {
        // Link to the parent directory's code
        const dir = path.dirname(filePath);
        if (dir !== '.') {
          edges.push({
            source: `${nodeType}:${filePath}`,
            target: `file:${dir}`,
            type: 'documents',
            direction: 'forward',
            weight: 0.5
          });
        }
      }
      // For Makefile, add configures edge
      if (fileName.toLowerCase().includes('makefile')) {
        const dir = path.dirname(filePath);
        edges.push({
          source: `${nodeType}:${filePath}`,
          target: `file:${dir}`,
          type: 'configures',
          direction: 'forward',
          weight: 0.6
        });
      }
      // For shell scripts, add depends_on edge
      if (result.fileCategory === 'script') {
        const dir = path.dirname(filePath);
        edges.push({
          source: `${nodeType}:${filePath}`,
          target: `file:${dir}`,
          type: 'depends_on',
          direction: 'forward',
          weight: 0.6
        });
      }
    }

    // For RTC driver test with HdfDriverEntry (in test files), they register test drivers
    if (filePath.includes('test') && filePath.includes('driver_test') && result.exports) {
      const hasDriverEntry = result.exports.some(e => e.name === 'HdfDriverEntry');
      if (hasDriverEntry) {
        // The test file acts as a test driver
        edges.push({
          source: `${nodeType}:${filePath}`,
          target: `${nodeType}:${filePath}`,
          type: 'contains',
          direction: 'forward',
          weight: 1.0
        });
        // Self-referencing edge - remove
        edges.pop();
      }
    }
  }

  // Verify import edge count
  let expectedImportEdges = 0;
  for (const fp of Object.keys(batchImportData)) {
    expectedImportEdges += (batchImportData[fp] || []).length;
  }
  const actualImportEdges = edges.filter(e => e.type === 'imports').length;
  if (expectedImportEdges !== actualImportEdges) {
    console.warn(`Batch ${batchIndex}: Expected ${expectedImportEdges} import edges, got ${actualImportEdges}`);
  }

  // Remove any self-referencing edges
  const cleanedEdges = edges.filter(e => e.source !== e.target);

  return { nodes, edges: cleanedEdges };
}

// Process all batches
function main() {
  for (const batch of dispatch.batches) {
    const batchIndex = batch.batchIndex;
    console.log(`Processing batch ${batchIndex}...`);
    try {
      const { nodes, edges } = processBatch(batchIndex);

      const outputPath = path.join(INTERMEDIATE, `batch-${batchIndex}.json`);
      fs.writeFileSync(outputPath, JSON.stringify({ nodes, edges }, null, 2));
      console.log(`  Batch ${batchIndex}: ${nodes.length} nodes, ${edges.length} edges -> ${outputPath}`);
    } catch (err) {
      console.error(`  ERROR processing batch ${batchIndex}:`, err.message);
    }
  }
  console.log('\nDone! All batch output files written.');
}

main();
