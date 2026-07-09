# HDI 接口边界、IPC 通信与 SBUF 序列化

本文记录 HDF 中跨进程交互的关键设计，帮助判断改动应落在哪一层。
 
## 为什么需要 HDI/IPC/SBUF 三层体系
 
HDF 采用多进程模型：Manager 进程管理设备 Host，每个 Host 进程加载驱动并发布设备服务。系统服务/应用通过 HDI（Hardware Driver Interface）访问这些驱动服务。
 
- **HDI**：面向系统服务和应用的标准化 C/C++ 接口层。定义 `IDeviceManager`、`IServiceManager`、服务状态监听等接口，屏蔽底层 IPC 细节。
- **IPC**：Manager/Host/客户端之间的进程间通信桥接。将 C 框架的 `HdfRemoteService` 适配到 OHOS C++ IPC 系统（`IRemoteObject`、`MessageParcel`），实现跨进程调用。
- **SBUF**：数据序列化机制。三种类型覆盖不同场景：
  - `SBUF_RAW`：用户态-内核态直通通道（ioctl），零拷贝高效。
  - `SBUF_IPC`：基于 OHOS IPC 的序列化（`MessageParcel`），用于标准系统 IPC 通信。
  - `SBUF_IPC_HW`：硬件 IPC 专用序列化，用于特定硬件通信场景。
 
## 分层关系
 
```text
系统服务 / 应用
  ↓ 调用 HDI 接口
libhdi (IDeviceManager / IServiceManager)
  ↓ IPC 代理
libhdf_ipc_adapter (HdfRemoteService → IRemoteObject)
  ↓ SBUF 序列化
MessageParcel / HdfSbuf
  ↓ Binder IPC
DevHostService (服务端)
  ↓ Stub 解包
HdfDeviceService → 驱动实现
```
 
- **HDI 层**（`interfaces/inner_api/hdi/` + `adapter/uhdf2/hdi/`）：定义和实现 C/C++ 接口。
  - `IDeviceManager`：`LoadDevice/UnloadDevice/ListAllDevice/ListAllHost`。
  - `IServiceManager`：`GetService/RegisterServiceStatusListener`。
  - `HdiBase`：所有 HDI 接口的基类，提供 `RemoteObject` 能力。
  - `stub_collector.h/object_collector.h`：服务 stub/对象生命周期管理。
- **IPC 适配层**（`adapter/uhdf2/ipc/`）：C → C++ IPC 桥接。
  - `hdf_remote_adapter.cpp`：将 `HdfRemoteService` 包装为 `IRemoteObject`，注册到 OHOS IPC 系统。
  - `hdf_sbuf_impl_hipc.cpp`：`SBUF_IPC` 实现，使用 `MessageParcel` 做 SBUF 的底层序列化。
  - `hdf_remote_service.c`：C 侧服务注册与发现。
- **SBUF 层**（`framework/utils/src/` + `interfaces/inner_api/utils/hdf_sbuf.h`）：
  - `hdf_sbuf.c`：SBUF 生命周期管理和类型分发。
  - `hdf_sbuf_impl_raw.c`：`SBUF_RAW` 实现，直接内存拷贝（用户态-内核态 ioctl）。
  - `hdf_sbuf_impl_hipc.cpp`（在 IPC 层）：`SBUF_IPC` 实现，通过 `MessageParcel` 序列化。
  - API：`HdfSbufWriteUint32/ReadUint32`、`HdfSbufWriteString/ReadString`、`HdfSbufWriteBuffer/ReadBuffer`、`HdfSbufWriteRemoteService/ReadRemoteService`、`HdfSbufWriteFileDescriptor/ReadFileDescriptor` 等。
 
## 关键接口映射
 
| 层次 | 接口 | 实现位置 | 说明 |
|---|---|---|---|
| HDI | `IDeviceManager` | `adapter/uhdf2/hdi/src/` | C++ 接口，设备加载/卸载/枚举 |
| HDI | `IServiceManager` | `adapter/uhdf2/hdi/src/` | C++ 接口，服务获取/状态监听 |
| HDI | `HdiBase` | `interfaces/inner_api/hdi/hdi_base.h` | HDI 基类 |
| IPC | `HdfRemoteService` | `interfaces/inner_api/ipc/hdf_remote_service.h` | C 侧 IPC 服务抽象 |
| IPC | `HdfRemoteDispatcher` | 同上 | 服务端消息分发 |
| IPC | `HdfRemoteAdapter` | `adapter/uhdf2/ipc/include/` | C→C++ IPC 桥接 |
| SBUF | `HdfSbuf` | `interfaces/inner_api/utils/hdf_sbuf.h` | 序列化/反序列化统一 API |
| SBUF | `SBUF_RAW` | `framework/utils/src/hdf_sbuf_impl_raw.c` | 用户-内核直通 |
| SBUF | `SBUF_IPC` | `adapter/uhdf2/ipc/src/hdf_sbuf_impl_hipc.cpp` | IPC 通道序列化 |
| SBUF | `SBUF_IPC_HW` | 扩展实现 | 硬件 IPC |
| SMQ | `HdiSmq` | `interfaces/inner_api/hdi/base/hdi_smq.h` | 共享内存队列（高性能 IPC） |
| Buffer | `BufferHandle` | `interfaces/inner_api/hdi/base/buffer_handle.h` | 共享内存 buffer 句柄 |
 
## 放置规则
 
- 系统服务/应用调用驱动能力，优先通过 HDI 接口（`IDeviceManager`、`IServiceManager`），不要直接使用 IPC 原始接口。
- 跨进程数据传输，确认 SBUF 类型后再选择实现：
  - 用户态-内核态直通：用 `SBUF_RAW`。
  - Manager/Host/客户端 IPC 通信：用 `SBUF_IPC`。
  - 硬件 IPC：用 `SBUF_IPC_HW`。
- IPC 适配层的代码只做桥接（C → C++ IPC），不承载业务逻辑。业务逻辑应在 HDI 层或驱动服务层。
- 新增 HDI 接口时，应先在 `hdi-gen` 的 IDL 中定义，再通过工具生成 proxy/stub/service/driver 代码，不要手改生成物。
- 新增 SBUF 数据类型支持时，先在 `interfaces/inner_api/utils/hdf_sbuf.h` 中声明 API，再在各 SBUF 实现中添加。确保 `SBUF_RAW` 和 `SBUF_IPC` 都有对应实现。
- `HdiSmq`（Shared Memory Queue）用于零拷贝高性能 IPC 场景，如 camera buffer 传递。新增此类场景优先考虑 SMQ。
- `BufferHandle` 用于跨进程共享内存 buffer（如 display/graphic buffer），配合 `native_buffer.h` 使用。
 
## 常见映射
 
| 场景 | 常见落点 |
|---|---|
| 设备加载/卸载 | `IDeviceManager::LoadDevice/UnloadDevice` |
| 服务获取 | `IServiceManager::GetService` |
| 服务状态监听 | `IServiceStatusListener::OnServiceStatusChange` |
| 用户态-内核态数据传递 | `SBUF_RAW` + ioctl |
| Manager-Host IPC | `SBUF_IPC` + `HdfRemoteService` |
| Camera buffer 传递 | `HdiSmq` + `BufferHandle` |
| Display buffer 共享 | `BufferHandle` + `native_buffer` |
| HDI 新接口定义 | `hdi-gen` IDL → 生成 proxy/stub |
| IPC 服务注册 | `HdfRemoteServiceRegister`（C 侧） |
| IPC 代理获取 | `HdfRemoteServiceGet` + `HdfRemoteAdapter` |
 
## 容易放错的位置
 
- 不要绕过 HDI 直接使用 `HdfRemoteService` 原始 IPC 接口。HDI 层屏蔽了 IPC 细节，提供了更稳定的类型安全接口。
- 不要混淆 `SBUF_RAW` 和 `SBUF_IPC`。前者是用户-内核直通，后者是 IPC 通道序列化。选择错误会导致通信失败。
- 不要手改 `hdi-gen` 生成的 proxy/stub/service/driver 代码。如需修改接口行为，应在 IDL 定义中调整，再重新生成。
- 不要在 IPC 适配层中写入业务逻辑。IPC 层只做桥接，业务逻辑应在 HDI 或驱动服务层。
- 新增跨进程数据传递时不要遗漏 SBUF 实现。`hdf_sbuf.h` 中声明了 API，需在 `SBUF_RAW` 和 `SBUF_IPC` 中分别实现。
- 不要混淆 `HdfRemoteService`（C 侧 IPC）和 `IRemoteObject`（OHOS C++ IPC）。两者通过 `HdfRemoteAdapter` 桥接。
 
## 新增 HDI/IPC/SBUF 接口检查清单
 
- [ ] HDI IDL 定义已编写（如新增接口）
- [ ] `hdi-gen` 已从 IDL 生成 proxy/stub/service/driver 代码
- [ ] HDI C++ 接口已在 `interfaces/inner_api/hdi/` 中声明
- [ ] HDI 实现已在 `adapter/uhdf2/hdi/` 中添加
- [ ] IPC 服务 stub/proxy 已注册（如需跨进程调用）
- [ ] `HdfRemoteService` C 侧接口已声明（如需 C 侧 IPC）
- [ ] `HdfRemoteAdapter` C→C++ 桥接已更新（如新增服务类型）
- [ ] SBUF API 已在 `interfaces/inner_api/utils/hdf_sbuf.h` 中声明
- [ ] SBUF_RAW 实现已在 `framework/utils/src/hdf_sbuf_impl_raw.c` 中添加
- [ ] SBUF_IPC 实现已在 `adapter/uhdf2/ipc/src/hdf_sbuf_impl_hipc.cpp` 中添加
- [ ] 单元测试已覆盖新增接口
 
## 相关文档
 
- [module-map.md](module-map.md)
- [core-architecture.md](core-architecture.md)
- [platform-driver-framework.md](platform-driver-framework.md)
- [hcs-config-and-tools.md](hcs-config-and-tools.md)
- [osal-and-kernel-adaptation.md](osal-and-kernel-adaptation.md)