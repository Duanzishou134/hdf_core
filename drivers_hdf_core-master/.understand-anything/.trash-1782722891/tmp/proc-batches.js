// Process all 6 batches and produce graph output
const fs = require('fs');
const T = 'D:/driver/drivers_hdf_core-master/.understand-anything/tmp';
const I = 'D:/driver/drivers_hdf_core-master/.understand-anything/intermediate';

function L(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }
function S(p, d) { fs.writeFileSync(p, JSON.stringify(d, null, 2), 'utf8'); }

const CN = {asr:'ASR',bes:'BES',gr5xx:'GR5xx',stm32f4xx:'STM32F4xx',wm:'WM',imx8mm:'i.MX8MM'};

function getChip(fl) {
  if (fl.includes('_asr')) return 'asr';
  if (fl.includes('_bes')) return 'bes';
  if (fl.includes('_gr5xx')) return 'gr5xx';
  if (fl.includes('_stm32f4xx')) return 'stm32f4xx';
  if (fl.includes('_wm')) return 'wm';
  if (fl.includes('mipi_drm_imx8mm')) return 'imx8mm';
  return '';
}

function devType(fp) {
  if (fp.includes('/gpio')) return 'gpio';
  if (fp.includes('/i2c')) return 'i2c';
  if (fp.includes('/spi')) return 'spi';
  if (fp.includes('/uart')) return 'uart';
  if (fp.includes('/pwm')) return 'pwm';
  if (fp.includes('/watchdog')) return 'watchdog';
  if (fp.includes('/mipi_dsi')) return 'mipi-dsi';
  if (fp.includes('/can')) return 'can';
  return '';
}

function info(fp, fn, fl, cat) {
  let s = '', t = [];
  const chip = getChip(fl);
  const dt = devType(fp);

  // OSAL include headers
  if (fp.includes('osal/include')) {
    if (fl.includes('io_adapter')) { s = '定义字符设备IO适配器的接口类型和操作结构体，为上层驱动提供统一的文件操作抽象。'; t = ['接口定义','字符设备','io适配','操作系统抽象']; }
    else if (fl.includes('uaccess')) { s = '声明用户态与内核态数据拷贝接口（CopyToUser/CopyFromUser），确保跨地址空间安全传输。'; t = ['接口定义','用户访问','内核通信','数据拷贝']; }
    else if (fl.includes('math')) { s = '声明数学运算辅助宏和内联函数，提供位域操作等基础数学工具。'; t = ['接口定义','数学工具','宏定义','操作系统抽象']; }
    else { s = 'LiteOS操作系统抽象层接口定义头文件。'; t = ['接口定义','操作系统抽象','liteos']; }
  }
  // OSAL source implementations
  else if (fp.includes('osal/src')) {
    if (fl.includes('osal_cdev')) { s = '实现字符设备（cdev）的注册、注销和文件操作分发，封装LiteOS底层设备驱动接口。'; t = ['字符设备','驱动注册','文件操作','liteos']; }
    else if (fl.includes('osal_file')) { s = '实现文件打开、读写、关闭和定位操作，封装LiteOS文件系统接口。'; t = ['文件操作','操作系统抽象','liteos']; }
    else if (fl.includes('osal_firmware')) { s = '实现固件请求、读取、定位和释放操作，支持从文件系统加载固件二进制数据。'; t = ['固件管理','文件操作','操作系统抽象','liteos']; }
    else if (fl.includes('osal_irq')) { s = '实现中断注册、注销、启用和禁用，封装LiteOS硬件中断管理接口。'; t = ['中断管理','irq','操作系统抽象','liteos']; }
    else if (fl.includes('osal_mem') && !fl.includes('mutex')) { s = '实现内存释放操作，封装LiteOS内存管理接口。'; t = ['内存管理','操作系统抽象','liteos']; }
    else if (fl.includes('osal_mutex')) { s = '实现互斥锁的初始化、加锁、解锁和销毁，支持超时锁定。'; t = ['互斥锁','同步原语','操作系统抽象','liteos']; }
    else if (fl.includes('osal_sem') && !fl.includes('spin')) { s = '实现信号量的初始化、等待、发送和销毁。'; t = ['信号量','同步原语','操作系统抽象','liteos']; }
    else if (fl.includes('osal_spinlock')) { s = '实现自旋锁的完整操作集（含中断安全变体），封装LiteOS自旋锁接口。'; t = ['自旋锁','同步原语','中断安全','liteos']; }
    else if (fl.includes('osal_thread')) { s = '实现线程创建、启动、挂起、恢复、销毁和CPU绑定。'; t = ['线程管理','任务调度','操作系统抽象','liteos']; }
    else if (fl.includes('osal_time')) { s = '实现时间获取、时间差计算及各类延时（秒/毫秒/微秒）。'; t = ['时间管理','延时','操作系统抽象','liteos']; }
    else if (fl.includes('osal_timer')) { s = '实现定时器创建、启动（循环/单次）、超时设置和删除。'; t = ['定时器','操作系统抽象','liteos']; }
    else if (fl.includes('osal_workqueue')) { s = '实现工作队列的初始化、工作项提交、取消和销毁。'; t = ['工作队列','任务调度','操作系统抽象','liteos']; }
    else { s = 'LiteOS操作系统抽象层实现文件。'; t = ['操作系统抽象','liteos','驱动框架']; }
  }
  // Platform device includes
  else if (fp.includes('platform/include')) {
    if (fl.includes('gpio_dev')) { s = '定义GPIO平台设备的数据结构、IO控制命令和操作接口。'; t = ['接口定义','gpio','平台设备','liteos']; }
    else if (fl.includes('i2c_dev')) { s = '定义I2C平台设备的数据结构、消息格式和IO控制命令接口。'; t = ['接口定义','i2c','平台设备','liteos']; }
    else if (fl.includes('mipi_tx_dev')) { s = '定义MIPI TX（DSI显示接口）平台设备配置结构和操作接口。'; t = ['接口定义','mipi-dsi','显示','liteos']; }
    else if (fl.includes('spi_dev')) { s = '定义SPI平台设备的数据结构、传输配置和IO控制命令接口。'; t = ['接口定义','spi','平台设备','liteos']; }
    else if (fl.includes('uart_dev')) { s = '定义UART平台设备的数据结构、属性配置和IO控制命令接口。'; t = ['接口定义','uart','平台设备','liteos']; }
    else { s = 'LiteOS平台设备接口定义头文件。'; t = ['接口定义','平台设备','liteos']; }
  }
  // Platform device implementations
  else if (fp.includes('platform/src')) {
    if (fl.includes('gpio_dev')) { s = '实现GPIO平台设备的字符设备驱动，包括文件操作分发和VFS注册。'; t = ['gpio','驱动实现','平台设备','liteos']; }
    else if (fl.includes('i2c_dev')) { s = '实现I2C平台设备的完整文件操作驱动，支持用户态消息转换和VFS注册。'; t = ['i2c','驱动实现','平台设备','liteos']; }
    else if (fl.includes('plat_common')) { s = '提供平台通用工具函数，如中断上下文检查。'; t = ['平台工具','中断检测','liteos']; }
    else if (fl.includes('platform_trace')) { s = '实现平台跟踪/日志功能，为驱动调试提供系统级跟踪支持。'; t = ['调试','跟踪','日志','liteos']; }
    else if (fl.includes('spi_dev')) { s = '实现SPI平台设备的字符设备驱动，处理SPI消息传输和VFS注册。'; t = ['spi','驱动实现','平台设备','liteos']; }
    else if (fl.includes('uart_dev')) { s = '实现UART平台设备的字符设备驱动，处理串口IO操作和VFS注册。'; t = ['uart','驱动实现','平台设备','liteos']; }
    else { s = 'LiteOS平台设备驱动实现文件。'; t = ['驱动实现','平台设备','liteos']; }
  }
  // Uniproton OSAL headers
  else if (fp.includes('uniproton/osal/include')) {
    if (fl.includes('hdf_log_adapter')) { s = 'Uniproton平台下的日志适配接口定义，提供日志级别控制和输出宏。'; t = ['接口定义','日志','适配层','uniproton']; }
    else if (fl.includes('hdf_types')) { s = 'Uniproton平台下的HDF基本类型定义，统一数据类型抽象。'; t = ['接口定义','类型定义','适配层','uniproton']; }
    else if (fl.includes('osal_atomic_def')) { s = 'Uniproton平台下原子操作接口定义，提供原子变量的声明和操作宏。'; t = ['接口定义','原子操作','同步原语','uniproton']; }
    else { s = 'Uniproton操作系统抽象层接口定义头文件。'; t = ['接口定义','操作系统抽象','uniproton']; }
  }
  // Uniproton OSAL implementations
  else if (fp.includes('uniproton/osal/src')) {
    if (fl.includes('osal_mem') && !fl.includes('mutex')) { s = 'Uniproton平台下内存管理实现，封装PRT_MemFree等内存操作。'; t = ['内存管理','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_mutex')) { s = 'Uniproton平台下互斥锁实现，封装PRT_MuxCreate等互斥量操作。'; t = ['互斥锁','同步原语','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_sem')) { s = 'Uniproton平台下信号量实现，封装PRT_SemCreate等信号量操作。'; t = ['信号量','同步原语','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_spinlock')) { s = 'Uniproton平台下自旋锁实现，封装自旋锁初始化和中断安全操作。'; t = ['自旋锁','同步原语','中断安全','uniproton']; }
    else if (fl.includes('osal_thread')) { s = 'Uniproton平台下线程管理实现，封装PRT_TaskCreate等任务调度操作。'; t = ['线程管理','任务调度','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_time')) { s = 'Uniproton平台下时间管理实现，封装系统时钟和延时操作。'; t = ['时间管理','延时','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_timer')) { s = 'Uniproton平台下定时器实现，封装PRT_TimerCreate等定时器操作。'; t = ['定时器','操作系统抽象','uniproton']; }
    else { s = 'Uniproton操作系统抽象层实现文件。'; t = ['操作系统抽象','uniproton']; }
  }
  // Uniproton core
  else if (fp.includes('uniproton/core/common/src')) {
    if (fl.includes('devmgr_service_start')) { s = '实现Uniproton设备管理器服务启动逻辑，初始化驱动框架的设备管理服务。'; t = ['设备管理','服务启动','uniproton','驱动框架']; }
    else if (fl.includes('devsmall_object_config')) { s = 'Uniproton设备小型对象配置管理，定义和初始化轻量级设备配置。'; t = ['设备配置','轻量级','uniproton']; }
    else if (fl.includes('hdf_device_node_ext')) { s = 'Uniproton设备节点扩展实现，管理设备树节点的创建和属性操作。'; t = ['设备节点','设备树','uniproton']; }
    else { s = 'Uniproton核心通用实现文件。'; t = ['驱动框架','uniproton','核心模块']; }
  }
  // Uniproton test includes
  else if (fp.includes('uniproton/test/sample_driver/include')) {
    if (fl.includes('file_test')) { s = '文件操作单元测试头文件，定义文件测试用例入口和辅助结构。'; t = ['接口定义','单元测试','文件操作','uniproton']; }
    else if (fl.includes('gpio_test')) { s = 'GPIO子系统单元测试头文件，定义GPIO测试用例入口。'; t = ['接口定义','单元测试','gpio','uniproton']; }
    else if (fl.includes('hdf_main_test')) { s = 'HDF主测试入口头文件，声明整体测试框架和主要测试用例注册函数。'; t = ['接口定义','测试入口','驱动框架','uniproton']; }
    else if (fl.includes('hdf_platform_entry_test')) { s = 'HDF平台入口测试头文件，定义平台初始化相关的测试用例声明。'; t = ['接口定义','单元测试','平台入口','uniproton']; }
    else if (fl.includes('hdf_test_suit')) { s = 'HDF测试套件头文件，声明测试用例注册和运行的框架结构。'; t = ['接口定义','测试套件','驱动框架','uniproton']; }
    else if (fl.includes('i2c_test')) { s = 'I2C子系统单元测试头文件，定义I2C测试用例入口。'; t = ['接口定义','单元测试','i2c','uniproton']; }
    else if (fl.includes('osal_all_test')) { s = 'OSAL全功能测试头文件，汇聚所有操作系统抽象层的测试用例声明。'; t = ['接口定义','单元测试','操作系统抽象','uniproton']; }
    else if (fl.includes('osal_test_type')) { s = 'OSAL测试类型定义头文件，定义测试用例中使用的公共数据结构和类型。'; t = ['接口定义','测试类型','操作系统抽象','uniproton']; }
    else if (fl.includes('platform_assert')) { s = '平台断言宏定义头文件，为测试框架提供统一的断言机制。'; t = ['接口定义','断言','测试工具','uniproton']; }
    else if (fl.includes('platform_device_test')) { s = '平台设备测试头文件，定义设备管理相关的测试用例声明。'; t = ['接口定义','单元测试','平台设备','uniproton']; }
    else if (fl.includes('platform_manager_test')) { s = '平台管理器测试头文件，定义平台管理功能测试用例声明。'; t = ['接口定义','单元测试','平台管理','uniproton']; }
    else { s = 'Uniproton测试示例驱动头文件。'; t = ['接口定义','单元测试','uniproton']; }
  }
  // Uniproton test implementations
  else if (fp.includes('uniproton/test/sample_driver/src')) {
    if (fl.includes('file_test')) { s = '文件操作单元测试实现，验证文件打开、读写、关闭等OSAL文件接口。'; t = ['单元测试','文件操作','uniproton']; }
    else if (fl.includes('gpio_test')) { s = 'GPIO子系统单元测试实现，验证GPIO读写、方向设置和中断功能。'; t = ['单元测试','gpio','uniproton']; }
    else if (fl.includes('hdf_platform_entry_test')) { s = 'HDF平台入口测试实现，验证平台初始化流程的启动和配置。'; t = ['单元测试','平台入口','uniproton']; }
    else if (fl.includes('hdf_test_suit')) { s = 'HDF测试套件框架实现，管理测试用例的注册、调度和运行。'; t = ['单元测试','测试套件','驱动框架','uniproton']; }
    else if (fl.includes('i2c_test')) { s = 'I2C子系统单元测试实现，验证I2C总线读写和消息传输功能。'; t = ['单元测试','i2c','uniproton']; }
    else if (fl.includes('osal_all_test')) { s = 'OSAL全功能测试汇总执行文件，调用所有OSAL子模块测试用例。'; t = ['单元测试','操作系统抽象','汇聚测试','uniproton']; }
    else if (fl.includes('platform_device_test')) { s = '平台设备测试实现，验证设备创建、注册和属性管理功能。'; t = ['单元测试','平台设备','uniproton']; }
    else if (fl.includes('platform_driver_test')) { s = '平台驱动测试实现，验证驱动的加载、绑定和生命周期管理。'; t = ['单元测试','平台驱动','uniproton']; }
    else if (fl.includes('platform_manager_test')) { s = '平台管理器测试实现，验证平台管理器的设备管理和服务注册功能。'; t = ['单元测试','平台管理','uniproton']; }
    else { s = 'Uniproton测试示例驱动实现文件。'; t = ['单元测试','uniproton']; }
  }
  // Adapter platform device drivers (GPIO/I2C/SPI/UART/PWM/Watchdog/MIPI/CAN)
  else if (fp.includes('adapter/platform/')) {
    if (fn === 'BUILD.gn') { s = dt.toUpperCase() + '平台适配层的GN构建配置，组织' + dt.toUpperCase() + '各芯片平台驱动的编译规则。'; t = ['构建配置','gn',dt]; }
    else if (fl.endsWith('.h') && !fl.includes('test')) { s = dt.toUpperCase() + '平台适配层接口定义/私有头文件。'; t = ['接口定义',dt,'平台适配']; }
    else if (chip) { s = CN[chip] + '芯片平台的' + dt.toUpperCase() + '驱动适配实现，封装' + CN[chip] + '硬件寄存器操作。'; t = [dt,'驱动实现',chip,'平台适配']; }
    else if (fl.includes('can_virtual')) { s = '虚拟CAN总线驱动实现，提供软件模拟的CAN总线通信能力。'; t = ['can','虚拟驱动','总线通信','测试']; }
    else { s = dt.toUpperCase() + '平台适配层实现文件。'; t = [dt,'平台适配','驱动实现']; }
  }
  // Kconfig
  else if (fn === 'Kconfig') {
    if (fp.includes('liteos/test')) { s = 'LiteOS测试模块的Kconfig配置，定义测试相关的内核编译选项。'; t = ['内核配置','kconfig','测试','liteos']; }
    else if (fp.includes('uniproton') && fp.includes('platform')) { s = 'Uniproton平台的Kconfig配置，定义平台驱动的内核编译选项。'; t = ['内核配置','kconfig','平台','uniproton']; }
    else if (fp.includes('uniproton')) { s = 'Uniproton的Kconfig配置，定义HDF框架的内核编译选项。'; t = ['内核配置','kconfig','uniproton']; }
    else { s = '内核编译配置选项定义，控制HDF框架功能的条件编译。'; t = ['内核配置','kconfig']; }
  }
  // .gni files
  else if (fl.endsWith('.gni')) {
    if (fl.includes('hdf.gni') && fp.includes('uniproton')) { s = 'Uniproton平台的HDF GN导入配置模板，定义HDF框架的公共编译变量和路径。'; t = ['构建配置','gni','uniproton','模板']; }
    else if (fl.includes('hdi_small')) { s = '轻量级HDI（硬件驱动接口）GN模板配置，定义小系统HDI的编译参数。'; t = ['构建配置','gni','hdi','模板']; }
    else if (fl.includes('uhdf.gni')) { s = 'UHDF模块GN导入配置模板，定义用户态HDF的公共编译变量。'; t = ['构建配置','gni','uhdf','模板']; }
    else if (fl.includes('hcs.gni')) { s = 'HCS（HDF配置源）编译GN模板，定义HCS文件编译为C代码的规则。'; t = ['构建配置','gni','hcs','模板']; }
    else if (fl.includes('hdi.gni') && fp.includes('uhdf2')) { s = 'UHDF2 HDI模块GN模板，定义二代用户态HDI的编译配置和参数。'; t = ['构建配置','gni','hdi','uhdf2','模板']; }
    else if (fl.includes('platform_test')) { s = 'UHDF平台测试GN模板，定义平台测试的公共编译参数。'; t = ['构建配置','gni','测试','模板']; }
    else { s = 'GN导入配置文件，定义可复用的编译变量和模板。'; t = ['构建配置','gni','模板']; }
  }
  // test_lite.mk
  else if (fn === 'test_lite.mk') { s = 'LiteOS轻量级测试Makefile模板，定义测试编译和链接规则。'; t = ['构建配置','makefile','测试','liteos']; }
  // README
  else if (fl.includes('readme')) {
    if (fp.includes('uniproton')) { s = 'Uniproton平台HDF适配层的项目说明文档，介绍适配层的结构、编译和使用方法。'; t = ['文档','readme','uniproton']; }
    else if (fp.includes('uhdf')) { s = 'UHDF（用户态HDF）模块的项目说明文档，介绍用户态驱动框架的结构和使用。'; t = ['文档','readme','uhdf']; }
    else { s = '项目说明文档。'; t = ['文档','readme']; }
  }
  // UHDF POSIX
  else if (fp.includes('uhdf/posix')) {
    if (fl.includes('hdf_log_adapter')) { s = 'UHDF POSIX平台的日志适配接口，提供用户态日志输出能力。'; t = ['接口定义','日志','posix','uhdf']; }
    else if (fl.includes('hdf_types')) { s = 'UHDF POSIX平台的基本类型定义，统一用户态数据类型。'; t = ['接口定义','类型定义','posix','uhdf']; }
    else if (fn === 'BUILD.gn' && fp.includes('old')) { s = 'UHDF POSIX旧版构建配置，维护向后兼容的编译规则。'; t = ['构建配置','gn','posix','uhdf','向后兼容']; }
    else if (fn === 'BUILD.gn') { s = 'UHDF POSIX平台的GN构建配置，定义用户态POSIX适配层编译规则。'; t = ['构建配置','gn','posix','uhdf']; }
    else { s = 'UHDF POSIX平台适配层文件。'; t = ['posix','uhdf','用户态']; }
  }
  // UHDF manager/platform/test
  else if (fp.includes('uhdf/manager')) { s = 'UHDF管理器模块的GN构建配置，定义用户态设备管理服务的编译规则。'; t = ['构建配置','gn','设备管理','uhdf']; }
  else if (fp.includes('uhdf/platform') && fn === 'BUILD.gn') { s = 'UHDF平台模块的GN构建配置，定义用户态平台驱动适配编译规则。'; t = ['构建配置','gn','平台','uhdf']; }
  else if (fp.includes('uhdf/test/unittest/config')) { s = 'UHDF配置模块单元测试的GN构建配置。'; t = ['构建配置','gn','单元测试','uhdf']; }
  else if (fp.includes('uhdf/test/unittest/manager')) { s = 'UHDF管理器模块单元测试的GN构建配置。'; t = ['构建配置','gn','单元测试','设备管理','uhdf']; }
  else if (fp.includes('uhdf/test/unittest/osal')) { s = 'UHDF OSAL模块单元测试的GN构建配置。'; t = ['构建配置','gn','单元测试','操作系统抽象','uhdf']; }
  else if (fp.includes('uhdf/test/unittest/platform')) { s = 'UHDF平台模块单元测试的GN构建配置。'; t = ['构建配置','gn','单元测试','平台','uhdf']; }
  else if (fp.includes('uhdf/test') && fn === 'BUILD.gn') { s = 'UHDF测试模块的顶层GN构建配置。'; t = ['构建配置','gn','测试','uhdf']; }
  // UHDF2 HCS
  else if (fp.includes('uhdf2/hcs')) {
    if (fl.includes('mpp_config')) { s = 'HiSpark Taurus MPP平台的相机驱动HCS配置源文件，定义MPP管线的详细配置。'; t = ['hcs配置','相机','mpp','hispark-taurus']; }
    else if (fl.includes('camera_host_config')) { s = '相机Host HDI实现的HCS配置，定义相机Host接口的能力集和属性。'; t = ['hcs配置','相机','hdi','host配置']; }
    else if (fl.includes('stream_supported_config')) { s = '相机支持的流配置HCS定义，声明支持的视频流格式和分辨率。'; t = ['hcs配置','相机','流配置']; }
    else if (fn === 'config.hcs') { s = '相机Pipeline核心HCS配置，定义图像处理管线的节点连接和参数。'; t = ['hcs配置','相机','pipeline','图像处理']; }
    else if (fl.includes('ipp_algo_config')) { s = 'IPP（图像处理管线）算法配置HCS，定义图像处理算法节点的参数。'; t = ['hcs配置','相机','ipp','算法配置']; }
    else if (fl.includes('params.hcs')) { s = '相机Pipeline参数HCS配置，定义运行时可调参数模板。'; t = ['hcs配置','相机','参数']; }
    else if (fl.includes('device_info')) { s = 'UHDF2默认设备信息HCS配置，定义基础设备节点的属性。'; t = ['hcs配置','设备信息','默认配置']; }
    else if (fn === 'hdf.hcs') { s = 'UHDF2 HDF根配置文件，定义HDF框架的基础配置入口。'; t = ['hcs配置','hdf','根配置']; }
    else if (fl.includes('hcs.gni')) { s = 'HCS编译GN模板，定义HCS配置源文件编译为C代码的规则。'; t = ['构建配置','gni','hcs','模板']; }
    else { s = 'UHDF2 HCS配置文件。'; t = ['hcs配置','uhdf2']; }
  }
  // UHDF2 HDI
  else if (fp.includes('uhdf2/hdi')) {
    if (fn === 'BUILD.gn') { s = 'UHDF2 HDI模块的GN构建配置，定义二代用户态HDI接口的编译规则。'; t = ['构建配置','gn','hdi','uhdf2']; }
    else if (fl.includes('buffer_util')) { s = '共享内存缓冲区工具实现，管理HDI层的共享内存分配、映射和释放。'; t = ['共享内存','缓冲区管理','hdi','uhdf2']; }
    else if (fl.includes('devmgr_client')) { s = '设备管理器客户端实现，通过IPC与服务端通信完成设备查询和服务获取。'; t = ['设备管理','ipc','客户端','uhdf2']; }
    else if (fl.includes('hdi_smq_syncer')) { s = 'HDI共享内存队列同步器实现（C++），管理跨进程数据同步。'; t = ['共享内存','队列同步','hdi','uhdf2','cpp']; }
    else if (fl.includes('hdi_support')) { s = 'HDI支持层核心实现（C++），提供设备服务获取、接口分发和生命周期管理。'; t = ['hdi','设备服务','接口分发','uhdf2','cpp']; }
    else { s = 'UHDF2 HDI模块实现文件。'; t = ['hdi','uhdf2']; }
  }
  // BUILD.gn fallback
  else if (fn === 'BUILD.gn') {
    if (fp.includes('liteos/test')) { s = 'LiteOS测试模块的GN构建配置，定义各测试目标的编译依赖和输出。'; t = ['构建配置','gn','测试','liteos']; }
    else if (fp.includes('uniproton/test')) { s = 'Uniproton测试模块的GN构建配置。'; t = ['构建配置','gn','测试','uniproton']; }
    else if (fp.includes('uniproton/core')) { s = 'Uniproton核心模块的GN构建配置。'; t = ['构建配置','gn','核心模块','uniproton']; }
    else if (fp.includes('uniproton/osal')) { s = 'Uniproton OSAL模块的GN构建配置。'; t = ['构建配置','gn','操作系统抽象','uniproton']; }
    else if (fp.includes('uniproton/platform')) { s = 'Uniproton平台模块的GN构建配置。'; t = ['构建配置','gn','平台','uniproton']; }
    else if (fp.includes('uniproton')) { s = 'Uniproton模块的GN构建配置。'; t = ['构建配置','gn','uniproton']; }
    else if (fp.includes('adapter/platform') && fp.split('/').length === 3) { s = '平台适配层顶层构建配置，引入各子系统的BUILD.gn。'; t = ['构建配置','gn','顶层构建']; }
    else { s = 'GN构建配置文件，定义模块的编译规则、依赖和输出目标。'; t = ['构建配置','gn']; }
  }
  // Makefile
  else if (fn === 'Makefile') {
    if (fp.includes('liteos/test')) { s = 'LiteOS测试模块的Make构建配置，定义编译规则和测试目标。'; t = ['构建配置','makefile','测试','liteos']; }
    else if (fp.includes('liteos/platform')) { s = 'LiteOS平台模块的Make构建配置，定义平台驱动编译规则。'; t = ['构建配置','makefile','平台','liteos']; }
    else { s = 'Make构建配置文件，定义编译规则和构建目标。'; t = ['构建配置','makefile']; }
  }
  // Ultimate fallback
  else { s = fn + ' - 驱动框架组件文件。'; t = ['驱动框架']; }

  // Add test tag for files in test directories
  if (fp.includes('/test/') && !t.includes('测试') && !t.includes('单元测试')) t.push('测试');
  if ((fn === 'BUILD.gn' || fn === 'Makefile') && !t.includes('构建配置')) t = ['构建配置', ...t.filter(x => x !== '驱动框架')];

  return { summary: s, tags: t.slice(0, 5) };
}

function cx(r) {
  const n = r.nonEmptyLines || 0;
  const m = r.metrics || {};
  const fc = m.functionCount || 0;
  if (n > 200 || fc > 10) return 'complex';
  if (n > 50 || fc > 3) return 'moderate';
  return 'simple';
}

function fsum(name) {
  const nl = name.toLowerCase();
  if (/init|create/.test(nl) && !/destroy/.test(nl)) return '初始化/创建 ' + name + '，分配资源并设置初始状态。';
  if (/destroy|delete|unregister|remove/.test(nl)) return '销毁/注销 ' + name + '，释放资源并清理状态。';
  if (/lock/.test(nl) && !/unlock|irq/.test(nl)) return '获取 ' + name + ' 锁，阻塞等待直至获得锁。';
  if (/unlock/.test(nl) && !/irq/.test(nl)) return '释放 ' + name + ' 锁，恢复资源访问。';
  if (/read/.test(nl)) return '执行 ' + name + ' 读取操作，从指定源读取数据。';
  if (/write/.test(nl)) return '执行 ' + name + ' 写入操作，将数据写入目标。';
  if (/open/.test(nl)) return '打开 ' + name + '，建立设备连接。';
  if (/close/.test(nl)) return '关闭 ' + name + '，断开设备连接。';
  if (/ioctl/.test(nl)) return '执行 ' + name + ' IO控制命令。';
  if (/start/.test(nl)) return '启动 ' + name + ' 执行。';
  if (/suspend/.test(nl)) return '挂起 ' + name + ' 执行。';
  if (/resume/.test(nl)) return '恢复 ' + name + ' 执行。';
  if (/bind/.test(nl)) return '绑定 ' + name + ' 到指定CPU核心。';
  if (/register/.test(nl)) return '注册 ' + name + ' 到系统。';
  if (/free/.test(nl)) return '释放 ' + name + ' 内存资源。';
  if (/sleep|delay/.test(nl) || /msleep|udelay|mdelay/.test(nl)) return '执行 ' + name + ' 延时操作。';
  if (/diff/.test(nl)) return '计算 ' + name + ' 时间差值。';
  if (/post/.test(nl)) return '发送 ' + name + ' 信号。';
  if (/wait/.test(nl)) return '等待 ' + name + ' 信号。';
  if (/cancel/.test(nl)) return '取消 ' + name + ' 操作。';
  if (/irq/.test(nl)) return '中断相关的 ' + name + ' 操作。';
  if (/spin/.test(nl)) return '自旋锁 ' + name + ' 操作。';
  if (/seek/.test(nl)) return '执行 ' + name + ' 文件定位。';
  if (/poll/.test(nl)) return '执行 ' + name + ' 轮询操作。';
  if (/map/.test(nl)) return '执行 ' + name + ' 内存映射。';
  if (/copy/.test(nl)) return '执行 ' + name + ' 数据拷贝。';
  if (/check/.test(nl)) return '检查 ' + name + ' 参数有效性。';
  if (/set/.test(nl)) return '设置 ' + name + ' 参数值。';
  if (/get/.test(nl)) return '获取 ' + name + ' 当前值。';
  return '执行 ' + name + ' 操作。';
}

function ftag(name) {
  const nl = name.toLowerCase();
  const t = [];
  if (/mutex/.test(nl)) t.push('互斥锁');
  else if (/sem/.test(nl) && !/spin|mutex/.test(nl)) t.push('信号量');
  else if (/spin/.test(nl)) t.push('自旋锁');
  else if (/irq/.test(nl)) t.push('中断');
  else if (/timer/.test(nl)) t.push('定时器');
  else if (/thread/.test(nl)) t.push('线程');
  else if (/firmware/.test(nl)) t.push('固件');
  else if (/cdev/.test(nl)) t.push('字符设备');
  else if (/file/.test(nl)) t.push('文件操作');
  else if (/mem/.test(nl)) t.push('内存管理');
  else if (/work/.test(nl)) t.push('工作队列');
  else if (/time|sleep|delay/.test(nl)) t.push('时间管理');
  if (/init|create/.test(nl)) t.push('初始化');
  else if (/destroy|delete|unregister/.test(nl)) t.push('销毁');
  else if (/lock/.test(nl) && !/unlock/.test(nl)) t.push('加锁');
  else if (/unlock/.test(nl)) t.push('解锁');
  return t.slice(0, 5).length ? t.slice(0, 5) : ['工具函数'];
}

function csum(name, cls) {
  const nl = name.toLowerCase();
  if (/cdev/.test(nl)) return '字符设备结构体，封装文件操作函数表、设备路径和私有数据。';
  if (/fwdesc|fw/.test(nl)) return '固件描述结构体，管理文件描述符、缓冲区和偏移信息。';
  if (/timer/.test(nl)) return '定时器结构体，封装定时器ID、回调函数和间隔信息。';
  if (/threadwrapper/.test(nl)) return '线程包装结构体，封装线程入口函数、参数和CPU亲和性。';
  if (/workwrapper/.test(nl)) return '工作项包装结构体，封装内核工作项和回调函数。';
  if (/file_operations/.test(nl)) return 'VFS文件操作函数表，定义字符设备标准操作接口。';
  if (/i2c.*client/.test(nl)) return 'I2C客户端结构体，封装控制器句柄和从设备地址。';
  return name + ' 数据结构体，封装相关属性和状态信息。';
}

function ctag(name) {
  const nl = name.toLowerCase();
  if (/cdev/.test(nl)) return ['字符设备','数据结构'];
  if (/fw/.test(nl)) return ['固件','数据结构'];
  if (/timer/.test(nl)) return ['定时器','数据结构'];
  if (/thread/.test(nl)) return ['线程','数据结构'];
  if (/work/.test(nl)) return ['工作队列','数据结构'];
  if (/file_operations/.test(nl)) return ['文件操作','vfs','数据结构'];
  if (/client/.test(nl)) return ['客户端','数据结构'];
  return ['数据结构'];
}

function processBatch(batch, extraction) {
  const nodes = [], edges = [];
  const rmap = {};
  (extraction.results || []).forEach(r => { rmap[r.path] = r; });

  // Build function-to-file map for cross-ref calls
  const f2f = {};
  (extraction.results || []).forEach(r => {
    if (r.functions) r.functions.forEach(f => { f2f[f.name] = r.path; });
  });

  for (const fe of batch.files) {
    const fp = fe.path, cat = fe.fileCategory, lang = fe.language;
    const fn = fp.split('/').pop();
    const fl = fn.toLowerCase();
    const r = rmap[fp] || {};

    // Node type
    let type = 'file';
    if (cat === 'config') type = 'config';
    else if (cat === 'docs') type = 'document';
    else if (cat === 'infra') type = 'service';
    else if (cat === 'data') type = 'schema';

    const { summary, tags } = info(fp, fn, fl, cat);

    nodes.push({
      id: type + ':' + fp,
      type: type,
      name: fn,
      filePath: fp,
      summary: summary,
      tags: tags,
      complexity: cx(r)
    });

    // Function and Class nodes (code files only)
    if (cat === 'code' && r) {
      const en = new Set((r.exports || []).map(e => e.name));

      for (const f of (r.functions || [])) {
        const lc = f.endLine - f.startLine + 1;
        if (lc >= 10 || en.has(f.name)) {
          const fid = 'function:' + fp + ':' + f.name;
          nodes.push({
            id: fid, type: 'function', name: f.name, filePath: fp,
            lineRange: [f.startLine, f.endLine],
            summary: fsum(f.name), tags: ftag(f.name),
            complexity: lc < 30 ? 'simple' : 'moderate'
          });
          edges.push({ source: 'file:' + fp, target: fid, type: 'contains', direction: 'forward', weight: 1.0 });
          if (en.has(f.name))
            edges.push({ source: 'file:' + fp, target: fid, type: 'exports', direction: 'forward', weight: 0.8 });
        }
      }

      for (const c of (r.classes || [])) {
        const lc = c.endLine - c.startLine + 1;
        if (lc >= 20 || (c.methods || []).length >= 2 || en.has(c.name)) {
          const cid = 'class:' + fp + ':' + c.name;
          nodes.push({
            id: cid, type: 'class', name: c.name, filePath: fp,
            lineRange: [c.startLine, c.endLine],
            summary: csum(c.name, c), tags: ctag(c.name),
            complexity: lc < 30 ? 'simple' : 'moderate'
          });
          edges.push({ source: 'file:' + fp, target: cid, type: 'contains', direction: 'forward', weight: 1.0 });
          if (en.has(c.name))
            edges.push({ source: 'file:' + fp, target: cid, type: 'exports', direction: 'forward', weight: 0.8 });
        }
      }
    }

    // Import edges
    const imports = batch.batchImportData[fp] || [];
    for (const ip of imports) {
      edges.push({ source: 'file:' + fp, target: 'file:' + ip, type: 'imports', direction: 'forward', weight: 0.7 });
    }

    // Non-code edges
    if (cat === 'docs') {
      if (fp.includes('uniproton'))
        edges.push({ source: type + ':' + fp, target: 'file:adapter/khdf/uniproton/BUILD.gn', type: 'documents', direction: 'forward', weight: 0.5 });
      else if (fp.includes('uhdf'))
        edges.push({ source: type + ':' + fp, target: 'file:adapter/uhdf/manager/BUILD.gn', type: 'documents', direction: 'forward', weight: 0.5 });
    }
    if (cat === 'infra' && fp.endsWith('Makefile')) {
      if (fp.includes('liteos/platform'))
        edges.push({ source: type + ':' + fp, target: 'file:adapter/khdf/liteos/platform/BUILD.gn', type: 'depends_on', direction: 'forward', weight: 0.6 });
      else if (fp.includes('liteos/test'))
        edges.push({ source: type + ':' + fp, target: 'file:adapter/khdf/liteos/test/BUILD.gn', type: 'depends_on', direction: 'forward', weight: 0.6 });
    }
  }

  // Cross-file call edges (within batch)
  const seen = new Set();
  for (const fe of batch.files) {
    const fp = fe.path;
    const r = rmap[fp];
    if (!r || !r.callGraph) continue;
    for (const cg of r.callGraph) {
      const cf = f2f[cg.callee];
      if (cf && cf !== fp) {
        const k = fp + ':' + cg.caller + '->' + cf + ':' + cg.callee;
        if (!seen.has(k)) {
          seen.add(k);
          edges.push({
            source: 'function:' + fp + ':' + cg.caller,
            target: 'function:' + cf + ':' + cg.callee,
            type: 'calls', direction: 'forward', weight: 0.8
          });
        }
      }
    }
  }

  return { nodes, edges };
}

function writeBatch(nodes, edges, batchIndex) {
  const es = new Set();
  const ce = [];
  for (const e of edges) {
    const k = e.source + '||' + e.target + '||' + e.type;
    if (!es.has(k) && e.source !== e.target) { es.add(k); ce.push(e); }
  }
  const nc = nodes.length, ec = ce.length;
  if (nc <= 60 && ec <= 120) {
    S(I + '/batch-' + batchIndex + '.json', { nodes, edges: ce });
    console.log('  batch-' + batchIndex + '.json: ' + nc + ' nodes, ' + ec + ' edges');
  } else {
    const pc = Math.max(Math.ceil(nc / 60), Math.ceil(ec / 120));
    const fileTypes = new Set(['file','config','document','service','pipeline','schema','resource','table','endpoint']);
    const fileNodes = nodes.filter(n => fileTypes.has(n.type)).sort((a,b) => a.filePath.localeCompare(b.filePath));
    const cs = Math.ceil(fileNodes.length / pc);
    const chunks = [];
    for (let i = 0; i < fileNodes.length; i += cs) chunks.push(fileNodes.slice(i, i + cs));
    while (chunks.length < pc) chunks.push([]);
    const assigned = new Set();
    const partResults = [];
    for (let k = 0; k < chunks.length; k++) {
      const chunkPaths = new Set(chunks[k].map(n => n.filePath));
      const seenIds = new Set();
      const pn = [];
      for (const n of nodes) {
        if (chunkPaths.has(n.filePath) && !seenIds.has(n.id)) {
          seenIds.add(n.id); assigned.add(n.id);
          pn.push(n);
        }
      }
      const pids = new Set(pn.map(n => n.id));
      const pe = ce.filter(e => pids.has(e.source));
      partResults.push({nodes:pn, edges:pe, partNum:k+1});
    }
    // Add any unassigned nodes to the last part
    const lastPart = partResults[partResults.length-1];
    for (const n of nodes) {
      if (!assigned.has(n.id)) {
        lastPart.nodes.push(n);
        assigned.add(n.id);
      }
    }
    // Rewrite edges for last part to include new nodes
    const lastPids = new Set(lastPart.nodes.map(n => n.id));
    lastPart.edges = ce.filter(e => lastPids.has(e.source));
    for (const pr of partResults) {
      S(I + '/batch-' + batchIndex + '-part-' + pr.partNum + '.json', { nodes: pr.nodes, edges: pr.edges });
      console.log('  batch-' + batchIndex + '-part-' + pr.partNum + '.json: ' + pr.nodes.length + ' nodes, ' + pr.edges.length + ' edges');
    }
  }
}

// Main
const dispatch = L(T + '/dispatch-group-4.json');

for (const batch of dispatch.batches) {
  const bi = batch.batchIndex;
  console.log('\nProcessing batch ' + bi + '...');
  const extraction = L(T + '/ua-file-extract-results-' + bi + '.json');
  console.log('  Loaded: ' + extraction.filesAnalyzed + ' files');

  const { nodes, edges } = processBatch(batch, extraction);
  console.log('  Generated: ' + nodes.length + ' nodes, ' + edges.length + ' edges');

  const biData = batch.batchImportData;
  const expImports = Object.values(biData).reduce((s, v) => s + v.length, 0);
  const actImports = edges.filter(e => e.type === 'imports').length;
  if (expImports !== actImports)
    console.log('  WARNING: expected ' + expImports + ' import edges, got ' + actImports);
  else
    console.log('  Import edges OK: ' + actImports);

  writeBatch(nodes, edges, bi);
}

console.log('\nAll batches processed!');
