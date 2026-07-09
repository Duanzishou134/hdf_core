# OSAL 适配与内核态切换

 

本文记录 OSAL（OS Abstraction Layer）的设计意图和改动规则，帮助判断代码应该放在哪一层。
 
## 为什么需要 OSAL

HDF 驱动框架需要在标准系统（Linux 用户态）、小型系统（LiteOS-A 内核态）、轻量系统（LiteOS-M 内核态）、实时系统（UniProton 内核态）、鸿蒙内核等多种环境下运行。不同内核的线程、互斥量、信号量、定时器、内存、文件、中断、自旋锁等 API 差异巨大。
 
OSAL 将这些差异封装为统一的 C 语言接口（`osal_thread.h`、`osal_mutex.h` 等），使驱动框架核心代码不依赖特定内核实现，实现一次开发多系统部署。
 
## 分层结构
 
```text
framework/ (定义接口契约)
  include/osal/  →  OSAL 内核态 C 头文件 (osal_irq.h, osal_io.h, osal_firmware.h, osal_file.h, osal_cdev.h)
  include/osal.h  →  OSAL 统一头文件（聚合所有 OSAL 头文件）
framework/support/posix/  →  POSIX 用户态 OSAL 实现（osal_mem.c, osal_mutex.c, osal_sem.c, osal_spinlock.c, osal_thread.c, osal_time.c）
adapter/khdf/<kernel>/osal/  →  各内核 OSAL 实现
  linux/osal/    →  Linux 内核态 OSAL（完整实现：thread/mutex/sem/spinlock/timer/mem/file/irq/io/cdev/firmware/workqueue）
  liteos/osal/   →  LiteOS-A 内核态 OSAL
  liteos_m/osal/ →  LiteOS-M 内核态 OSAL（精简实现）
  uniproton/osal/ →  UniProton RTOS OSAL（最精简实现）
  hongmeng/osal/ →  HongMeng 内核 OSAL
interfaces/inner_api/osal/  →  HDF 内部稳定 OSAL API 头文件
  shared/       →  跨内核共享定义（osal_timer.h, osal_time.h, osal_mem.h, osal_atomic.h）
  uhdf/         →  标准系统专用（hdf_types.h, hdf_log_adapter.h, osal_atomic_def.h）
```
 
## OSAL API 类别
 
| 类别 | 主要接口 | 头文件 | 说明 |
|---|---|---|---|
| 线程 | `OsalThreadCreate/Start/Wait/Destroy` | `osal_thread.h` | 创建/启动/等待/销毁线程 |
| 互斥量 | `OsalMutexCreate/Lock/Unlock/Destroy` | `osal_mutex.h` | 创建/加锁/解锁/销毁互斥量 |
| 信号量 | `OsalSemCreate/Wait/Post/Destroy` | `osal_sem.h` | 创建/等待/发送/销毁信号量 |
| 自旋锁 | `OsalSpinlockInit/Lock/Unlock` | `osal_spinlock.h` | 初始化/加锁/解锁自旋锁 |
| 定时器 | `OsalTimerCreate/Start/Stop/Destroy/Modify` | `osal_timer.h` | 创建/启动/停止/修改/销毁定时器 |
| 内存 | `OsalMemAlloc/AllocAlign/Free` | `osal_mem.h` | 分配/对齐分配/释放内存 |
| 时间 | `OsalGetTime/Sleep` | `osal_time.h` | 获取时间/休眠 |
| 文件 | `OsalFileOpen/Read/Write/Close` | `osal_file.h` | 打开/读/写/关闭文件 |
| 中断 | `OsalRegisterIrq/UnregisterIrq` | `osal_irq.h` | 注册/注销中断处理 |
| I/O 内存 | `OsalIoRemap/Unmap/Read8/Write8/Read32/Write32` | `osal_io.h` | 映射/取消映射/读写 I/O 寄存器 |
| 固件 | `OsalFirmwareLoad/Read/Release` | `osal_firmware.h` | 加载/读取/释放固件 |
| 字符设备 | `OsalRegisterCdev/UnregisterCdev` | `osal_cdev.h` | 注册/注销字符设备 |
| 工作队列 | `OsalWorkQueueInit/Destroy/Enqueue` | `osal_workqueue.h` | 初始化/销毁/入队工作队列 |
| 原子操作 | `OsalAtomicSet/Read/Inc/Dec` | `osal_atomic.h` | 原子设置/读取/增减 |
 
## POSIX 实现 vs 内核态实现
 
POSIX 实现位于 `framework/support/posix/src/`，用于轻量系统用户态或测试环境。特点：
- 使用标准 POSIX API（pthread、sem_init、clock_gettime 等）。
- 信号量用 `sem_init/sem_wait/sem_post`。
- 自旋锁用 `pthread_spin_lock`（如果可用）或退化为互斥量。
- 文件操作用标准 POSIX `open/read/write/close`。
- 中断和 I/O 内存映射不实现（用户态无法直接操作硬件）。
- 字符设备注册不实现。
- 固件加载不实现。
 
内核态实现位于各 `adapter/khdf/<kernel>/osal/`，直接调用内核特定 API：
- **Linux**：`kthread_create`、`mutex_lock`、`down/up`、`hrtimer_start`、`kmalloc/kfree`、`ioremap`、`request_irq`、`cdev_add`、`request_firmware`
- **LiteOS-A**：LOS 内核 API（LosTaskCreate、LosMutexCreate 等）
- **LiteOS-M**：精简 API，部分功能缺失（如完整文件系统、中断、I/O 映射）
- **UniProton**：最精简实现，仅保留 timer、time、thread、spinlock、sem、mutex、mem
- **HongMeng**：鸿蒙内核特定 API
 
## 改动规则
 
- **不要在 `framework/` 中写内核特定代码**。内核差异应通过 OSAL 头文件声明 + `adapter/khdf/<kernel>/osal/` 实现来隔离。
- **新增 OSAL 接口时**：先在 `interfaces/inner_api/osal/shared/` 中定义头文件，再在各内核目录中添加实现。确保每个目标内核都有对应实现。
- **POSIX 实现只用于用户态**。内核态驱动不应引用 `framework/support/posix/` 的实现。
- **LiteOS-M 精简实现**：如果驱动只需基础功能（线程+互斥量+内存），可在 LiteOS-M OSAL 中直接使用，无需额外适配。如果需要文件/中断/I/O 等 LiteOS-M 不支持的能力，应在驱动层自行处理或通过其他机制。
- **UniProton 实现最精简**：仅支持 timer/time/thread/spinlock/sem/mutex/mem。其他功能驱动需自行实现或通过扩展机制。
- **新增内核适配**：新增内核（如新 RTOS）时，在 `adapter/khdf/<new_kernel>/osal/` 中添加实现，确保覆盖所有 `interfaces/inner_api/osal/shared/` 中声明的接口。
- **OSAL 内部 API vs 外部 API**：`interfaces/inner_api/osal/` 定义的是 HDF 内部模块间使用的稳定 API（如 `osal_timer.h`）；`framework/include/osal/` 定义的是驱动开发者使用的完整 OSAL API（如 `osal_irq.h`）。内部 API 可能更精简，外部 API 功能更完整。
 
## 容易放错的位置
 
- 中断处理代码不要直接写在驱动逻辑中，应通过 OSAL `osal_irq.h` 接口注册，在内核适配层实现。
- 文件操作不要直接用内核特定函数（如 Linux `filp_open`），应统一用 `osal_file.h` 接口。
- I/O 寄存器操作不要直接用 `ioremap`，应通过 `osal_io.h` 接口（内核态有映射，用户态不可用）。
- 不要在 `framework/core/` 中直接调用内核特定 API（如 `kthread_create`），应使用 `osal_thread.h` 中的抽象接口。
- LiteOS-M 的驱动不应依赖 `osal_file.h` 或 `osal_irq.h`（这些在 LiteOS-M 上不完整或不可用）。
- UniProton 驱动只能依赖最基础 OSAL 接口（timer/time/thread/spinlock/sem/mutex/mem）。
 
## 新增 OSAL 接口检查清单
 
- [ ] 在 `interfaces/inner_api/osal/shared/` 中声明接口头文件
- [ ] 在 Linux `adapter/khdf/linux/osal/` 中添加实现
- [ ] 在 LiteOS-A `adapter/khdf/liteos/osal/` 中添加实现
- [ ] 在 LiteOS-M `adapter/khdf/liteos_m/osal/` 中添加实现（精简版）
- [ ] 在 UniProton `adapter/khdf/uniproton/osal/` 中添加实现（如支持）
- [ ] 在 POSIX `framework/support/posix/src/` 中添加用户态实现（如需测试）
- [ ] 在 HongMeng `adapter/khdf/hongmeng/osal/` 中添加实现
- [ ] 确认 `framework/include/osal.h` 聚合头文件是否包含新接口
- [ ] 确认 `framework/include/osal/` 中是否有对应的外部 API 头文件
 
## 相关文档
 
- [module-map.md](module-map.md)
- [core-architecture.md](core-architecture.md)
- [platform-driver-framework.md](platform-driver-framework.md)
- [hcs-config-and-tools.md](hcs-config-and-tools.md)