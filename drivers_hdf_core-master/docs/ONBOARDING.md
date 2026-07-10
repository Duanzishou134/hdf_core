# OpenHarmony HDF 驱动核心框架 — 开发者入门指南

> 基于知识图谱 v1.0.0 (2026-06-29)，分析 2,255 个源文件，10,259 个节点，16,327 条关系

---

## 目录

1. [项目概述](#1-项目概述)
2. [架构分层](#2-架构分层)
3. [核心概念：HDF 驱动模型](#3-核心概念hdf-驱动模型)
4. [L0 与 L1 加载机制详解](#4-l0-与-l1-加载机制详解)
5. [各模块用户态/内核态代码映射](#5-各模块用户态内核态代码映射)
6. [平台适配层 (adapter/) 详解](#6-平台适配层-adapter-详解)
   - [6.1 内核态适配层 (adapter/khdf/)](#61-内核态适配层-adapterkhdf)
   - [6.2 用户态适配层 — L1 标准系统 (adapter/uhdf2/)](#62-用户态适配层--l1-标准系统-adapteruhdf2)
   - [6.3 用户态适配层 — L0 轻量/小型系统 (adapter/uhdf/)](#63-用户态适配层--l0-轻量小型系统-adapteruhdf)
   - [6.4 SoC 板级平台驱动适配 (adapter/platform/)](#64-soc-板级平台驱动适配-adapterplatform)
   - [6.5 适配层开发规则](#65-适配层开发规则)
7. [配置文件体系](#7-配置文件体系)
8. [HDI 接口体系与 Linux/Android 对比](#8-hdi-接口体系与-linuxandroid-对比)
9. [关键数据流](#9-关键数据流)
10. [复杂度热点](#10-复杂度热点)
11. [开发实践指南](#11-开发实践指南)

---

## 1. 项目概述

| 属性 | 值 |
|------|-----|
| **项目名** | `@ohos/hdf_core` |
| **描述** | OpenHarmony 驱动子系统核心框架（HDF），提供驱动框架、配置管理、配置解析、通用框架模型和统一硬件驱动接口 |
| **设计目标** | 一次开发，多系统部署 |
| **语言** | C (主要)、C++、GN、HCS、IDL、JavaScript、Python、Shell 等 15 种 |
| **框架** | HDF (Hardware Driver Foundation) |
| **总文件数** | 2,255 |
| **复杂度** | very-large |
| **节点数** | 10,259 (7,489 函数 + 2,032 文件 + 542 类) |
| **边/关系** | 16,327 (8,070 contains + 4,723 exports + 2,156 imports + 868 calls + ...) |

### 目录结构

```
drivers_hdf_core-master/
├── framework/               # 核心框架实现
│   ├── core/                # 驱动框架核心代码
│   │   ├── adapter/         # 内核操作接口适配（syscall, vnode）
│   │   ├── common/          # 公共基础代码（配置入口、属性管理）
│   │   ├── host/            # 驱动宿主环境模块（DevHost）
│   │   ├── manager/         # 驱动框架管理模块（DevMgr）
│   │   ├── shared/          # host和manager共享模块
│   │   └── sec/             # 安全模块
│   ├── include/             # 对外头文件（按设备类型组织）
│   ├── model/               # 设备驱动通用框架模型
│   │   ├── audio/           # AUDIO 框架模型
│   │   ├── camera/          # Camera 框架模型
│   │   ├── display/         # 显示框架模型
│   │   ├── input/           # 输入框架模型
│   │   ├── misc/            # 杂项设备（dsoftbus/light/vibrator）
│   │   ├── network/         # 网络框架模型（WLAN/Ethernet）
│   │   ├── sensor/          # Sensor 驱动模型
│   │   ├── storage/         # 存储驱动模型（eMMC/MMC/MTD）
│   │   └── usb/             # USB 驱动模型
│   ├── sample/              # HCS配置示例及驱动示例
│   ├── support/             # 系统基础能力
│   │   ├── platform/        # 平台设备驱动框架（GPIO/I2C/SPI/UART/...）
│   │   └── posix/           # POSIX 框架及接口
│   ├── test/                # 测试用例（单元测试/Fuzz测试）
│   ├── tools/               # HDF 工具链源码
│   │   ├── hc-gen/          # HCS 配置编译器
│   │   ├── hcs-view/        # HCS 可视化编辑器
│   │   ├── hdi-gen/         # HDI 接口代码生成器
│   │   ├── hdf-dbg/         # HDF 调试工具
│   │   ├── hdf-gen/         # HDF 代码生成器
│   │   ├── hdf-dev_eco_tool/# HDF 开发生态工具
│   │   └── idl-gen/         # IDL 代码生成器
│   └── utils/               # 基础数据结构和算法
├── adapter/                 # 平台适配层（内核态 + 用户态 + SoC 板级）
│   ├── khdf/                # 内核态 HDF 实现（5 种内核适配）
│   │   ├── hongmeng/        # 鸿蒙内核适配
│   │   ├── linux/           # Linux 内核适配 (L1 标准系统)
│   │   ├── liteos/          # LiteOS-A 内核适配 (L0 小型系统)
│   │   ├── liteos_m/        # LiteOS-M 内核适配 (L0 轻量系统)
│   │   └── uniproton/       # UniProton RTOS 内核适配
│   ├── uhdf2/               # 用户态 HDF 实现 (L1 标准系统)
│   │   ├── hcs/             # 用户态 HCS 配置（device_info.hcs、hdf.hcs 及模块私有配置）
│   │   ├── hdi/             # HDI 客户端实现（IDeviceManager/IServiceManager）
│   │   ├── host/            # 用户态 DevHost 进程实现（devhost 主程序）
│   │   │   └── peripheral/  #   外设配置 (hdf_peripheral.cfg)
│   │   ├── ipc/             # 用户态 IPC 桥接（C→C++ OHOS IPC 适配 + SBUF_IPC 实现）
│   │   ├── manager/         # 用户态 DevMgr 进程实现（device_manager 主程序）
│   │   │   └── *.cfg        #   hdf_devmgr.cfg、hdf_pnp.cfg
│   │   ├── osal/            # 用户态 OSAL 实现
│   │   ├── platform/        # 用户态平台驱动库（xxx_if_u.c 编译目标）
│   │   ├── pub_utils/       # 公共工具函数
│   │   ├── security/        # 安全模块
│   │   ├── shared/          # 共享模块（配置加载、对象序列化）
│   │   └── utils/           # 用户态工具（hcs_parser 等）
│   ├── uhdf/                # 用户态 HDF 实现 (L0 轻量/小型系统)
│   │   ├── manager/         # 轻量系统 DevMgr
│   │   ├── platform/        # 轻量系统平台库
│   │   ├── posix/           # POSIX 接口适配
│   │   └── test/            # 测试用例
│   └── platform/            # SoC 板级平台驱动适配（厂商控制器驱动实现）
│       ├── can/             # CAN 控制器 SoC 驱动
│       ├── gpio/            # GPIO 控制器 SoC 驱动
│       ├── i2c/             # I2C 控制器 SoC 驱动
│       ├── mipi_dsi/        # MIPI DSI 控制器 SoC 驱动
│       ├── pwm/             # PWM 控制器 SoC 驱动
│       ├── spi/             # SPI 控制器 SoC 驱动
│       ├── uart/            # UART 控制器 SoC 驱动
│       └── watchdog/        # Watchdog 控制器 SoC 驱动
└── interfaces/              # 内部 API 接口定义
    └── inner_api/
        ├── core/            # 核心框架接口
        ├── hdi/             # HDI 接口定义
        ├── host/            # 宿主相关接口
        ├── ipc/             # IPC 接口
        ├── osal/            # 系统适配层接口
        └── utils/           # 工具类接口
```

---

## 2. 架构分层

知识图谱将项目划分为 **8 个架构层 + 1 个基础设施层**：

```
┌─────────────────────────────────────────────────────────────────┐
│                    L1 用户空间 (Linux)                            │
│  ┌──────────────┐  ┌──────────────────────┐  ┌───────────────┐  │
│  │ DevMgr 进程   │  │ DevHost 进程 (×N)     │  │ HDI Client    │  │
│  │ device_manager│  │ devhost (主程序)       │  │ (服务/应用)    │  │
│  └──────┬───────┘  └──────────┬───────────┘  └───────┬───────┘  │
│         │                     │                       │          │
│  ┌──────┴─────────────────────┴───────────────────────┴───────┐  │
│  │              IPC 层 (ioctl/驱动通信)                         │  │
│  └─────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                    L0/L1 内核空间                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              HDF 核心框架 (framework/core)                  │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐   │   │
│  │  │ DevMgr       │  │ DevHost      │  │ DriverLoader   │   │   │
│  │  │ (设备管理器)  │  │ (驱动宿主)    │  │ (驱动加载器)    │   │   │
│  │  └─────────────┘  └──────────────┘  └────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │          设备模型层 (framework/model)                       │   │
│  │  Audio │ Display │ Input │ Sensor │ Network │ USB │ ...    │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │        平台支撑层 (framework/support/platform)              │   │
│  │  GPIO │ I2C │ SPI │ UART │ RTC │ Watchdog │ PWM │ ...     │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │           内核适配层 (adapter/khdf)                         │   │
│  │  Linux 内核模块接口 │ LiteOS-A UDK 接口 │ LiteOS-M 接口     │   │
│  │  鸿蒙内核接口 │ UniProton RTOS 接口                         │   │
│  └──────────────────────────────────────────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                    OS Kernel                                     │
│   Linux Kernel (L1) │ LiteOS-A (L0) │ LiteOS-M (L0)             │
│   鸿蒙内核 │ UniProton RTOS                                      │
└─────────────────────────────────────────────────────────────────┘
```

各层节点数量：工具层(580) > 内核适配层(361) > 验证层(316) > 模型层(279) > 平台层(261) > 用户态适配层(173) > 核心层(124) > API层(86) > 基础设施层(74)

---

## 3. 核心概念：HDF 驱动模型

### 3.1 驱动三要素

HDF 驱动框架的核心思想是将驱动分为三个独立的描述维度：

| 要素 | 说明 | 实现 |
|------|------|------|
| **驱动程序** (Driver) | 完成驱动的功能逻辑 | `struct HdfDriverEntry` — Bind/Init/Release |
| **驱动配置** (Config) | 指示驱动的加载信息 | HCS 文件中的 `device_info` 节点 |
| **驱动资源** (Resource) | 配置驱动的硬件信息 | HCS 文件中的设备私有配置节点 |

### 3.2 核心数据结构

```c
// 驱动入口 — 每个 HDF 驱动必须实现的结构体
// 定义位置: interfaces/inner_api/host/shared/hdf_device_desc.h
struct HdfDriverEntry {
    int32_t moduleVersion;      // 模块版本号
    const char *moduleName;     // 模块名称，与HCS配置中的moduleName匹配
    int32_t (*Bind)(struct HdfDeviceObject *deviceObject);    // 绑定设备服务接口
    int32_t (*Init)(struct HdfDeviceObject *deviceObject);    // 初始化驱动
    void (*Release)(struct HdfDeviceObject *deviceObject);    // 释放驱动资源
};
```

### 3.3 服务策略 (Service Policy)

HDF 定义了四种设备服务发布策略（定义在 `hdf_device_desc.h`）：

| 策略 | 值 | 含义 |
|------|-----|------|
| `SERVICE_POLICY_NONE` | 0 | 不发布服务，仅内核态可见 |
| `SERVICE_POLICY_PUBLIC` | 1 | 发布为公共服务，所有服务可见 |
| `SERVICE_POLICY_CAPACITY` | 2 | 能力级服务，仅同 Host 内可见 |
| `SERVICE_POLICY_PRIVATE` | 3 | 私有服务，仅同一设备内可见 |

### 3.4 设备预加载策略 (Preload)

```c
// 定义在 hdf_device_info.h
#define DEVICE_PRELOAD_ENABLE        0  // 默认随Host进程启动时加载
#define DEVICE_PRELOAD_ENABLE_STEP2  1  // 系统快速启动后第二批次加载 (QuickLoad)
#define DEVICE_PRELOAD_DISABLE       2  // 不预加载，由用户态按需动态加载
```

---

## 4. L0 与 L1 加载机制详解

### 4.1 核心区分

| 维度 | L0 (轻量/小型设备) | L1 (Linux/标准设备) |
|------|-------------------|---------------------|
| **内核** | LiteOS-A / LiteOS-M / 鸿蒙内核 / UniProton | Linux Kernel |
| **运行模式** | 全内核态运行 | 内核态 + 用户态分离 |
| **DevMgr** | 内核线程 | 独立用户进程 `device_manager` |
| **DevHost** | 内核线程 | 独立用户进程 `devhost -i <id> -n <name>` |
| **驱动加载** | `HDF_DRIVER_INIT` 宏将驱动放入 `.hdf.driver` 段 | 内核态: `module_init` 内核模块机制; 用户态: `dlopen` 动态加载 .so 文件 |
| **配置来源** | `.hdf.driver` 段 linker 符号 | HCS 配置树（编译为字节码 .hcb） |
| **入口** | 内核启动时调用各内核适配的 `DeviceManagerInit` | `late_initcall(DeviceManagerInit)` (内核态入口) |
| **IPC** | 直接函数调用 | ioctl + 共享内存 (SMQ) |
| **适配目录** | `adapter/khdf/liteos/` / `liteos_m/` / `hongmeng/` / `uniproton/` | `adapter/khdf/linux/` + `adapter/uhdf2/` |

### 4.2 L0 (LiteOS/鸿蒙/UniProton) 加载流程

L0 上所有 HDF 组件运行在内核空间，为一个整体的内核二进制。以鸿蒙内核适配为例（其他 L0 内核加载机制类似，适配代码位于 `adapter/khdf/<kernel>/`）：

```
启动阶段:
  LiteOS Kernel Boot
      │
      ▼
  udk_module_init(HdfDeviceManagerInit)   ← adapter/khdf/hongmeng/manager/src/devmgr_load.c:39
      │
      ▼
  DeviceManagerStart()                    ← framework/core/common/src/devmgr_service_start.c:117
      │
      ├── HdfIoServicePublish(DEV_MGR_NODE)   ← 创建DevMgr的IO服务节点
      │
      ├── DevmgrServiceStartService()          ← framework/core/manager/src/devmgr_service.c:429
      │     │
      │     ├── HdfAttributeManagerGetHostList()   ← 从.​hdf.driver段读取Host列表
      │     │
      │     └── DevmgrServiceStartDeviceHosts()    ← 遍历每个Host
      │           │
      │           └── DevmgrServiceStartDeviceHost()
      │                 │
      │                 ├── HdfAttributeManagerGetDeviceList()  ← 获取该Host的设备列表
      │                 │
      │                 └── DevmgrServiceStartHostProcess()
      │                       │
      │                       └── DriverInstallerStartDeviceHost()
      │                             │
      │                             └── DevHostServiceNewInstance()  ← 创建DevHost
      │                                   │
      │                                   └── DevHostServiceStartService()  ← Host启动，attach到DevMgr
      │
      └── HdfPowerManagerInit()              ← 电源管理初始化

驱动注册阶段:
  每个驱动源文件中:
    struct HdfDriverEntry g_xxxDevEntry = { ... };
    HDF_DRIVER_INIT(g_xxxDevEntry);          ← framework/core/common/include/host/hdf_device_section.h:15
      │                                        (将驱动函数指针放入 .hdf.driver 段)
      ▼
  链接时所有 HDF_DRIVER_INIT 的驱动指针集中在 .hdf.driver 段
      │
      ▼
  HdfDriverEntryConstruct()                  ← framework/core/host/src/hdf_driver_loader.c:16
      │  遍历 _hdf_drivers_start 到 _hdf_drivers_end 之间的所有驱动
      └── HdfRegisterDriverEntry(driverEntry)  ← 将每个驱动加入全局驱动链表
```

### 4.3 L1 (Linux 内核态 + 用户态) 加载流程

L1 分为内核态和用户态两部分：

#### 4.3.1 内核态启动

```
Linux Kernel Boot
      │
      ▼
  late_initcall(DeviceManagerInit)           ← adapter/khdf/linux/manager/src/devmgr_load.c:25
      │  (Linux内核模块初始化，比module_init更晚执行)
      ▼
  DeviceManagerStart()                       ← 同L0共用 framework/core/common/src/devmgr_service_start.c:117
      │
      ├── HdfIoServicePublish("dev_mgr")     ← 创建 /dev/dev_mgr 设备节点
      │
      ├── DevmgrServiceStartService()         ← 读取HCS配置，启动Host
      │     │
      │     └── DriverInstallerStartDeviceHost()
      │           │
      │           └── DevHostServiceNewInstance()  ← 在内核创建DevHost，attach到DevMgr
      │
      └── HdfPowerManagerInit()
```

#### 4.3.2 用户态进程启动

在 L1 上，真正承载驱动运行的是用户态的 `devhost` 进程：

```
init 进程 (或 ServiceControl)
      │
      ▼
  devhost -i <HostID> -n <HostName> -p <进程优先级> -s <线程优先级>
      │                                     ← adapter/uhdf2/host/devhost.c:316 (main函数)
      ├── ParseCommandLineArgs()             ← 解析命令行参数
      ├── InitializeHost()                   ← 设置进程标题、优先级、内存hook等
      │
      └── StartHostService()
            │
            ├── DevHostServiceNewInstance()  ← 使用用户态对象工厂 (devhost_object_config.c)
            │     └── DevHostServiceStub    ← stub: 序列化/反序列化 IPC 调用
            │
            ├── instance->StartService()     ← DevHostServiceStartService (内核态devhost_service.c:157)
            │     │
            │     └── DevmgrServiceClntAttachDeviceHost()  ← 通过IPC通知内核DevMgr: Host已就绪
            │           │
            │           └── (内核态) DevmgrServiceAttachDeviceHost()
            │                 └── DevHostServiceClntInstallDriver()  ← 安装该Host的所有驱动
            │                       │
            │                       └── hostClnt->hostService->AddDevice()  ← 逐个添加设备
            │                             │
            │                             └── (IPC串行化) DevHostServiceAddDevice()
            │                                   │
            │                                   └── DriverLoader->GetDriver(moduleName)
            │                                         │
            │                                         ├── [L1用户态] dlopen(moduleName.so)  ← driver_loader_full.c:47
            │                                         │      (使用dlns_get获取default命名空间)
            │                                         │      └── dlsym(handle, "driverDesc") ← 查找HdfDriverEntry符号
            │                                         │
            │                                         └── [L0内核态] HdfDriverManagerGetDriver()  ← 从链表查找
            │
            └── looper->Start(looper)       ← 进入消息循环，等待IPC请求
```

### 4.4 驱动节点的完整生命周期

```
HCS配置解析 → DeviceInfo创建 → 查找/加载驱动 → 创建DeviceNode → LaunchNode
                                                                    │
                                                                    ├── Bind(driverEntry->Bind)
                                                                    ├── Init(driverEntry->Init)
                                                                    ├── PublishService
                                                                    └── AttachDevice
                                                                          │
                                                                    驱动运行中...
                                                                          │
                                                                    Release(driverEntry->Release)
                                                                    RemoveService
                                                                    DetachDevice
                                                                    ReclaimDriver
```

关键代码位置：
- **LaunchNode**: `framework/core/host/src/hdf_device_node.c:90` (`HdfDeviceLaunchNode`)
- **UnlaunchNode**: `framework/core/host/src/hdf_device_node.c:179` (`HdfDeviceUnlaunchNode`)
- **AddDevice**: `framework/core/host/src/devhost_service.c:63` (`DevHostServiceAddDevice`)
- **DelDevice**: `framework/core/host/src/devhost_service.c:121` (`DevHostServiceDelDevice`)

### 4.5 驱动宏注册机制差异

**L0 内核态 — 利用链接器的 section：**
```c
// framework/core/common/include/host/hdf_device_section.h:15
#define HDF_DRIVER_INIT(module) \
    const size_t USED_ATTR module##HdfEntry HDF_SECTION = (size_t)(&(module))
// 编译时将所有驱动指针收集到 .hdf.driver 段
// 运行时 HdfDriverEntryConstruct() 遍历该段注册所有驱动
```

**L1 Linux 内核态 — 利用 Linux 内核模块机制：**
```c
// adapter/khdf/linux/include/core/hdf_driver_module.h:27
#define HDF_DRIVER_MODULE(module)                      \
    static int __init hdf_driver_init(void)            \
    {                                                  \
        return HdfRegisterDriverEntry(&(module));      \
    }                                                  \
    static void __exit hdf_driver_exit(void)           \
    {                                                  \
        HdfUnregisterDriverEntry(&(module));           \
    }                                                  \
    module_init(hdf_driver_init);                      \
    module_exit(hdf_driver_exit);
```

**L1 用户态 — 利用动态链接器：**
```c
// adapter/uhdf2/host/src/driver_loader_full.c:33
struct HdfDriver *HdfDriverLoaderGetDriver(const char *moduleName)
{
    // dlopen 打开驱动 .so 文件
    handle = dlopen_ns(&ns_ps, moduleName, RTLD_LAZY);
    // dlsym 查找 driverDesc 符号（即 HdfDriverEntry 指针的指针）
    struct HdfDriverEntry **driverEntry = (struct HdfDriverEntry **)dlsym(handle, "driverDesc");
    driver->entry = *driverEntry;
    driver->priv = handle;  // 保存 dlopen handle 以便后续 dlclose
}
```

---

## 5. 各模块用户态/内核态代码映射

### 5.1 设备模型模块

| 模块 | 内核态代码 (framework/model/) | 内核适配 (adapter/khdf/linux/model/) | 用户态配置 | 关键接口 |
|------|------------------------------|--------------------------------------|-----------|---------|
| **Audio** | `audio/core/src/` (audio_host等) | 无独立内核适配，直接调用平台驱动 | `uhdf2/hcs/` 中 HCS 配置 | HDI Audio (IDL生成) |
| **Camera** | `camera/core/`, `camera/device_impl/` | `camera/` (DMA buffer, contig/sg dma) | `uhdf2/hcs/camera/` | HDI Camera |
| **Display** | `display/driver/` (hdf_disp, panel, backlight) | 无独立适配 (通过 DRM 框架) | HCS 中的 device_info 配置 | HDI Display |
| **Input** | `input/driver/` (event_hub, touch, key, encoder, hid) | 无独立适配 | HCS 中的 device_info 配置 | HDI Input |
| **Sensor** | `sensor/driver/` (accel/als/gyro/...等14+传感器) | 无独立适配 | HCS 中的 device_info 配置 | HDI Sensor |
| **WLAN** | `network/wifi/` (core/bus/platform) | `network/wifi/platform/` (hdf_wlan_queue) | 无独立用户态配置 | HDI WLAN |
| **Bluetooth** | `network/` 下的 BT 相关 (框架内较少) | 无独立适配 | HCS 中的 device_info 配置 | HDI Bluetooth |
| **Storage** | `storage/src/mmc/`, `storage/src/mtd/` | `storage/` (emmc/sdio/mmc adapter) | HCS 中的 device_info 配置 | HDI Storage |
| **USB** | `usb/src/`, `usb/include/` | `usb/host/` (usb_net_adapter, pnp_notify) | HCS 中的 device_info 配置 | USB DDK / HDI |
| **Misc** | `misc/dsoftbus/`, `misc/light/`, `misc/vibrator/` | 无独立适配 | HCS 中的 device_info 配置 | HDI Misc |

### 5.2 平台驱动模块

| 模块 | 框架代码 (framework/support/platform/src/) | Linux 内核适配 (adapter/khdf/linux/platform/) | 用户态 if_u 文件 |
|------|------------------------------------------|----------------------------------------------|-----------------|
| **GPIO** | `gpio/gpio_core.c`, `gpio/gpio_if.c` | `gpio/gpio_adapter.c` | `gpio/gpio_if_u.c` |
| **I2C** | `i2c/i2c_core.c` | `i2c/i2c_adapter.c` | `i2c/i2c_if_u.c` (推测) |
| **SPI** | `spi/spi_core.c` | `spi/spi_adapter.c` | `spi/spi_if_u.c` (推测) |
| **UART** | `uart/uart_core.c` | `uart/uart_adapter.c` | `uart/uart_if_u.c` (推测) |
| **RTC** | `rtc/rtc_core.c` | `rtc/rtc_adapter.c` | |
| **Watchdog** | `watchdog/wdt_core.c` | `watchdog/wdt_adapter.c` | |
| **PWM** | `pwm/pwm_core.c` | `pwm/pwm_adapter.c` | |
| **ADC** | `adc/adc_core.c` | `adc/adc_iio_adapter.c` | `adc/adc_if_u.c` |
| **DAC** | `dac/dac_core.c` | `dac/` | `dac/dac_if_u.c` |
| **Clock** | `clock/clock_core.c` | `clock/clock_adapter.c` | `clock/clock_if_u.c` |
| **Regulator** | `regulator/regulator_core.c` | `regulator/regulator_adapter.c` | |
| **MIPI CSI** | `mipi_csi/` | `mipi_csi/mipi_v4l2_adapter.c` | |
| **MIPI DSI** | `mipi_dsi/` | `mipi_dsi/mipi_drm_adapter.c` | |
| **MMC** | 见 storage | `mmc/mmc_adapter.c` | |
| **SDIO** | 见 storage | `sdio/` | |
| **CAN** | `can/can_core.c` | 无独立适配 | |
| **DMA** | `dma/dmac_core.c` | `dma/` | |
| **I3C** | `i3c/i3c_core.c` | 无独立适配 | |
| **Pin** | `pin/pin_core.c` | 无独立适配 | |
| **HDMI** | `hdmi/hdmi_core.c` | 无独立适配 | |

> `_if_u.c` 文件是用户态接口实现，通过 HDF IPC 机制将平台操作请求序列化发送到内核态执行。

### 5.3 核心框架组件映射

| 组件 | 内核态 (framework/core/) | 用户态 (adapter/uhdf2/) |
|------|--------------------------|------------------------|
| **DevMgr (设备管理器)** | `manager/src/devmgr_service.c` | `manager/src/devmgr_service_full.c` + `manager/device_manager.c` |
| **DevHost (设备宿主)** | `host/src/devhost_service.c` | `host/devhost.c` + `host/src/devhost_service_stub.c` |
| **DriverLoader** | `host/src/hdf_driver_loader.c` | `host/src/driver_loader_full.c` |
| **DriverInstaller** | `manager/src/hdf_driver_installer.c` | `manager/src/driver_installer_full.c` |
| **设备对象** | `host/src/hdf_device.c` + `host/src/hdf_device_node.c` | (复用内核代码，`#ifdef __USER__` 分支) |
| **设备Token** | `host/src/hdf_device_token.c` | `host/src/device_token_stub.c` (stub模式) |
| **服务管理器** | `manager/src/devsvc_manager.c` | (通过 proxy 访问内核态) |
| **IPC通信** | `shared/src/hdf_io_service.c` | `ipc/src/hdf_remote_adapter.cpp` + `ipc/src/hdf_sbuf_impl_hipc.cpp` |
| **电源管理** | `host/src/hdf_power_manager.c` | (通过 proxy) |
| **VDI (虚拟设备接口)** | `host/src/hdf_load_vdi.c` | (仅用户态使用 dlopen) |

### 5.4 Model 层级的三层架构

每个设备模型（如 Audio）一般分为三层：

```
┌─────────────────────────────┐
│  HDI Service Layer (IDL生成) │  ← 自动生成: *.h, *Stub.cpp, *Proxy.cpp
├─────────────────────────────┤
│  Model Core (业务逻辑)       │  ← framework/model/<name>/core/src/
│  - 设备管理                  │
│  - 数据流处理                │
│  - 电源管理                  │
├─────────────────────────────┤
│  Adapter Layer (硬件适配)    │  ← adapter/khdf/linux/model/<name>/
│  - 内核接口适配              │     adapter/platform/<name>/
│  - 总线协议适配              │
└─────────────────────────────┘
```

---

## 6. 平台适配层 (adapter/) 详解

`adapter/` 目录是 HDF 跨平台能力的核心实现层，分为三个子层：

```
adapter/
├── khdf/         ← 内核态适配（5 种内核 × 各自的 OSAL/Manager/Model/Platform）
├── uhdf2/        ← 用户态适配（L1 标准系统：DevHost/DevMgr 进程 + IPC + HDI）
├── uhdf/         ← 用户态适配（L0 轻量/小型系统）
└── platform/     ← SoC 板级厂商驱动实现
```

### 6.1 内核态适配层 (adapter/khdf/)

支持 **5 种内核**，每种内核的适配代码按统一的目录结构组织：

| 内核 | 目录 | 适用系统级别 | OSAL 覆盖度 | Model 适配 | Platform 适配 |
|------|------|-------------|------------|-----------|-------------|
| **Linux** | `khdf/linux/` | L1 标准系统 | 完整 (thread/mutex/sem/spinlock/timer/mem/file/irq/io/cdev/firmware/workqueue) | audio/camera/display/input/misc/network/sensor/storage/usb | adc/clock/emmc/gpio/i2c/mipi_csi/mipi_dsi/mmc/pwm/regulator/rtc/sdio/spi/uart/watchdog |
| **LiteOS-A** | `khdf/liteos/` | L0 小型系统 | 较完整 (LOS API) | audio/bus/display/input/misc/network/sensor/storage/usb | 有 |
| **LiteOS-M** | `khdf/liteos_m/` | L0 轻量系统 | 精简 (部分功能不可用) | storage | 有 |
| **HongMeng** | `khdf/hongmeng/` | 鸿蒙内核 | 中等 | — | — |
| **UniProton** | `khdf/uniproton/` | 实时系统 | 最精简 (仅 timer/time/thread/spinlock/sem/mutex/mem) | — | 有 |

#### 每种内核适配的标准子目录

以 `khdf/linux/` 为例说明各子目录的职责：

| 子目录 | 路径 | 职责 | 关键文件 |
|--------|------|------|---------|
| **osal/** | `khdf/linux/osal/src/` | OS 抽象层实现，封装内核 API | `osal_thread.c`, `osal_mutex.c`, `osal_sem.c`, `osal_spinlock.c`, `osal_timer.c`, `osal_mem.c`, `osal_file.c`, `osal_irq.c`, `osal_io.c`, `osal_cdev.c`, `osal_firmware.c`, `osal_workqueue.c` |
| **manager/** | `khdf/linux/manager/src/` | DevMgr 内核态启动入口 | `devmgr_load.c` — `late_initcall(DeviceManagerInit)` |
| **model/** | `khdf/linux/model/` | 设备模型内核适配（DMA buffer、总线适配等） | `audio/`, `camera/`, `display/`, `input/`, `misc/`, `network/`, `sensor/`, `storage/`, `usb/` |
| **platform/** | `khdf/linux/platform/` | 平台设备内核态驱动适配 | `gpio/gpio_adapter.c`, `i2c/i2c_adapter.c`, `spi/spi_adapter.c`, `uart/uart_adapter.c` 等 |
| **network/** | `khdf/linux/network/` | 网络设备内核态实现 | `src/hdf_netdev.c`, `include/hdf_netdev.h` |
| **include/** | `khdf/linux/include/` | Linux 内核适配头文件 | `core/hdf_driver_module.h` (HDF_DRIVER_MODULE 宏) |

#### 各内核适配的 OSAL 对比

```
接口能力          Linux   LiteOS-A   LiteOS-M   HongMeng   UniProton
──────────────────────────────────────────────────────────────────
osal_thread        ✅       ✅         ✅         ✅         ✅
osal_mutex         ✅       ✅         ✅         ✅         ✅
osal_sem           ✅       ✅         ✅         ✅         ✅
osal_spinlock      ✅       ✅         ✅         ✅         ✅
osal_timer         ✅       ✅         ✅         ✅         ✅
osal_time          ✅       ✅         ✅         ✅         ✅
osal_mem           ✅       ✅         ✅         ✅         ✅
osal_file          ✅       ✅         ❌         ✅         ❌
osal_irq           ✅       ✅         ❌         ✅         ❌
osal_io            ✅       ✅         ❌         ✅         ❌
osal_cdev          ✅       ✅         ❌         —          ❌
osal_firmware      ✅       ✅         ❌         —          ❌
osal_workqueue     ✅       ✅         ❌         —          ❌
osal_atomic        ✅       ✅         ✅         —          ❌
```

> ❌ = 该内核不支持此能力，驱动需自行处理或通过其他机制实现。— = 未实现。

#### L0 内核驱动注册

各 L0 内核使用 `HDF_DRIVER_INIT` 宏将驱动放入 `.hdf.driver` 链接段：

```c
// framework/core/common/include/host/hdf_device_section.h:15
#define HDF_DRIVER_INIT(module) \
    const size_t USED_ATTR module##HdfEntry HDF_SECTION = (size_t)(&(module))
```

启动时 `HdfDriverEntryConstruct()` (`framework/core/host/src/hdf_driver_loader.c:16`) 遍历该段注册所有驱动。

#### L1 Linux 内核驱动注册

使用 Linux 内核模块机制：
```c
// adapter/khdf/linux/include/core/hdf_driver_module.h:27
#define HDF_DRIVER_MODULE(module)                      \
    static int __init hdf_driver_init(void) { ... }    \
    static void __exit hdf_driver_exit(void) { ... }   \
    module_init(hdf_driver_init);                       \
    module_exit(hdf_driver_exit);
```

### 6.2 用户态适配层 — L1 标准系统 (adapter/uhdf2/)

`uhdf2` 是 L1 (Linux) 标准系统的用户态实现，包含 12 个子模块：

| 子目录 | 路径 | 职责 | 关键/入口文件 |
|--------|------|------|-------------|
| **host/** | `uhdf2/host/` | DevHost 进程实现 | `devhost.c` (main 函数，解析命令行 `devhost -i <id> -n <name>`); `src/devhost_service_full.c`; `src/devhost_service_stub.c`; `src/driver_loader_full.c` (dlopen 加载 .so); `src/device_service_stub.c`; `src/device_token_stub.c`; `src/devmgr_service_proxy.c`; `src/devsvc_manager_proxy.c`; `src/hdf_device_thread.c`; `src/devhost_object_config.c` |
| **manager/** | `uhdf2/manager/` | DevMgr 进程实现 | `device_manager.c` (main 函数); `src/devmgr_service_full.c`; `src/devmgr_service_stub.c`; `src/driver_installer_full.c`; `src/devhost_service_proxy.c`; `src/device_token_proxy.c`; `src/devsvc_manager_stub.c`; `src/devmgr_object_config.c`; `src/devmgr_dump.c`; `src/devmgr_uevent.c`; `src/servstat_listener_holder.c` |
| **ipc/** | `uhdf2/ipc/` | C→C++ IPC 桥接 | `src/hdf_remote_adapter.cpp` (HdfRemoteService↔IRemoteObject 桥接); `src/hdf_sbuf_impl_hipc.cpp` (SBUF_IPC 实现，基于 MessageParcel) |
| **hdi/** | `uhdf2/hdi/` | HDI 客户端实现 | `src/` 下 IDeviceManager/IServiceManager 的 C++ 实现; `test/` 下 SMQ/BufferHandle/ObjectCollector 测试 |
| **hcs/** | `uhdf2/hcs/` | 用户态 HCS 配置 | `default/device_info.hcs` (主设备配置); `default/hdf.hcs` (顶层入口); `camera/` (Camera 模块私有 HCS) |
| **platform/** | `uhdf2/platform/` | 用户态平台驱动库 | `BUILD.gn` 编译 `xxx_if_u.c` 等用户态平台接口（通过 IPC 转发到内核态） |
| **osal/** | `uhdf2/osal/` | 用户态 OSAL | 用户态 OS 适配实现（POSIX 线程/锁/信号量等） |
| **shared/** | `uhdf2/shared/` | 共享模块 | 配置加载 (HcbConfigEntry)、对象序列化; `src/dev_attribute_serialize.c` |
| **pub_utils/** | `uhdf2/pub_utils/` | 公共工具 | 通用辅助函数 |
| **security/** | `uhdf2/security/` | 安全模块 | 用户态安全策略实现 |
| **utils/** | `uhdf2/utils/` | 工具库 | `src/hcs_parser/` (用户态 HCS 解析) |
| **test/** | `uhdf2/test/` | 测试资源 | `resource/config/`, `resource/manager/`, `resource/platform/`, `fuzztest/`, `unittest/` |

#### uhdf2 关键配置文件

| 文件 | 位置 | 作用 |
|------|------|------|
| `device_info.hcs` | `uhdf2/hcs/default/` | 定义 Host/Device/DeviceNode 配置（驱动的拓扑结构、moduleName、serviceName、policy、preload 等） |
| `hdf.hcs` | `uhdf2/hcs/default/` | 顶层 HCS 入口，include 所有子模块配置 |
| `hdf_devmgr.cfg` | `uhdf2/manager/` | 设备管理器配置：服务监听策略、IPC 端口 |
| `hdf_peripheral.cfg` | `uhdf2/host/peripheral/` | 外设配置：设备节点属性、驱动绑定、硬件资源 |
| `hdf_pnp.cfg` | `uhdf2/manager/` | 即插即用配置：设备热插拔策略和匹配规则 |

#### uhdf2 关键 BUILD.gn 文件

| 路径 | 构建目标 |
|------|---------|
| `uhdf2/host/BUILD.gn` | DevHost 可执行文件和驱动加载库 |
| `uhdf2/manager/BUILD.gn` | DevMgr 可执行文件 (`device_manager`) |
| `uhdf2/ipc/BUILD.gn` | IPC 桥接库 (`libhdf_ipc_adapter`) |
| `uhdf2/hdi/BUILD.gn` | HDI 客户端库 |
| `uhdf2/platform/BUILD.gn` | 用户态平台驱动库 (`xxx_if_u.c` 编译目标) |
| `uhdf2/shared/BUILD.gn` | 共享模块库 |
| `uhdf2/utils/BUILD.gn` | 用户态工具库 |

### 6.3 用户态适配层 — L0 轻量/小型系统 (adapter/uhdf/)

`uhdf/` 是 L0 轻量/小型系统的用户态实现，结构比 `uhdf2/` 更精简：

| 子目录 | 职责 |
|--------|------|
| `manager/` | 轻量系统 DevMgr 实现 |
| `platform/` | 轻量系统平台库 |
| `posix/` | POSIX 接口适配层 |
| `test/` | 测试用例 |

### 6.4 SoC 板级平台驱动适配 (adapter/platform/)

`adapter/platform/` 存放 **SoC 厂商** 提供的具体控制器驱动实现。这些驱动通过 `HdfDriverEntry` 注册到 HDF 框架，配合 HCS 中的 `device_info` 节点被加载。

| 目录 | 驱动类型 | 说明 |
|------|---------|------|
| `can/` | CAN 控制器 | 控制器局域网总线驱动 |
| `gpio/` | GPIO 控制器 | 通用输入输出引脚驱动 |
| `i2c/` | I2C 控制器 | I²C 总线控制器驱动 |
| `mipi_dsi/` | MIPI DSI 控制器 | 显示串行接口控制器驱动 |
| `pwm/` | PWM 控制器 | 脉宽调制控制器驱动 |
| `spi/` | SPI 控制器 | 串行外设接口控制器驱动 |
| `uart/` | UART 控制器 | 通用异步收发器驱动 |
| `watchdog/` | Watchdog 控制器 | 看门狗定时器驱动 |

**与 `framework/support/platform/` 的关系**：
- `framework/support/platform/` = 平台框架中间层（core/if/if_u 三层）— 定义控制器抽象
- `adapter/khdf/<kernel>/platform/` = 内核态平台驱动适配（将内核 API 对接框架）
- `adapter/platform/` = SoC 板级厂商驱动（实现具体硬件控制器的 `XxxCntlr.method` 方法表）

```
framework/support/platform/src/xxx_core.c   ← 控制器抽象与管理
        │
        ▼ 调用 cntlr->method->xxx()
adapter/platform/<xxx>/                      ← SoC 厂商驱动实现
        │
        ▼ 操作硬件
SoC 寄存器 / GPIO / 中断
```

### 6.5 适配层开发规则

- **内核特定代码不放 `framework/`**：所有内核差异通过 `adapter/khdf/<kernel>/` 隔离，框架层通过 OSAL 接口访问。
- **新增内核适配**：在 `adapter/khdf/<new_kernel>/` 中至少实现 osal/ 和 manager/ 子目录。
- **Manager-Host 改动同步**：`framework/core/manager/` 和 `adapter/uhdf2/manager/`（或 `adapter/uhdf/manager/`）必须同步修改，框架层定义接口，适配层添加 IPC stub/proxy。
- **Host 改动同步**：`framework/core/host/` 和 `adapter/uhdf2/host/`（或 `adapter/uhdf/host/`）同步修改。
- **SoC 驱动不引用 core 内部头文件**：厂商驱动应使用 `framework/include/platform/xxx_if.h` 中定义的公共接口。
- **配置改动双向同步**：修改 `.hcs` 后必须用 `hc-gen` 重新编译为 `.hcb`，确认运行时加载路径。

---

## 7. 配置文件体系

### 7.1 HCS (HDF Configuration Source) 配置

HCS 是 HDF 的核心配置语言，使用声明式语法描述设备和驱动配置。

#### 主要配置文件

| 配置文件 | 位置 | 作用 |
|----------|------|------|
| `device_info.hcs` | `adapter/uhdf2/hcs/default/` | 定义主机(Host)和设备(Device)的配置信息 |
| `hdf.hcs` | `adapter/uhdf2/hcs/default/` | 顶层入口，include 其他 hcs 文件 |
| 设备私有配置 | `adapter/uhdf2/hcs/<module>/` | 各模块的私有硬件配置（camera/mpp等） |
| 示例配置 | `framework/sample/config/` | 开发和测试用的参考配置 |

#### 配置结构（HCS 模板语法）

```
root {
    device_info {
        match_attr = "hdf_manager";
        template host {            // Host 模板
            hostName = "";
            priority = 100;
            template device {       // Device 模板
                template deviceNode {  // DeviceNode 模板
                    policy = 0;        // 服务发布策略
                    priority = 100;    // 加载优先级
                    preload = 0;       // 预加载策略 (0=随启动加载, 1=二阶段, 2=禁用)
                    permission = 0664; // 设备节点权限
                    moduleName = "";   // 驱动名称（匹配HdfDriverEntry）
                    serviceName = "";  // 服务名称
                    deviceMatchAttr = ""; // 私有配置匹配属性
                }
            }
        }
    }
}
```

#### 实例配置

```
root {
    device_info {
        platform :: host {
            hostName = "platform_host";
            priority = 50;
            device_uart :: device {
                device5 :: deviceNode {
                    policy = 2;
                    priority = 10;
                    permission = 0660;
                    moduleName = "UART_SAMPLE";
                    serviceName = "HDF_PLATFORM_UART_5";
                    deviceMatchAttr = "sample_uart_5";
                }
            }
        }
    }
}
```

### 7.2 HCS 编译工具链

```
.hcs 源文件
    │
    ▼
hc-gen (HCS编译器)  ← framework/tools/hc-gen/
    │
    ├──→ .hcb (二进制字节码) — 运行时加载
    │     └── 使用 ByteCodeGen 类  ← bytecode_gen.cpp
    │
    └──→ .h (C头文件) — 编译时使用宏访问配置
          └── 使用 HCS Tree API: HcsGetRootNode(), HcsGetNodeByMatchAttr()
```

### 7.3 用户态运行时配置

| 配置文件 | 位置 | 作用 |
|----------|------|------|
| `hdf_devmgr.cfg` | `adapter/uhdf2/manager/` | 设备管理器配置：服务监听策略、IPC端口 |
| `hdf_peripheral.cfg` | `adapter/uhdf2/host/peripheral/` | 外设配置：设备节点属性、驱动绑定、硬件资源 |
| `hdf_pnp.cfg` | `adapter/uhdf2/manager/` | 即插即用配置：设备热插拔策略和匹配规则 |
| `config.ini` | `framework/tools/hdf_dev_eco_tool/resources/` | 生态工具配置 |
| `settings.json` | `framework/tools/hdf_dev_eco_tool/resources/` | 生态工具 JSON 设置 |

### 7.4 构建配置

| 配置文件 | 位置 | 构建系统 |
|----------|------|----------|
| `bundle.json` | 根目录 | OpenHarmony Bundle 元数据 |
| `BUILD.gn` | 各模块目录 | GN (Generate Ninja) 构建 |
| `Makefile` | 各模块目录 | GNU Make (Linux/LiteOS 内核态) |
| `CMakeLists.txt` | hc-gen 等工具 | CMake 跨平台构建 |
| `hc_gen.gni` | `framework/tools/hc-gen/` | GN 导入模板 |
| `package.json` | hcs-view 等 | npm 前端构建 |

---

## 8. HDI 接口体系与 Linux/Android 对比

### 8.1 HDI (Hardware Driver Interface) 设计

HDI 是 OpenHarmony 驱动子系统的对外接口层，采用 IDL (Interface Description Language) 定义，通过 `hdi-gen` 工具自动生成 C/C++ 桩代码。

#### 接口层次

```
┌──────────────────────────────────────────┐
│          System Abilities (SA) / Apps      │  ← 系统服务/应用
├──────────────────────────────────────────┤
│        HDI Client (IHdiBase::Get())        │  ← C++ 接口 (idevmgr_hdi.h:74)
│        HDIDeviceManager (C接口)            │  ← C 接口 (devmgr_hdi.h:85)
├──────────────────────────────────────────┤
│     HDI Service Stub (IDL 自动生成)        │  ← *Stub.cpp (服务端IPC反序列化)
│     HDI Service Proxy (IDL 自动生成)       │  ← *Proxy.cpp (客户端IPC序列化)
├──────────────────────────────────────────┤
│          IPC 传输层 (SMQ/ioctl)            │
├──────────────────────────────────────────┤
│         驱动实现 (HdfDriverEntry)           │
└──────────────────────────────────────────┘
```

### 8.2 核心 HDI 接口一览

#### 设备管理接口

```c
// interfaces/inner_api/hdi/devmgr_hdi.h — C 接口
struct HDIDeviceManager {
    struct HdfRemoteService *remote;
    void (*FreeQueryDeviceList)(struct HDIDeviceManager *self, struct DeviceInfoList *list);
    int32_t (*QueryUsableDeviceInfo)(struct HDIDeviceManager *self, struct DeviceInfoList *list);
    int32_t (*QueryUnusableDeviceInfo)(struct HDIDeviceManager *self, struct DeviceInfoList *list);
    int32_t (*LoadDevice)(struct HDIDeviceManager *self, const char *serviceName);
    int32_t (*UnloadDevice)(struct HDIDeviceManager *self, const char *serviceName);
};

// interfaces/inner_api/hdi/idevmgr_hdi.h — C++ 接口
class IDeviceManager : public HdiBase {
    DECLARE_HDI_DESCRIPTOR(u"HDI.IDeviceManager.V1_0");
    static sptr<IDeviceManager> Get();
    virtual int32_t LoadDevice(const std::string &serviceName) = 0;
    virtual int32_t UnloadDevice(const std::string &serviceName) = 0;
    virtual int32_t ListAllDevice(std::vector<HdiDevHostInfo> &deviceInfos) = 0;
    virtual int32_t ListAllHost(std::vector<int> &pidList) = 0;
};
```

#### 服务管理接口

```c
// interfaces/inner_api/hdi/servmgr_hdi.h
struct HDIServiceManager {
    struct HdfRemoteService *remote;
    int32_t (*GetService)(struct HDIServiceManager *self, const char *serviceName, ...);
    int32_t (*ListAllService)(struct HDIServiceManager *self, ...);
    int32_t (*RegisterServiceStatusListener)(...);
    int32_t (*UnregisterServiceStatusListener)(...);
};
```

#### 共享内存队列 (SMQ)

```c
// interfaces/inner_api/hdi/base/hdi_smq.h
// 用户态与内核态之间高效传递数据的共享内存队列
struct HdiSmq { ... };
int32_t HdiSmqCreate(...);
int32_t HdiSmqWrite(...);
int32_t HdiSmqRead(...);
```

#### 平台驱动接口示例

每个平台驱动都定义了用户态和内核态共用接口：

```c
// 例如 GPIO:
// framework/support/platform/src/gpio/gpio_if.c (内核态实现)
// framework/support/platform/src/gpio/gpio_if_u.c (用户态实现 — 通过IPC转发)
int32_t GpioRead(uint16_t gpio, uint16_t *val);
int32_t GpioWrite(uint16_t gpio, uint16_t val);
int32_t GpioSetDir(uint16_t gpio, uint16_t dir);
// ...
```

### 8.3 HDF vs Linux vs Android 接口对比

| 维度 | OpenHarmony HDF | Linux Kernel | Android (AOSP) |
|------|-----------------|-------------|----------------|
| **驱动框架** | HDF 统一框架（DevMgr/DevHost/DeviceNode） | 各子系统独立框架（platform bus, class, drm, alsa, v4l2...） | Android HAL + Linux 内核驱动 |
| **接口定义方式** | IDL → hdi-gen 自动生成桩代码 | 头文件手动声明 + ioctl/sysfs 接口 | AIDL/HIDL → 自动生成 Binder 桩代码 |
| **服务发现** | DevSvcManager（集中式服务注册发现） | 各子系统自己实现（如 udev + sysfs） | hwservicemanager (HIDL) / ServiceManager (AIDL) |
| **设备管理** | HDIDeviceManager (Load/Unload/Query) | 无统一接口，各总线独立管理 (modprobe/rmmod) | hwGetModule (HAL 加载)  |
| **配置系统** | HCS (编译时转换为字节码) | Device Tree (运行时解析) | 厂商自定义 (init.rc + xml) |
| **进程隔离** | L1: Host 进程隔离 (1 Host = 1 Process) | 无进程隔离 (内核模块 = 内核崩溃风险) | HAL 进程隔离 (1 HAL = 1 Process) |
| **跨平台** | 统一 OSAL 层（LiteOS + Linux） | 无跨平台抽象 | 仅支持 Linux 内核 |
| **电源管理** | HdfPowerManager (集中式唤醒/睡眠管理) | Linux PM framework (各子系统独立) | Android Power HAL + suspend |
| **热插拔** | hdf_pnp.cfg + DevMgr Uevent | udev/netlink | ueventd + healthd |
| **IPC 机制** | 自研 HDF IPC (基于 ioctl + SMQ) | 无(子系统间无统一IPC) | Binder (AIDL/HIDL) |

### 8.4 接口设计标准合规性评估

| 评估维度 | 评级 | 说明 |
|----------|------|------|
| **接口定义规范化** | ✅ 优秀 | IDL 驱动代码生成确保接口一致性，优于 Linux 的手动声明方式 |
| **版本管理** | ✅ 优秀 | `DECLARE_HDI_DESCRIPTOR(u"HDI.IDeviceManager.V1_0")` 明确版本 |
| **进程隔离** | ✅ 优秀 | Host 进程隔离设计，类似 Android HAL，优于 Linux 内核模块耦合 |
| **跨平台抽象** | ✅ 良好 | OSAL 层设计合理，但底层实现仍需分别适配 |
| **ABI 稳定性** | ⚠️ 一般 | 用户态通过 IPC 调用，内核态接口变化需要同步更新 |
| **安全性** | ✅ 良好 | 设备权限控制 (permission)、服务策略、路径遍历防护 (realpath) |
| **可测试性** | ✅ 良好 | 包含大量单元测试和 Fuzz 测试 |
| **与 POSIX 兼容** | ✅ 良好 | `framework/support/posix/` 提供 POSIX 兼容层 |
| **与 Linux 标准驱动兼容** | ⚠️ 有限 | HDF 驱动不能直接作为 Linux 标准驱动使用，需要适配层 |

### 8.5 接口对比关键差异总结

1. **集中式 vs 分布式管理**
   - HDF：DevMgr 集中管理所有设备生命周期
   - Linux：各总线框架独立管理 (platform_driver, i2c_driver, spi_driver...)
   - Android：每个 HAL 独立服务进程

2. **配置驱动 vs 代码驱动**
   - HDF：HCS 声明式配置决定设备加载行为
   - Linux：Device Tree 描述硬件拓扑，代码决定加载行为
   - Android：init.rc + XML 配置结合 HAL 加载

3. **统一 IPC 层 vs 分类 IPC**
   - HDF：统一的 IPC 机制 (自研，基于 ioctl/SMQ)
   - Linux：各子系统独立 (ioctl/sysfs/procfs/netlink)
   - Android：Binder (AIDL/HIDL)

4. **三方驱动集成模式**
   - HDF：VDI (Virtual Device Interface) 通过 dlopen 加载三方 .so
   - Linux：内核模块 (.ko) 加载
   - Android：HAL .so 通过 hwGetModule 加载

---

## 9. 关键数据流

### 9.1 设备加载完整调用链

```
HDIDeviceManager::LoadDevice(serviceName)     [应用层]
    │
    ▼ (IPC)
DeviceManagerDispatch(DEVMGR_LOAD_SERVICE)     [DevMgr进程]
    │  devmgr_service_start.c:82
    ▼
DevSvcManagerClntSubscribeService(svcName)     [服务订阅]
    │
    ▼
DevmgrServiceLoadDevice()                      [DevMgr]
    │  devmgr_service.c:92
    ├── DevmgrServiceDynamicDevInfoFound()     ← 从配置中查找设备信息
    ├── DevmgrServiceStartHostProcess()        ← 如Host未启动则启动
    └── hostClnt->hostService->AddDevice()     ← 通知Host添加设备
          │
          ▼ (IPC if L1)
DevHostServiceAddDevice()                      [DevHost]
    │  devhost_service.c:63
    ├── driverLoader->GetDriver(moduleName)
    │     │
    │     ├── [L0] HdfDriverManagerGetDriver()     ← 从链表查找
    │     └── [L1] dlopen + dlsym("driverDesc")    ← 动态加载.so
    │
    ├── HdfDeviceNodeNewInstance(deviceInfo, driver)
    │     └── HcsGetNodeByMatchAttr()  ← 获取私有配置
    │
    └── device->super.Attach() → HdfDeviceLaunchNode()
          │  hdf_device_node.c:90
          ├── DeviceDriverBind()
          │     └── driverEntry->Bind(&deviceObject)
          ├── driverEntry->Init(&deviceObject)
          ├── HdfDeviceNodePublishService()
          │     ├── devNode->PublishService()  ← 发布到DevSvcManager
          │     └── HdfServiceObserverPublishService()  ← 本地发布
          └── DevmgrServiceClntAttachDevice(token)
```

### 9.2 用户态到内核态的 GPIO 调用示例

```
应用调用 GpioWrite(pin, value)
    │ [用户态]
    ▼
gpio_if_u.c: GpioWrite()
    │  (通过 HDF IPC 发送请求)
    ▼
[IPC: ioctl + HdfSBuf 序列化]
    │
    ▼
gpio_core.c: GpioWrite()         [内核态 — 通过Stub反序列化]
    │
    ▼
GpioCntlrWrite()
    │
    ▼
GpioCntlrOsWrite()               [平台抽象]
    │
    ▼
gpio_adapter.c: GpioAdapterWrite() [Linux内核适配]
    │
    ▼
Linux gpiolib API (gpio_set_value, etc.)
```

---

## 10. 复杂度热点

知识图谱标记的高复杂度文件（新人应谨慎修改）：

### 核心框架

| 文件 | 复杂度 | 说明 |
|------|--------|------|
| `framework/tools/hc-gen/src/ast.cpp` | complex | HCS AST 节点实现，Node/Copy/Merge/Walk等树操作 |
| `framework/tools/hc-gen/src/bytecode_gen.cpp` | complex | HCS字节码生成器，涉及二进制格式编码 |
| `framework/tools/hc-gen/src/decompile.cpp` | complex | HCS反编译，字节码→HCS源文本 |
| `framework/model/input/driver/hdf_touch.c` | complex | 触摸屏核心驱动（1227行） |
| `framework/model/display/driver/hdf_disp.c` | complex | 显示核心驱动 |

### 工具链

| 文件 | 复杂度 | 说明 |
|------|--------|------|
| `framework/tools/hcs-view/hcsWebView/src/MainEditor.js` | complex | HCS可视化编辑器核心（2191行Canvas渲染） |
| `framework/tools/hcs-view/hcsWebView/src/hcs/parser.js` | complex | HCS递归下降语法分析器 |
| `framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js` | complex | HCS词法分析器 |

---

## 11. 开发实践指南

### 11.1 编写一个新驱动的步骤

**Step 1: 定义驱动入口**

```c
// my_driver.c
#include "hdf_device_desc.h"

int32_t MyDriverBind(struct HdfDeviceObject *deviceObject)
{
    // 注册设备服务接口
    deviceObject->service = &g_myService;
    return HDF_SUCCESS;
}

int32_t MyDriverInit(struct HdfDeviceObject *deviceObject)
{
    // 初始化硬件、分配资源
    return HDF_SUCCESS;
}

void MyDriverRelease(struct HdfDeviceObject *deviceObject)
{
    // 释放资源
}

struct HdfDriverEntry g_myDriverEntry = {
    .moduleVersion = 1,
    .moduleName = "MY_DRIVER",
    .Bind = MyDriverBind,
    .Init = MyDriverInit,
    .Release = MyDriverRelease,
};

HDF_DRIVER_INIT(g_myDriverEntry);  // 注册驱动
```

**Step 2: 编写 HCS 配置**

```
// device_info.hcs
root {
    device_info {
        my :: host {
            hostName = "my_host";
            priority = 50;
            my_device :: device {
                device0 :: deviceNode {
                    policy = 1;
                    priority = 100;
                    preload = 0;
                    permission = 0664;
                    moduleName = "MY_DRIVER";
                    serviceName = "MY_SERVICE";
                    deviceMatchAttr = "my_device_config";
                }
            }
        }
    }
}
```

**Step 3: 编写私有 HCS 配置**

```
// my_config.hcs
root {
    my_device_config {
        param1 = 100;
        param2 = "hello";
    }
}
```

**Step 4: 编写 BUILD.gn**

```
# BUILD.gn
ohos_shared_library("my_driver") {
    sources = [ "my_driver.c" ]
    include_dirs = [ ... ]
    deps = [ ... ]
}
```

### 11.2 L0 和 L1 的差异化注意事项

| 场景 | L0 (LiteOS/鸿蒙/UniProton) | L1 (Linux) |
|------|-------------|-----------|
| 内存分配 | `OsalMemAlloc/OsalMemFree` | 同 L0 + 可用 `malloc/free` |
| 线程同步 | `OsalMutex*` / `OsalSpinLock*` | 同 L0 + 可用 `pthread` |
| 内核接口 | 直接调用 LiteOS API | Linux 内核 API (需通过适配层) |
| 驱动注册 | `HDF_DRIVER_INIT(entry)` + 链接段 | 内核态: `HDF_DRIVER_MODULE(entry)` / 用户态: dlopen |
| 日志 | `HDF_LOGD/I/W/E()` | 同 L0 |
| 用户态支持 | 无（全内核态） | `#ifdef __USER__` 条件编译 |

### 11.3 调试工具

- **hdf_dbg**: HDF 调试工具 (`framework/tools/hdf-dbg/`)
- **hcs-view**: HCS 配置可视化 (`framework/tools/hcs-view/`)
- **DevHostDump**: Host 信息 dump (`adapter/uhdf2/host/src/devhost_dump.c`)
- **DevMgrDump**: DevMgr 信息 dump (`adapter/uhdf2/manager/src/devmgr_dump.c`)
- **日志标签**: 每个模块定义 `#define HDF_LOG_TAG xxx` 用于日志过滤

### 11.4 知识图谱使用指南

项目附带了由 `understand-anything` 生成的完整知识图谱：
- **位置**: `.understand-anything/knowledge-graph.json` (9.5MB)
- **节点**: 10,259 个（函数/文件/类/配置/文档/服务）
- **边**: 16,327 条（contains/exports/imports/calls/configures/depends_on）
- **分层**: 8 个架构层
- **工具**: 可使用 `/understand-chat` 进行自然语言查询

---

## 附录 A: 关键源码文件速查

| 功能 | 文件路径 |
|------|----------|
| 驱动入口定义 | `interfaces/inner_api/host/shared/hdf_device_desc.h` |
| 驱动加载宏 (L0) | `framework/core/common/include/host/hdf_device_section.h` |
| 驱动加载宏 (L1内核) | `adapter/khdf/linux/include/core/hdf_driver_module.h` |
| 鸿蒙内核启动入口 | `adapter/khdf/hongmeng/manager/src/devmgr_load.c` |
| LiteOS-A 启动入口 | `adapter/khdf/liteos/manager/src/devmgr_load.c` |
| L1 内核态启动入口 | `adapter/khdf/linux/manager/src/devmgr_load.c` |
| DevMgr 启动服务 | `framework/core/common/src/devmgr_service_start.c` |
| DevMgr 核心逻辑 | `framework/core/manager/src/devmgr_service.c` |
| DevHost 核心逻辑 | `framework/core/host/src/devhost_service.c` |
| 设备节点生命周期 | `framework/core/host/src/hdf_device_node.c` |
| 设备管理 (HdfDevice) | `framework/core/host/src/hdf_device.c` |
| 驱动管理器 | `framework/core/manager/src/driver_manager.c` |
| 驱动加载器 (L0) | `framework/core/host/src/hdf_driver_loader.c` |
| 驱动安装器 (L0) | `framework/core/manager/src/hdf_driver_installer.c` |
| L1 用户态 DevHost 主程序 | `adapter/uhdf2/host/devhost.c` |
| L1 用户态 DevMgr 主程序 | `adapter/uhdf2/manager/device_manager.c` |
| L1 用户态驱动加载器 | `adapter/uhdf2/host/src/driver_loader_full.c` |
| L1 用户态驱动安装器 | `adapter/uhdf2/manager/src/driver_installer_full.c` |
| L1 Host 对象工厂 | `adapter/uhdf2/host/src/devhost_object_config.c` |
| VDI 加载器 | `framework/core/host/src/hdf_load_vdi.c` |
| 服务管理器 | `framework/core/manager/src/devsvc_manager.c` |
| 电源管理 | `framework/core/host/src/hdf_power_manager.c` |
| 配置入口 | `framework/core/common/src/buildin_config_entry.c` |
| HDI 设备管理 (C接口) | `interfaces/inner_api/hdi/devmgr_hdi.h` |
| HDI 设备管理 (C++接口) | `interfaces/inner_api/hdi/idevmgr_hdi.h` |
| HDI 服务管理 | `interfaces/inner_api/hdi/servmgr_hdi.h` |
| IPC 远程适配 | `adapter/uhdf2/ipc/src/hdf_remote_adapter.cpp` |
| OSAL 接口 | `interfaces/inner_api/osal/shared/osal_*.h` |

## 附录 B: 术语表

| 术语 | 全称 | 说明 |
|------|------|------|
| HDF | Hardware Driver Foundation | 硬件驱动基础框架 |
| HDI | Hardware Driver Interface | 硬件驱动接口 |
| HCS | HDF Configuration Source | HDF 配置源语言 |
| IDL | Interface Description Language | 接口描述语言 |
| DevMgr | Device Manager | 设备管理器 |
| DevHost | Device Host | 设备宿主 |
| DevSvc | Device Service | 设备服务 |
| OSAL | Operating System Abstraction Layer | 操作系统抽象层 |
| SMQ | Shared Memory Queue | 共享内存队列 |
| VDI | Virtual Device Interface | 虚拟设备接口 |
| L0 | Level 0 | OpenHarmony 轻量设备级别 (LiteOS) |
| L1 | Level 1 | OpenHarmony 标准设备级别 (Linux Kernel) |
| GN | Generate Ninja | Google 的构建系统元语言 |
| OAT | OpenAtom Compliance Tool | 开源合规扫描工具 |
