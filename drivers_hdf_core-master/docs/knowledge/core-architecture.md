# Manager-Host-Shared 三层架构

 

本文记录 `framework/core/` 的设计意图、改动规则，不重复目录枚举。

 
## 为什么需要 Manager-Host 架构
 
OpenHarmony 需要在不同系统形态（standard/small/mini）上运行驱动，驱动框架采用多进程模型：
 
- **Manager 进程**（`hdf_devmgr`）：独立系统守护进程，管理所有设备 Host 的生命周期，负责设备加载/卸载、服务注册、电源状态协调、uevent 处理。
- **Host 进程**（`DevHostService`）：每个 hostId 对应一个独立进程,负责加载具体驱动 .so、创建设备节点、分发设备服务、处理电源事件。
- **Shared 层**：定义 Manager 和 Host 共享的接口契约, 通过 `HdfObjectManager` 对象工厂模式实现跨进程对象创建。
 
这种设计的好处: 
- 驱动故障隔离在 Host 进程内, 不会影响 Manager 或其他 Host。
- 不同类别的驱动可以按 hostId 分组到不同进程, 安全性和稳定性更好。
- Manager 作为系统服务统一管理, 便于设备枚举和状态追踪。
 
## 分层关系
 
```text
系统服务 / 应用进程
  libhdi ( HdiBase → IDeviceManager / IServiceManager )
        ↓ IPC
hdf_devmgr ( DevmgrService )
        ↓ DevHostServiceProxy (IPC stub)
DevHostService 进程 (每个 hostId 一个)
        ↓ 动态加载驱动 .so
  DriverEntry (Bind/Init/Release)
        ↓ 设备服务发布
  HdfServiceObserver → HdfServiceSubscriber
        ↓ 客户订阅
```
 
`framework/core/shared/` 定义的接口契约是 Manager 和 Host 的桥梁:
- `IDevmgrService`：AttachDeviceHost, AttachDevice, DetachDevice, LoadDevice, UnloadDevice, StartService, PowerStateChange, ListAllDevice, ListAllHost
- `IDevHostService`：AddDevice, DelDevice, StartService, PmNotify, Dump
- `IDevSvcManager`：StartService, AddService, UpdateService, SubscribeService, UnsubscribeService, GetService, RemoveService
- `HdfObjectManager`：对象工厂, 定义 Creator ID 映射（DEVMGR_SERVICE, DEVSVC_MANAGER, DEVHOST_SERVICE, DRIVER_INSTALLER, DRIVER_LOADER, DEVICE, DEVICE_TOKEN, DEVICE_SERVICE, REMOTE_SERVICE）, 通过 `HdfObjectManagerGetCreators()` 获取全局注册表, `HdfObjectManagerGetObject()` 创建对象实例。
 
## 进程边界与代码归属
 
| 改动类型 | Manager 框架层 (`framework/core/manager/`) | Host 框架层 (`framework/core/host/`) | 标准系统适配 (`adapter/uhdf2/`) |
|---|---|---|---|
| 设备管理主流程 | `devmgr_service.c` | `devhost_service.c` | `device_manager.c`（主入口） |
| 服务注册/订阅 | `devsvc_manager.c` | `hdf_service_observer.c` | `devsvc_manager_stub.c` |
| 设备 Host 客户端 | `devhost_service_clnt.c` | `devmgr_service_clnt.c` | `devhost_service_proxy.c` |
| 驱动安装/加载 | `hdf_driver_installer.c` | `hdf_driver_loader.c` | `driver_installer_full.c` |
| 设备 Token | `device_token_clnt.c` | `hdf_device_token.c` | `device_token_proxy/stub.c` |
| 电源状态管理 | `power_state_token_clnt.c` | `hdf_power_manager.c` | 电源状态 IPC stub |
| 设备对象 | — | `hdf_device_object.c` | `hdf_device_node.c` |
| HCS 属性解析 | `hdf_attribute.c` | `hdf_attribute.c` | `dev_attribute_serialize.c` |
 
## 对象工厂与 Creator ID
 
 
`HdfObjectManager` 通过 Creator ID 映射表创建各类对象。每种对象类型有一个对应的 `HdfObjectCreator` 函数。ID 枚举值与含义:
 
- DEVMGR_SERVICE → `DevmgrServiceCreate` → Manager 进程的核心服务对象
- DEVSVC_MANAGER → `DevSvcManagerCreate` → 服务注册/订阅管理
- DEVHOST_SERVICE → `DevHostServiceCreate` → Host 进程的核心服务对象
- DRIVER_INSTALLER → `HdfDriverInstallerCreate` → 驱动安装机制
- DRIVER_LOADER → `HdfDriverLoaderCreate` → 驱动动态加载器
- DEVICE → `HdfDeviceCreate` → 设备节点对象
- DEVICE_TOKEN → `HdfDeviceTokenCreate` → 设备 Token（用于 Manager 端跟踪）
- DEVICE_SERVICE → `HdfDeviceServiceCreate` → 设备服务接口
- REMOTE_SERVICE → `HdfRemoteServiceCreate` → 远程服务（IPC 代理）
 
## 新增核心逻辑检查清单
 
- [ ] 确定改动归属：Manager 进程还是 Host 进程, 选择对应目录。
- [ ] 如需跨进程交互, 在 `framework/core/shared/include/` 中定义接口契约, 并在 Manager/Host 两端实现。
- [ ] 如需 Manager 进程新增逻辑, 修改 `framework/core/manager/` 和 `adapter/uhdf2/manager/` 中的对应文件。
- [ ] 如需 Host 进程新增逻辑, 修改 `framework/core/host/` 和 `adapter/uhdf2/host/` 中的对应文件。
- [ ] 新增对象类型时, 在 `HdfObjectManager` 的 Creator 映射表中注册, 并确保 Manager 和 Host 两侧都能正确创建。
- [ ] 涉及 IPC stub/proxy 的新增, 同步更新 `adapter/uhdf2/ipc/` 和 `interfaces/inner_api/ipc/`。
- [ ] 涉及 HDI 客户端接口变更, 同步更新 `interfaces/inner_api/hdi/` 和 `adapter/uhdf2/hdi/`。
 
## 改动规则
 
- Manager 进程的代码在 `framework/core/manager/`（框架层）和 `adapter/uhdf2/manager/`（适配层）共同完成, 框架层定义接口和数据结构, 适配层添加 IPC stub/proxy 和系统特定逻辑。不要只改一侧。
- Host 进程同理, 分布在 `framework/core/host/` 和 `adapter/uhdf2/host/`。
- `framework/core/shared/` 是接口契约层, 不承载业务行为。新增 Manager-Host 交互应先在这里定义接口。
- `adapter/uhdf2/ipc/` 是 C 框架到 OHOS C++ IPC 的桥接, 不承载 HDF 业务逻辑。
- 新增设备 Token 或服务 stub 时, 确保接口定义在 `interfaces/inner_api/` 中, 实现分别在 Manager 和 Host 适配层。
 
## 相关文档
 
- [module-map.md](module-map.md)
- [hdi-ipc-and-sbuf.md](hdi-ipc-and-sbuf.md)
- [osal-and-kernel-adaptation.md](osal-and-kernel-adaptation.md)
- [platform-driver-framework.md](platform-driver-framework.md)