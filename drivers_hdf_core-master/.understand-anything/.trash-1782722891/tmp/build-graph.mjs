#!/usr/bin/env node
/** Build knowledge graph output files from extraction results for batches 51-56. */

import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname, basename } from 'path';

const PROJECT_ROOT = "D:/driver/drivers_hdf_core-master";
const TMP_DIR = join(PROJECT_ROOT, ".understand-anything", "tmp");
const INTERMEDIATE_DIR = join(PROJECT_ROOT, ".understand-anything", "intermediate");

function loadJSON(path) {
  return JSON.parse(readFileSync(path, 'utf-8'));
}

function saveJSON(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf-8');
}

// Summaries for common file types
function makeMakefileSummary(path) {
  if (path.includes("i2c")) return { s: "I2C平台驱动的Makefile构建脚本，定义编译目标和依赖关系。", t: ["构建系统", "makefile", "i2c驱动"] };
  if (path.includes("mipi_csi")) return { s: "MIPI CSI平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "mipi-csi"] };
  if (path.includes("mipi_dsi")) return { s: "MIPI DSI平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "mipi-dsi"] };
  if (path.toLowerCase().includes("mmc")) return { s: "MMC平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "mmc驱动"] };
  if (path.includes("pwm")) return { s: "PWM平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "pwm驱动"] };
  if (path.includes("regulator")) return { s: "Regulator平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "regulator"] };
  if (path.includes("rtc")) return { s: "RTC平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "rtc驱动"] };
  if (path.includes("sdio")) return { s: "SDIO平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "sdio驱动"] };
  if (path.includes("spi")) return { s: "SPI平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "spi驱动"] };
  if (path.includes("uart")) return { s: "UART平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "uart驱动"] };
  if (path.includes("watchdog")) return { s: "Watchdog平台驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "watchdog"] };
  if (path.includes("utils")) return { s: "工具模块的Makefile构建脚本。", t: ["构建系统", "makefile", "工具"] };
  if (path.includes("test")) return { s: "测试模块的Makefile构建脚本，定义测试程序的编译规则。", t: ["构建系统", "makefile", "测试"] };
  if (path.includes("audio")) return { s: "Audio模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "audio"] };
  if (path.includes("display")) return { s: "Display模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "display"] };
  if (path.includes("input")) return { s: "Input模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "input"] };
  if (path.includes("usb")) return { s: "USB模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "usb"] };
  if (path.includes("wifi")) return { s: "WiFi模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "wifi"] };
  if (path.includes("sensor")) return { s: "Sensor模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "sensor"] };
  if (path.includes("storage")) return { s: "Storage模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "storage"] };
  if (path.includes("ethernet")) return { s: "Ethernet模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "ethernet"] };
  if (path.includes("light")) return { s: "Light模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "light"] };
  if (path.includes("vibrator")) return { s: "Vibrator模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "vibrator"] };
  if (path.includes("dsoftbus")) return { s: "DSoftBus模型驱动的Makefile构建脚本。", t: ["构建系统", "makefile", "dsoftbus"] };
  return { s: "平台驱动构建脚本，定义模块编译目标和依赖。", t: ["构建系统", "makefile", "基础设施"] };
}

function makeMkSummary(path) {
  if (path.includes("platform")) return { s: "平台构建配置Makefile片段，定义平台级编译选项和变量。", t: ["构建系统", "makefile片段", "平台配置"] };
  if (path.includes("test")) return { s: "测试框架构建配置Makefile片段，定义测试编译规则和变量。", t: ["构建系统", "makefile片段", "测试"] };
  if (path.includes("hdf_driver")) return { s: "HDF驱动编译配置片段，定义驱动模块的构建选项。", t: ["构建系统", "makefile片段", "驱动配置"] };
  if (path.includes("hdf_lite")) return { s: "HDF Lite平台编译配置，定义轻量级驱动的构建变量和规则。", t: ["构建系统", "makefile片段", "lite平台"] };
  if (path.includes("lite")) return { s: "Lite平台构建配置片段，定义轻量级系统的编译选项。", t: ["构建系统", "makefile片段", "lite平台"] };
  return { s: "构建配置MK片段，定义编译变量和规则。", t: ["构建系统", "makefile片段", "配置"] };
}

function makeKconfigSummary(path) {
  if (path.includes("linux")) return { s: "Linux平台Kconfig配置文件，定义HDF驱动各子系统的编译开关及依赖关系。", t: ["内核配置", "kconfig", "linux", "编译开关"] };
  if (path.includes("liteos_m")) return { s: "LiteOS-M平台Kconfig配置，定义轻量级系统驱动功能的编译选项。", t: ["内核配置", "kconfig", "liteos-m", "编译开关"] };
  if (path.includes("liteos")) return { s: "LiteOS平台Kconfig配置，定义标准系统驱动功能的编译选项。", t: ["内核配置", "kconfig", "liteos", "编译开关"] };
  if (path.includes("audio")) return { s: "Audio模型Kconfig配置，控制音频驱动功能的编译开关。", t: ["内核配置", "kconfig", "audio"] };
  if (path.includes("display")) return { s: "Display模型Kconfig配置，控制显示驱动功能的编译开关。", t: ["内核配置", "kconfig", "display"] };
  if (path.includes("input")) return { s: "Input模型Kconfig配置，控制输入驱动功能的编译开关。", t: ["内核配置", "kconfig", "input"] };
  if (path.includes("usb")) return { s: "USB模型Kconfig配置，控制USB驱动功能的编译开关。", t: ["内核配置", "kconfig", "usb"] };
  if (path.includes("wifi")) return { s: "WiFi模型Kconfig配置，控制无线网络驱动功能的编译开关。", t: ["内核配置", "kconfig", "wifi"] };
  if (path.includes("sensor")) return { s: "Sensor模型Kconfig配置，控制传感器驱动功能的编译开关。", t: ["内核配置", "kconfig", "sensor"] };
  if (path.includes("storage")) return { s: "Storage模型Kconfig配置，控制存储驱动功能的编译开关。", t: ["内核配置", "kconfig", "storage"] };
  if (path.includes("ethernet")) return { s: "Ethernet模型Kconfig配置，控制以太网驱动功能的编译开关。", t: ["内核配置", "kconfig", "ethernet"] };
  if (path.includes("light")) return { s: "Light模型Kconfig配置，控制灯光驱动功能的编译开关。", t: ["内核配置", "kconfig", "light"] };
  if (path.includes("vibrator")) return { s: "Vibrator模型Kconfig配置，控制振动器驱动功能的编译开关。", t: ["内核配置", "kconfig", "vibrator"] };
  if (path.includes("dsoftbus")) return { s: "DSoftBus模型Kconfig配置，控制软总线功能的编译开关。", t: ["内核配置", "kconfig", "dsoftbus"] };
  if (path.includes("network")) return { s: "Network模型Kconfig配置，控制网络驱动功能的编译开关。", t: ["内核配置", "kconfig", "网络"] };
  return { s: "Kconfig配置，定义驱动功能的编译开关和依赖关系。", t: ["内核配置", "kconfig", "编译开关"] };
}

function makeGniSummary(path, name) {
  if (name.includes("hdf")) return { s: "HDF GN构建导入文件，定义HDF框架的通用编译变量和模板。", t: ["构建系统", "gn", "hdf框架", "导入文件"] };
  if (name.includes("hdi_mini")) return { s: "HDI Mini GN构建导入文件，定义轻量级HDI接口的编译变量和模板。", t: ["构建系统", "gn", "hdi", "导入文件"] };
  return { s: "GN构建导入文件，定义通用编译变量和模板。", t: ["构建系统", "gn", "导入文件"] };
}

function makeBuildGnSummary(path) {
  if (path.includes("liteos_m")) return { s: "LiteOS-M平台BUILD.gn构建配置，定义轻量级系统的编译目标。", t: ["构建系统", "gn", "liteos-m", "编译目标"] };
  if (path.includes("liteos")) return { s: "LiteOS平台BUILD.gn构建配置，定义标准系统的编译目标。", t: ["构建系统", "gn", "liteos", "编译目标"] };
  if (path.includes("core")) return { s: "HDF Core模块BUILD.gn构建配置，定义核心框架的编译目标。", t: ["构建系统", "gn", "核心框架"] };
  if (path.includes("osal")) return { s: "OSAL模块BUILD.gn构建配置，定义操作系统抽象层的编译目标。", t: ["构建系统", "gn", "osal"] };
  if (path.includes("manager")) return { s: "Manager模块BUILD.gn构建配置，定义设备管理器的编译目标。", t: ["构建系统", "gn", "设备管理"] };
  if (path.includes("model")) return { s: "Model模型层BUILD.gn构建配置，定义驱动模型的编译目标。", t: ["构建系统", "gn", "模型层"] };
  if (path.includes("audio")) return { s: "Audio模型BUILD.gn构建配置，定义音频驱动模型的编译目标。", t: ["构建系统", "gn", "audio模型"] };
  if (path.includes("display")) return { s: "Display模型BUILD.gn构建配置，定义显示驱动模型的编译目标。", t: ["构建系统", "gn", "display模型"] };
  if (path.includes("input")) return { s: "Input模型BUILD.gn构建配置，定义输入驱动模型的编译目标。", t: ["构建系统", "gn", "input模型"] };
  if (path.includes("usb")) return { s: "USB模型BUILD.gn构建配置，定义USB驱动模型的编译目标。", t: ["构建系统", "gn", "usb模型"] };
  if (path.includes("wifi")) return { s: "WiFi模型BUILD.gn构建配置，定义无线网络驱动的编译目标。", t: ["构建系统", "gn", "wifi模型"] };
  if (path.includes("sensor")) return { s: "Sensor模型BUILD.gn构建配置，定义传感器模型的编译目标。", t: ["构建系统", "gn", "sensor模型"] };
  if (path.includes("storage")) return { s: "Storage模型BUILD.gn构建配置，定义存储驱动模型的编译目标。", t: ["构建系统", "gn", "storage模型"] };
  if (path.includes("ethernet")) return { s: "Ethernet模型BUILD.gn构建配置，定义以太网驱动模型的编译目标。", t: ["构建系统", "gn", "ethernet模型"] };
  if (path.includes("light")) return { s: "Light模型BUILD.gn构建配置，定义灯光驱动模型的编译目标。", t: ["构建系统", "gn", "light模型"] };
  if (path.includes("vibrator")) return { s: "Vibrator模型BUILD.gn构建配置，定义振动器驱动模型的编译目标。", t: ["构建系统", "gn", "vibrator模型"] };
  if (path.includes("dsoftbus")) return { s: "DSoftBus模型BUILD.gn构建配置，定义软总线功能的编译目标。", t: ["构建系统", "gn", "dsoftbus模型"] };
  if (path.includes("network")) return { s: "Network模型BUILD.gn构建配置，定义网络模型驱动的编译目标。", t: ["构建系统", "gn", "网络模型"] };
  if (path.includes("test")) return { s: "Test测试模块BUILD.gn构建配置，定义测试程序的编译目标。", t: ["构建系统", "gn", "测试"] };
  if (path.includes("platform")) return { s: "Platform平台层BUILD.gn构建配置，定义平台驱动的编译目标。", t: ["构建系统", "gn", "平台层"] };
  if (path.includes("ndk")) return { s: "NDK模块BUILD.gn构建配置，定义NDK层编译目标。", t: ["构建系统", "gn", "ndk"] };
  return { s: "BUILD.gn构建配置，定义模块的编译目标和依赖关系。", t: ["构建系统", "gn", "编译目标"] };
}

function makeCSummary(path, name) {
  if (name.includes("mipi_csi_dev")) return { s: "MIPI CSI设备驱动核心实现，负责设备注册/注销、proc文件系统接口和MIPI RX控制器管理。", t: ["设备驱动", "mipi-csi", "procfs", "内核模块"] };
  if (name.includes("mipi_v4l2_adapter")) return { s: "MIPI CSI V4L2适配器驱动，将HDF MIPI CSI控制器接口适配到Linux V4L2子设备框架。", t: ["适配器", "mipi-csi", "v4l2", "摄像头"] };
  if (name.includes("mipi_drm_adapter")) return { s: "MIPI DSI DRM适配器驱动，将HDF MIPI DSI控制器接口适配到Linux DRM面板框架。", t: ["适配器", "mipi-dsi", "drm", "显示"] };
  if (name.includes("pwm_adapter")) return { s: "PWM适配器驱动，实现对Linux PWM子系统的HDF接口封装。", t: ["适配器", "pwm", "linux驱动"] };
  if (name.includes("pwm_hi35xx_linux")) return { s: "Hi35xx平台PWM控制器Linux驱动，实现平台PWM的probe/remove和状态获取。", t: ["平台驱动", "pwm", "hi35xx", "linux"] };
  if (name.includes("rtc_adapter")) return { s: "RTC适配器驱动，封装Linux RTC子系统接口，提供时间读写和闹钟管理功能。", t: ["适配器", "rtc", "linux驱动", "闹钟"] };
  if (name.includes("spi_adapter")) return { s: "SPI适配器驱动，实现HDF SPI控制器到Linux SPI子系统的适配，支持消息传输和配置管理。", t: ["适配器", "spi", "linux驱动"] };
  if (name.includes("uart_adapter")) return { s: "UART适配器驱动，通过文件IO方式适配Linux串口，支持波特率/属性/传输模式配置。", t: ["适配器", "uart", "linux驱动", "串口"] };
  if (name.includes("watchdog_adapter")) return { s: "Watchdog适配器驱动，封装Linux Watchdog接口，支持启动/停止/喂狗/超时管理。", t: ["适配器", "watchdog", "linux驱动"] };
  if (name.includes("i2c_adapter_dummy")) return { s: "I2C测试虚拟适配器，提供Dummy I2C传输实现，用于测试框架验证。", t: ["测试", "i2c", "虚拟驱动", "适配器"] };
  if (name.includes("test_helper_driver")) return { s: "测试辅助驱动，提供Helper驱动分发接口，用于测试框架中的服务调用验证。", t: ["测试", "辅助驱动", "分派器"] };
  if (name.includes("devmgr_service_start")) return { s: "LiteOS-M设备管理服务启动模块，负责设备管理器的初始化和服务启动流程。", t: ["设备管理", "liteos-m", "启动", "服务管理"] };
  if (name.includes("devsmall_object_config")) return { s: "LiteOS-M轻量对象配置，定义HDF对象创建器的配置结构。", t: ["对象管理", "liteos-m", "配置"] };
  if (name.includes("hdf_device_node_ext")) return { s: "LiteOS-M设备节点扩展，实现设备节点服务发布和生命周期管理。", t: ["设备节点", "liteos-m", "服务发布"] };
  if (path.includes("liteos_m") && name.includes("mmc_block_lite")) return { s: "LiteOS-M MMC块设备驱动，实现MMC块设备的读/写/状态/IO控制操作。", t: ["块设备", "mmc", "liteos-m", "存储"] };
  if (path.includes("liteos_m") && name.includes("net_device_adapter")) return { s: "LiteOS-M网络设备适配器，将HDF网络设备接口适配到LwIP协议栈，支持网络设备全生命周期管理。", t: ["网络适配器", "lwip", "liteos-m", "网络设备"] };
  if (path.includes("liteos_m") && name.includes("netbuf_adapter")) return { s: "LiteOS-M网络缓冲区适配器，实现NetBuf队列管理和内存操作，提供网络数据包缓冲区抽象。", t: ["网络缓冲区", "liteos-m", "队列管理", "内存"] };
  if (name.includes("osal_mem")) return { s: "LiteOS-M内存管理适配，封装LiteOS-M的内存分配和释放接口。", t: ["osal", "liteos-m", "内存管理"] };
  if (name.includes("osal_mutex")) return { s: "LiteOS-M互斥锁适配，封装互斥锁的初始化/锁定/解锁/销毁操作。", t: ["osal", "liteos-m", "互斥锁", "同步"] };
  if (name.includes("osal_sem")) return { s: "LiteOS-M信号量适配，封装信号量的初始化/等待/发送/销毁操作。", t: ["osal", "liteos-m", "信号量", "同步"] };
  if (name.includes("osal_spinlock")) return { s: "LiteOS-M自旋锁适配，封装自旋锁及其IRQ变体的同步原语。", t: ["osal", "liteos-m", "自旋锁", "同步"] };
  if (name.includes("osal_thread")) return { s: "LiteOS-M线程管理适配，封装线程创建/启动/挂起/恢复/销毁操作。", t: ["osal", "liteos-m", "线程管理"] };
  if (name.includes("osal_time")) return { s: "LiteOS-M时间管理适配，封装时间获取/差值计算/延时操作。", t: ["osal", "liteos-m", "时间管理"] };
  if (name.includes("osal_timer")) return { s: "LiteOS-M定时器适配，封装软件定时器的创建/启动/删除操作。", t: ["osal", "liteos-m", "定时器"] };
  if (name.includes("plat_common")) return { s: "LiteOS-M平台通用函数，提供中断上下文检查等平台级工具函数。", t: ["平台工具", "liteos-m", "中断"] };
  if (name.includes("sample_driver")) return { s: "LiteOS-M示例驱动，演示HDF驱动框架的基本用法，包含Bind/Init/Release生命周期。", t: ["示例", "liteos-m", "驱动框架", "教程"] };
  if (name.includes("devmgr_pm_reg")) return { s: "LiteOS设备管理器电源管理注册模块，负责挂起/恢复电源状态变更处理。", t: ["设备管理", "liteos", "电源管理", "pm"] };
  if (name.includes("hdf_usb")) return { s: "HDF USB资源初始化模块，负责解析USB控制器配置参数并创建设备节点。", t: ["usb", "资源配置", "控制器"] };
  if (name.includes("softbus_lwip_monitor")) return { s: "DSoftBus LwIP网络监控模块，监听LwIP网络接口状态变更并上报事件。", t: ["dsoftbus", "lwip", "网络监控", "事件上报"] };
  if (name.includes("hdf_wlan_queue")) return { s: "WiFi WLAN消息队列实现，提供队列创建、压入和销毁操作，基于LiteOS队列机制。", t: ["wifi", "wlan", "消息队列", "liteos"] };
  if (path.includes("liteos") && !path.includes("liteos_m") && name.includes("mmc_block_lite")) return { s: "LiteOS MMC块设备驱动实现，封装块设备读写、几何信息获取和IO控制操作。", t: ["块设备", "mmc", "liteos", "存储"] };
  if (name.includes("mtd_block_lite")) return { s: "LiteOS MTD块设备驱动实现，封装MTD设备的块设备读写操作接口。", t: ["块设备", "mtd", "liteos", "存储"] };
  if (name.includes("mtd_char_lite")) return { s: "LiteOS MTD字符设备驱动实现，提供MTD设备的字符设备接口。", t: ["字符设备", "mtd", "liteos", "存储"] };
  if (name.includes("mtd_legacy_lite")) return { s: "LiteOS MTD传统设备驱动，实现MTD设备的传统操作接口。", t: ["字符设备", "mtd", "liteos", "存储", "传统接口"] };
  if (name.includes("usb_pnp_notify") && name.includes("test")) return { s: "USB PNP通知测试模块，测试USB即插即用通知功能。", t: ["测试", "usb", "即插即用", "通知"] };
  if (name.includes("usb_pnp_notify")) return { s: "USB即插即用通知模块，实现USB设备热插拔事件的通知和处理。", t: ["usb", "即插即用", "事件通知", "设备管理"] };
  if (name.includes("usb_pnp_manager")) return { s: "USB即插即用管理器，管理USB设备的PNP生命周期。", t: ["usb", "即插即用", "管理"] };
  if (path.includes("liteos") && !path.includes("liteos_m") && name.includes("net_device_adapter")) return { s: "LiteOS网络设备适配器，将HDF网络设备接口适配到LwIP协议栈。", t: ["网络适配器", "lwip", "liteos", "网络设备"] };
  if (path.includes("liteos") && !path.includes("liteos_m") && name.includes("netbuf_adapter")) return { s: "LiteOS网络缓冲区适配器，实现NetBuf队列管理和内存操作。", t: ["网络缓冲区", "liteos", "队列管理"] };
  return { s: `C源代码文件，实现HDF驱动子系统核心功能。`, t: ["c源码", "驱动"] };
}

function makeHSummary(path, name) {
  if (name.includes("pwm_hi35xx")) return { s: "Hi35xx PWM控制器头文件，定义PWM芯片结构和寄存器布局。", t: ["头文件", "pwm", "hi35xx", "寄存器定义"] };
  if (name.includes("osal_test_type")) return { s: "OSAL测试类型定义头文件，定义测试用的类型和结构体。", t: ["头文件", "测试", "类型定义"] };
  if (name.includes("ff_gen_drv")) return { s: "FatFs通用驱动接口头文件，定义文件系统驱动的通用操作接口。", t: ["头文件", "文件系统", "fatfs", "存储"] };
  if (name.includes("mmc_block_lite")) return { s: "MMC块设备轻量级头文件，定义MMC块设备的操作接口和结构体。", t: ["头文件", "mmc", "块设备", "接口定义"] };
  if (name.includes("net_device_adapter")) return { s: "网络设备适配器头文件，定义HDF网络设备到LwIP的适配接口。", t: ["头文件", "网络", "适配器", "接口定义"] };
  if (name.includes("net_device_types_adapter")) return { s: "网络设备类型适配头文件，定义网络设备相关的适配类型和结构体。", t: ["头文件", "网络", "类型定义"] };
  if (name.includes("netbuf_adapter")) return { s: "网络缓冲区适配器头文件，定义NetBuf缓冲区结构和操作接口。", t: ["头文件", "网络", "缓冲区", "接口定义"] };
  if (name.includes("hdf_log_adapter")) return { s: "HDF日志适配器头文件，定义日志级别的宏和适配接口。", t: ["头文件", "日志", "适配器"] };
  if (name.includes("hdf_types")) return { s: "HDF类型定义头文件，定义框架使用的基础数据类型。", t: ["头文件", "类型定义", "基础类型"] };
  if (name.includes("osal_atomic_def")) return { s: "OSAL原子操作定义头文件，定义位操作宏和原子操作封装。", t: ["头文件", "原子操作", "位操作"] };
  if (name.includes("osal_math")) return { s: "OSAL数学工具头文件，定义数学相关的常量和辅助宏。", t: ["头文件", "数学工具", "辅助宏"] };
  if (name.includes("osal_cdev_adapter")) return { s: "OSAL字符设备适配器头文件，定义字符设备操作接口的适配声明。", t: ["头文件", "字符设备", "适配器"] };
  if (name.includes("hdf_usb")) return { s: "HDF USB头文件，定义USB配置结构和资源初始化接口。", t: ["头文件", "usb", "接口定义"] };
  if (name.includes("softbus_lwip_monitor")) return { s: "DSoftBus LwIP监控头文件，定义网络状态监控的接口和数据结构。", t: ["头文件", "dsoftbus", "lwip", "监控"] };
  if (name.includes("usb_pnp_notify")) return { s: "USB即插即用通知头文件，定义USB PNP通知的接口和数据结构。", t: ["头文件", "usb", "即插即用", "接口定义"] };
  if (name.includes("sample_service")) return { s: "示例服务头文件，定义示例驱动的服务接口和数据结构。", t: ["头文件", "示例", "服务接口"] };
  if (name.includes("mtd_legacy_lite")) return { s: "MTD传统设备头文件，定义MTD传统设备的操作接口和数据结构。", t: ["头文件", "mtd", "存储", "接口定义"] };
  return { s: `C头文件，定义数据结构和接口声明。`, t: ["头文件", "接口定义"] };
}

function funcSummary(funcName) {
  if (funcName.includes("Bind")) return { s: "HDF驱动绑定函数，负责创建和初始化驱动控制器实例。", t: ["驱动绑定", "生命周期"] };
  if (funcName.includes("Init")) return { s: "HDF驱动初始化函数，完成驱动资源的配置和启动。", t: ["初始化", "生命周期"] };
  if (funcName.includes("Release")) return { s: "HDF驱动释放函数，负责清理驱动资源和销毁控制器实例。", t: ["释放", "生命周期"] };
  if (funcName.includes("Create")) return { s: "创建和初始化函数，分配资源并完成对象构造。", t: ["创建", "初始化"] };
  if (funcName.includes("Destroy") || funcName.includes("Delete") && !funcName.includes("UnRegister")) return { s: "销毁函数，释放资源和清理对象。", t: ["销毁", "清理"] };
  if (funcName.includes("Open")) return { s: "设备打开函数，获取设备资源并准备操作。", t: ["设备操作", "打开"] };
  if (funcName.includes("Close")) return { s: "设备关闭函数，释放设备资源。", t: ["设备操作", "关闭"] };
  if (funcName.includes("Read")) return { s: "设备读取函数，从设备读取数据。", t: ["设备操作", "读取"] };
  if (funcName.includes("Write")) return { s: "设备写入函数，向设备写入数据。", t: ["设备操作", "写入"] };
  if (funcName.includes("Ioctl")) return { s: "设备IO控制函数，处理设备的控制命令。", t: ["设备操作", "io控制"] };
  if (funcName.includes("Transfer") || funcName.includes("Trans")) return { s: "数据传输函数，执行设备数据收发操作。", t: ["数据传输", "收发"] };
  if (funcName.includes("Set")) return { s: "属性设置函数，配置设备参数和选项。", t: ["配置", "属性设置"] };
  if (funcName.includes("Get")) return { s: "属性获取函数，读取设备参数和状态。", t: ["属性获取", "查询"] };
  if (funcName.includes("Suspend")) return { s: "电源挂起函数，处理设备进入低功耗状态。", t: ["电源管理", "挂起"] };
  if (funcName.includes("Resume")) return { s: "电源恢复函数，处理设备从低功耗状态唤醒。", t: ["电源管理", "恢复"] };
  if (funcName.includes("Start")) return { s: "启动函数，激活设备或服务功能。", t: ["启动", "激活"] };
  if (funcName.includes("Stop")) return { s: "停止函数，停止设备或服务功能。", t: ["停止", "去激活"] };
  if (funcName.includes("Register") && !funcName.includes("UnRegister")) return { s: "注册函数，将设备或服务注册到框架中。", t: ["注册", "框架集成"] };
  if (funcName.includes("Unregister") || funcName.includes("UnRegister")) return { s: "注销函数，从框架中移除设备或服务注册。", t: ["注销", "清理"] };
  if (funcName.includes("Probe")) return { s: "设备探测函数，探测和初始化平台硬件设备。", t: ["设备探测", "平台驱动"] };
  if (funcName.includes("Remove")) return { s: "设备移除函数，处理平台硬件设备的热拔除。", t: ["设备移除", "平台驱动"] };
  if (funcName.includes("Proc")) return { s: "Proc文件系统接口函数，提供调试信息的procfs展示。", t: ["procfs", "调试"] };
  if (funcName.includes("Dispatch")) return { s: "命令分派函数，根据命令ID路由到对应的处理逻辑。", t: ["命令分派", "路由"] };
  if (funcName.includes("Lock")) return { s: "同步锁定函数，获取同步原语的锁。", t: ["同步", "锁定"] };
  if (funcName.includes("Unlock")) return { s: "同步解锁函数，释放同步原语的锁。", t: ["同步", "解锁"] };
  if (funcName.includes("Free")) return { s: "内存释放函数，释放动态分配的内存。", t: ["内存管理", "释放"] };
  if (funcName.includes("Queue")) return { s: "队列操作函数，管理消息或数据队列。", t: ["队列管理", "数据结构"] };
  if (funcName.includes("Buf") || funcName.includes("NetBuf")) return { s: "网络缓冲区操作函数，管理网络数据包的缓冲区。", t: ["网络缓冲区", "数据包"] };
  if (funcName.includes("Sleep") || funcName.includes("MSleep") || funcName.includes("MDelay")) return { s: "延时函数，提供毫秒级或秒级延时。", t: ["时间管理", "延时"] };
  if (funcName.includes("Time") || funcName.includes("Tick")) return { s: "时间管理函数，获取或操作时间数据。", t: ["时间管理", "时钟"] };
  if (funcName.includes("Timer")) return { s: "定时器管理函数，创建或操作定时器。", t: ["定时器", "时间管理"] };
  if (funcName.includes("Thread")) return { s: "线程管理函数，创建或控制线程执行。", t: ["线程管理", "任务调度"] };
  if (funcName.includes("Adapter")) return { s: "适配器函数，将HDF接口适配到具体平台实现。", t: ["适配器", "平台适配"] };
  if (funcName.includes("ModuleInit") || funcName.includes("ModuleExit")) return { s: "模块初始化/退出函数，管理驱动模块的生命周期。", t: ["模块管理", "生命周期"] };
  if (funcName.includes("Add")) return { s: "添加函数，向系统中添加设备或资源。", t: ["添加", "资源管理"] };
  return { s: "驱动函数，实现核心业务逻辑。", t: ["驱动函数", "业务逻辑"] };
}

function classSummary(clsName) {
  if (clsName.includes("HdfDriverEntry")) return { s: "HDF驱动入口结构体，定义驱动的Bind/Init/Release回调函数指针。", t: ["驱动入口", "框架注册"] };
  if (clsName.includes("Method") || clsName.includes("ops") || clsName.includes("Ops")) return { s: "驱动方法表结构体，定义驱动操作的函数指针集合。", t: ["方法表", "操作接口"] };
  if (clsName.includes("Cntlr")) return { s: "控制器结构体，封装驱动控制器的状态和数据。", t: ["控制器", "数据结构"] };
  return { s: "数据结构定义，封装相关功能的配置和状态数据。", t: ["数据结构", "类型定义"] };
}

// Main processing
const dispatch = loadJSON(join(TMP_DIR, "dispatch-group-3.json"));

for (const batch of dispatch.batches) {
  const batchIdx = batch.batchIndex;
  const batchFiles = batch.files;
  const batchImports = batch.batchImportData;
  const extract = loadJSON(join(TMP_DIR, `ua-file-extract-results-${batchIdx}.json`));

  // Build lookup by path
  const extractByPath = {};
  for (const r of extract.results) {
    extractByPath[r.path] = r;
  }

  const nodes = [];
  const edges = [];

  for (const f of batchFiles) {
    const path = f.path;
    const lang = f.language;
    const cat = f.fileCategory;
    const ext = extractByPath[path] || {};
    const metrics = ext.metrics || {};
    const nel = ext.nonEmptyLines || f.sizeLines;

    // Determine node type
    let nodeType = "file";
    if (cat === "config") nodeType = "config";
    else if (cat === "docs") nodeType = "document";
    else if (cat === "infra") nodeType = "service";
    else if (cat === "schema" || cat === "data") nodeType = "schema";

    // Complexity
    let complexity = "simple";
    if (nel >= 200) complexity = "complex";
    else if (nel >= 50) complexity = "moderate";

    const name = basename(path);
    let summary;
    let tags;

    // Determine summary/tags based on file type
    if (path.endsWith("Makefile") || (name === "Makefile")) {
      ({ s: summary, t: tags } = makeMakefileSummary(path));
    } else if (name.endsWith(".mk")) {
      ({ s: summary, t: tags } = makeMkSummary(path));
    } else if (name === "Kconfig") {
      ({ s: summary, t: tags } = makeKconfigSummary(path));
    } else if (name.endsWith(".gni")) {
      ({ s: summary, t: tags } = makeGniSummary(path, name));
    } else if (name === "BUILD.gn") {
      ({ s: summary, t: tags } = makeBuildGnSummary(path));
    } else if (name.endsWith(".md")) {
      if (name.includes("_zh")) {
        summary = "HDF LiteOS-M适配模块中文文档，介绍模块简介、目录结构和相关仓库。";
        tags = ["文档", "markdown", "中文", "liteos-m"];
      } else {
        summary = "HDF LiteOS-M适配模块英文文档，包含模块介绍、目录结构和相关仓库信息。";
        tags = ["文档", "markdown", "英文", "liteos-m"];
      }
    } else if (name.endsWith(".c")) {
      ({ s: summary, t: tags } = makeCSummary(path, name));
    } else if (name.endsWith(".h")) {
      ({ s: summary, t: tags } = makeHSummary(path, name));
    } else {
      summary = `${lang}文件，属于${cat}类别。`;
      tags = [lang, cat];
    }

    const nodeId = `${nodeType}:${path}`;
    let node = {
      id: nodeId,
      type: nodeType,
      name,
      filePath: path,
      summary,
      tags,
      complexity
    };

    // Language notes for notable patterns
    if (name.includes("_lite.mk")) {
      node.languageNotes = "GNU Make构建片段，定义了HDF Lite平台驱动的通用编译变量和规则";
    } else if (name.endsWith(".gni")) {
      node.languageNotes = "GN构建导入文件，使用GN模板和变量系统定义可复用的编译配置";
    }

    nodes.push(node);

    // -- Function nodes --
    const functions = ext.functions || [];
    const exports = new Set((ext.exports || []).map(e => e.name));

    for (const func of functions) {
      const funcName = func.name;
      const start = func.startLine;
      const end = func.endLine;
      const lineCount = end - start + 1;

      // Skip trivial one-liners unless exported
      if (lineCount < 5 && !exports.has(funcName)) continue;

      const { s: fs, t: ft } = funcSummary(funcName);
      const funcNode = {
        id: `function:${path}:${funcName}`,
        type: "function",
        name: funcName,
        filePath: path,
        lineRange: [start, end],
        summary: fs,
        tags: ft,
        complexity: lineCount < 20 ? "simple" : "moderate"
      };
      nodes.push(funcNode);

      // contains edge
      edges.push({ source: `file:${path}`, target: `function:${path}:${funcName}`, type: "contains", direction: "forward", weight: 1.0 });

      // exports edge
      if (exports.has(funcName)) {
        edges.push({ source: `file:${path}`, target: `function:${path}:${funcName}`, type: "exports", direction: "forward", weight: 0.8 });
      }
    }

    // -- Class nodes --
    const classes = ext.classes || [];
    const processedClassNames = new Set();
    for (const cls of classes) {
      const clsName = cls.name;
      const start = cls.startLine;
      const end = cls.endLine;
      const lineCount = end - start + 1;
      const props = cls.properties || [];
      const methods = cls.methods || [];
      const isExported = exports.has(clsName);

      // Skip trivial forward declarations
      if (props.length === 0 && methods.length === 0 && lineCount <= 1) continue;
      // Skip duplicates within same file
      if (processedClassNames.has(clsName)) continue;

      if (props.length >= 2 || isExported || lineCount >= 5) {
        processedClassNames.add(clsName);
        const { s: cs, t: ct } = classSummary(clsName);
        const clsNode = {
          id: `class:${path}:${clsName}`,
          type: "class",
          name: clsName,
          filePath: path,
          lineRange: [start, end],
          summary: cs,
          tags: ct,
          complexity: "simple"
        };
        nodes.push(clsNode);

        edges.push({ source: `file:${path}`, target: `class:${path}:${clsName}`, type: "contains", direction: "forward", weight: 1.0 });
        if (isExported) {
          edges.push({ source: `file:${path}`, target: `class:${path}:${clsName}`, type: "exports", direction: "forward", weight: 0.8 });
        }
      }
    }

    // -- Import edges --
    const imports = batchImports[path] || [];
    for (const imp of imports) {
      let impType = "file";
      if (imp.endsWith(".h")) impType = "file";
      edges.push({ source: `file:${path}`, target: `${impType}:${imp}`, type: "imports", direction: "forward", weight: 0.7 });
    }
  }

  // -- Kconfig configures edges --
  for (const node of nodes) {
    if (node.name === "Kconfig") {
      const dir = dirname(node.filePath);
      for (const other of nodes) {
        if (dirname(other.filePath) === dir && other.filePath !== node.filePath) {
          if (other.name === "BUILD.gn" || other.name === "Makefile") {
            edges.push({ source: node.id, target: other.id, type: "configures", direction: "forward", weight: 0.6 });
          }
        }
      }
    }
  }

  // -- Makefile deploys edges --
  for (const node of nodes) {
    if (node.name === "Makefile" && (node.type === "service" || node.type === "file")) {
      const dir = dirname(node.filePath);
      for (const other of nodes) {
        if (dirname(other.filePath) === dir && other.filePath !== node.filePath) {
          if (other.filePath.endsWith(".c") && (other.type === "file")) {
            edges.push({ source: node.id, target: other.id, type: "deploys", direction: "forward", weight: 0.7 });
          }
        }
      }
    }
  }

  // -- BUILD.gn deploys edges --
  for (const node of nodes) {
    if (node.name === "BUILD.gn") {
      const dir = dirname(node.filePath);
      for (const other of nodes) {
        if (other.filePath !== node.filePath && other.filePath.endsWith(".c")) {
          const od = dirname(other.filePath);
          if (od === dir || od === join(dir, "src") || od.startsWith(dir + "/")) {
            edges.push({ source: node.id, target: other.id, type: "deploys", direction: "forward", weight: 0.7 });
          }
        }
      }
    }
  }

  // -- Related edges for same-directory files --
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    const da = dirname(a.filePath);
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      if (dirname(b.filePath) !== da || a.filePath === b.filePath) continue;
      // Skip already-connected pairs
      const hasEdge = edges.some(e =>
        (e.source === a.id && e.target === b.id) || (e.source === b.id && e.target === a.id)
      );
      if (!hasEdge) {
        // Don't connect Makefile-to-Makefile
        if (!(a.name === "Makefile" && b.name === "Makefile")) {
          edges.push({ source: a.id, target: b.id, type: "related", direction: "forward", weight: 0.5 });
        }
      }
    }
  }

  // Deduplicate edges
  const seen = new Set();
  const deduped = [];
  for (const e of edges) {
    const key = `${e.source}|${e.target}|${e.type}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(e);
    }
  }

  // Remove self-references
  const finalEdges = deduped.filter(e => e.source !== e.target);

  const nodeCount = nodes.length;
  const edgeCount = finalEdges.length;

  if (nodeCount <= 60 && edgeCount <= 120) {
    const outPath = join(INTERMEDIATE_DIR, `batch-${batchIdx}.json`);
    saveJSON(outPath, { nodes, edges: finalEdges });
    console.log(`Batch ${batchIdx}: ${nodeCount} nodes, ${edgeCount} edges -> batch-${batchIdx}.json`);
  } else {
    const parts = Math.max(Math.ceil(nodeCount / 60), Math.ceil(edgeCount / 120));
    const sortedPaths = [...new Set(nodes.map(n => n.filePath))].sort();
    const chunkSize = Math.ceil(sortedPaths.length / parts);

    for (let k = 0; k < parts; k++) {
      const startIdx = k * chunkSize;
      const endIdx = Math.min((k + 1) * chunkSize, sortedPaths.length);
      const partPaths = new Set(sortedPaths.slice(startIdx, endIdx));

      const partNodes = nodes.filter(n => partPaths.has(n.filePath));
      const partSourceIds = new Set(partNodes.map(n => n.id));
      const partEdges = finalEdges.filter(e => partSourceIds.has(e.source));

      const outPath = join(INTERMEDIATE_DIR, `batch-${batchIdx}-part-${k + 1}.json`);
      saveJSON(outPath, { nodes: partNodes, edges: partEdges });
      console.log(`Batch ${batchIdx} part ${k + 1}: ${partNodes.length} nodes, ${partEdges.length} edges -> batch-${batchIdx}-part-${k + 1}.json`);
    }
  }
}

console.log("Done.");
