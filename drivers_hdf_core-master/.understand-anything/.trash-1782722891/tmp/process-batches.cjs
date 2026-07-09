const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = 'D:/driver/drivers_hdf_core-master';
const TMP = `${PROJECT_ROOT}/.understand-anything/tmp`;
const OUT = `${PROJECT_ROOT}/.understand-anything/intermediate`;

function loadJSON(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function writeJSON(p, obj) { fs.writeFileSync(p, JSON.stringify(obj, null, 2)); }

// ---- NODE TYPE HELPERS ----

function getNodeType(results) {
  const cat = results.fileCategory;
  const p = results.path;
  if (cat === 'config') return 'config';
  if (cat === 'docs') return 'document';
  if (cat === 'infra') {
    if (/Dockerfile|docker-compose|\.ya?ml$|k8s|deployment/i.test(p)) return 'service';
    if (/\.github\/workflows|\.gitlab-ci|Jenkinsfile|\.circleci/i.test(p)) return 'pipeline';
    return 'resource';
  }
  if (cat === 'data') {
    if (/\.sql$/i.test(p)) return 'table';
    if (/\.graphql$|\.proto$|\.prisma$/i.test(p)) return 'schema';
    if (/openapi|swagger/i.test(p)) return 'schema';
    return 'schema';
  }
  return 'file';
}

function getNodeId(results) {
  const nType = getNodeType(results);
  return `${nType}:${results.path}`;
}

// ---- SUMMARIES (CHINESE) ----

function fileSummary(r) {
  const p = r.path; const bn = path.basename(p); const lang = r.language; const cat = r.fileCategory;
  const classes = r.classes || []; const funcs = r.functions || [];

  if (cat === 'docs') {
    if (bn.includes('README')) return bn.includes('_zh') ? 'HDF适配层中文概述文档，介绍uhdf2模块的架构、编译方法和核心组件。' : 'HDF适配层概述文档，介绍uhdf2模块的架构、编译方法和核心组件。';
    return '技术文档。';
  }

  if (cat === 'config') {
    if (p.includes('hdf_peripheral.cfg')) return 'HDF外设配置文件，定义设备节点属性、驱动绑定关系和硬件资源分配。';
    if (p.includes('hdf_devmgr.cfg')) return 'HDF设备管理器配置文件，指定驱动加载顺序、服务启动参数和IPC通道配置。';
    if (p.includes('hdf_pnp.cfg')) return 'HDF设备即插即用配置文件，定义设备热插拔策略和匹配规则。';
    if (p.includes('ohos_test.xml')) return 'OpenHarmony测试资源配置XML文件，指定测试套件的执行参数、依赖模块和环境配置。';
    return '配置文件。';
  }

  if (lang === 'gn' || lang === 'gni') {
    if (bn === 'BUILD.gn') {
      const dirName = path.basename(path.dirname(p));
      if (p.includes('/test/')) return `${dirName}目录下的GN构建文件，定义HDF测试模块的编译目标、测试依赖和链接库。`;
      return `${dirName}目录下的GN构建文件，定义HDF模块的编译目标、源码文件和链接依赖。`;
    }
    if (bn === 'uhdf.gni') return 'uhdf2模块的GN全局配置文件，定义项目级编译变量、宏定义和工具链参数。';
    return 'GN构建文件。';
  }

  // === CODE FILE SUMMARIES ===

  // Test files
  if (p.includes('/test/') && /_test|test_/.test(bn)) {
    const parts = p.split('/');
    const mod = parts.length >= 3 ? parts[parts.length - 2] : '模块';
    const cls = classes.find(c => /test/i.test(c.name));
    if (bn.includes('buffer_handle_test')) return 'BufferHandle功能的单元测试，验证原生缓冲区句柄的创建、销毁和属性读取正确性。';
    if (bn.includes('native_buffer_test')) return 'NativeBuffer序列化/反序列化的单元测试，验证跨进程传输中BufferHandle数据的完整性和异常处理。';
    if (bn.includes('object_collector_test')) return '对象收集器功能的单元测试，验证接口对象的注册、创建、复用和移除机制。';
    if (bn.includes('stub_collector_test')) return '桩收集器功能的单元测试，验证IPC桩对象的注册、查找和析构流程。';
    if (bn.includes('smq_test')) return '共享消息队列（SMQ）的单元测试，验证跨进程共享内存的映射、读写和同步功能。';
    if (bn.includes('service_manager_hdi_c_test')) return 'HDI服务管理器C接口的单元测试，验证C语言接口的服务注册、状态监听和设备操作功能。';
    if (bn.includes('service_manager_hdi_test')) return 'HDI服务管理器C++接口的单元测试，验证服务生命周期管理、状态监听和环境配置。';
    if (bn.includes('devhost_test')) return 'DevHost设备宿主的单元测试，验证设备宿主服务的启动、设备加载和IPC通信。';
    if (bn.includes('devmgr_test')) return '设备管理器的单元测试，验证设备注册、驱动加载、设备查询和卸载功能。';
    if (bn.includes('osal_slist_test')) return 'OSAL单向链表的单元测试，验证链表节点的创建、插入、删除和遍历操作。';
    if (bn.includes('dev_attribute_serialize_test')) return '设备属性序列化的单元测试，验证设备属性结构的序列化/反序列化正确性和边界条件。';
    if (bn.includes('ui2c_test')) return 'I2C总线接口的单元测试，验证I2C设备通信的基本读写操作。';
    if (cls) return `${mod}模块的单元测试（${cls.name}），验证HDF接口正确性和稳定性。`;
    return `${mod}模块的单元测试，验证HDF接口的行为正确性和边界条件处理。`;
  }

  // Source files
  if (p.includes('/src/')) {
    if (bn.includes('idevmgr_client')) return '设备管理器客户端代理实现，通过IPC调用设备管理服务，支持设备加载（LoadDevice）、卸载（UnloadDevice）、设备列表查询和宿主进程列表查询。';
    if (bn.includes('iservmgr_client')) return '服务管理器客户端代理实现，封装HDI服务管理IPC接口，支持服务获取、服务列表查询和服务状态监听注册/注销。';
    if (bn.includes('servmgr_client.c')) return '服务管理器C语言客户端实现，提供C接口的HDI服务管理功能，包括服务状态监听器的注册/注销和资源生命周期管理。';
    if (bn.includes('servstat_listener_stub')) return '服务状态监听器桩实现（C++），处理IPC请求的接收和分发，将远程调用转换为本地服务状态回调。';
    if (bn.includes('servstat_listener.c')) return '服务状态监听器桩实现（C语言），提供远程请求分发和服务状态序列化/反序列化功能。';
    if (bn.includes('native_buffer')) return 'NativeBuffer跨进程共享内存缓冲区实现，支持BufferHandle的Parcel序列化和反序列化，实现跨进程原生窗口数据传输。';
    if (bn.includes('object_collector')) return '对象收集器实现，通过接口名管理对象构造函数的注册与对象池，支持线程安全的对象延迟创建和复用。';
    if (bn.includes('stub_collector')) return '桩收集器实现，管理IPC桩对象的构造器注册、桩实例创建和销毁，支持按接口描述符查找和移除。';
    if (bn.includes('hdf_remote_adapter')) return 'HDF远程服务适配器实现，封装底层IPC调用细节，提供统一的服务代理接口，支持死亡通知和服务状态管理。';
    if (bn.includes('hdf_sbuf_impl_hipc')) return 'HDF序列化缓冲区HiParcel实现，基于HiParcel提供数据读写能力，支持基本类型、字符串、文件描述符和远程对象的编组/解组。';
    if (bn.includes('hdf_remote_service.c')) return 'HDF远程服务基础实现（C语言），提供远程服务对象的创建、引用计数管理和回收接口。';
    if (bn.includes('hdf_dump')) return 'HDF调试信息导出实现，格式化输出驱动框架内部状态，支持设备树、服务列表和宿主进程等诊断信息。';
    if (bn.includes('devhost_dump.c')) return '设备宿主调试信息导出实现，格式化输出DevHost的内部运行状态、设备列表和线程信息。';
    if (bn.includes('devhost_service_full')) return '设备宿主服务完整实现，管理DevHost下的服务注册、生命周期、IPC通道和设备线程调度。';
    if (bn.includes('devhost_service_stub')) return '设备宿主服务桩实现，处理针对DevHost的远程请求分发和参数校验。';
    if (bn.includes('device_service_stub')) return '设备服务桩实现，处理设备级IPC请求的分发，将远程调用路由到具体设备操作。';
    if (bn.includes('device_token_stub')) return '设备令牌桩实现，提供设备身份标识的创建和远程访问验证功能。';
    if (bn.includes('devmgr_service_proxy')) return '设备管理服务代理实现，封装远程设备管理调用的IPC细节，提供设备生命周期管理的客户端接口。';
    if (bn.includes('devsvc_manager_proxy')) return '设备服务管理器代理实现，封装远程服务管理调用的IPC通道，支持服务注册、查询和状态变更。';
    if (bn.includes('driver_loader_full')) return '驱动加载器完整实现，负责动态加载驱动共享库（.so），解析驱动入口函数并管理驱动生命周期。';
    if (bn.includes('hdf_device_thread')) return '设备专用线程管理实现，提供异步任务分发、线程同步和任务队列调度功能。';
    if (bn.includes('devhost_object_config')) return '设备宿主对象配置实现，解析HCS配置文件中的DevHost级别参数。';
    if (bn.includes('hdf_devsvc_manager_clnt')) return '设备服务管理器客户端薄封装，提供简化的服务管理调用接口。';
    if (bn.includes('hdf_pm_reg')) return '电源管理注册接口实现，注册HDF驱动的电源管理回调函数。';
    if (bn.includes('device_manager.c')) return '设备管理器入口文件，初始化并启动设备管理服务的主流程。';
    if (bn.includes('devhost_service_proxy')) return '设备宿主服务代理实现，从管理器侧调用DevHost服务的IPC客户端。';
    if (bn.includes('device_token_proxy')) return '设备令牌代理实现，从管理器侧访问设备身份令牌的IPC客户端。';
    if (bn.includes('devmgr_dump.c')) return '设备管理器调试信息导出实现，格式化输出设备管理器的运行状态、设备树、驱动信息和服务注册表。';
    if (bn.includes('devmgr_object_config')) return '设备管理器对象配置实现，解析设备管理器级别的HCS配置参数。';
    if (bn.includes('devmgr_query_device')) return '设备查询接口实现，提供设备信息检索、设备类型匹配和设备状态查询的标准化API。';
    if (bn.includes('devmgr_service_full')) return '设备管理服务完整实现，包含设备生命周期管理的核心业务逻辑，处理驱动加载、设备注册和事件分发。';
    if (bn.includes('devmgr_service_stub')) return '设备管理服务桩实现，处理设备管理IPC请求的接收、参数校验和业务分发。';
    if (bn.includes('devmgr_uevent')) return '设备管理uevent事件处理实现，监听内核uevent事件（如设备插拔），触发HDF设备即插即用流程。';
    if (bn.includes('devsvc_manager_stub')) return '设备服务管理器桩实现，管理服务注册表，处理服务注册、查询、状态变更通知和IPC请求分发。';
    if (bn.includes('driver_installer_full')) return '驱动安装器完整实现，处理驱动包的安装、卸载流程和版本兼容性检查。';
    if (bn.includes('servstat_listener_holder')) return '服务状态监听器持有者实现，维护监听器注册表，管理监听器的注册、注销和批量回调分发。';
    if (bn.includes('osal_sysevent')) return 'OSAL系统事件适配实现，将HDF系统事件（如错误、警告）适配上报到OpenHarmony系统事件框架。';
    if (bn.includes('hdf_security.c')) return 'HDF安全模块实现，提供驱动访问权限检查、安全标签验证和设备访问控制策略执行。';
    if (bn.includes('dev_attribute_serialize')) return '设备属性序列化实现，将HdfDeviceAttribute结构体序列化为二进制格式用于跨进程传输。';
    if (bn.includes('hcb_config_entry')) return 'HCB配置项管理实现，管理HDF配置文件树的加载、解析和键值路径访问。';
    if (bn.includes('hdf_syscall_adapter')) return 'HDF系统调用适配器实现，将标准驱动操作（open/ioctl/read/write）映射为HDF内核调用。';
    if (bn.includes('hdf_devmgr_adapter')) return '设备管理器系统调用适配器，将设备管理操作适配为系统调用接口。';
    if (bn.includes('hdf_vnode_adapter')) return 'HDF虚拟文件节点适配器实现，将HDF设备节点映射为VFS节点，支持文件系统的open/close/ioctl操作。';
    if (bn.includes('hdf_attribute_macro')) return 'HDF属性宏定义实现，提供设备属性访问的便捷宏封装和类型安全转换。';
    if (bn.includes('hdf_attribute.c')) return 'HDF属性配置核心实现，解析HCS配置文件并构建设备属性树，提供类型化的属性查询和遍历接口。';
    if (bn.includes('buildin_config_entry')) return '内置配置项管理，提供编译期内置的HDF配置项读写。';
    if (bn.includes('devlite_object_config')) return '轻量级设备对象配置实现，适用于资源受限场景的精简配置管理。';
    if (bn.includes('devmgr_service_start')) return '设备管理服务启动实现，负责初始化设备管理器核心服务并启动IPC监听。';
    if (bn.includes('hdf_device_node_ext')) return 'HDF设备节点扩展实现，提供设备节点属性动态扩展和运行态配置修改。';
    if (bn.includes('hdf_xcollie.cpp')) return 'XCollie看门狗集成实现，通过HDF接口注册/注销定时器检测回调，防止驱动死锁导致的系统挂起。';
    if (bn.includes('shared_mem.cpp')) return '共享内存工具实现，封装跨进程共享内存的创建、映射和访问控制。';
    return `源码实现文件。`;
  }

  // Include/header files
  if (p.includes('/include/')) {
    if (bn.includes('idevmgr_client')) return '设备管理器客户端代理接口定义，声明IDeviceManager接口的代理类和核心方法签名。';
    if (bn.includes('iservmgr_client')) return '服务管理器客户端代理接口定义，声明IServiceManager接口的代理类和服务管理方法签名。';
    if (bn.includes('devhost_dump')) return '设备宿主调试接口定义，声明DevHost调试信息导出的函数原型和数据结构。';
    if (bn.includes('devhost_service_full')) return '设备宿主服务完整接口定义，声明DevHost扩展服务接口，包含线程管理和设备调度回调。';
    if (bn.includes('devhost_service_stub')) return '设备宿主服务桩接口定义，声明DevHost端IPC请求处理的桩类结构。';
    if (bn.includes('device_service_stub')) return '设备服务桩接口定义，声明设备级IPC服务桩类和请求处理方法。';
    if (bn.includes('device_token_stub')) return '设备令牌桩接口定义，声明设备身份标识的桩类和验证接口。';
    if (bn.includes('devmgr_service_proxy')) return '设备管理服务代理接口定义，声明IDeviceManager接口的代理结构和RPC方法。';
    if (bn.includes('devsvc_manager_proxy')) return '设备服务管理器代理接口定义，声明IDeviceServiceManager接口的代理结构和远程调用方法。';
    if (bn.includes('driver_loader_full')) return '驱动加载器扩展接口定义，声明完整驱动加载器的函数原型，包含驱动查找和版本匹配。';
    if (bn.includes('hdf_device_full')) return 'HDF设备完整接口定义，扩展基础设备结构体，添加设备状态、电源管理和高级属性字段。';
    if (bn.includes('hdf_device_thread')) return 'HDF设备线程接口定义，声明设备异步任务创建、分发和同步的函数原型和数据结构。';
    if (bn.includes('hdf_remote_adapter')) return 'HDF远程适配器接口定义，声明远程服务调用的统一适配器接口和回调类型。';
    if (bn.includes('hdf_remote_adapter_if')) return 'HDF远程适配器底层接口定义，声明底层IPC传输的抽象接口和操作函数表。';
    if (bn.includes('iproxy_broker')) return '代理经纪人接口定义，声明IPC代理对象的死亡通知回调和生命周期管理接口。';
    if (bn.includes('hdf_dump')) return 'HDF调试信息接口定义，声明驱动框架内部状态导出的格式化接口函数。';
    if (bn.includes('devhost_service_proxy')) return '设备宿主服务代理接口定义，声明从管理器侧调用DevHost服务的代理结构和方法。';
    if (bn.includes('device_token_proxy')) return '设备令牌代理接口定义，声明设备令牌的远程访问代理结构。';
    if (bn.includes('devmgr_dump')) return '设备管理器调试接口定义，声明设备管理器诊断信息输出的函数原型。';
    if (bn.includes('devmgr_query_device')) return '设备查询接口定义，声明设备信息检索和状态查询的API函数原型。';
    if (bn.includes('devmgr_service_full')) return '设备管理服务完整接口定义，声明扩展的设备管理器接口，包含驱动生命周期回调。';
    if (bn.includes('devmgr_service_stub')) return '设备管理服务桩接口定义，声明设备管理器IPC服务端桩类和请求码定义。';
    if (bn.includes('devmgr_uevent')) return '设备管理uevent接口定义，声明内核事件监听和设备即插即用处理函数原型。';
    if (bn.includes('devmgr_virtual_service')) return '虚拟设备管理服务接口定义，声明虚拟设备的创建、删除和管理接口。';
    if (bn.includes('devsvc_manager_stub')) return '设备服务管理器桩接口定义，声明服务管理器IPC服务端桩类和服务注册表操作。';
    if (bn.includes('driver_installer_full')) return '驱动安装器接口定义，声明驱动包安装、卸载和版本管理的函数原型。';
    if (bn.includes('dev_attribute_serialize')) return '设备属性序列化接口定义，声明HdfDeviceAttribute结构的序列化/反序列化函数。';
    if (bn.includes('hdf_security')) return 'HDF安全模块接口定义，声明驱动访问权限检查和安全策略管理的函数原型。';
    if (bn.includes('hdf_xcollie')) return 'XCollie看门狗接口定义，声明HDF集成看门狗定时器的注册和注销函数。';
    if (bn.includes('hdf_syscall_adapter')) return 'HDF系统调用适配器接口定义，声明内核态驱动操作到系统调用的映射关系表。';
    if (bn.includes('hdf_vnode_adapter')) return 'HDF虚拟文件节点适配器接口定义，声明VFS映射结构和文件操作回调表。';
    if (bn.includes('hdf_device_section')) return 'HDF设备段接口定义，声明设备在HCS配置文件中section节点的解析和管理接口。';
    if (bn.includes('devmgr_service_start')) return '设备管理服务启动接口定义，声明服务初始化入口函数和启动参数结构。';
    if (bn.includes('hdf_device_node_ext')) return 'HDF设备节点扩展接口定义，声明设备节点属性扩展和访问API。';
    if (bn.includes('hdf_device_token')) return 'HDF设备令牌接口定义，声明设备身份令牌的创建、验证和销毁API。';
    if (bn.includes('hdf_driver_loader')) return 'HDF驱动加载器接口定义，声明驱动模块的动态加载、符号查找和卸载API。';
    if (bn.includes('hdf_observer_record')) return 'HDF观察者记录接口定义，声明观察者模式的数据结构和事件通知注册API。';
    if (bn.includes('devmgr_service_clnt')) return '设备管理服务客户端接口定义，声明设备管理服务的客户端调用封装。';
    if (bn.includes('devsvc_manager_clnt')) return '设备服务管理器客户端接口定义，声明服务查询和状态通知的客户端API。';
    if (bn.includes('devhost_service')) return '设备宿主服务接口定义，声明DevHost基础服务接口和核心操作函数。';
    return '头文件，声明HDF模块的公共接口、数据结构和函数原型。';
  }

  // Sample driver files
  if (p.includes('sample_driver') || p.includes('sample1_driver')) {
    if (bn.endsWith('.c') && !bn.includes('_test')) return 'HDF测试用的样例驱动实现，模拟真实驱动的设备注册、服务启动和IPC消息处理流程。';
    if (bn.endsWith('.h')) return 'HDF测试用的样例驱动头文件，声明样例驱动的接口和数据结构。';
  }

  // hdf_devmgr.para.dac and similar
  if (bn === 'hdf_devmgr.para.dac') return '设备管理器进程参数配置文件，定义守护进程的运行参数和资源限制。';
  if (bn === 'hdf_devmgr.rc') return '设备管理器服务启动脚本，定义服务的启动命令、依赖关系和重启策略。';

  // WAV files
  if (p.endsWith('.wav')) return '音频测试资源文件（WAV格式），用于音频驱动功能测试的参考音频样本。';

  return 'HDF驱动框架源码文件。';
}

function fileTags(r) {
  const p = r.path; const bn = path.basename(p); const lang = r.language; const cat = r.fileCategory;
  const tags = [];
  const funcs = r.functions || []; const classes = r.classes || []; const exports = r.exports || [];
  const m = r.metrics || {};

  if (cat === 'docs') {
    tags.push('documentation');
    if (bn.includes('README')) tags.push('project-overview', 'entry-point');
    if (bn.includes('_zh')) tags.push('chinese');
    return tags.slice(0, 5);
  }

  if (cat === 'config') {
    tags.push('configuration');
    if (/\.xml$/i.test(p)) tags.push('xml', 'test-resource');
    if (/\.cfg$/i.test(p)) tags.push('device-config', 'hcs');
    if (/\.dac$/i.test(p)) tags.push('process-config');
    if (/\.rc$/i.test(p)) tags.push('service-init');
    return tags.slice(0, 5);
  }

  if (lang === 'gn' || lang === 'gni') {
    tags.push('build-system', 'gn');
    if (bn === 'BUILD.gn') tags.push('build-config');
    if (bn === 'uhdf.gni') tags.push('global-config', 'toolchain');
    if (p.includes('/test/')) tags.push('test-build');
    return tags.slice(0, 5);
  }

  if (lang === 'markdown') {
    tags.push('documentation');
    if (bn.includes('README')) tags.push('overview', 'entry-point');
    return tags.slice(0, 5);
  }

  // Code files
  if (p.includes('/test/') && /_test|test_/.test(bn)) {
    tags.push('test', 'unit-test');
    if (lang === 'cpp') tags.push('c++');
    else if (lang === 'c') tags.push('c');
    if ((m.functionCount || 0) > 5 || (m.classCount || 0) > 1) tags.push('comprehensive-test');
    return tags.slice(0, 5);
  }

  if (p.includes('/src/')) {
    if (/client|_proxy/.test(bn)) { tags.push('client', 'ipc', 'proxy-pattern'); }
    else if (/_stub/.test(bn)) { tags.push('server-stub', 'ipc', 'request-dispatch'); }
    else if (/_full/.test(bn)) { tags.push('service-implementation', 'business-logic'); }
    else if (/dump/.test(bn)) { tags.push('debug', 'diagnostics'); }
    else if (/collector/.test(bn)) { tags.push('object-pool', 'registry', 'singleton'); }
    else if (/native_buffer/.test(bn)) { tags.push('shared-memory', 'serialization', 'buffer'); }
    else if (/hdf_remote_adapter/.test(bn)) { tags.push('remote-service', 'ipc-adapter'); }
    else if (/hdf_sbuf/.test(bn)) { tags.push('serialization', 'hiparcel'); }
    else if (/hdf_attribute/.test(bn)) { tags.push('hcs-parsing', 'configuration'); }
    else if (/hdf_security/.test(bn)) { tags.push('security', 'access-control'); }
    else if (/uevent/.test(bn)) { tags.push('event-driven', 'hotplug', 'uevent'); }
    else if (/driver_loader/.test(bn)) { tags.push('driver-loading', 'dynamic-linking'); }
    else if (/driver_installer/.test(bn)) { tags.push('driver-installation', 'package-management'); }
    else if (/hdf_syscall/.test(bn)) { tags.push('syscall', 'kernel-adapter'); }
    else if (/hdf_vnode/.test(bn)) { tags.push('vfs', 'file-system-adapter'); }
    else if (/hdf_device_thread/.test(bn)) { tags.push('threading', 'async-task'); }
    else if (/xcollie/.test(bn)) { tags.push('watchdog', 'crash-prevention'); }
    else if (/devmgr_service/.test(bn)) { tags.push('device-management', 'service'); }
    else if (/devsvc_manager/.test(bn)) { tags.push('service-management', 'registry'); }
    else if (/servstat_listener/.test(bn)) { tags.push('event-listener', 'callback'); }
    else if (/osal_sys/.test(bn)) { tags.push('os-adaptation', 'event-reporting'); }
    else if (/serialize/.test(bn)) { tags.push('serialization', 'data-transfer'); }
    else if (/object_config/.test(bn)) { tags.push('config-parsing', 'hcs'); }
    else if (/sample/.test(bn)) { tags.push('sample', 'mock-driver'); }
    else { tags.push('source-implementation'); }
    if (lang === 'cpp') tags.push('c++');
    else if (lang === 'c') tags.push('c');
    return tags.slice(0, 5);
  }

  if (p.includes('/include/')) {
    tags.push('header', 'interface', 'api-declaration');
    if (/_stub/.test(bn)) tags.push('server-stub');
    if (/_full/.test(bn)) tags.push('extended-interface');
    if (/_proxy/.test(bn)) tags.push('proxy');
    if (/hdf_remote_adapter/.test(bn)) tags.push('remote-adapter');
    if (/hdf_device/.test(bn)) tags.push('device-model');
    if (/driver_loader/.test(bn)) tags.push('driver-loading');
    if (/security/.test(bn)) tags.push('security');
    if (/uevent/.test(bn)) tags.push('event-driven');
    if (lang === 'c') tags.push('c');
    return tags.slice(0, 5);
  }

  if (p.endsWith('.wav')) {
    tags.push('test-resource', 'audio', 'binary-data');
    return tags;
  }

  if (p.endsWith('.dac') || p.endsWith('.rc')) {
    tags.push('service-config', 'init-script');
    return tags.slice(0, 5);
  }

  tags.push('hdf', 'driver-framework');
  if (lang === 'c') tags.push('c');
  else if (lang === 'cpp') tags.push('c++');
  return tags.slice(0, 5);
}

function fileComplexity(r) {
  const ne = r.nonEmptyLines || r.totalLines || 0;
  const m = r.metrics || {};
  const fc = m.functionCount || 0;
  const cc = m.classCount || 0;
  if (ne > 350 || fc > 15 || cc > 3) return 'complex';
  if (ne > 80 || fc > 5 || cc > 1) return 'moderate';
  return 'simple';
}

function fSummary(r, f, clsName) {
  const n = f.name;
  const map = {
    'SetUpTestCase': '测试套件初始化函数，创建测试所需的全局对象和环境。',
    'TearDownTestCase': '测试套件清理函数，释放全局测试资源。',
    'SetUp': '单个测试用例的初始化函数，重置测试环境至干净状态。',
    'TearDown': '单个测试用例的清理函数，释放临时资源。',
    'LoadDevice': '向设备管理服务发送IPC请求加载指定服务名的设备驱动。',
    'UnloadDevice': '向设备管理服务发送IPC请求卸载指定服务名的设备驱动。',
    'ListAllDevice': '查询并返回系统所有已注册设备的详细信息列表。',
    'ListAllHost': '查询并返回所有设备宿主进程的PID列表。',
    'GetService': '根据服务名称获取远程HDI服务代理对象，建立IPC连接。',
    'ListAllService': '查询系统所有已注册HDI服务的信息列表。',
    'RegisterServiceStatusListener': '向服务管理器注册服务状态变更监听器，接收指定设备类别的服务上线/下线通知。',
    'UnregisterServiceStatusListener': '向服务管理器注销已注册的服务状态变更监听器。',
    'ListServiceByInterfaceDesc': '根据接口描述符查询匹配的HDI服务名称列表。',
    'ConstructorRegister': '注册接口对象的构造函数，将接口名与工厂方法关联，支持延迟创建。',
    'ConstructorUnRegister': '注销接口对象的构造函数，从注册表中移除指定接口的工厂方法。',
    'NewObjectLocked': '在锁保护下创建新接口对象实例，确保线程安全的单对象创建。',
    'NewObject': '加锁后委托NewObjectLocked创建接口对象。',
    'GetOrNewObject': '获取已有对象或创建新对象，采用自旋等待策略实现对象复用。',
    'RemoveObject': '从对象池中查找并销毁指定的接口对象。',
    'StubConstructorRegister': '注册桩对象的构造函数，关联接口描述符与桩工厂方法。',
    'StubConstructorUnregister': '注销桩对象的构造函数。',
    'StubCollectorRemoveObject': '从桩收集器查找并移除指定接口的桩实例，调用析构回收资源。',
    'OnRemoteRequest': 'IPC远程请求分发函数，根据请求码路由到对应处理函数。',
    'ServStatListenerStubOnReceive': '处理服务状态监听器的IPC请求，解析数据并调用OnReceive业务回调。',
    'HDIServMgrRegisterServiceStatusListener': 'C接口：注册HDI服务状态监听器，封装数据打包和IPC调用。',
    'HDIServMgrUnregisterServiceStatusListener': 'C接口：注销HDI服务状态监听器。',
    'HDIServiceManagerConstruct': '构造HDI服务管理器客户端实例，初始化远程服务引用。',
    'HDIServiceManagerRelease': '释放HDI服务管理器客户端实例，回收IPC资源和内存。',
    'HdiServiceSetRelease': '释放HDI服务集合的内存资源。',
    'Marshalling': '将NativeBuffer的BufferHandle数据序列化写入Parcel。',
    'Unmarshalling': '从Parcel中反序列化重建NativeBuffer数据。',
    'SetBufferHandle': '设置BufferHandle，可选成为所有者并指定自定义析构函数。',
    'DestroyBuffer': '销毁缓冲区，调用析构回调并释放BufferHandle内存。',
    'Dump': '格式化输出调试信息。',
    'ExtractFromParcel': '从Parcel提取并重建完整BufferHandle结构。',
    'WriteReserveData': '将BufferHandle的保留数据段（fd和int字段）写入Parcel。',
    'ReadReserveData': '从Parcel读取BufferHandle的保留数据段。',
    'BufferHandleDump': '格式化输出BufferHandle的详细属性。',
    'MapMemZone': '映射指定类型的内存分区，支持不同zoneType的内存管理。',
    'TestServiceListenerStop': '验证服务状态监听器的启动、状态变更通知和优雅停止流程。',
    'TestSampleService': '验证样例服务的注册、IPC请求转发和状态上报的端到端流程。',
    'TestRemove': '验证对象收集器的对象移除和资源回收功能。',
    'ServiceManagerHdiCall': '封装HDI服务管理器IPC调用，通过Dispatch发送请求并获取应答。',
    'HdiServiceSetUnMarshalling': '反序列化HDI服务集合数据，提取服务名和设备类别。',
    'ServiceStatusListenerMarshalling': '将服务状态监听器序列化为IPC传输格式。',
    'HdiServiceStatusListenerFree': '释放服务状态监听器的内存和远程引用。',
    'ServstatListenerStubRemoteDispatch': 'C语言服务状态桩的远程请求分发，校验token并回调业务函数。',
    'HdfDevMgrDbgFillDeviceInfo': '解析IPC应答填充HdfDeviceInfo结构体。',
    'HdfDevMgrDbgFillPidList': '解析IPC应答填充宿主进程PID列表。',
    'HdfDevMgrDbgFillServiceInfo': '解析IPC应答填充服务信息结构体。',
    'Get': '获取管理器的单例实例，建立与系统服务管理器的连接。',
    'OnReceive': '接收服务状态变更通知并调用注册的业务回调函数。',
    'Split': '字符串分割工具函数，按分隔符拆分字符串并返回子串列表。',
    'QueryPidOfHostName': '根据宿主名称查询对应的进程PID。',
    'DevHostServiceStart': '启动设备宿主服务的主入口函数。',
    'HDF_LOGE': 'HDF错误级别日志宏。',
    'HDF_LOGI': 'HDF信息级别日志宏。',
    'HDF_LOGD': 'HDF调试级别日志宏。'
  };
  if (map[n]) return map[n];
  if (n.startsWith('Test')) return `测试函数，验证${n.replace('Test', '')}相关功能的正确性。`;
  if (n.startsWith('Hdf')) return `HDF框架函数。`;
  if (n.startsWith('HDI') || n.startsWith('Hdi')) return `HDI接口封装函数。`;
  return clsName ? `${clsName}的成员函数。` : '功能函数。';
}

function fTags(r, f, clsName) {
  const n = f.name; const tags = [];
  if (/^SetUp|^TearDown/.test(n)) { tags.push('test-lifecycle'); }
  else if (/^Test/.test(n)) { tags.push('test-case', 'verification'); }
  else if (/Load|Unload/.test(n)) { tags.push('device-lifecycle', 'ipc'); }
  else if (/^List/.test(n)) { tags.push('query', 'list'); }
  else if (/^Get|^New/.test(n)) { tags.push('factory', 'object-creation'); }
  else if (/Register/.test(n)) { tags.push('registration', 'callback'); }
  else if (/Unregister/.test(n)) { tags.push('deregistration'); }
  else if (/Remove|Destroy|Free|Release/.test(n)) { tags.push('cleanup', 'resource-management'); }
  else if (/Marshalling|Serial/.test(n)) { tags.push('serialization'); }
  else if (/Unmarshalling|Deserial/.test(n)) { tags.push('deserialization'); }
  else if (/Dump|Dbg|Dump/.test(n)) { tags.push('debug', 'diagnostics'); }
  else if (/Dispatch|OnReceive/.test(n)) { tags.push('ipc', 'request-dispatch'); }
  else if (/Fill/.test(n)) { tags.push('data-parsing'); }
  else if (/Construct|Create/.test(n)) { tags.push('construction', 'initialization'); }
  else if (/Map/.test(n)) { tags.push('memory-mapping'); }
  else if (/Split/.test(n)) { tags.push('utility', 'string-processing'); }
  else if (/Query/.test(n)) { tags.push('query', 'system-info'); }
  else { tags.push('utility'); }
  if (r.language === 'c') tags.push('c');
  else if (r.language === 'cpp') tags.push('c++');
  return tags.slice(0, 5);
}

function clSummary(r, c) {
  const n = c.name;
  const map = {
    'DeviceManagerProxy': '设备管理器客户端代理类（C++），封装IDeviceManager IPC接口，为上层提供透明的设备管理远程调用。',
    'ServiceManagerProxy': '服务管理器客户端代理类（C++），封装IServiceManager IPC接口，支持服务获取、列表查询和状态监听。',
    'NativeBuffer': '跨进程共享内存缓冲区类（C++），实现BufferHandle的编组/解组和生命周期管理。',
    'HDIServiceManagerClient': 'HDI服务管理器客户端结构体（C语言），持有远程服务引用和内部状态。',
    'ServstatListenerStub': '服务状态监听器桩结构体（C语言），关联业务回调函数指针和IPC远程服务对象。',
    'ServStatListener': '服务状态监听器类（C++），实现IServStatListener接口，封装状态回调函数对象。',
    'HdfServiceMangerHdiTest': 'HDI服务管理器C++接口的测试套件类，包含服务注册、监听器和状态管理的验证用例。',
    'HdfServiceMangerHdiCTest': 'HDI服务管理器C接口的测试套件类，验证C语言接口的设备管理和服务状态回调。',
    'BufferHandleTest': 'BufferHandle功能的测试套件类，验证原生缓冲区句柄的创建、销毁和属性检查。',
    'NativeBufferTest': 'NativeBuffer序列化功能的测试套件类，验证编组/解组的完整性和异常处理。',
    'ObjectCollectorTest': '对象收集器的测试套件类，验证接口对象注册、创建和移除机制。',
    'SmqTest': '共享消息队列（SMQ）的测试套件类，验证跨进程共享内存的数据传输和同步。',
    'TestService': '测试用模拟服务接口类，用于对象收集器的单元测试。',
  };
  if (map[n]) return map[n];
  if (/Test/.test(n)) return `${n}测试套件类，组织相关测试用例并管理测试环境的初始化与清理。`;
  if (/Proxy/.test(n)) return `${n}远程代理类，封装IPC通信细节，为客户端提供透明的远程调用接口。`;
  if (/Stub/.test(n)) return `${n}服务端桩类，处理IPC请求分发和参数校验。`;
  if (/Listener/.test(n)) return `${n}监听器类，接收异步事件通知并触发业务回调。`;
  return `${n}类，HDF框架的核心数据结构。`;
}

function clTags(r, c) {
  const n = c.name; const tags = [];
  if (/Test/.test(n)) { tags.push('test', 'test-suite'); }
  else if (/Proxy/.test(n)) { tags.push('proxy-pattern', 'client', 'ipc'); }
  else if (/Stub/.test(n)) { tags.push('server-stub', 'ipc'); }
  else if (/Listener/.test(n)) { tags.push('event-listener', 'callback'); }
  else if (/Collector/.test(n)) { tags.push('object-pool', 'registry'); }
  else if (/Buffer/.test(n)) { tags.push('buffer', 'shared-memory'); }
  else if (/Manager/.test(n)) { tags.push('manager'); }
  else if (/Client/.test(n)) { tags.push('client', 'c-language'); }
  else { tags.push('data-structure'); }
  if (r.language === 'cpp') tags.push('c++');
  else if (r.language === 'c') tags.push('c');
  return tags.slice(0, 5);
}

function isSigFunc(f) { return (f.endLine - f.startLine + 1) >= 10; }
function isSigClass(c, r) {
  const mCount = (c.methods || []).length;
  const len = c.endLine - c.startLine + 1;
  return mCount >= 2 || len >= 20;
}
function isExportedF(f, r) { return (r.exports || []).some(e => e.name === f.name); }
function isExportedC(c, r) { return (r.exports || []).some(e => e.name === c.name); }

function fComplexity(f) {
  const len = f.endLine - f.startLine + 1;
  if (len <= 3) return 'simple';
  if (len <= 25) return 'moderate';
  return 'complex';
}

function clComplexity(c) {
  const len = c.endLine - c.startLine + 1;
  const mc = (c.methods || []).length;
  if (len >= 100 || mc >= 8) return 'complex';
  if (len >= 30 || mc >= 4) return 'moderate';
  return 'simple';
}

function resolveTargetNodeType(targetPath) {
  // We produce 'file' for unknown targets — the merge script resolves properly
  return 'file';
}

function processBatch(batchData) {
  const bi = batchData.batchIndex;
  console.error(`Processing batch ${bi}...`);
  const ep = `${TMP}/ua-file-extract-results-${bi}.json`;
  const ed = loadJSON(ep);
  const nodes = [];
  const edges = [];
  const allNodeIds = new Set();

  if (!ed.scriptCompleted) {
    console.error(`  SKIP batch ${bi}: extraction not completed`);
    return { nodes, edges };
  }

  for (const r of ed.results) {
    const p = r.path; const bn = path.basename(p); const cat = r.fileCategory;
    const fid = getNodeId(r);
    allNodeIds.add(fid);

    // File node
    let nodeName = bn;
    if (bn === 'BUILD.gn') {
      nodeName = `BUILD.gn (${path.basename(path.dirname(p))})`;
    }
    nodes.push({
      id: fid, type: getNodeType(r), name: nodeName, filePath: p,
      summary: fileSummary(r), tags: fileTags(r), complexity: fileComplexity(r)
    });

    // Function nodes
    for (const f of (r.functions || [])) {
      if (!isSigFunc(f) && !isExportedF(f, r)) continue;
      const fidFn = `function:${p}:${f.name}`;
      nodes.push({
        id: fidFn, type: 'function', name: f.name, filePath: p,
        lineRange: [f.startLine, f.endLine],
        summary: fSummary(r, f, null), tags: fTags(r, f, null), complexity: fComplexity(f)
      });
      allNodeIds.add(fidFn);
      edges.push({ source: fid, target: fidFn, type: 'contains', direction: 'forward', weight: 1.0 });
      if (isExportedF(f, r)) {
        edges.push({ source: fid, target: fidFn, type: 'exports', direction: 'forward', weight: 0.8 });
      }
    }

    // Class nodes
    for (const c of (r.classes || [])) {
      if (!isSigClass(c, r) && !isExportedC(c, r)) continue;
      const fidCl = `class:${p}:${c.name}`;
      nodes.push({
        id: fidCl, type: 'class', name: c.name, filePath: p,
        lineRange: [c.startLine, c.endLine],
        summary: clSummary(r, c), tags: clTags(r, c), complexity: clComplexity(c)
      });
      allNodeIds.add(fidCl);
      edges.push({ source: fid, target: fidCl, type: 'contains', direction: 'forward', weight: 1.0 });
      if (isExportedC(c, r)) {
        edges.push({ source: fid, target: fidCl, type: 'exports', direction: 'forward', weight: 0.8 });
      }
      // Class contains methods
      for (const mn of (c.methods || [])) {
        const mf = (r.functions || []).find(x => x.name === mn);
        if (mf && (isSigFunc(mf) || isExportedF(mf, r))) {
          edges.push({
            source: fidCl, target: `function:${p}:${mn}`,
            type: 'contains', direction: 'forward', weight: 1.0
          });
        }
      }
    }

    // Import edges
    const imports = (batchData.batchImportData && batchData.batchImportData[p]) || [];
    for (const tp of imports) {
      const targetExt = path.extname(tp).toLowerCase();
      let targetType = 'file';
      if (targetExt === '.cfg' || targetExt === '.xml' || targetExt === '.json' || targetExt === '.yaml' || targetExt === '.yml') targetType = 'config';
      else if (targetExt === '.md' || targetExt === '.rst') targetType = 'document';
      const tid = `${targetType}:${tp}`;
      edges.push({ source: fid, target: tid, type: 'imports', direction: 'forward', weight: 0.7 });
    }

    // Non-code edges
    if (cat === 'config') {
      if (p.includes('hdf_peripheral.cfg')) {
        edges.push({ source: fid, target: 'file:adapter/uhdf2/host/peripheral/BUILD.gn', type: 'configures', direction: 'forward', weight: 0.6 });
      }
      if (p.includes('hdf_devmgr.cfg')) {
        edges.push({ source: fid, target: 'file:adapter/uhdf2/manager/BUILD.gn', type: 'configures', direction: 'forward', weight: 0.6 });
        edges.push({ source: fid, target: 'file:adapter/uhdf2/manager/device_manager.c', type: 'configures', direction: 'forward', weight: 0.6 });
      }
      if (p.includes('hdf_pnp.cfg')) {
        edges.push({ source: fid, target: 'file:adapter/uhdf2/manager/src/devmgr_uevent.c', type: 'configures', direction: 'forward', weight: 0.6 });
      }
      if (/ohos_test\.xml/.test(p) && p.includes('/resource/')) {
        // Link test resource config to test builds
        const parts = p.split('/');
        const idx = parts.indexOf('resource');
        if (idx >= 0 && parts.length > idx + 1) {
          const testMod = parts[idx + 1];
          if (testMod && testMod !== 'audio' && testMod !== 'wlan') {
            edges.push({ source: fid, target: `file:adapter/uhdf2/test/unittest/${testMod}/BUILD.gn`, type: 'configures', direction: 'forward', weight: 0.6 });
          }
        }
      }
    }

    if (cat === 'docs') {
      if (/README/.test(bn)) {
        edges.push({ source: fid, target: 'file:adapter/uhdf2/hdi/src/idevmgr_client.cpp', type: 'documents', direction: 'forward', weight: 0.5 });
        edges.push({ source: fid, target: 'file:adapter/uhdf2/host/devhost.c', type: 'documents', direction: 'forward', weight: 0.5 });
        edges.push({ source: fid, target: 'file:adapter/uhdf2/manager/device_manager.c', type: 'documents', direction: 'forward', weight: 0.5 });
      }
    }

    // Test edges
    if (p.includes('/test/') && /_test|test_/.test(bn)) {
      // Match test to production
      if (bn.includes('buffer_handle_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/native_buffer.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('native_buffer_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/native_buffer.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('object_collector_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/object_collector.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('stub_collector_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/stub_collector.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('smq_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('service_manager_hdi_c_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/servmgr_client.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/servstat_listener.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('service_manager_hdi_test')) {
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/iservmgr_client.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
        edges.push({ source: 'file:adapter/uhdf2/hdi/src/servstat_listener_stub.cpp', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('devhost_test')) {
        edges.push({ source: 'file:adapter/uhdf2/host/devhost.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('devmgr_test')) {
        edges.push({ source: 'file:adapter/uhdf2/manager/device_manager.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
        edges.push({ source: 'file:adapter/uhdf2/manager/src/devmgr_service_full.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('osal_slist_test')) {
        // osal test
      }
      if (bn.includes('dev_attribute_serialize_test')) {
        edges.push({ source: 'file:adapter/uhdf2/shared/src/dev_attribute_serialize.c', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
      if (bn.includes('ui2c_test')) {
        edges.push({ source: 'file:adapter/uhdf2/test/unittest/platform/i2c/BUILD.gn', target: fid, type: 'tested_by', direction: 'forward', weight: 0.5 });
      }
    }

    // Related edges between source and test directories
    if (p.includes('/src/') && !p.includes('/test/')) {
      const testDir = p.replace('/src/', '/test/');
      // We might add a weak related edge (skip for brevity— hard to know exact test path)
    }
  }

  // Deduplicate edges
  const seen = new Set();
  const ue = [];
  for (const e of edges) {
    if (e.source === e.target) continue;
    if (!e.source || !e.target) continue;
    const k = `${e.source}|||${e.target}|||${e.type}`;
    if (!seen.has(k)) { seen.add(k); ue.push(e); }
  }

  console.error(`  ${nodes.length} nodes, ${ue.length} edges`);
  return { nodes: nodes, edges: ue, batchIdx: bi };
}

function main() {
  const dd = loadJSON(`${TMP}/dispatch-group-5.json`);
  for (const batch of dd.batches) {
    const { nodes, edges, batchIdx } = processBatch(batch);
    const nc = nodes.length; const ec = edges.length;

    if (nc <= 60 && ec <= 120) {
      const op = `${OUT}/batch-${batchIdx}.json`;
      writeJSON(op, { nodes, edges });
      console.log(`Wrote ${op} (${nc} nodes, ${ec} edges)`);
    } else {
      // Get unique file paths, sort alphabetically
      const fileSet = new Set();
      for (const n of nodes) {
        if (n.filePath) fileSet.add(n.filePath);
      }
      const sortedFiles = Array.from(fileSet).sort();
      const parts = Math.ceil(Math.max(nc / 60, ec / 120));
      const cs = Math.ceil(sortedFiles.length / parts);

      for (let k = 0; k < parts; k++) {
        const partFiles = new Set(sortedFiles.slice(k * cs, Math.min((k + 1) * cs, sortedFiles.length)));
        const pn = nodes.filter(n => {
          if (n.filePath) return partFiles.has(n.filePath);
          const fp = n.filePath || (n.id.split(':').slice(1, -1).join(':') || '').replace(/^function:|^class:/, '');
          return !fp || partFiles.has(fp) || partFiles.size === 0;
        });
        // For nodes without explicit filePath, try to extract from id
        // All our function/class nodes have filePath
        const pnIds = new Set(pn.map(n => n.id));
        const pe = edges.filter(e => pnIds.has(e.source));
        const op = `${OUT}/batch-${batchIdx}-part-${k + 1}.json`;
        writeJSON(op, { nodes: pn, edges: pe });
        console.log(`Wrote ${op} (${pn.length} nodes, ${pe.length} edges)`);
      }
    }
  }
  console.log('Done.');
}

main();
