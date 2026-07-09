# HCS 配置体系与工具链

本文记录 HCS（HDF Configuration Source）配置体系的设计意图和改动规则。
 
## 为什么需要 HCS
 
HDF 驱动框架需要在运行时知道：
- 哪些驱动需要加载（`device_info` 节点）。
- 每个驱动的硬件参数（私有数据节点）。
- 设备的部署拓扑（host → device → 服务）。
- 驱动的策略配置（电源管理、策略选择等）。
 
这些配置信息需要随硬件平台变化而变化，不应硬编码在驱动代码中。HCS 提供了一种声明式的配置描述方式，将硬件参数从代码中解耦到配置文件。
 
## 配置链路
 
```text
.hcs 文本配置
  ↓ hc-gen 编译
.hcb 二进制配置
  ↓ DevHostService 加载
HCS 属性树 (运行时内存结构)
  ↓ device_resource_if.h 解析
驱动代码读取私有数据
```
 
- `.hcs` 文本文件：声明式配置描述，类似 DTS（Device Tree Source）的语法。包含 `root`、`device_info`、各驱动私有数据等节点。
- `hc-gen` 编译器：将 `.hcs` 编译为 `.hcb` 二进制格式。支持生成 C 头文件宏（`macro_gen`）、文本可视化（`text_gen`）、反编译（`decompile`）等。
- `.hcb` 二进制文件：编译产物，运行时通过 `HcbConfigEntry` 加载到内存。
- `HCS 属性树`：运行时内存中的配置树结构，由 `hdf_attribute_manager.h` 定义的解析规则构建。
- `device_resource_if.h`：驱动使用的主要配置读取 API。提供 `DeviceResourceGetI2cBus/GetSpiBus/GetGpioNum` 等硬件参数获取接口。
 
## hc-gen 编译器
 
`hc-gen` 位于 `framework/tools/hc-gen/`，采用经典编译器架构（lexer → parser → ast → codegen）：
 
- **lexer**（`lexer.cpp/h`）：词法分析，将 HCS 文本转为 token 流。
- **parser**（`parser.cpp/h`）：语法分析，构建 AST（抽象语法树）。
- **ast**（`ast.cpp/h`）：AST 数据结构，支持节点引用、模板、继承等 HCS 特性。
- **codegen** 模块：
  - `bytecode_gen.cpp/h`：生成 `.hcb` 二进制字节码。
  - `macro_gen.cpp/h`：生成 C 头文件宏（`#define HCS_xxx`），供驱动编译时引用。
  - `text_gen.cpp/h`：生成文本可视化输出（调试用）。
  - `decompile_gen.cpp/h`：从 `.hcb` 反编译为 `.hcs`（逆向工程）。
  - `startup_cfg_gen.cpp/h`：生成启动配置。
 
## device_resource_if API
 
这是驱动开发者最常使用的配置读取接口，位于 `framework/utils/hcs_parser/device_resource_if.c`（实现）和 `interfaces/inner_api/utils/device_resource_if.h`（稳定 API 头文件）。
 
核心 API 分类：
 
| 类别 | 主要接口 | 说明 |
|---|---|---|
| 基础获取 | `DeviceResourceGetNodeChild/GetString/GetUint8/...` | 通用属性读取 |
| I2C 配置 | `DeviceResourceGetI2cBus/GetI2cRegAddr/GetI2cSpeed/GetI2cId` | I2C 总线参数 |
| SPI 配置 | `DeviceResourceGetSpiBus/GetSpiMode/GetSpiSpeed/GetSpiCsNum` | SPI 总线参数 |
| GPIO 配置 | `DeviceResourceGetGpioNum/GetGpioDir/GetGpioMode` | GPIO 参数 |
| 平台通用 | `DeviceResourceGetUint32/GetString/GetElemNum` | 基础类型读取 |
| 寄存器配置 | `DeviceResourceGetUint32Array` | 寄存器批量配置 |
| DMA 配置 | `DeviceResourceGetDmaChannel` | DMA 通道 |
 
## HCS 语法特性
 
- **模板与引用**：支持 `template` 定义可复用配置模板，`reference` 引用已有节点。
- **继承与覆盖**：支持 `inherit` 继承基础配置，`overwrite` 覆盖特定属性。
- **数组与结构体**：支持 `array` 定义数组属性，`struct` 定义嵌套结构体。
- **删除节点**：支持 `delete` 删除配置节点（用于差异化覆盖）。
 
## 改动规则
 
- **新增配置节点时**：先在 `.hcs` 中声明，再用 `hc-gen` 编译确认语法正确。如果 `hc-gen` 不支持该语法，需要先扩展 `hc-gen`（lexer/parser/ast/codegen），再添加配置。
- **修改配置值时**：直接修改 `.hcs` 文本，重新编译为 `.hcb`。不要手改 `.hcb` 二进制文件。
- **新增 device_resource_if 接口时**：先在 `interfaces/inner_api/utils/device_resource_if.h` 中声明，再在 `framework/utils/hcs_parser/device_resource_if.c` 中实现。确保新接口与已有 API 风格一致（`DeviceResourceGetXxx` 命名）。
- **新增驱动私有数据类型时**：如果 HCS 需要新的结构体或数组类型，先确认 `hc-gen` AST 是否支持该类型定义；如不支持，需先扩展 AST 和 codegen。
- **运行时加载 .hcb 配置时**：通过 `HcbConfigEntry` 加载（在 `adapter/uhdf2/shared/` 中实现），确保 `.hcb` 文件路径正确注册到 DevHostService 的配置入口。
- **新增 hc-gen 输出格式时**：如需新的编译产物（如 JSON 可视化），在 `hc-gen` 的 codegen 模块中添加对应的 generator。
 
## 容易放错的位置
 
- 不要手改 `.hcb` 二进制文件。`.hcb` 是 `hc-gen` 的编译产物，修改 `.hcs` 后重新编译即可。
- 不要手写 AST 解析逻辑。如果需要新的 HCS 语法特性，应在 `hc-gen` 的 parser/ast 中扩展，不要在驱动代码中直接解析 `.hcs` 文本。
- 不要绕过 `device_resource_if` 直接读取内存中的 HCS 属性树。驱动应统一使用 `device_resource_if.h` 提供的标准 API，这样当配置来源变化时（如从 `.hcb` 切换到运行时动态生成），驱动代码无需修改。
- 新增配置节点后不要遗漏编译步骤。`.hcs` 修改后必须经过 `hc-gen` 编译为 `.hcb`，否则运行时不会加载新配置。
- 不要在 HCS 中使用 `hc-gen` 不支持的语法。应先检查 `hc-gen` 版本和能力。
 
## 新增配置相关检查清单
 
- [ ] `.hcs` 文本文件已定义新配置节点
- [ ] `hc-gen` 已确认支持该语法（必要时先扩展 hc-gen）
- [ ] `.hcb` 二进制文件已重新编译
- [ ] `device_resource_if.h` 已声明新接口（如新增硬件参数类型）
- [ ] `device_resource_if.c` 已实现新接口
- [ ] `HcbConfigEntry` 加载路径已包含新 `.hcb` 文件
- [ ] 驱动代码已通过 `device_resource_if` API 读取新配置
- [ ] 单元测试已覆盖新配置解析逻辑
 
## 相关文档
 
- [module-map.md](module-map.md)
- [core-architecture.md](core-architecture.md)
- [platform-driver-framework.md](platform-driver-framework.md)
- [osal-and-kernel-adaptation.md](osal-and-kernel-adaptation.md)