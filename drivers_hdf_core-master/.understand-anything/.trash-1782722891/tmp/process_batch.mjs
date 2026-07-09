import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, basename } from 'path';

const PROJECT_ROOT = "D:/driver/drivers_hdf_core-master";

function loadJSON(path) {
    return JSON.parse(readFileSync(path, 'utf-8'));
}

function getFileSummary(path) {
    const p = path.toLowerCase();
    if (p.includes('sensor_config_parser.h')) return '传感器配置解析器头文件，定义传感器寄存器配置解析接口和数据结构。';
    if (p.includes('sensor_config_parser.c')) return '传感器配置解析器实现，负责解析HCS配置文件中的寄存器组、总线参数和方向映射等传感器配置信息。';
    if (p.includes('sensor_config_controller.c')) return '传感器配置控制器实现，提供寄存器读写的操作回调集合，支持位运算更新、扩展缓冲区读写等底层操作。';
    if (p.includes('sensor_device_manager.h')) return '传感器设备管理器头文件，声明传感器设备的增删、事件上报和命令分发接口。';
    if (p.includes('sensor_device_manager.c')) return '传感器设备管理器核心实现，管理传感器设备链表，处理设备注册/注销、数据采集和命令路由分发。';
    if (p.includes('sensor_platform_if.c')) return '传感器平台接口层实现，封装I2C和SPI总线的读写操作及引脚复用设置。';
    if (p.includes('sensor_platform_if.h')) return '传感器平台接口头文件，声明通用传感器读写和引脚复用操作的接口。';
    if (p.includes('sensor_device_if.h')) return '传感器设备接口头文件，定义传感器驱动对外交互的基本接口结构。';
    if (p.includes('sensor_device_type.h')) return '传感器设备类型定义头文件，声明传感器设备信息结构、命令码和数据类型枚举。';
    if (p.includes('sensor_gas_driver')) {
        if (p.endsWith('.h')) return '气体传感器驱动头文件，定义气体传感器驱动数据结构、操作接口和注册入口。';
        return '气体传感器驱动实现，包含传感器数据采集定时器、工作队列处理及芯片操作注册机制。';
    }
    if (p.includes('sensor_gyro_driver')) {
        if (p.endsWith('.h')) return '陀螺仪传感器驱动头文件，定义陀螺仪驱动数据结构和初始化接口。';
        return '陀螺仪传感器驱动实现，提供使能/禁用、批处理、模式切换及定时采样上报功能。';
    }
    if (p.includes('sensor_hall_driver')) {
        if (p.endsWith('.h')) return '霍尔传感器驱动头文件，定义霍尔传感器驱动数据结构和入口。';
        return '霍尔传感器驱动实现，支持霍尔效应传感器的中断和定时复合数据采集策略。';
    }
    if (p.includes('sensor_humidity_driver')) {
        if (p.endsWith('.h')) return '湿度传感器驱动头文件，定义湿度传感器驱动数据结构和初始化接口。';
        return '湿度传感器驱动实现，提供湿度数据周期性采集、定时器驱动采样和事件上报功能。';
    }
    if (p.includes('sensor_magnetic_driver')) {
        if (p.endsWith('.h')) return '磁力传感器驱动头文件，定义磁力传感器驱动数据结构和操作入口。';
        return '磁力传感器驱动实现，支持地磁数据定时采样、校准参数下发和方向映射功能。';
    }
    if (p.includes('sensor_pedometer_driver')) {
        if (p.endsWith('.h')) return '计步传感器驱动头文件，定义计步传感器驱动数据结构和接口。';
        return '计步传感器驱动实现，提供步数数据采集定时器、使能控制和事件上报功能。';
    }
    if (p.includes('sensor_ppg_config')) {
        if (p.endsWith('.h')) return 'PPG光电容积传感器配置头文件，定义PPG专用配置数据结构和操作接口。';
        return 'PPG光电容积传感器配置实现，处理PPG传感器的寄存器组配置、模式设置和参数解析。';
    }
    if (p.includes('sensor_ppg_driver')) {
        if (p.endsWith('.h')) return 'PPG传感器驱动头文件，定义PPG驱动数据结构和入口。';
        return 'PPG心率传感器驱动实现，支持光电容积脉搏波的定时采样、使能控制和数据上报。';
    }
    if (p.includes('sensor_proximity_driver')) {
        if (p.endsWith('.h')) return '接近光传感器驱动头文件，定义接近光驱动数据结构和接口。';
        return '接近光传感器驱动实现，提供接近/远离事件的定时检测和数据上报功能。';
    }
    if (p.includes('sensor_temperature_driver')) {
        if (p.endsWith('.h')) return '温度传感器驱动头文件，定义温度驱动数据结构和初始化接口。';
        return '温度传感器驱动实现，支持环境温度数据周期性采样和事件上报功能。';
    }
    if (p.includes('mmc_block')) {
        if (p.endsWith('.h')) return 'MMC块设备头文件，定义eMMC/SD块设备操作的数据结构和接口。';
        return 'MMC块设备实现，处理块设备请求队列和I/O操作。';
    }
    if (p.includes('mmc_caps.h')) return 'MMC能力集定义头文件，声明MMC控制器和设备的硬件能力标志位与特性集合。';
    if (p.includes('mmc_corex.h')) return 'MMC核心扩展头文件，定义MMC子系统扩展的数据结构、CMD队列和DMA操作接口。';
    if (p.includes('mmc_dispatch')) {
        if (p.endsWith('.h')) return 'MMC命令分发头文件，声明MMC请求分发的回调接口。';
        return 'MMC命令分发实现，负责将MMC请求路由到对应的处理函数。';
    }
    if (p.includes('mmc_emmc')) {
        if (p.endsWith('.h')) return 'eMMC协议头文件，定义eMMC特有命令、寄存器和扩展功能接口。';
        return 'eMMC设备实现，提供eMMC初始化和协议相关的操作支持。';
    }
    if (p.includes('emmc_if.c')) return 'eMMC接口层实现，提供eMMC设备与上层存储框架的对接接口。';
    if (p.includes('mmc_protocol')) {
        if (p.endsWith('.h')) return 'MMC协议定义头文件，声明MMC/eMMC/SD协议的命令码、响应类型、寄存器地址和时序参数。';
        return 'MMC协议层实现，包含MMC/eMMC协议命令构造、响应解析和时序处理逻辑。';
    }
    if (p.includes('mmc_sd.h')) return 'SD卡协议头文件，定义SD卡特有命令、寄存器偏移和应用命令接口。';
    if (p.includes('mmc_sdio')) {
        if (p.endsWith('.h')) return 'SDIO协议头文件，定义SDIO设备命令、功能号和I/O操作接口。';
        return 'SDIO协议实现，处理SDIO设备的初始化和数据传输操作。';
    }
    if (p.includes('mmc_core.c')) return 'MMC核心实现，包含MMC/eMMC/SD/SDIO控制器的主流程，处理设备识别、初始化、数据传输和错误恢复。';
    if (p.includes('mmc_if.c')) return 'MMC接口层实现，提供MMC子系统与上层的统一接口入口。';
    if (p.includes('sdio_if.c')) return 'SDIO接口层实现，提供SDIO设备的注册和接口适配功能。';
    if (p.includes('mtd_block')) {
        if (p.endsWith('.h')) return 'MTD块设备头文件，定义MTD块设备转换层的数据结构和操作接口。';
        return 'MTD块设备实现，将MTD原始设备封装为块设备供文件系统使用。';
    }
    if (p.includes('mtd_char')) {
        if (p.endsWith('.h')) return 'MTD字符设备头文件，定义MTD字符设备的操作接口。';
        return 'MTD字符设备实现，提供MTD设备的字符设备读写访问。';
    }
    if (p.includes('mtd_core')) {
        if (p.endsWith('.h')) return 'MTD核心头文件，定义MTD子系统的核心数据结构、分区管理和坏块处理接口。';
        return 'MTD核心实现，管理MTD设备注册、分区划分和设备访问的统一调度。';
    }
    if (p.includes('mtd_nand.h')) return 'MTD NAND闪存头文件，定义NAND闪存设备的专用操作接口和数据结构。';
    if (p.includes('mtd_spi_common')) {
        if (p.endsWith('.h')) return 'MTD SPI公共头文件，定义SPI闪存通用的命令集、状态寄存器和操作接口。';
        return 'MTD SPI公共实现，提供SPI NOR和SPI NAND共用的底层操作函数。';
    }
    if (p.includes('mtd_spi_nand.h')) return 'MTD SPI NAND头文件，定义SPI NAND闪存的专用操作接口和配置参数。';
    if (p.includes('mtd_spi_nor.h')) return 'MTD SPI NOR头文件，定义SPI NOR闪存的专用操作接口和闪存参数表。';
    if (p.includes('mtd_user.h')) return 'MTD用户接口头文件，声明MTD设备对用户空间的访问接口。';
    if (p.includes('hdf_usb_net_manager.h')) return 'USB网络管理器头文件，定义USB网络设备管理的数据结构和函数接口。';
    if (p.includes('hdf_usb_pnp_manage.h')) return 'USB即插即用管理头文件，定义USB设备插入/拔出事件的检测和管理接口。';
    if (p.includes('usb_ddk_pnp_loader')) {
        if (p.endsWith('.h')) return 'USB DDK即插即用加载器头文件，声明USB设备驱动的动态加载接口。';
        return 'USB DDK即插即用加载器实现，根据USB设备匹配信息动态加载对应的HDF驱动。';
    }
    if (p.includes('usb_pnp_manager.h')) return 'USB即插即用管理器头文件，定义USB PNP设备的通用管理接口。';
    if (p.includes('usb_wrapper')) {
        if (p.endsWith('.h')) return 'USB封装层头文件，为USB操作提供统一的C/C++封装接口。';
        return 'USB封装层实现，桥接C++和C的USB操作接口，提供统一的封装适配。';
    }
    if (p.includes('device_info.hcs')) return '设备信息HCS配置文件，声明系统中各设备的节点信息和属性配置。';
    if (p.includes('uart_config.hcs')) return 'UART配置HCS文件，定义UART串口的波特率、数据位、停止位等硬件参数配置。';
    if (p.includes('BUILD.gn')) {
        if (p.includes('dev/')) return 'UART设备层BUILD.gn构建文件，定义UART设备侧模块的编译目标、源文件和依赖关系。';
        if (p.includes('dispatch/')) return 'UART分发层BUILD.gn构建文件，定义UART命令分发模块的编译配置和依赖。';
        if (p.includes('src/')) return 'UART源文件BUILD.gn构建文件，定义UART示例实现的编译入口和链接依赖。';
        return 'UART示例平台BUILD.gn构建文件，定义UART采样代码的整体编译配置。';
    }
    if (p.includes('hello_uart_dev.c')) return 'UART设备简单示例实现，演示基本的UART设备初始化和操作流程。';
    if (p.includes('buf_fifo')) {
        if (p.endsWith('.h')) return '环形缓冲区头文件，定义FIFO缓冲区的数据结构和操作接口。';
        return '环形缓冲区实现，提供FIFO缓冲区的初始化、读写和状态查询功能。';
    }
    if (p.includes('uart_dev_sample')) {
        if (p.endsWith('.h')) return 'UART设备示例头文件，定义UART示例设备的数据结构和接口声明。';
        return 'UART设备示例实现，展示UART设备驱动的完整实现包括收发和中断处理。';
    }
    if (p.includes('uart_dispatch_sample')) {
        if (p.endsWith('.h')) return 'UART分发示例头文件，声明UART命令分发回调接口。';
        return 'UART分发示例实现，展示UART命令分发的路由机制和回调注册。';
    }
    if (p.includes('uart_pl011_sample')) {
        if (p.endsWith('.h')) return 'PL011 UART控制器示例头文件，定义PL011串口硬件的寄存器映射和参数配置。';
        return 'PL011 UART控制器示例实现，操作PL011硬件寄存器的读写和配置。';
    }
    if (p.includes('uart_sample.c')) return 'UART完整示例驱动入口，整合设备层、分发层和PL011控制器层，演示完整的UART驱动开发流程。';
    if (p.includes('Kconfig')) return 'UART示例Kconfig构建选项文件，定义UART采样代码的编译开关和配置选项。';
    if (p.includes('adc_core')) {
        if (p.endsWith('.h')) return 'ADC核心头文件，定义模数转换器的核心数据结构和操作接口。';
        return 'ADC核心实现，管理ADC设备注册、通道配置和采样转换操作。';
    }
    if (p.includes('adc_if_u.c')) return 'ADC用户态接口实现，提供ADC设备用户态访问的适配层。';
    if (p.includes('adc_if.c')) return 'ADC接口层实现，提供ADC设备与上层服务的对接接口。';
    if (p.includes('can_client')) {
        if (p.endsWith('.h')) return 'CAN客户端头文件，定义CAN总线客户端的数据结构和通信接口。';
        return 'CAN客户端实现，处理CAN消息的发送和接收逻辑。';
    }
    if (p.includes('can_core')) {
        if (p.endsWith('.h')) return 'CAN核心头文件，定义CAN控制器的核心操作接口、帧格式和速率配置。';
        return 'CAN核心实现，管理CAN控制器设备注册、速率配置和数据传输。';
    }
    if (p.includes('can_if.c')) return 'CAN接口层实现，提供CAN总线与上层服务的对接入口。';
    if (p.includes('can_mail')) {
        if (p.endsWith('.h')) return 'CAN邮箱头文件，定义CAN邮箱通信的地址和消息格式。';
        return 'CAN邮箱实现，管理CAN邮箱的分配、消息收发和状态维护。';
    }
    if (p.includes('can_manager')) {
        if (p.endsWith('.h')) return 'CAN管理器头文件，定义CAN总线设备的全局管理接口。';
        return 'CAN管理器实现，负责CAN控制器实例的全局注册、查找和生命周期管理。';
    }
    if (p.includes('can_msg')) {
        if (p.endsWith('.h')) return 'CAN消息头文件，定义CAN消息帧的数据结构和过滤规则。';
        return 'CAN消息实现，提供CAN消息帧的构造、解析和过滤匹配操作。';
    }
    if (p.includes('can_service')) {
        if (p.endsWith('.h')) return 'CAN服务头文件，定义CAN总线服务的注册和管理接口。';
        return 'CAN服务实现，管理CAN服务的注册和命令分发。';
    }
    if (p.includes('clock_core')) {
        if (p.endsWith('.h')) return '时钟核心头文件，定义时钟控制器的核心数据结构和操作接口。';
        return '时钟核心实现，管理时钟源注册、频率配置和时钟门控操作。';
    }
    if (p.includes('dac_core.h')) return 'DAC核心头文件，定义数模转换器的核心数据结构和操作接口。';
    if (p.includes('dmac_core.h')) return 'DMA核心头文件，定义直接内存访问控制器的传输通道、描述符和配置接口。';
    if (p.includes('platform_core.h')) return '平台核心头文件，定义HDF平台驱动框架的核心数据结构和设备管理宏。';
    if (p.includes('platform_device.h')) return '平台设备头文件，定义平台设备的数据结构、属性描述和管理操作接口。';
    if (p.includes('platform_dumper.h')) return '平台调试转储头文件，定义平台设备状态转储和调试信息输出接口。';
    if (p.includes('platform_errno.h')) return '平台错误码头文件，定义平台驱动层的错误码枚举和错误处理宏。';
    if (p.includes('platform_event.h')) return '平台事件头文件，定义平台设备的事件类型、事件数据结构和事件通知机制。';
    if (p.includes('platform_listener_common.h')) return '平台监听器公共头文件，定义事件监听器的通用回调类型和注册接口。';
    if (p.includes('platform_listener_u.h')) return '平台用户态监听器头文件，定义用户态进程对平台事件监听的回调接口。';
    if (p.includes('platform_log.h')) return '平台日志头文件，定义平台层的日志输出宏和级别控制。';
    if (p.includes('platform_manager.h')) return '平台管理器头文件，定义全局平台设备管理器，负责设备的集中注册、查找和配置绑定。';
    if (p.includes('platform_queue.h')) return '平台队列头文件，定义平台层使用的队列数据结构和操作接口。';
    if (p.includes('platform_trace.h')) return '平台跟踪头文件，定义平台层的性能跟踪和调用链记录接口。';
    if (p.includes('gpio_core.h')) return 'GPIO核心头文件，定义通用输入输出引脚的控制接口、中断配置和引脚管理数据结构。';
    if (p.includes('gpio_service.h')) return 'GPIO服务头文件，定义GPIO服务的注册、查找和命令分发接口。';
    if (p.includes('hdmi_cec.h')) return 'HDMI CEC协议头文件，定义消费电子控制协议的帧格式、操作码和消息处理接口。';
    if (p.includes('hdmi_common.h')) return 'HDMI公共头文件，定义HDMI通用的枚举类型、常量定义和公用数据结构。';
    if (p.includes('hdmi_core.h')) return 'HDMI核心头文件，定义HDMI控制器的核心数据接口、模式管理和传输配置。';
    if (p.includes('hdmi_ddc.h')) return 'HDMI DDC头文件，定义显示数据通道的I2C通信和EDID读取接口。';
    if (p.includes('hdmi_dfm.h')) return 'HDMI DFM头文件，定义HDMI驱动故障管理的数据结构和诊断接口。';
    if (p.includes('hdmi_dispatch.h')) return 'HDMI分发头文件，声明HDMI命令分发的回调接口和路由函数。';
    if (p.includes('hdmi_edid.h')) return 'HDMI EDID头文件，定义扩展显示标识数据的解析结构、块类型和解析接口。';
    if (p.includes('hdmi_event.h')) return 'HDMI事件头文件，定义HDMI热插拔、连接状态变化等事件类型和回调。';
    if (p.includes('hdmi_frl.h')) return 'HDMI FRL头文件，定义固定速率链路的训练过程、速率配置和链路管理接口。';
    if (p.includes('hdmi_hdcp.h')) return 'HDMI HDCP头文件，定义高带宽数字内容保护协议的认证过程和密钥管理接口。';
    if (p.includes('hdmi_hdr.h')) return 'HDMI HDR头文件，定义高动态范围视频的元数据、信息帧和传输接口。';
    if (p.includes('hdmi_infoframe.h')) return 'HDMI InfoFrame头文件，定义AVI、音频、厂商特定等各类信息帧的包结构和封装接口。';
    if (p.includes('hdmi_ncts.h')) return 'HDMI NCTS头文件，定义音频时钟再生相关的N/CTS参数计算和配置接口。';
    if (p.includes('hdmi_scdc.h')) return 'HDMI SCDC头文件，定义状态与控制数据通道的寄存器映射和读写操作接口。';
    if (p.includes('i2c_core.h')) return 'I2C核心头文件，定义I2C总线控制器的核心操作接口、传输消息结构和时序配置。';
    if (p.includes('i2c_msg.h')) return 'I2C消息头文件，定义I2C传输消息块的数据结构和标志位。';
    if (p.includes('i2c_service.h')) return 'I2C服务头文件，定义I2C总线服务的注册和命令管理接口。';
    if (p.includes('i2s_core.h')) return 'I2S核心头文件，定义集成电路内置音频总线的采样率、位宽和通道配置接口。';
    if (p.includes('i3c_core.h')) return 'I3C核心头文件，定义改进型集成电路总线的核心数据接口、CCC命令和动态地址分配。';
    if (p.includes('mipi_csi_core.h')) return 'MIPI CSI核心头文件，定义摄像头串行接口的通道配置、数据格式和虚拟通道管理。';
    if (p.includes('mipi_csi_dev.h')) return 'MIPI CSI设备头文件，定义CSI摄像头设备的属性和配置接口。';
    if (p.includes('mipi_dsi_core.h')) return 'MIPI DSI核心头文件，定义显示串行接口的通道管理、命令模式和视频模式配置。';
    if (p.includes('pcie_core.h')) return 'PCIe核心头文件，定义PCI Express总线的配置空间、BAR空间管理和中断配置接口。';
    if (p.includes('pcie_dispatch.h')) return 'PCIe分发头文件，声明PCIe命令分发和回调注册接口。';
    if (p.includes('pin_core.h')) return '引脚核心头文件，定义引脚复用和引脚控制的通用操作接口。';
    if (p.includes('pwm_core.h')) return 'PWM核心头文件，定义脉宽调制器的周期、占空比和极性配置接口。';
    if (p.includes('regulator_core.h')) return '电源管理核心头文件，定义电压调节器的操作接口、约束管理和电压范围配置。';
    if (p.includes('regulator_tree_mgr.h')) return '电源树管理器头文件，定义多级电源的树形依赖关系和级联管理接口。';
    if (p.includes('rtc_core.h')) return 'RTC核心头文件，定义实时时钟的时间读写、闹钟设置和中断配置接口。';
    if (p.includes('spi_core.h') && !p.includes('mtd')) return 'SPI核心头文件，定义串行外设接口的模式、速率、位宽和传输操作接口。';
    if (p.includes('spi_service.h')) return 'SPI服务头文件，定义SPI总线服务的注册和命令分发接口。';
    if (p.includes('timer_core.h')) return '定时器核心头文件，定义硬件定时器的创建、启动、超时回调和精度控制接口。';
    if (p.includes('uart_core.h')) return 'UART核心头文件，定义通用异步收发器的波特率、数据格式、流控和操作接口。';
    if (p.includes('watchdog_core.h')) return '看门狗核心头文件，定义看门狗定时器的超时设置、喂狗操作和复位模式接口。';
    return 'HDF框架源文件，提供驱动功能实现。';
}

function getFileTags(path) {
    const p = path.toLowerCase();
    const tags = [];
    if (p.endsWith('.h')) { tags.push('头文件'); tags.push('接口定义'); }
    else if (p.endsWith('.c')) { tags.push('驱动实现'); tags.push('c-source'); }
    else if (p.endsWith('.cpp')) tags.push('c++-wrapper');

    if (p.includes('sensor')) { tags.push('传感器'); if (p.includes('config')) tags.push('配置解析'); if (p.includes('driver')) tags.push('设备驱动'); }
    else if (p.includes('mmc')) { tags.push('存储'); tags.push('mmc'); if (p.includes('protocol')) tags.push('协议层'); }
    else if (p.includes('mtd')) { tags.push('存储'); tags.push('mtd'); if (p.includes('spi')) tags.push('spi-flash'); }
    else if (p.includes('usb')) { tags.push('usb'); tags.push('设备管理'); }
    else if (p.includes('uart')) { tags.push('串口'); tags.push('示例代码'); }
    else if (p.endsWith('.gn')) { tags.push('构建系统'); tags.push('gn'); }
    else if (p.includes('adc')) tags.push('adc');
    else if (p.includes('can')) tags.push('can-bus');
    else if (p.includes('clock')) tags.push('时钟');
    else if (p.includes('dac')) tags.push('dac');
    else if (p.includes('dma')) tags.push('dma');
    else if (p.includes('gpio')) tags.push('gpio');
    else if (p.includes('hdmi')) tags.push('hdmi');
    else if (p.includes('i2c') && !p.includes('i2s') && !p.includes('i3c')) tags.push('i2c');
    else if (p.includes('i2s')) tags.push('i2s');
    else if (p.includes('i3c')) tags.push('i3c');
    else if (p.includes('mipi')) tags.push('mipi');
    else if (p.includes('pcie')) tags.push('pcie');
    else if (p.includes('pin')) tags.push('引脚');
    else if (p.includes('pwm')) tags.push('pwm');
    else if (p.includes('regulator')) tags.push('电源管理');
    else if (p.includes('rtc')) tags.push('rtc');
    else if (p.includes('spi')) tags.push('spi');
    else if (p.includes('timer')) tags.push('定时器');
    else if (p.includes('watchdog')) tags.push('看门狗');
    else if (p.includes('platform') || p.includes('fwk')) tags.push('平台框架');

    if (p.endsWith('.hcs')) { tags.length = 0; tags.push('配置文件', 'hcs', '设备信息'); }
    if (p.endsWith('.gn')) { tags.length = 0; tags.push('构建系统', '编译配置'); }

    while (tags.length < 3) tags.push('hdf');
    return tags.slice(0, 5);
}

function getFunctionSummary(fname, filePath) {
    if (fname === 'SensorOpsNop') return '空操作回调，占位用。';
    if (fname === 'SensorOpsRead') return '执行传感器寄存器读操作并校验结果。';
    if (fname === 'GetSensorRegRealValueMask') return '获取传感器寄存器的真实值与掩码计算。';
    if (fname === 'SensorOpsWrite') return '执行传感器寄存器写操作，支持掩码处理。';
    if (fname === 'SensorOpsReadCheck') return '执行传感器寄存器读操作，进行值校验。';
    if (fname === 'SensorBitwiseCalculate') return '对传感器寄存器值执行位运算计算。';
    if (fname === 'SensorOpsUpdateBitwise') return '以位运算方式更新传感器寄存器值。';
    if (fname === 'SensorOpsExtBuffRead') return '通过扩展缓冲区批量读取传感器数据。';
    if (fname === 'SensorOpsExtBuffWrite') return '通过扩展缓冲区批量写入传感器寄存器。';
    if (fname === 'SetSensorRegCfgArray') return '批量设置传感器寄存器组配置数据。';
    if (fname === 'SetSensorRegCfgArrayByBuff') return '通过缓冲区批量设置传感器寄存器组。';
    if (fname === 'ReadSensorRegCfgArray') return '批量读取传感器寄存器组数据。';
    if (fname === 'WriteSensorRegCfgArray') return '批量写入传感器寄存器组数据。';
    if (fname === 'GetSensorRegGroupNameIndex') return '获取传感器寄存器组名称对应的索引。';
    if (fname === 'ReleaseSensorAllRegConfig') return '释放传感器所有寄存器配置的分配内存。';
    if (fname === 'ParseSensorRegItem') return '解析HCS配置中的单个寄存器项。';
    if (fname === 'ParseSensorRegGroup') return '解析HCS配置中的寄存器组，将各寄存器项填充到组结构中。';
    if (fname === 'ParseSensorRegConfig') return '解析HCS配置中所有传感器寄存器组配置。';
    if (fname === 'GetSensorI2cHandle') return '获取传感器的I2C总线操作句柄。';
    if (fname === 'GetSensorSpiHandle') return '获取传感器的SPI总线操作句柄。';
    if (fname === 'GetSensorBusHandle') return '根据总线类型获取传感器总线句柄（I2C或SPI）。';
    if (fname === 'ReleaseSensorBusHandle') return '释放传感器总线句柄和关闭总线连接。';
    if (fname === 'DetectSensorDevice') return '通过总线读取设备ID检测传感器设备是否存在。';
    if (fname === 'ParseSensorString') return '解析HCS配置中的传感器字符串属性。';
    if (fname === 'ParseSensorValue') return '解析HCS配置中的传感器数值属性（uint16/32/64）。';
    if (fname === 'ParseSensorInfo') return '解析传感器基础信息（字符串和数值属性）。';
    if (fname === 'ParseSensorSpiBus') return '解析SPI总线配置参数（模式、速率、位宽等）。';
    if (fname === 'ParseSensorBus') return '解析传感器总线配置（I2C地址/SPI参数）。';
    if (fname === 'ParseSensorAttr') return '解析传感器属性配置（名称、最大/最小范围等）。';
    if (fname === 'ReleaseSensorDirectionConfig') return '释放传感器方向映射配置内存。';
    if (fname === 'ParseSensorDirection') return '解析传感器数据方向映射配置。';
    if (fname === 'SensorRawDataToRemapData') return '将传感器原始数据根据方向映射转换为重映射数据。';
    if (fname === 'GetSensorBaseConfigData') return '获取传感器基础配置数据的入口函数，依次解析信息、总线和属性。';
    if (fname === 'AddSensorDevice') return '向全局管理器中添加一个传感器设备节点。';
    if (fname === 'DeleteSensorDevice') return '从全局管理器中删除指定传感器设备。';
    if (fname === 'ReportSensorEvent') return '向HDF框架上报传感器数据事件。';
    if (fname === 'GetAllSensorInfo') return '获取当前注册的所有传感器设备信息列表。';
    if (fname === 'Enable') return '使能传感器设备的数据采集。';
    if (fname === 'Disable') return '禁用传感器设备的数据采集。';
    if (fname === 'SetBatch') return '设置传感器批量采样参数和时间间隔。';
    if (fname === 'SetMode') return '设置传感器工作模式。';
    if (fname === 'SetOption') return '设置传感器可选参数。';
    if (fname === 'ReadData') return '从传感器设备读取当前采集数据。';
    if (fname === 'DispatchCmdHandle') return '分派传感器命令到对应的处理函数。';
    if (fname === 'DispatchSensor') return '传感器命令入口分发函数。';
    if (fname === 'BindSensorDevManager') return '绑定传感器设备管理器驱动。';
    if (fname === 'InitSensorDevManager') return '初始化传感器设备管理器，分配资源并初始化互斥锁。';
    if (fname === 'ReleaseSensorDevManager') return '释放传感器设备管理器资源，注销所有设备并销毁互斥锁。';
    if (fname === 'ReadSensor') return '通过I2C或SPI总线从传感器读取数据。';
    if (fname === 'WriteSensor') return '通过I2C或SPI总线向传感器写入数据。';
    if (fname === 'SetSensorPinMux') return '设置传感器引脚复用功能（I/O内存映射方式）。';

    const nl = fname.toLowerCase();
    if (nl.endsWith('registerchipops')) return '注册芯片厂商提供的底层操作函数集。';
    if (nl.includes('dataworkentry')) return '数据采集工作队列回调入口，读取数据并上报事件。';
    if (nl.includes('timerentry')) return '定时器触发回调，启动下一次数据采集周期。';
    if (nl.includes('init') && nl.includes('data')) return '初始化传感器驱动的工作队列和定时器。';
    if (nl.includes('set') && nl.includes('enable')) return '使能传感器，下发寄存器配置并启动定时采样。';
    if (nl.includes('set') && nl.includes('disable')) return '禁用传感器，停止定时采样并清理寄存器配置。';
    if (nl.includes('set') && nl.includes('batch')) return '设置传感器采样间隔参数。';
    if (nl.includes('set') && nl.includes('mode')) return '设置传感器工作模式。';
    if (nl.includes('set') && nl.includes('option')) return '设置传感器附加选项。';
    if (nl.includes('dispatch')) return '传感器命令分发入口。';
    if (nl.includes('bind') && nl.includes('driver')) return '绑定传感器驱动设备。';
    if (nl.includes('init') && nl.includes('ops')) return '初始化传感器操作接口（从芯片ops拷贝）。';
    if (nl.includes('init') && nl.includes('after')) return '设备检测成功后初始化传感器配置和操作接口。';
    if (nl.includes('release') && nl.includes('cfg')) return '释放传感器配置数据和资源。';
    if (nl.includes('init') && nl.includes('driver')) return '传感器驱动初始化入口。';
    if (nl.includes('release') && nl.includes('driver')) return '传感器驱动资源释放。';
    if (nl.includes('read') && nl.includes('data')) return '读取传感器数据。';
    return `实现该文件中的${fname}功能。`;
}

function getFunctionTags(fname, filePath) {
    const nl = fname.toLowerCase();
    const tags = [];
    if (nl.includes('init')) tags.push('初始化');
    if (nl.includes('bind')) tags.push('绑定');
    if (nl.includes('release')) tags.push('资源释放');
    if (nl.includes('read')) tags.push('数据读取');
    if (nl.includes('write')) tags.push('数据写入');
    if (nl.includes('parse')) tags.push('配置解析');
    if (nl.includes('get')) tags.push('数据获取');
    if (nl.includes('set')) tags.push('配置设置');
    if (nl.includes('enable')) tags.push('使能');
    if (nl.includes('disable')) tags.push('禁用');
    if (nl.includes('dispatch')) tags.push('命令分发');
    if (nl.includes('report')) tags.push('事件上报');
    if (nl.includes('detect')) tags.push('设备检测');
    if (nl.includes('ops')) tags.push('操作接口');
    if (nl.includes('timer')) tags.push('定时器');
    if (nl.includes('batch')) tags.push('批量处理');
    if (nl.includes('mode')) tags.push('模式控制');
    if (nl.includes('option')) tags.push('参数配置');
    if (nl.includes('drv') || nl.includes('drive')) tags.push('驱动管理');
    if (nl.includes('data')) tags.push('数据处理');
    if (nl.includes('cfg') || nl.includes('config')) tags.push('配置管理');
    if (nl.includes('bus')) tags.push('总线操作');
    if (nl.includes('i2c')) tags.push('i2c');
    if (nl.includes('spi')) tags.push('spi');
    if (nl.includes('mem')) tags.push('内存管理');
    if (nl.includes('register')) tags.push('注册');
    if (nl.includes('delete') || nl.includes('remove')) tags.push('删除');
    if (nl.includes('direction')) tags.push('方向映射');
    if (nl.includes('remap') || nl.includes('raw')) tags.push('数据转换');
    if (tags.length === 0) tags.push('工具函数');
    return tags.slice(0, 4);
}

function isSignificant(func, path, exportsList) {
    const lines = func.endLine - func.startLine + 1;
    if (lines >= 10) return true;
    const exportNames = exportsList.map(e => e.name);
    if (exportNames.includes(func.name)) return true;
    return false;
}

function getComplexity(nonEmptyLines) {
    if (nonEmptyLines < 50) return 'simple';
    if (nonEmptyLines <= 200) return 'moderate';
    return 'complex';
}

function processBatch(batchIndex) {
    const inputPath = `${PROJECT_ROOT}/.understand-anything/tmp/ua-file-analyzer-input-${batchIndex}.json`;
    const extractPath = `${PROJECT_ROOT}/.understand-anything/tmp/ua-file-extract-results-${batchIndex}.json`;

    const inputData = loadJSON(inputPath);
    const extractData = loadJSON(extractPath);

    const batchImportData = inputData.batchImportData || {};
    const results = extractData.results || [];

    const nodes = [];
    const edges = [];
    const nodeIds = new Set();

    for (const result of results) {
        const path = result.path;
        const totalLines = result.totalLines;
        const nonEmpty = result.nonEmptyLines;
        const functions = result.functions || [];
        const classes = result.classes || [];
        const exports = result.exports || [];

        // File node
        const complexity = getComplexity(nonEmpty);
        const summary = getFileSummary(path);
        const tags = getFileTags(path);
        const name = basename(path);

        const fileNodeId = `file:${path}`;
        nodes.push({
            id: fileNodeId,
            type: "file",
            name: name,
            filePath: path,
            summary: summary,
            tags: tags,
            complexity: complexity
        });
        nodeIds.add(fileNodeId);

        // Function nodes
        for (const func of functions) {
            if (isSignificant(func, path, exports)) {
                const funcId = `function:${path}:${func.name}`;
                nodes.push({
                    id: funcId,
                    type: "function",
                    name: func.name,
                    filePath: path,
                    lineRange: [func.startLine, func.endLine],
                    summary: getFunctionSummary(func.name, path),
                    tags: getFunctionTags(func.name, path),
                    complexity: 'simple'
                });
                nodeIds.add(funcId);
                edges.push({
                    source: fileNodeId,
                    target: funcId,
                    type: "contains",
                    direction: "forward",
                    weight: 1.0
                });
            }
        }

        // Class nodes (only significant: exported or >= 20 lines)
        const exportNames = exports.map(e => e.name);
        for (const cls of classes) {
            const clsLines = cls.endLine > cls.startLine ? cls.endLine - cls.startLine + 1 : totalLines;
            if (exportNames.includes(cls.name) || clsLines >= 20) {
                const clsId = `class:${path}:${cls.name}`;
                nodes.push({
                    id: clsId,
                    type: "class",
                    name: cls.name,
                    filePath: path,
                    lineRange: [cls.startLine, cls.endLine],
                    summary: `${cls.name}数据结构，用于${name.replace('.c','').replace('.h','')}驱动中的状态管理。`,
                    tags: ['数据结构', '类型定义'],
                    complexity: 'simple'
                });
                nodeIds.add(clsId);
                edges.push({
                    source: fileNodeId,
                    target: clsId,
                    type: "contains",
                    direction: "forward",
                    weight: 1.0
                });
            }
        }

        // Export edges
        for (const exp of exports) {
            const targetId1 = `function:${path}:${exp.name}`;
            const targetId2 = `class:${path}:${exp.name}`;
            if (nodeIds.has(targetId1)) {
                edges.push({
                    source: fileNodeId,
                    target: targetId1,
                    type: "exports",
                    direction: "forward",
                    weight: 0.8
                });
            } else if (nodeIds.has(targetId2)) {
                edges.push({
                    source: fileNodeId,
                    target: targetId2,
                    type: "exports",
                    direction: "forward",
                    weight: 0.8
                });
            }
        }

        // Import edges
        const importTargets = batchImportData[path] || [];
        for (const importTarget of importTargets) {
            edges.push({
                source: fileNodeId,
                target: `file:${importTarget}`,
                type: "imports",
                direction: "forward",
                weight: 0.7
            });
        }
    }

    // Write output
    const intermediateDir = `${PROJECT_ROOT}/.understand-anything/intermediate`;
    mkdirSync(intermediateDir, { recursive: true });

    const nodeCount = nodes.length;
    const edgeCount = edges.length;

    if (nodeCount <= 60 && edgeCount <= 120) {
        const outputPath = `${intermediateDir}/batch-${batchIndex}.json`;
        writeFileSync(outputPath, JSON.stringify({ nodes, edges }, null, 2), 'utf-8');
        console.log(`Batch ${batchIndex}: 1 part, ${nodeCount} nodes, ${edgeCount} edges`);
    } else {
        const parts = Math.max(Math.ceil(nodeCount / 60), Math.ceil(edgeCount / 120));
        const filePaths = [...new Set(nodes.filter(n => n.filePath).map(n => n.filePath))].sort();
        const N = filePaths.length;
        const chunkSize = Math.ceil(N / parts);

        for (let k = 0; k < parts; k++) {
            const startIdx = k * chunkSize;
            const endIdx = Math.min(startIdx + chunkSize, N);
            const partFiles = new Set(filePaths.slice(startIdx, endIdx));

            const partNodes = nodes.filter(n => n.filePath ? partFiles.has(n.filePath) : true);
            const partNodeIds = new Set(partNodes.map(n => n.id));
            const partEdges = edges.filter(e => partNodeIds.has(e.source));

            const outputPath = `${intermediateDir}/batch-${batchIndex}-part-${k + 1}.json`;
            writeFileSync(outputPath, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2), 'utf-8');
            console.log(`Batch ${batchIndex}-part-${k + 1}: ${partNodes.length} nodes, ${partEdges.length} edges`);
        }
    }
}

// Run for all specified batch indices
const batchIndices = process.argv.slice(2);
for (const idx of batchIndices) {
    processBatch(parseInt(idx));
}
