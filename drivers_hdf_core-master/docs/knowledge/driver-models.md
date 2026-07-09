# 驱动模型详解

本文记录各驱动通用框架模型的设计意图和改动规则。每种模型为特定硬件类别提供归一化框架，新增外设驱动优先在对应 model 目录下实现。

## 为什么需要驱动模型

不同硬件类别（音频、显示、输入、传感器、网络等）的驱动有大量共性逻辑：
- 设备注册/注销流程
- HCS 配置解析
- 设备管理器（DeviceManager）生命周期
- 数据上报通道
- 电源管理公共流程

驱动模型将这些共性逻辑抽象为框架代码，器件驱动只需实现差异化接口，大幅减少开发量。

## 各模型概述

### Audio 模型（`framework/model/audio/`）

音频驱动模型分 6 个子模块：
- `core/`：AudioCard/AudioHost 管理，音频核心控制逻辑
- `common/`：音频公共适配代码
- `dispatch/`：IDeviceIoService 音频服务分发
- `sapm/`：Smart Audio Power Management（智能音频电源管理），codec/component 电源路由
- `hdmi/`：HDMI 音频适配
- `usb/`：USB 音频适配

核心数据结构：
- `CodecDevice`：codec 设备抽象（名称、数据、控制列表、SAPM 组件/路由）
- `CodecData`：codec 驱动数据（初始化/读写回调、控制列表、虚拟地址、寄存器配置）
- `AudioHost`：音频 host 服务管理

新增音频器件驱动：在对应目录（codec/DAI/DSP/platform）实现差异化接口，在 HCS 中配置私有数据。

### Display 模型（`framework/model/display/`）

显示驱动模型对下屏蔽芯片平台差异，向上抽象 Panel 驱动公共业务：
- `driver/hdf_disp.c/h`：主显示驱动
- `driver/hdf_drm_panel.c/h`：DRM panel 集成
- `panel/`：具体 panel 实现（ili9881c_boe, ili9881_st_5p5, mipi_icn9700, ssp_st7789）
- `backlight/`：背光控制（HDF backlight, PWM backlight）
- `lcdkit/`：LCD kit 配置解析
- `adapter_soc/`：SoC 显示适配（hi35xx_disp）

核心能力：Panel 初始化、器件配置获取、上下电、背光设置。

新增 LCD 器件：在 `panel/` 中实现 Panel 驱动，在 HCS 中配置板级和私有数据。

### Input 模型（`framework/model/input/`）

输入驱动模型为不同输入设备类型提供归一化框架：
- `hdf_input_device_manager.c/h`：输入设备管理器
- `hdf_touch.c/h`：触摸屏基础驱动
- `hdf_key.c/h`：键盘/按键驱动
- `hdf_encoder.c/h`：旋转编码器驱动
- `hdf_hid_adapter.c/h`：HID 标准输入适配
- `hdf_infrared.c/h`：红外遥控驱动
- `event_hub.c/h`：事件集散分发中心
- `input_config_parser.c`：HCS 配置解析
- `input_bus_ops/`：总线操作抽象（I2C/SPI）
- `touchscreen/`：触摸屏特定实现

核心能力：设备注册/注销、event 数据上报、配置解析、公共驱动加载。

新增输入器件：继承对应类型的基础驱动（touch/key/encoder），实现差异化接口。

### Sensor 模型（`framework/model/sensor/`）

传感器驱动模型为不同传感器类型提供归一化框架：
- `driver/common/`：
  - `common/src/sensor_device_manager.c/h`：传感器设备管理器
  - `common/src/sensor_config_parser.c/h`：HCS 配置解析
  - `common/src/sensor_config_controller.c/h`：配置控制器
  - `common/src/sensor_platform_if.c/h`：平台接口抽象（I2C/SPI/GPIO）
- Per-type 驱动：barometer、gyro、magnetic、acceleration、temperature、proximity、humidity、hall、gas、ppg、pedometer

每个传感器类型遵循统一模式：`sensor_Xxx_driver.c/h`。

核心能力：器件探测、总线抽象、寄存器配置解析、数据上报。

新增传感器器件：在对应类型目录实现驱动，或创建新类型目录（如新增 sensor 类型），在 HCS 中配置。

### Network 模型（`framework/model/network/`）

网络驱动模型分 3 个子模块：
- `wifi/`：
  - `core/`：WifiModule/WifiFeature 管理，模块生命周期
  - `platform/`：平台特定代码（事件、消息路由、QoS 流控）
  - `bus/`：总线抽象（SDIO、USB 等）
- `ethernet/`：以太网芯片驱动管理
- `common/netdevice/`：网络设备通用管理

核心数据结构：
- `WifiModule`：模块私有数据 + iface + moduleConfig + featureList
- `WifiFeature`：init/deInit 能力
- `HdfChipDriver`：芯片驱动方法表（Mac80211BaseOps/STAOps/APOps/P2POps）

新增 WLAN 器件：在 `wifi/bus/` 中实现总线适配，在 `HdfChipDriver` 中填充 ops。

### USB 模型（`framework/model/usb/`）

USB 驱动模型提供：
- `src/usb_wrapper.cpp/h`：C++ USB 操作包装
- `src/usb_ddk_pnp_loader.c/h`：USB DDK PnP 加载器
- `include/hdf_usb_pnp_manage.h`：USB PnP 管理器
- `include/hdf_usb_net_manager.h`：USB 网络设备管理

### Storage 模型（`framework/model/storage/`）

存储驱动模型分两个子系统：
- `src/mmc/`：MMC/SD/SDIO/eMMC
  - `src/mmc/mmc_core.c`：MMC 核心管理
  - `src/mmc/mmc_dispatch.c`：命令分发
  - `src/mmc/mmc_block.c`：块设备
  - `src/mmc/mmc_emmc.c/sdio.c`：eMMC/SDIO 特定逻辑
  - `src/mmc/mmc_protocol.c`：MMC 协议实现
- `src/mtd/`：MTD（Memory Technology Device）闪存
  - `src/mtd/mtd_core.c`：MTD 核心管理
  - `src/mtd/mtd_char.c/mtd_block.c`：字符/块设备接口
  - `src/mtd/mtd_spi_common.c`：SPI 闪存通用逻辑
  - `src/mtd/mtd_spi_nor.h/mtd_spi_nand.h`：SPI NOR/NAND 闪存

### Camera 模型（`framework/model/camera/`）

Camera 驆动模型有 8 个子模块：
- `core/`：Camera 核心定义
- `buffer_manager/`：Camera buffer 分配/管理
- `device_manager/`：设备枚举/生命周期
- `device_impl/`：设备实现
- `dispatch/`：服务分发
- `event/`：事件处理
- `parser/`：配置/HCS 解析
- `utils/`：工具函数

### Misc 模型（`framework/model/misc/`）

杂项设备模型包含：
- `vibrator/driver/`：振动/触觉驱动
- `light/driver/`：LED/灯光驱动
- `dsoftbus/`：分布式软总线适配（跨设备通信）

## 改动规则

- 新增外设驱动优先在对应 model 目录下实现，不要直接散落到 core 或 support。
- 每种模型有自己的 DeviceManager 和配置解析逻辑，新增器件应复用这些公共流程，只实现差异化接口。
- Audio 的 SAPM 电源管理、Display 的背光控制、Input 的 event_hub、Sensor 的总线抽象等，是模型特有机制，改动时需理解模型设计意图。
- Network 模型的 WifiModule/Feature 生命周期管理较复杂，新增 WLAN 器件需理解 core/ 和 platform/ 的分层。
- Camera 模型的 buffer_manager 和 HdiSmq 机制，是零拷贝高性能场景的核心设计，不要简化为普通 IPC。
- Storage 的 MMC 协议栈和 MTD 闪存抽象有独立的分层，不要混为一谈。
- 新增硬件类别模型时，参考已有模型的目录组织和命名约定（DeviceManager + ConfigParser + 差异化驱动目录）。

## 容易放错的位置

- Audio codec 驱动不要直接操作 I2C 寄存器，应通过 model 提供的 `CodecData` 回调机制。
- Display Panel 驱动不要绕过 `hdf_drm_panel` 直接注册 DRM 节点。
- Input 器件驱动不要绕过 `event_hub` 直接上报数据，应通过标准通道上报。
- Sensor 器件驱动不要绕过 `sensor_platform_if` 直接调用 I2C/SPI，应使用模型提供的总线抽象。
- Network WLAN 驱动不要直接操作 SDIO/USB 总线，应通过 `wifi/bus/` 抽象层。
- USB PnP 驱动不要绕过 `usb_ddk_pnp_loader` 直接管理设备。
- Storage MMC 驱动不要绕过 `mmc_core` 直接操作协议栈。

## 新增驱动模型检查清单

- [ ] 确认硬件类别归属，在对应 model 目录下实现
- [ ] 复用模型公共流程（DeviceManager、ConfigParser、数据上报通道）
- [ ] 实现差异化器件接口
- [ ] 在 HCS 中添加 `device_info` 和私有数据配置
- [ ] 如需内核态运行，在 `adapter/khdf/<kernel>/model/` 中添加适配
- [ ] 如需用户态服务，在 `adapter/uhdf2/host/` 中确认服务 stub
- [ ] 添加单元测试

## 相关文档

- [module-map.md](module-map.md)
- [core-architecture.md](core-architecture.md)
- [platform-driver-framework.md](platform-driver-framework.md)
- [hcs-config-and-tools.md](hcs-config-and-tools.md)
- [hdi-ipc-and-sbuf.md](hdi-ipc-and-sbuf.md)