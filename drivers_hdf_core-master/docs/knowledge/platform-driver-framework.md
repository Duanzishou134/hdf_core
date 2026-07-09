# 平台设备框架详解

本文记录 `framework/support/platform/` 的设计意图和改动规则，不重复目录枚举。
 
## 为什么需要三层架构
 
HDF 平台设备框架为每种外设（I2C、SPI、GPIO、UART、Watchdog 等）提供三层实现：
 
- **core 层**（`xxx_core.c`）：控制器抽象与管理，定义 `XxxCore`、`XxxCntlr` 等结构体，管理控制器生命周期、设备绑定与请求分发。
- **if 层**（`xxx_if.c`）：内核态用户 API，通过 ioctl 打开设备节点 `/dev/hdf_xxx_host`，将用户请求转发到 core 层控制器。适用于标准系统内核态驱动。
- **if_u 层**（`xxx_if_u.c`）：用户态 API，通过 IPC/SBUF 与 Host 进程通信，将用户请求转发到 Host 进程中的设备服务。适用于标准系统用户态应用。
 
这种设计的好处：
- **内核态/用户态隔离**：内核态驱动直接操作硬件（ioctl），用户态应用通过 IPC 间接访问，安全边界清晰。
- **统一抽象**：core 层提供统一的控制器管理，无论内核态还是用户态，底层控制器逻辑一致。
- **运行环境选择**：同一驱动代码可以在内核态（`xxx_if.c`）或用户态（`xxx_if_u.c`）运行，只需编译选择不同的源文件。
 
## 三层对应关系
 
```text
用户应用
  ↓ 调用
xxx_if_u.c (用户态)     xxx_if.c (内核态)
  ↓ IPC/SBUF              ↓ ioctl
adapter/uhdf2/platform/  adapter/khdf/linux/platform/
  ↓ 服务分发              ↓ 内核 vnode
xxx_core.c (框架中间层)
  ↓ 控制器抽象
XxxCntlr (驱动实现, 由 SoC 驱动注册)
  ↓ 硬件操作
SoC 寄存器 / GPIO / 中断
```
 
- `xxx_if.c` 位于 `framework/support/platform/src/`，编译后运行在内核态。通过 `/dev/hdf_xxx_host` vnode 节点接受用户态 ioctl 请求，分发到对应 core 控制器。
- `xxx_if_u.c` 位于 `framework/support/platform/src/` 和 `adapter/uhdf2/platform/`，编译后运行在用户态。通过 `HdfIoServiceBind` 获取 Host 进程中的设备服务，再通过 SBUF 发送请求。
- `xxx_core.c` 位于 `framework/support/platform/src/`，定义 `XxxCore` 和 `XxxCntlr` 管理结构。core 层不区分内核态/用户态，只负责控制器抽象和请求分发。
- `XxxCntlr` 是具体的控制器实现，由 SoC 驱动通过 `HdfDriverEntry` 注册，在 HCS 中配置对应的 `device_info` 节点。
 
## 关键数据结构
 
每种平台设备类型定义以下核心结构体（以 I2C 为例）：
 
```c
// xxx_core.h
struct I2cCore {
    struct PlatformDevice *device;     // 平台设备基类
    struct I2cCntlr *cntlr;            // 当前绑定的控制器
    struct OsalMutex mutex;            // 保护控制器切换
};
 
struct I2cCntlr {
    struct HdfDeviceObject *device;    // HDF 设备对象
    int16_t busId;                     // I2C 总线编号
    struct I2cMethod *method;          // 控制器方法表（Transfer 等）
    struct I2cMsgMethod *msgMethod;    // 消息级方法表
};
```
 
- `XxxCore` 持有当前绑定的控制器引用（`cntlr`），通过 mutex 保护切换操作。
- `XxxCntlr` 定义控制器的能力方法表（`method` / `msgMethod`），由具体驱动实现填充。
- 用户请求通过 core 层分发到当前绑定的 cntlr，调用 `cntlr->method->Transfer()` 等具体操作。
 
## 新增平台设备流程
 
1. 在 `framework/include/platform/` 中定义对外 API 头文件（`xxx_if.h`），声明 `XxxOpen/Close/Transfer` 等接口。
2. 在 `framework/support/platform/include/` 中定义内部 core 头文件（`xxx_core.h`），声明 `XxxCore/XxxCntlr/XxxMethod` 等结构。
3. 在 `framework/support/platform/src/` 中实现三层源文件：
   - `xxx_core.c`：实现 `XxxCore` 管理逻辑、控制器绑定/解绑、请求分发。
   - `xxx_if.c`：实现内核态用户 API，通过 vnode/ioctl 与 core 通信。
   - `xxx_if_u.c`：实现用户态 API，通过 IPC/SBUF 与 Host 进程设备服务通信。
4. 在 `adapter/khdf/linux/platform/` 中添加内核态平台驱动适配（如果需要在 Linux 内核运行）。
5. 在 `adapter/uhdf2/platform/` 中确认用户态平台库编译包含 `xxx_if_u.c`。
6. 在 `adapter/platform/` 中添加 SoC 板级驱动实现，注册 `HdfDriverEntry` 和 HCS 配置。
7. 在 `framework/test/unittest/platform/` 中添加单元测试和虚拟设备实现。
8. 同步更新 `bundle.json` 中 `libhdf_platform` 的 header 列表。
 
## 改动规则
 
- **不要跨层修改**：if 层修改不应直接影响 core 层内部逻辑；core 层修改不应直接调用硬件。每层只与相邻层交互。
- **if/if_u 选择**：改动前先确认目标运行环境。内核态用 `xxx_if.c`，用户态用 `xxx_if_u.c`。不要同时修改两套 API 的相同接口。
- **控制器方法表**：新增控制器能力时，在 `XxxMethod` / `XxxMsgMethod` 中添加方法指针，对应驱动实现填充。不要绕过方法表直接调用驱动内部函数。
- **SoC 驱动注册**：新增平台设备驱动通过 `HdfDriverEntry` 注册，HCS 中需有对应 `device_info` 节点。不要在 core 层硬编码控制器信息。
- **虚拟设备测试**：新增平台设备时同步在 `framework/test/unittest/platform/virtual/` 中添加虚拟控制器实现，确保单元测试可脱离真实硬件运行。
- **fuzzer 测试**：在 `framework/test/unittest/platform/` 中已有多种 fuzzer（adc_fuzzer, gpio_fuzzer, i2c_fuzzer, pwm_fuzzer, rtc_fuzzer, spi_fuzzer, uart_fuzzer, watchdog_fuzzer）。新增设备类型时补充对应 fuzzer。
 
## 容易放错的位置
 
- 用户态 API 实现不要直接调用内核态函数（如 `I2cTransfer` 在 `i2c_if_u.c` 中不应直接操作寄存器）。
- 内核态 API 不要包含 IPC 逻辑（如 `i2c_if.c` 不应引用 `HdfSbuf`）。
- core 层不要直接操作硬件寄存器，应通过 `cntlr->method` 方法表调用驱动实现。
- 新增平台设备不要遗漏 `xxx_if_u.c`（用户态 API），否则标准系统用户态应用无法访问该设备。
- 不要在 `adapter/platform/` 的 SoC 驱动中直接引用 core 层内部头文件，应使用 `framework/include/platform/xxx_if.h` 中定义的公共接口。
 
## 新增平台设备检查清单
 
- [ ] `framework/include/platform/xxx_if.h` 对外 API 头文件已定义
- [ ] `framework/support/platform/include/xxx_core.h` 内部 core 头文件已定义
- [ ] `framework/support/platform/src/xxx_core.c` 核心管理逻辑已实现
- [ ] `framework/support/platform/src/xxx_if.c` 内核态用户 API 已实现
- [ ] `framework/support/platform/src/xxx_if_u.c` 用户态 API 已实现
- [ ] `adapter/uhdf2/platform/` 编译包含 `xxx_if_u.c`
- [ ] `adapter/khdf/linux/platform/` 内核态适配已添加（如需在 Linux 运行）
- [ ] `adapter/platform/xxx/` SoC 板级驱动已实现
- [ ] HCS 配置已有对应 `device_info` 节点
- [ ] `framework/test/unittest/platform/virtual/xxx_virtual.c` 虚拟设备已实现
- [ ] `bundle.json` 中 `libhdf_platform` 的 header 列表已更新
- [ ] 单元测试和 fuzzer 已补充
 
## 相关文档
 
- [module-map.md](module-map.md)
- [core-architecture.md](core-architecture.md)
- [osal-and-kernel-adaptation.md](osal-and-kernel-adaptation.md)
- [hcs-config-and-tools.md](hcs-config-and-tools.md)