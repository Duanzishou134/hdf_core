# HDF 驱动子系统 — 开发者入门指南（完整版）

> **OpenHarmony Hardware Driver Foundation — 一次开发，多系统部署**

---

## 目录

- [1. 项目总览](#1-项目总览)
- [2. 核心框架驱动加载机制（L0/L1详解）](#2-核心框架驱动加载机制l0l1详解)
- [3. 各模块详解](#3-各模块详解)
  - [3.1 Audio 音频驱动模型](#31-audio-音频驱动模型)
  - [3.2 Display 显示驱动模型](#32-display-显示驱动模型)
  - [3.3 Input 输入驱动模型](#33-input-输入驱动模型)
  - [3.4 WiFi/Network 网络驱动模型](#34-wifinetwork-网络驱动模型)
  - [3.5 Sensor 传感器驱动模型](#35-sensor-传感器驱动模型)
  - [3.6 Camera 摄像头驱动模型](#36-camera-摄像头驱动模型)
  - [3.7 Storage 存储驱动模型](#37-storage-存储驱动模型)
  - [3.8 USB 驱动模型](#38-usb-驱动模型)
  - [3.9 Misc 杂项驱动模型](#39-misc-杂项驱动模型)
  - [3.10 平台支撑层（Platform）](#310-平台支撑层platform)
- [4. OSAL 操作系统适配层](#4-osal-操作系统适配层)
- [5. 用户态与内核态代码完整映射](#5-用户态与内核态代码完整映射)
- [6. 配置文件完整索引](#6-配置文件完整索引)
- [7. OpenHarmony 接口全景 & Linux/Android 对比](#7-openharmony-接口全景--linuxandroid-对比)
- [8. 标准合规性逐项分析](#8-标准合规性逐项分析)
- [附录：快速参考](#附录快速参考)

---

## 1. 项目总览

| 属性 | 值 |
|---|---|
| **项目名** | `@ohos/hdf_core` |
| **定位** | OpenHarmony 驱动子系统核心框架 |
| **语言** | C（主力）、C++、Python、GN、HCS、IDL |
| **内核支持** | Linux / LiteOS-A / LiteOS-M / Hongmeng / Uniproton (5种) |
| **架构层次** | 9层（核心框架层→设备模型层→平台支撑层→内核适配层→用户态适配层→工具层→API层→验证层→基础设施层） |

### 驱动开发三要素

```
驱动程序代码（HdfDriverEntry: Bind / Init / Release）
        ×
驱动配置信息（HCS: host归属、preload策略、service策略、优先级）
        ×
驱动资源配置（HCS: GPIO号、寄存器地址、中断号等硬件参数）
        =
    HDF 驱动
```

### 关键定义速查

**服务策略（ServicePolicy）**——控制驱动的服务可见范围：

| 值 | 常量 | 含义 |
|---|---|---|
| 0 | `SERVICE_POLICY_NONE` | 不对外发布服务 |
| 1 | `SERVICE_POLICY_PUBLIC` | 仅对内核对态可见 |
| 2 | `SERVICE_POLICY_CAPACITY` | 对内核态+用户态可见 |
| 4 | `SERVICE_POLICY_PRIVATE` | 仅内部可见，不可被外部订阅 |

**加载策略（DevicePreload）**——控制驱动的加载时机：

| 值 | 常量 | 含义 |
|---|---|---|
| 0 | `DEVICE_PRELOAD_ENABLE` | 系统启动时加载（第一阶段） |
| 1 | `DEVICE_PRELOAD_ENABLE_STEP2` | 系统启动后加载（第二阶段，快启模式） |
| 2 | `DEVICE_PRELOAD_DISABLE` | 不预加载，仅按需动态加载 |

---

## 2. 核心框架驱动加载机制（L0/L1详解）

### 2.1 L0 vs L1 概念

| 级别 | 内核 | 进程模型 | 适配目录 |
|---|---|---|---|
| **L0** | LiteOS-M（无 MMU） | 单内核任务 | `adapter/khdf/liteos_m/` |
| **L1** | LiteOS-A / Linux / Hongmeng | 多进程（内核+用户态） | `adapter/khdf/liteos/`、`adapter/khdf/linux/`、`adapter/khdf/hongmeng/` |

### 2.2 框架启动入口（按内核）

| 内核 | 入口文件 | 入口方式 |
|---|---|---|
| **Linux (L1)** | [`adapter/khdf/linux/manager/src/devmgr_load.c:25`](adapter/khdf/linux/manager/src/devmgr_load.c#L25) | `late_initcall(DeviceManagerInit)` — Linux 内核 late_initcall 阶段 |
| **Hongmeng (L0/L1)** | [`adapter/khdf/hongmeng/manager/src/devmgr_load.c:24`](adapter/khdf/hongmeng/manager/src/devmgr_load.c#L24) | `udk_module_init(HdfDeviceManagerInit)` — UDK 框架模块加载 |
| **LiteOS-M (L0)** | [`adapter/khdf/liteos_m/core/common/src/devmgr_service_start.c`](adapter/khdf/liteos_m/core/common/src/devmgr_service_start.c) | 系统初始化阶段直接调用 `DeviceManagerStart()` |
| **UHDF2 用户态** | [`adapter/uhdf2/manager/device_manager.c`](adapter/uhdf2/manager/device_manager.c) | `main()` 由 init 进程在 boot 阶段启动 |

### 2.3 驱动加载五阶段流程（所有平台通用）

```
阶段A: 内核启动 → DeviceManagerStart()
        ├── HdfIoServicePublish(DEV_MGR_NODE)  // 发布 DevMgr IO 服务到 /dev/hdf/dev_mgr
        ├── DevmgrService.StartService()        // 启动 DevMgr 服务本身
        └── HdfPowerManagerInit()               // 初始化电源管理
            │
阶段B: 驱动注册 → HdfDriverEntryConstruct()
        ├── 遍历 ELF段 .hdf.driver (内核态)  /  dlopen+dlsym (用户态)
        ├── HdfRegisterDriverEntry()           // 注册到全局驱动链表
        └── HdfDriverManagerGetDriver()        // 按 moduleName 查找
            │
阶段C: HCS配置解析 → HdfAttributeManager
        ├── GetHostList()  →  遍历所有 Host
        ├── GetDeviceList() → 每个 Host 下的 Device 列表
        └── 解析 preload/policy/priority/moduleName 等字段
            │
阶段D: Host 启动 → DevmgrServiceStartHostProcess()
        ├── [内核态] DriverInstallerStartDeviceHost() → DevHostServiceNewInstance()
        └── [用户态] DriverInstallerFull.StartDeviceHost() → ServiceControlWithExtra()
            │
阶段E: 设备加载 → DevHostServiceAddDevice()
        ├── driverLoader->GetDriver(moduleName)  // 查找已注册的 Driver
        ├── HdfDeviceNodeNewInstance(deviceInfo, driver)
        ├── [生命周期] Bind(deviceObject) → Init(deviceObject)
        └── 根据 policy 决定是否对外发布服务
```

### 2.4 两阶段加载机制

代码：[`framework/core/manager/src/devmgr_service.c:199`](framework/core/manager/src/devmgr_service.c#L199)

| 阶段 | 触发条件 | 加载的 preload 值 |
|---|---|---|
| **第一阶段** | 系统启动时，`DevHostServiceClntInstallDriver()` | `DEVICE_PRELOAD_ENABLE` (0) |
| **第二阶段** | 启动完成后，`DevmgrServiceLoadLeftDriver()` | `DEVICE_PRELOAD_ENABLE_STEP2` (1) |
| **按需加载** | 通过 `DevmgrServiceLoadDevice()` 服务名触发 | `DEVICE_PRELOAD_DISABLE` (2) |

### 2.5 L0 特殊处理

LiteOS-M (L0) 使用**不同的对象工厂**和**配置解析方式**：

| 组件 | L0 (LiteOS-M) 路径 | L1 路径 |
|---|---|---|
| DevMgr 启动 | [`adapter/khdf/liteos_m/core/common/src/devmgr_service_start.c`](adapter/khdf/liteos_m/core/common/src/devmgr_service_start.c) | [`framework/core/common/src/devmgr_service_start.c`](framework/core/common/src/devmgr_service_start.c) |
| 对象工厂 | [`adapter/khdf/liteos_m/core/common/src/devsmall_object_config.c`](adapter/khdf/liteos_m/core/common/src/devsmall_object_config.c) | 见下表 |
| - Linux/LiteOS-A | — | [`framework/core/common/src/devlite_object_config.c`](framework/core/common/src/devlite_object_config.c) |
| - UHDF2 DevMgr | — | [`adapter/uhdf2/manager/src/devmgr_object_config.c`](adapter/uhdf2/manager/src/devmgr_object_config.c) |
| - UHDF2 DevHost | — | [`adapter/uhdf2/host/src/devhost_object_config.c`](adapter/uhdf2/host/src/devhost_object_config.c) |
| 配置解析 | 宏定义模式或 HCB 字节码 | HCB 字节码 |

---

## 3. 各模块详解

### 3.1 Audio 音频驱动模型

#### 架构

HDF Audio 模型定义了**四类硬件抽象接口**：Codec（编解码器）、DAI（数字音频接口）、DSP（数字信号处理器）、DMA（直接内存访问）。

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/audio/core/src/audio_core.c` | **模块入口** — `AudioSocRegisterPlatform/Codec/Dai/Dsp` 注册四类控制器 |
| `framework/model/audio/core/src/audio_host.c` | Audio Host 管理 — 设备树解析、驱动绑定 |
| `framework/model/audio/core/src/audio_parse.c` | Audio 配置解析 |
| `framework/model/audio/core/include/audio_core.h` | Audio 核心接口声明 |
| `framework/model/audio/dispatch/src/audio_control_dispatch.c` | 控制命令分发 |
| `framework/model/audio/dispatch/src/audio_stream_dispatch.c` | 音频流分发 |
| `framework/model/audio/common/src/audio_codec_base.c` | Codec 基类实现 |
| `framework/model/audio/common/src/audio_dai_base.c` | DAI 基类实现 |
| `framework/model/audio/common/src/audio_dma_base.c` | DMA 基类实现 |
| `framework/model/audio/common/src/audio_dsp_base.c` | DSP 基类实现 |
| `framework/model/audio/common/src/audio_platform_base.c` | 平台基类实现 |
| `framework/model/audio/hdmi/src/audio_hdmi_codec_ops.c` | HDMI Audio Codec（ALSA 兼容操作） |
| `framework/model/audio/usb/src/audio_usb_linux.c` | USB Audio 适配（含 codec/dma/mixer/端点/描述符解析） |
| `framework/model/audio/sapm/src/audio_sapm.c` | SAPM（Sound ASoc Power Management）— 音频电源管理 |

#### 加载机制

1. Audio 驱动的入口是 `HdfDriverEntry`，通过 `HDF_INIT` 宏注册
2. 驱动 Init 阶段调用 `AudioSocRegisterPlatform()` 等函数将控制器注册到全局链表
3. Audio Host 解析 HCS 配置中的 DAI Link 配置，将 Codec/Platform/DAI/DSP 绑定到一起

#### 对外接口

| 接口头文件 | 说明 |
|---|---|
| `framework/include/audio/audio_codec_if.h` | Codec 接口 |
| `framework/include/audio/audio_dai_if.h` | DAI 接口 |
| `framework/include/audio/audio_dsp_if.h` | DSP 接口 |
| `framework/include/audio/audio_platform_if.h` | Platform 接口 |

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/audio/`（含独立 Kconfig 和 Makefile） |

#### HCS 配置

Audio 的 DAI Link 配置位于设备树形式的 HCS 中，由 `audio_parse.c` 解析。

---

### 3.2 Display 显示驱动模型

#### 架构

基于面板（Panel）+ 背光（Backlight）+  DRM 桥接的三层结构。

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/display/driver/hdf_disp.c` | **模块入口** — `RegisterPanel()` 注册面板、`GetDispManager()` |
| `framework/model/display/driver/hdf_disp.h` | Display 核心接口 |
| `framework/model/display/driver/hdf_drm_panel.c` | **DRM 桥接** — 包装 Linux `drm_panel` API，实现 MIPI DSI 面板对接 |
| `framework/model/display/driver/hdf_drm_panel.h` | DRM Panel 适配头文件 |
| `framework/model/display/driver/backlight/hdf_bl.c` | 背光控制核心 |
| `framework/model/display/driver/backlight/pwm_bl.c` | PWM 背光实现 |
| `framework/model/display/driver/lcdkit/lite_lcdkit.c` | LCD Kit 轻量级面板框架 |
| `framework/model/display/driver/lcdkit/lcdkit_parse_config.c` | LCD 配置解析 |

#### Panel 驱动实例

| 文件 | 芯片 |
|---|---|
| `framework/model/display/driver/panel/ili9881_st_5p5.c` | ILI9881 (ST 5.5寸) |
| `framework/model/display/driver/panel/ili9881c_boe.c` | ILI9881C (BOE) |
| `framework/model/display/driver/panel/mipi_icn9700.c` | ICN9700 MIPI |
| `framework/model/display/driver/panel/ssp_st7789.c` | ST7789 SPI |

#### 加载机制

1. Display 驱动通过 `HDF_INIT` 注册 HdfDriverEntry
2. Init 阶段调用 `RegisterPanel()` 将 Panel 数据结构注册到全局 `g_panelManager`
3. Panel 包含 `on()` / `off()` 回调，由框架按需调用
4. `hdf_drm_panel.c` 在 Linux 上包装 `drm_panel` 结构体，桥接到 DRM 子系统

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/display/`（含 Kconfig + Makefile） |
| Hisilicon SoC | `framework/model/display/driver/adapter_soc/hi35xx_disp.c` |

#### 对外接口

| 接口头文件 | 说明 |
|---|---|
| `framework/include/platform/mipi_dsi_if.h` | MIPI DSI 接口 |

---

### 3.3 Input 输入驱动模型

#### 架构

Input Manager → Device Manager → 具体设备驱动（Touch/Key/Encoder/HID/Infrared）→ Event Hub → 用户态

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/input/driver/hdf_input_device_manager.c` | **模块入口** — `GetInputManager()`，管理所有输入设备 |
| `framework/model/input/driver/hdf_input_device_manager.h` | Input Manager 接口 |
| `framework/model/input/driver/event_hub.c` | **事件中枢** — 将硬件输入事件转换为统一格式并上报 |
| `framework/model/input/driver/event_hub.h` | Event Hub 接口 |
| `framework/model/input/driver/hdf_touch.c` | 触摸屏驱动框架 |
| `framework/model/input/driver/hdf_key.c` | 按键驱动框架 |
| `framework/model/input/driver/hdf_encoder.c` | 编码器驱动框架 |
| `framework/model/input/driver/hdf_hid_adapter.c` | HID 设备适配 |
| `framework/model/input/driver/hdf_infrared.c` | 红外遥控驱动 |
| `framework/model/input/driver/input_config_parser.c` | HCS 输入配置解析 |
| `framework/model/input/driver/input_bus_ops/input_i2c_ops.c` | I2C 总线操作（触控 IC 常用 I2C） |

#### 触控 IC 驱动实例

| 文件 | 芯片 |
|---|---|
| `framework/model/input/driver/touchscreen/touch_ft5406.c` | FocalTech FT5406 |
| `framework/model/input/driver/touchscreen/touch_ft5x06.c` | FocalTech FT5x06 |
| `framework/model/input/driver/touchscreen/touch_ft6336.c` | FocalTech FT6336 |
| `framework/model/input/driver/touchscreen/touch_gt911.c` | Goodix GT911 |

#### 加载机制

1. Input Manager 注册为 HDF 设备
2. 具体设备驱动（Touch、Key 等）通过 `HDF_INIT` 注册
3. Init 阶段调用 `AddInputDevice()` 将设备添加到全局 `g_inputManager`
4. 硬件中断触发后，设备驱动通过 `EventHub` 上报标准化事件
5. HID 设备额外通过 `HidRegisterHdfDevice()` 创建独立的 HDF 设备节点

#### 对外接口

| 头文件 | 说明 |
|---|---|
| `framework/model/input/driver/hdf_input_device_manager.h` | 输入设备管理 API |

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/input/`（含 Kconfig + Makefile） |

---

### 3.4 WiFi/Network 网络驱动模型

#### 架构

WiFi Core → Module（STA/AP/P2P）→ Bus（SDIO/PCIe/USB）→ Chip Driver

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/network/wifi/core/hdf_wifi_core.c` | **模块入口** — WLAN 设备扫描、总线初始化、模块启动 |
| `framework/model/network/wifi/core/hdf_wifi_core.h` | WiFi Core 接口 |
| `framework/model/network/wifi/core/module/wifi_base.c` | **WiFi 基础模块（>1800行）** — 最大最复杂的文件 |
| `framework/model/network/wifi/core/module/wifi_module.c` | WiFi 模块管理 |
| `framework/model/network/wifi/core/module/wifi_feature.c` | WiFi 特性管理 |
| `framework/model/network/wifi/core/components/sta/sta.c` | STA（Station）模式 |
| `framework/model/network/wifi/core/components/softap/ap.c` | AP（SoftAP）模式 |
| `framework/model/network/wifi/core/components/p2p/p2p.c` | P2P（WiFi Direct）模式 |
| `framework/model/network/wifi/core/components/eapol/eapol.c` | EAPOL 认证 |
| `framework/model/network/wifi/bus/hdf_sdio_intf.c` | SDIO 总线接口 |
| `framework/model/network/wifi/bus/hdf_pcie_intf.c` | PCIe 总线接口 |
| `framework/model/network/wifi/bus/hdf_usb_intf.c` | USB 总线接口 |
| `framework/model/network/common/netdevice/net_device.c` | 通用网络设备抽象 |
| `framework/model/network/ethernet/src/hdf_eth_core.c` | 以太网核心 |
| `framework/model/network/wifi/platform/src/qos/flow_control.c` | QoS 流控 |

#### WiFi 总线接口

| 文件 | 说明 |
|---|---|
| `framework/model/network/wifi/bus/hdf_ibus_intf.c` | 通用总线接口（抽象基类） |
| `framework/model/network/wifi/bus/hdf_sdio_intf.c` | SDIO 实现 |
| `framework/model/network/wifi/bus/hdf_pcie_intf.c` | PCIe 实现 |
| `framework/model/network/wifi/bus/hdf_usb_intf.c` | USB 实现 |

#### 加载机制

1. `HdfWifiCoreInit()` 注册为 HDF 驱动
2. `HdfWlanBusInit()` 扫描总线（GPIO 检测 → SDIO/PCIe/USB → 匹配 Chip Driver）
3. `HdfWlanModuleInit()` 启动 STA/AP/P2P 模块
4. 通过 `net_device.c` 创建标准网络设备接口

#### 对外接口

| 头文件 | 说明 |
|---|---|
| `framework/include/wifi/wifi_module.h` | WiFi 模块接口 |
| `framework/include/wifi/wifi_mac80211_ops.h` | mac80211 操作接口 |
| `framework/include/wifi/hdf_wifi_event.h` | WiFi 事件接口 |
| `framework/include/wifi/hdf_wifi_product.h` | WiFi 产品接口（厂商实现） |
| `framework/include/wifi/hdf_wlan_chipdriver_manager.h` | 芯片驱动管理器 |
| `framework/include/net/net_device.h` | 通用网络设备接口 |
| `framework/include/net/hdf_netbuf.h` | 网络缓冲区 |
| `framework/include/ethernet/eth_chip_driver.h` | 以太网芯片驱动接口 |
| `framework/include/bluetooth/hdf_bt_transport.h` | 蓝牙传输接口 |

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/network/wifi/`（含 Kconfig、Makefile、`hdfwifi.mk`） |
| Linux | `adapter/khdf/linux/model/network/bluetooth/`（含 `env_config.mk`） |

---

### 3.5 Sensor 传感器驱动模型

#### 架构

Sensor Device Manager → Config Controller → Config Parser → Platform IF → 具体传感器驱动

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/sensor/driver/common/src/sensor_device_manager.c` | **模块入口** — `AddSensorDevice()` 注册传感器 |
| `framework/model/sensor/driver/common/include/sensor_device_manager.h` | Sensor Manager 接口 |
| `framework/model/sensor/driver/common/src/sensor_config_controller.c` | 传感器配置控制（I2C/SPI 寄存器读写） |
| `framework/model/sensor/driver/common/src/sensor_config_parser.c` | 传感器 HCS 配置解析 |
| `framework/model/sensor/driver/common/src/sensor_platform_if.c` | 平台抽象接口 |
| `framework/model/sensor/driver/include/sensor_device_if.h` | 传感器设备接口定义 |
| `framework/model/sensor/driver/include/sensor_device_type.h` | 传感器类型枚举 |
| `framework/model/sensor/driver/include/sensor_platform_if.h` | 平台接口定义 |

#### 传感器驱动实例（12+种）

| 类型 | 文件 |
|---|---|
| 加速度计 | `driver/accel/sensor_accel_driver.c` |
| 重力传感器 | `driver/accel/sensor_gravity_driver.c` |
| 陀螺仪 | `driver/gyro/sensor_gyro_driver.c` |
| 磁力计 | `driver/magnetic/sensor_magnetic_driver.c` |
| 环境光 (ALS) | `driver/als/sensor_als_driver.c` |
| 气压计 | `driver/barometer/sensor_barometer_driver.c` |
| 湿度传感器 | `driver/humidity/sensor_humidity_driver.c` |
| 霍尔传感器 | `driver/hall/sensor_hall_driver.c` |
| 气体传感器 | `driver/gas/sensor_gas_driver.c` |
| 计步器 | `driver/pedometer/sensor_pedometer_driver.c` |

#### 加载机制

1. 各种传感器驱动通过 `HDF_INIT` 注册
2. Init 阶段调用 `AddSensorDevice()` 将传感器信息添加到全局链表
3. `sensor_config_controller.c` 通过 I2C/SPI 读写传感器寄存器完成初始化和校准
4. `sensor_config_parser.c` 从 HCS 解析传感器的寄存器配置序列

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/sensor/`（含 Kconfig + Makefile） |

---

### 3.6 Camera 摄像头驱动模型

#### 架构

Camera Core → Device Manager → Device Impl (Sensor/ISP/Lens/VCM/Flash/Stream/UVC) → HDI Pipeline (MPP/V4L2)

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/camera/core/src/camera_core.c` | **模块入口** — `HDF_INIT(g_hdfCameraEntry)`，moduleName="HDF_CAMERA" |
| `framework/model/camera/device_manager/src/camera_device_manager.c` | 设备管理器 — Factory 模式创建设备驱动 |
| `framework/model/camera/dispatch/src/camera_dispatch.c` | 命令分发 — 23种 Camera 操作码（OPEN/CLOSE/POWER/SET_CONFIG/STREAM_ON等） |
| `framework/model/camera/parser/src/camera_config_parser.c` | HCS 配置解析 — Camera 设备树解析 |
| `framework/model/camera/device_impl/src/camera_sensor.c` | Sensor 设备实现 |
| `framework/model/camera/device_impl/src/camera_isp.c` | ISP 设备实现 |
| `framework/model/camera/device_impl/src/camera_lens.c` | Lens 镜头控制 |
| `framework/model/camera/device_impl/src/camera_vcm.c` | VCM 音圈马达（对焦） |
| `framework/model/camera/device_impl/src/camera_flash.c` | Flash 闪光灯控制 |
| `framework/model/camera/device_impl/src/camera_uvc.c` | UVC USB 摄像头 |
| `framework/model/camera/device_impl/src/camera_stream.c` | 视频流管理 |
| `framework/include/camera/camera_product.h` | Camera 产品接口（23种命令码、像素格式、曝光/白平衡/对焦枚举） |

#### Linux 内核态适配（完整 DMA 支持）

| 文件 | 作用 |
|---|---|
| `adapter/khdf/linux/model/camera/src/camera_buffer_manager_adapter.c` | 帧向量(FrameVec)管理、VMA操作、队列初始化 |
| `adapter/khdf/linux/model/camera/src/contig_dma.c` | 连续物理内存 DMA 分配器 |
| `adapter/khdf/linux/model/camera/src/sg_dma.c` | Scatter-Gather DMA 分配器 |
| `adapter/khdf/linux/model/camera/src/virtual_malloc.c` | 虚拟内存分配器 |

#### 加载机制

1. `HDF_INIT(g_hdfCameraEntry)` 注册驱动入口（moduleName="HDF_CAMERA"）
2. `HdfCameraDriverInit()` 解析 HCS → 获取 DriverFactory → `Build()` → `Init()` 每个设备
3. 内核态：Camera 的 Buffer Manager 使用 contig_dma/sg_dma/virtual_malloc 管理帧缓冲区
4. 用户态：HCS pipeline 配置定义数据流拓扑（Sensor→VI→VPSS→VO/Encoder）
5. 支持 MPP（HiSilicon）和 V4L2（标准 Linux）两种后端

#### HCS 配置（关键文件）

| 配置文件 | 平台 | 说明 |
|---|---|---|
| `adapter/uhdf2/hcs/camera/hal/mpp/hispark_taurus/hdi_impl/camera_host_config.hcs` | Hispark Taurus MPP | 逻辑相机ID、物理相机ID、完整 metadata（AE/AWB/闪光灯等 OHOS_* 键） |
| `adapter/uhdf2/hcs/camera/hal/mpp/hispark_taurus/pipeline_core/config.hcs` | Hispark Taurus MPP | 5种 pipeline 规格（preview/snapshot/video等） |
| `adapter/uhdf2/hcs/camera/hal/v4l2/rpi4b/hdi_impl/camera_host_config.hcs` | RPi4B V4L2 | 同结构，V4L2 后端 |
| `adapter/uhdf2/hcs/camera/hal/v4l2/rpi4b/pipeline_core/config.hcs` | RPi4B V4L2 | 含 dual_preview 双流 pipeline |

---

### 3.7 Storage 存储驱动模型

#### 架构

MMC 子系统（eMMC/SD/SDIO）+ MTD 子系统（NAND/NOR Flash）

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/storage/src/mmc/mmc_core.c` | **MMC 核心** — 协议栈主逻辑 |
| `framework/model/storage/src/mmc/mmc_block.c` | MMC 块设备抽象 |
| `framework/model/storage/src/mmc/mmc_emmc.c` | eMMC 协议实现 |
| `framework/model/storage/src/mmc/mmc_sdio.c` | SDIO 协议实现 |
| `framework/model/storage/src/mmc/mmc_protocol.c` | MMC 协议命令定义 |
| `framework/model/storage/src/mmc/mmc_dispatch.c` | MMC 命令分发 |
| `framework/model/storage/src/mmc/emmc_if.c` | eMMC 对外接口 |
| `framework/model/storage/src/mmc/mmc_if.c` | MMC 对外接口 |
| `framework/model/storage/src/mmc/sdio_if.c` | SDIO 对外接口 |
| `framework/model/storage/src/mtd/mtd_core.c` | MTD 核心 |
| `framework/model/storage/src/mtd/mtd_block.c` | MTD 块设备 |
| `framework/model/storage/src/mtd/mtd_spi_common.c` | SPI Flash 通用实现 |

#### 对外接口

| 头文件 | 说明 |
|---|---|
| `framework/include/platform/emmc_if.h` | eMMC 接口 |
| `framework/include/platform/mmc_if.h` | MMC/SD 接口 |
| `framework/include/platform/sdio_if.h` | SDIO 接口 |

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/storage/`（含 Kconfig + Makefile）— emmc_adapter.c, mmc_adapter.c, mmc_block_linux.c |

---

### 3.8 USB 驱动模型

#### 入口与核心文件

| 文件 | 作用 |
|---|---|
| `framework/model/usb/src/usb_ddk_pnp_loader.c` | USB 即插即用（PnP）设备加载器 |
| `adapter/khdf/linux/model/usb/` | Linux USB 适配层 |

#### 加载机制

USB 模型通过 PnP 机制动态检测设备接入，由 `usb_ddk_pnp_loader.c` 自动加载匹配的 DDK 驱动。

---

### 3.9 Misc 杂项驱动模型

包含 dSoftBus、Light（指示灯）、Vibrator（振动器）三个子模块。

#### 核心文件

| 文件 | 子模块 | 说明 |
|---|---|---|
| `framework/model/misc/dsoftbus/src/hdf_dsoftbus_driver.c` | dSoftBus | 分布式软总线驱动 |
| `framework/model/misc/dsoftbus/src/module_manager.c` | dSoftBus | 模块管理器 |
| `framework/model/misc/dsoftbus/src/wlan_param_monitor.c` | dSoftBus | WLAN 参数监控 |
| `framework/model/misc/light/driver/src/light_driver.c` | Light | 指示灯驱动 |
| `framework/model/misc/vibrator/driver/src/vibrator_driver.c` | Vibrator | 振动器驱动 |
| `framework/model/misc/vibrator/driver/src/vibrator_haptic.c` | Vibrator | 触觉反馈 |
| `framework/model/misc/vibrator/driver/src/vibrator_parser.c` | Vibrator | 振动效果配置解析 |

#### 适配层

| 内核 | 适配路径 |
|---|---|
| Linux | `adapter/khdf/linux/model/misc/dsoftbus/`、`adapter/khdf/linux/model/misc/light/`、`adapter/khdf/linux/model/misc/vibrator/` |

---

### 3.10 平台支撑层（Platform）

平台设备采用**三层架构**：`_core`（核心抽象） → `_if`（内核态接口） → `_if_u`（用户态接口）

#### 完整设备类型清单

| 设备 | Core | Kernel IF | User IF | Public API | Linux Adapter |
|---|---|---|---|---|---|
| **GPIO** | `platform/src/gpio/gpio_core.c` | `platform/src/gpio/gpio_if.c` | `platform/src/gpio/gpio_if_u.c` | `include/platform/gpio_if.h` | `adapter/khdf/linux/platform/gpio/` |
| **I2C** | `platform/src/i2c/i2c_core.c` | `platform/src/i2c/i2c_if.c` | `platform/src/i2c/i2c_if_u.c` | `include/platform/i2c_if.h` | `adapter/khdf/linux/platform/i2c/` |
| **SPI** | `platform/src/spi/spi_core.c` | `platform/src/spi/spi_if.c` | `platform/src/spi/spi_if_u.c` | `include/platform/spi_if.h` | `adapter/khdf/linux/platform/spi/` |
| **UART** | `platform/src/uart/uart_core.c` | `platform/src/uart/uart_if.c` | `platform/src/uart/uart_if_u.c` | `include/platform/uart_if.h` | `adapter/khdf/linux/platform/uart/` |
| **PWM** | `platform/src/pwm/pwm_core.c` | `platform/src/pwm/pwm_if.c` | `platform/src/pwm/pwm_if_u.c` | `include/platform/pwm_if.h` | `adapter/khdf/linux/platform/pwm/` |
| **ADC** | `platform/src/adc/adc_core.c` | `platform/src/adc/adc_if.c` | `platform/src/adc/adc_if_u.c` | `include/platform/adc_if.h` | `adapter/khdf/linux/platform/adc/` |
| **DAC** | `platform/src/dac/dac_core.c` | `platform/src/dac/dac_if.c` | `platform/src/dac/dac_if_u.c` | `include/platform/dac_if.h` | — |
| **RTC** | `platform/src/rtc/rtc_core.c` | `platform/src/rtc/rtc_if.c` | `platform/src/rtc/rtc_if_u.c` | `include/platform/rtc_if.h` | `adapter/khdf/linux/platform/rtc/` |
| **Watchdog** | `platform/src/watchdog/watchdog_core.c` | `platform/src/watchdog/watchdog_if.c` | `platform/src/watchdog/watchdog_if_u.c` | `include/platform/watchdog_if.h` | `adapter/khdf/linux/platform/watchdog/` |
| **Regulator** | `platform/src/regulator/regulator_core.c` | `platform/src/regulator/regulator_if.c` | — | `include/platform/regulator_if.h` | `adapter/khdf/linux/platform/regulator/` |
| **MIPI DSI** | `platform/src/mipi/mipi_dsi_core.c` | `platform/src/mipi/mipi_dsi_if.c` | — | `include/platform/mipi_dsi_if.h` | `adapter/khdf/linux/platform/mipi_dsi/` |
| **MIPI CSI** | `platform/src/mipi/mipi_csi_core.c` | `platform/src/mipi/mipi_csi_if.c` | — | `include/platform/mipi_csi_if.h` | `adapter/khdf/linux/platform/mipi_csi/` |
| **PCIE** | `platform/src/pcie/pcie_core.c` | `platform/src/pcie/pcie_if.c` | `platform/src/pcie/pcie_if_u.c` | `include/platform/pcie_if.h` | — |
| **HDMI** | `platform/src/hdmi/hdmi_core.c` | `platform/src/hdmi/hdmi_if.c` | — | `include/platform/hdmi_if.h` | — |
| **CAN** | `platform/src/can/can_core.c` | `platform/src/can/can_if.c` | — | `include/platform/can_if.h` | — |
| **I2S** | `platform/src/i2s/i2s_core.c` | `platform/src/i2s/i2s_if.c` | — | `include/platform/i2s_if.h` | — |
| **I3C** | `platform/src/i3c/i3c_core.c` | `platform/src/i3c/i3c_if.c` | — | `include/platform/i3c_if.h` | — |
| **Clock** | `platform/src/clock/clock_core.c` | `platform/src/clock/clock_if.c` | `platform/src/clock/clock_if_u.c` | `include/platform/clock_if.h` | — |
| **DMA** | `platform/src/dma/dmac_core.c` | — | — | — | — |
| **Pin** | `platform/src/pin/pin_core.c` | `platform/src/pin/pin_if.c` | `platform/src/pin/pin_if_u.c` | `include/platform/pin_if.h` | — |
| **Timer** | `platform/src/timer/timer_core.c` | `platform/src/timer/timer_if.c` | `platform/src/timer/timer_if_u.c` | `include/platform/timer_if.h` | — |

**三层架构说明**（以 GPIO 为例）：

- `gpio_core.c` — 核心逻辑，管理 GpioCntlr 链表，不依赖 OS
- `gpio_if.c` — 对外提供 ioctl 接口（内核态调用 `GpioRead/Write/SetDir/SetIrq`）
- `gpio_if_u.c` — 用户态通过 IPC 调用同一组接口

#### Chip-Specific 平台驱动（MCU 厂商实现）

位于 `adapter/platform/`，每厂商一个独立 `.c` 文件：

| 厂商 | GPIO | I2C | SPI | UART | PWM | Watchdog |
|---|---|---|---|---|---|---|
| BES | gpio_bes.c | i2c_bes.c | spi_bes.c | uart_bes.c | pwm_bes.c | watchdog_bes.c |
| STM32F4 | gpio_stm32f4xx.c | i2c_stm32f4xx.c | spi_stm32f4xx.c | uart_stm32f4xx.c | pwm_stm32f4xx.c | watchdog_stm32f4xx.c |
| WM | gpio_wm.c | i2c_wm.c | spi_wm.c | uart_wm.c | pwm_wm.c | watchdog_wm.c |
| ASR | gpio_asr.c | — | — | uart_asr.c | — | — |
| GR5xxx | gpio_gr5xx.c | — | — | uart_gr5xx.c | — | — |

---

## 4. OSAL 操作系统适配层

### 4.1 OSAL 实现矩阵

OSAL 为驱动框架提供跨 OS 的抽象，接口头文件位于 `interfaces/inner_api/osal/shared/`，各内核提供独立实现：

| 功能 | Linux (khdf) | LiteOS-A | LiteOS-M (L0) | Hongmeng | Uniproton |
|---|---|---|---|---|---|
| **路径** | `adapter/khdf/linux/osal/src/` | `adapter/khdf/liteos/osal/` | `adapter/khdf/liteos_m/osal/` | `adapter/khdf/hongmeng/osal/` | `adapter/khdf/uniproton/osal/` |
| 互斥锁 | pthread_mutex_t | LOS_Mutex | LOS_Mutex | HM Mutex | LOS_Mutex |
| 信号量 | down/up | LOS_Sem | LOS_Sem | HM Sem | LOS_Sem |
| 自旋锁 | spin_lock | LOS_SpinLock | LOS_SpinLock | HM Spinlock | LOS_SpinLock |
| 线程 | kthread_create | LOS_TaskCreate | LOS_TaskCreate | HM Thread | LOS_TaskCreate |
| 定时器 | hrtimer | LOS_SwtmrCreate | LOS_SwtmrCreate | HM Timer | LOS_SwtmrCreate |
| 内存 | kmalloc/kfree | LOS_MemAlloc | LOS_MemAlloc | HM Mem | — |
| 时间 | jiffies/ktime | LOS_TickCount | — | HM Time | — |
| 文件 | filp_open/vfs_read | POSIX file | — | HM File | — |
| 中断 | request_irq | LOS_HwiCreate | — | HM IRQ | — |
| 字符设备 | cdev_add | LOS_RegisterDevice | — | HM Cdev | — |
| 固件 | request_firmware | — | — | — | — |
| 工作队列 | workqueue | LOS_WorkQueue | — | HM Workqueue | — |
| I/O 内存 | ioremap/readl | — | — | — | — |

### 4.2 POSIX 用户态实现

`framework/support/posix/src/` 提供用户态 OSAL 实现（pthread/sem_init/clock_gettime），但不支持中断、I/O 内存、字符设备、固件（用户态无法直接访问硬件）。

---

## 5. 用户态与内核态代码完整映射

### 5.1 各模块的用户态/内核态分布

| 模块 | 内核态代码 | 用户态代码 |
|---|---|---|
| **核心框架** | `framework/core/manager/`、`framework/core/host/` | `adapter/uhdf2/manager/`、`adapter/uhdf2/host/` |
| **Audio** | `framework/model/audio/core/` | 通过 HDI 接口访问 |
| **Display** | `framework/model/display/driver/` | 通过 HDI 接口访问 |
| **Input** | `framework/model/input/driver/` | 通过 HDI 接口访问 |
| **WiFi** | `framework/model/network/wifi/` | `adapter/uhdf2/` 通过 HDI |
| **Sensor** | `framework/model/sensor/driver/` | 通过 HDI 接口访问 |
| **Camera** | `adapter/khdf/linux/model/camera/`（少量） | `adapter/uhdf2/hcs/camera/` + HDI（主力） |
| **Storage** | `framework/model/storage/src/` | 通过 HDI 接口访问 |
| **USB** | `framework/model/usb/` | 通过 HDI 接口访问 |
| **Platform** | `framework/support/platform/src/*_core.c` + `*_if.c` | `framework/support/platform/src/*_if_u.c` |
| **IPC 通信** | `framework/core/adapter/vnode/`（字符设备）<br>`framework/core/adapter/syscall/`（ioctl） | `adapter/uhdf2/ipc/`（OHOS IPC） |

### 5.2 用户态 ↔ 内核态通信三层

| 层 | 机制 | 关键文件 |
|---|---|---|
| **1. ioctl** | 用户 open("/dev/hdf/name") → ioctl(HDF_WRITE_READ) → 内核 vnode | `framework/core/adapter/vnode/src/hdf_vnode_adapter.c` |
| **2. OHOS IPC** | DevMgr/DevHost/Client 进程间通信 | `adapter/uhdf2/ipc/src/hdf_remote_adapter.cpp` |
| **3. 事件通知** | 内核 HdfDeviceSendEvent() → ringbuffer → wake_up → 用户 poll() | `framework/core/adapter/syscall/src/hdf_syscall_adapter.c` |

### 5.3 Stub/Proxy 继承模式

用户态使用 Stub（服务端 IPC 桩）和 Proxy（客户端远程代理）实现跨进程调用：

```
DevmgrService (kernel 基类)          framework/core/manager/src/devmgr_service.c
  → DevmgrServiceFull (消息循环)     adapter/uhdf2/manager/src/devmgr_service_full.c
    → DevmgrServiceStub (IPC 桩)    adapter/uhdf2/manager/src/devmgr_service_stub.c
  → DevmgrServiceProxy (远程代理)   adapter/uhdf2/host/src/devmgr_service_proxy.c

DevHostService (kernel 基类)         framework/core/host/src/devhost_service.c
  → DevHostServiceFull (消息循环)    adapter/uhdf2/host/src/devhost_service_full.c
    → DevHostServiceStub (IPC 桩)   adapter/uhdf2/host/src/devhost_service_stub.c
  → DevHostServiceProxy (远程代理)  adapter/uhdf2/manager/src/devhost_service_proxy.c
```

---

## 6. 配置文件完整索引

### 6.1 HCS 设备配置

| 文件 | 作用 |
|---|---|
| `adapter/uhdf2/hcs/default/device_info.hcs` | **设备信息模板** — 定义 host/device/deviceNode 的 schema |
| `adapter/uhdf2/hcs/default/hdf.hcs` | 默认入口，include device_info |
| `framework/sample/config/device_info/device_info.hcs` | 示例：UART 驱动配置 |
| `framework/sample/config/uart/uart_config.hcs` | 示例：UART 硬件参数（地址/IRQ/波特率等） |
| `adapter/uhdf2/hcs/camera/hal/mpp/hispark_taurus/` | Hispark MPP Camera 全配置（6个文件） |
| `adapter/uhdf2/hcs/camera/hal/v4l2/rpi4b/` | RPi4B V4L2 Camera 全配置（5个文件） |

### 6.2 内核 Kconfig（编译开关）

| 文件 | 说明 |
|---|---|
| `adapter/khdf/linux/Kconfig` | Linux — `HDF_SUPPORT_LEVEL`（0-5级） |
| `adapter/khdf/linux/model/audio/Kconfig` | Linux — Audio 模型开关 |
| `adapter/khdf/linux/model/display/Kconfig` | Linux — Display 模型开关 |
| `adapter/khdf/linux/model/input/Kconfig` | Linux — Input 模型开关 |
| `adapter/khdf/linux/model/network/wifi/Kconfig` | Linux — WiFi 模型开关 |
| `adapter/khdf/linux/model/sensor/Kconfig` | Linux — Sensor 模型开关 |
| `adapter/khdf/linux/model/storage/Kconfig` | Linux — Storage 模型开关 |
| `adapter/khdf/liteos/Kconfig` | LiteOS-A — 所有 `LOSCFG_DRIVERS_HDF_*` 选项 |
| `adapter/khdf/liteos_m/Kconfig` | LiteOS-M — `DRIVERS_HDF_CONFIG_MACRO` 选项 |

### 6.3 系统配置文件

| 文件 | 类型 | 说明 |
|---|---|---|
| `bundle.json` | JSON | OpenHarmony Bundle 元数据 |
| `adapter/uhdf2/manager/hdf_devmgr.cfg` | .cfg | DevMgr 进程配置（boot mode） |
| `adapter/uhdf2/manager/hdf_devmgr.rc` | .rc | DevMgr 初始化脚本（post-fs-data） |
| `adapter/uhdf2/manager/hdf_devmgr.para.dac` | .dac | DevMgr 权限 |
| `adapter/uhdf2/host/peripheral/hdf_peripheral.cfg` | .cfg | 外设 Host 配置 |

---

## 7. OpenHarmony 接口全景 & Linux/Android 对比

### 7.1 驱动开发者接口

```c
// 最核心的接口 — 每个驱动必须实现
struct HdfDriverEntry {
    int32_t moduleVersion;
    const char *moduleName;
    int32_t (*Bind)(struct HdfDeviceObject *deviceObject);
    int32_t (*Init)(struct HdfDeviceObject *deviceObject);
    void (*Release)(struct HdfDeviceObject *deviceObject);
};
HDF_INIT(g_myDriver);  // 注册入口
```

### 7.2 平台设备接口对比

| 接口 | HDF | Linux 内核 | Android (AIDL) |
|---|---|---|---|
| **GPIO 读** | `GpioRead(gpio, &val)` | `gpiod_get_value(desc)` | `IGpio.read()` |
| **GPIO 写** | `GpioWrite(gpio, val)` | `gpiod_set_value(desc, v)` | `IGpio.write()` |
| **GPIO 方向** | `GpioSetDir(gpio, dir)` | `gpiod_direction_input/output()` | 同上 |
| **GPIO 中断** | `GpioSetIrq(gpio, mode, fn, arg)` | `gpiod_to_irq()` + `request_irq()` | 同上 |
| **I2C 传输** | `I2cTransfer(handle, msgs, cnt)` | `i2c_transfer(adap, msgs, num)` | `II2c.transfer()` |
| **I2C 消息** | `struct I2cMsg` (HDF自定义) | `struct i2c_msg` (Linux 标准) | AIDL 序列化 |
| **SPI 传输** | `SpiTransfer(handle, msgs, cnt)` | `spi_sync_transfer()` | `ISpi.transfer()` |
| **UART** | `UartOpen/Read/Write/Close` | `uart_ops` (tty 层) | `IUart.read/write` |
| **PWM** | `PwmSetPeriod/SetDuty/Enable` | `pwm_apply_state()` | `IPwm.setConfig()` |

### 7.3 Audio/Display 接口对比

| 维度 | HDF Audio | Linux ALSA | Android Audio HAL |
|---|---|---|---|
| 抽象层 | Codec/DAI/DSP/DMA 四类 | PCM/Control/MIDI 设备 | StreamIn/StreamOut/Device |
| 配置 | HCS DAI Link | `asound.conf` + DTS | `audio_policy_configuration.xml` |
| 兼容性 | 提供 HDMI ALSA codec ops | — | — |

| 维度 | HDF Display | Linux DRM/KMS | Android HWC |
|---|---|---|---|
| 面板管理 | `hdf_disp.c` + `hdf_drm_panel.c` | `drm_panel` + `drm_connector` | HWC2 API |
| 背光 | `hdf_bl.c` + `pwm_bl.c` | `backlight_device` | Lights HAL |
| DRM 桥接 | 是（包装 `drm_panel`） | 原生 | — |

### 7.4 HDI 接口

| 接口 | 定义位置 | 功能 |
|---|---|---|
| `IDeviceManager` | `interfaces/inner_api/hdi/idevmgr_hdi.h` | LoadDevice/UnloadDevice/ListAllDevice |
| `IServiceManager` | `interfaces/inner_api/hdi/iservmgr_hdi.h` | GetService/ListAllService/RegisterListener |
| SMQ | `interfaces/inner_api/hdi/base/hdi_smq.h` | 零拷贝共享内存队列 |
| BufferHandle | `interfaces/inner_api/hdi/base/buffer_handle.h` | 跨进程 Buffer 管理 |

---

## 8. 标准合规性逐项分析

| 标准 | 合规性 | 详细说明 |
|---|---|---|
| **POSIX** | 部分遵循 | OSAL 模拟 POSIX 风格 API（mutex/sem/thread），但非完整 POSIX 兼容层。L0 LiteOS-M 不使用 POSIX |
| **Linux Device Model** | 不兼容 | 自研 DevMgr+DevHost+DeviceNode 模型。但适配层桥接到 Linux GPIO/I2C/SPI 子系统 |
| **VFS** | 部分兼容 | L1 上 `/dev/hdf/*` 用标准 `cdev_add`。L0 无文件系统 |
| **Device Tree** | 不兼容 | HCS 替代 DTS。语法类似但支持模板/复制/引用等 DTS 不支持的特性 |
| **ALSA** | 不兼容 | 自研 Audio 模型。但 `audio_hdmi_codec_ops.c` 提供 ALSA 兼容的 codec 操作 |
| **DRM/KMS** | 部分兼容 | `hdf_drm_panel.c` 包装 `drm_panel` API，面板驱动可桥接到 Linux DRM |
| **HDMI 1.4** | 遵循 | 引用 HDMI Spec 1.4（`hdmi_if.h` deep color 注释）。实现 InfoFrame/HDR/EDID/HDCP/SCDC/CEC |
| **HID** | 部分兼容 | `hdf_hid_adapter.c` 支持 HID 设备，但使用 HDF 自身的事件上报机制 |
| **Android HAL** | 不兼容 | 自研 HDI 接口定义标准。Camera metadata `OHOS_*` 键参考了 Android Camera HALv3 结构 |
| **IEEE 802.11** | — | WiFi 模型通过 `wifi_mac80211_ops.h` 暴露 mac80211 操作接口 |
| **SD/eMMC** | — | `mmc_protocol.c` 实现了标准 MMC/eMMC/SD/SDIO 协议命令 |

**结论**：HDF 是一套自研框架，设计哲学是"跨平台可移植性优先于标准兼容性"。同一套驱动代码可运行在 LiteOS-M MCU 到 Linux 富设备，但无法直接复用 Linux/Android 现有驱动生态。

---

## 9. 复杂度热点

### 极高复杂度（新手避免直接阅读）

| 文件 | 说明 |
|---|---|
| `framework/model/network/wifi/core/module/wifi_base.c` | >1800 行 — 芯片初始化、AP/STA/P2P 模式、功率管理 |
| `framework/tools/hc-gen/src/ast.cpp` | HCS AST 操作 — 引用展开、继承展开、字节码反序列化 |
| `framework/tools/hdi-gen/codegen/c_client_proxy_code_emitter.cpp` | C 代码生成 — IPC/Parcel/服务发现 |

### 高复杂度

| 文件 | 说明 |
|---|---|
| `framework/core/manager/src/devmgr_service.c` | DevMgr — Host 管理、设备动态加载卸载 |
| `framework/core/host/src/devhost_service.c` | DevHost — 设备节点生命周期 |
| `framework/model/storage/src/mmc/mmc_core.c` | MMC 协议栈核心 |
| `framework/model/storage/src/mmc/mmc_protocol.c` | MMC 协议命令全集 |
| `framework/model/sensor/driver/common/src/sensor_device_manager.c` | Sensor 设备注册与管理 |
| `framework/tools/hc-gen/src/bytecode_gen.cpp` | HCS→HCB 字节码编译 |
| `framework/tools/hdi-gen/parser/parser.cpp` | IDL 语法解析器 |

---

## 附录：快速参考

### 关键文件速查

| 想了解... | 读这个文件 |
|---|---|
| 驱动如何注册 | `interfaces/inner_api/host/shared/hdf_device_desc.h` + `framework/core/host/src/hdf_driver_loader.c` |
| 驱动如何加载 | `framework/core/manager/src/devmgr_service.c` + `framework/core/host/src/devhost_service.c` |
| DevMgr 如何启动 | `framework/core/common/src/devmgr_service_start.c` |
| 配置如何解析 | `framework/core/common/src/hdf_attribute.c` |
| 设备信息结构 | `interfaces/inner_api/host/shared/hdf_device_info.h` |
| Linux 如何启动 HDF | `adapter/khdf/linux/manager/src/devmgr_load.c` |
| Hongmeng 如何启动 HDF | `adapter/khdf/hongmeng/manager/src/devmgr_load.c` |
| 用户态 DevMgr 入口 | `adapter/uhdf2/manager/device_manager.c` |
| 用户态 DevHost 入口 | `adapter/uhdf2/host/devhost.c` |
| 内核字符设备 | `framework/core/adapter/vnode/src/hdf_vnode_adapter.c` |
| 用户-内核 ioctl | `framework/core/adapter/syscall/src/hdf_syscall_adapter.c` |
| IPC 桥接 | `adapter/uhdf2/ipc/src/hdf_remote_adapter.cpp` |
| HDI 接口定义 | `interfaces/inner_api/hdi/idevmgr_hdi.h` |

### OS 适配目录速查

| 内核 | 目录 |
|---|---|
| Linux 内核 | `adapter/khdf/linux/` |
| LiteOS-A | `adapter/khdf/liteos/` |
| LiteOS-M (L0) | `adapter/khdf/liteos_m/` |
| Hongmeng | `adapter/khdf/hongmeng/` |
| Uniproton | `adapter/khdf/uniproton/` |
| 用户态 UHDF2 | `adapter/uhdf2/` |
| 用户态 UHDF (轻量) | `adapter/uhdf/` |
