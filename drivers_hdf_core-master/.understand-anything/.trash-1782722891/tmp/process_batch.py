#!/usr/bin/env python3
"""Process extraction results into final graph output."""
import json, sys, os

def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

PROJECT_ROOT = "D:/driver/drivers_hdf_core-master"

# Summary generators based on file patterns
def get_file_summary(path):
    p = path.lower()
    if 'sensor_config_parser.h' in p:
        return '传感器配置解析器头文件，定义传感器寄存器配置解析接口和数据结构。'
    elif 'sensor_config_parser.c' in p:
        return '传感器配置解析器实现，负责解析HCS配置文件中的寄存器组、总线参数和方向映射等传感器配置信息。'
    elif 'sensor_config_controller.c' in p:
        return '传感器配置控制器实现，提供寄存器读写的操作回调集合，支持位运算更新、扩展缓冲区读写等底层操作。'
    elif 'sensor_device_manager.h' in p:
        return '传感器设备管理器头文件，声明传感器设备的增删、事件上报和命令分发接口。'
    elif 'sensor_device_manager.c' in p:
        return '传感器设备管理器核心实现，管理传感器设备链表，处理设备注册/注销、数据采集和命令路由分发。'
    elif 'sensor_platform_if.c' in p:
        return '传感器平台接口层实现，封装I2C和SPI总线的读写操作及引脚复用设置。'
    elif 'sensor_platform_if.h' in p:
        return '传感器平台接口头文件，声明通用传感器读写和引脚复用操作的接口。'
    elif 'sensor_device_if.h' in p:
        return '传感器设备接口头文件，定义传感器驱动对外交互的基本接口结构。'
    elif 'sensor_device_type.h' in p:
        return '传感器设备类型定义头文件，声明传感器设备信息结构、命令码和数据类型枚举。'
    elif 'sensor_gas_driver' in p:
        if p.endswith('.h'): return '气体传感器驱动头文件，定义气体传感器驱动数据结构、操作接口和注册入口。'
        return '气体传感器驱动实现，包含传感器数据采集定时器、工作队列处理及芯片操作注册机制。'
    elif 'sensor_gyro_driver' in p:
        if p.endswith('.h'): return '陀螺仪传感器驱动头文件，定义陀螺仪驱动数据结构和初始化接口。'
        return '陀螺仪传感器驱动实现，提供使能/禁用、批处理、模式切换及定时采样上报功能。'
    elif 'sensor_hall_driver' in p:
        if p.endswith('.h'): return '霍尔传感器驱动头文件，定义霍尔传感器驱动数据结构和入口。'
        return '霍尔传感器驱动实现，支持霍尔效应传感器的中断和定时复合数据采集策略。'
    elif 'sensor_humidity_driver' in p:
        if p.endswith('.h'): return '湿度传感器驱动头文件，定义湿度传感器驱动数据结构和初始化接口。'
        return '湿度传感器驱动实现，提供湿度数据周期性采集、定时器驱动采样和事件上报功能。'
    elif 'sensor_magnetic_driver' in p:
        if p.endswith('.h'): return '磁力传感器驱动头文件，定义磁力传感器驱动数据结构和操作入口。'
        return '磁力传感器驱动实现，支持地磁数据定时采样、校准参数下发和方向映射功能。'
    elif 'sensor_pedometer_driver' in p:
        if p.endswith('.h'): return '计步传感器驱动头文件，定义计步传感器驱动数据结构和接口。'
        return '计步传感器驱动实现，提供步数数据采集定时器、使能控制和事件上报功能。'
    elif 'sensor_ppg_config' in p:
        if p.endswith('.h'): return 'PPG光电容积传感器配置头文件，定义PPG专用配置数据结构和操作接口。'
        return 'PPG光电容积传感器配置实现，处理PPG传感器的寄存器组配置、模式设置和参数解析。'
    elif 'sensor_ppg_driver' in p:
        if p.endswith('.h'): return 'PPG传感器驱动头文件，定义PPG驱动数据结构和入口。'
        return 'PPG心率传感器驱动实现，支持光电容积脉搏波的定时采样、使能控制和数据上报。'
    elif 'sensor_proximity_driver' in p:
        if p.endswith('.h'): return '接近光传感器驱动头文件，定义接近光驱动数据结构和接口。'
        return '接近光传感器驱动实现，提供接近/远离事件的定时检测和数据上报功能。'
    elif 'sensor_temperature_driver' in p:
        if p.endswith('.h'): return '温度传感器驱动头文件，定义温度驱动数据结构和初始化接口。'
        return '温度传感器驱动实现，支持环境温度数据周期性采样和事件上报功能。'
    elif 'mmc_block' in p:
        if p.endswith('.h'): return 'MMC块设备头文件，定义eMMC/SD块设备操作的数据结构和接口。'
        return 'MMC块设备实现，处理块设备请求队列和I/O操作。'
    elif 'mmc_caps.h' in p:
        return 'MMC能力集定义头文件，声明MMC控制器和设备的硬件能力标志位与特性集合。'
    elif 'mmc_corex.h' in p:
        return 'MMC核心扩展头文件，定义MMC子系统扩展的数据结构、CMD队列和DMA操作接口。'
    elif 'mmc_dispatch' in p:
        if p.endswith('.h'): return 'MMC命令分发头文件，声明MMC请求分发的回调接口。'
        return 'MMC命令分发实现，负责将MMC请求路由到对应的处理函数。'
    elif 'mmc_emmc' in p:
        if p.endswith('.h'): return 'eMMC协议头文件，定义eMMC特有命令、寄存器和扩展功能接口。'
        return 'eMMC设备实现，提供eMMC初始化和协议相关的操作支持。'
    elif 'emmc_if.c' in p:
        return 'eMMC接口层实现，提供eMMC设备与上层存储框架的对接接口。'
    elif 'mmc_protocol' in p:
        if p.endswith('.h'): return 'MMC协议定义头文件，声明MMC/eMMC/SD协议的命令码、响应类型、寄存器地址和时序参数。'
        return 'MMC协议层实现，包含MMC/eMMC协议命令构造、响应解析和时序处理逻辑。'
    elif 'mmc_sd.h' in p:
        return 'SD卡协议头文件，定义SD卡特有命令、寄存器偏移和应用命令接口。'
    elif 'mmc_sdio' in p:
        if p.endswith('.h'): return 'SDIO协议头文件，定义SDIO设备命令、功能号和I/O操作接口。'
        return 'SDIO协议实现，处理SDIO设备的初始化和数据传输操作。'
    elif 'mmc_core.c' in p:
        return 'MMC核心实现，包含MMC/eMMC/SD/SDIO控制器的主流程，处理设备识别、初始化、数据传输和错误恢复。'
    elif 'mmc_if.c' in p:
        return 'MMC接口层实现，提供MMC子系统与上层的统一接口入口。'
    elif 'sdio_if.c' in p:
        return 'SDIO接口层实现，提供SDIO设备的注册和接口适配功能。'
    elif 'mtd_block' in p:
        if p.endswith('.h'): return 'MTD块设备头文件，定义MTD块设备转换层的数据结构和操作接口。'
        return 'MTD块设备实现，将MTD原始设备封装为块设备供文件系统使用。'
    elif 'mtd_char' in p:
        if p.endswith('.h'): return 'MTD字符设备头文件，定义MTD字符设备的操作接口。'
        return 'MTD字符设备实现，提供MTD设备的字符设备读写访问。'
    elif 'mtd_core' in p:
        if p.endswith('.h'): return 'MTD核心头文件，定义MTD子系统的核心数据结构、分区管理和坏块处理接口。'
        return 'MTD核心实现，管理MTD设备注册、分区划分和设备访问的统一调度。'
    elif 'mtd_nand.h' in p:
        return 'MTD NAND闪存头文件，定义NAND闪存设备的专用操作接口和数据结构。'
    elif 'mtd_spi_common' in p:
        if p.endswith('.h'): return 'MTD SPI公共头文件，定义SPI闪存通用的命令集、状态寄存器和操作接口。'
        return 'MTD SPI公共实现，提供SPI NOR和SPI NAND共用的底层操作函数。'
    elif 'mtd_spi_nand.h' in p:
        return 'MTD SPI NAND头文件，定义SPI NAND闪存的专用操作接口和配置参数。'
    elif 'mtd_spi_nor.h' in p:
        return 'MTD SPI NOR头文件，定义SPI NOR闪存的专用操作接口和闪存参数表。'
    elif 'mtd_user.h' in p:
        return 'MTD用户接口头文件，声明MTD设备对用户空间的访问接口。'
    elif 'hdf_usb_net_manager.h' in p:
        return 'USB网络管理器头文件，定义USB网络设备管理的数据结构和函数接口。'
    elif 'hdf_usb_pnp_manage.h' in p:
        return 'USB即插即用管理头文件，定义USB设备插入/拔出事件的检测和管理接口。'
    elif 'usb_ddk_pnp_loader' in p:
        if p.endswith('.h'): return 'USB DDK即插即用加载器头文件，声明USB设备驱动的动态加载接口。'
        return 'USB DDK即插即用加载器实现，根据USB设备匹配信息动态加载对应的HDF驱动。'
    elif 'usb_pnp_manager.h' in p:
        return 'USB即插即用管理器头文件，定义USB PNP设备的通用管理接口。'
    elif 'usb_wrapper' in p:
        if p.endswith('.h'): return 'USB封装层头文件，为USB操作提供统一的C/C++封装接口。'
        return 'USB封装层实现，桥接C++和C的USB操作接口，提供统一的封装适配。'
    elif 'device_info.hcs' in p:
        return '设备信息HCS配置文件，声明系统中各设备的节点信息和属性配置。'
    elif 'uart_config.hcs' in p:
        return 'UART配置HCS文件，定义UART串口的波特率、数据位、停止位等硬件参数配置。'
    elif 'BUILD.gn' in p:
        if 'dev/' in p: return 'UART设备层BUILD.gn构建文件，定义UART设备侧模块的编译目标、源文件和依赖关系。'
        elif 'dispatch/' in p: return 'UART分发层BUILD.gn构建文件，定义UART命令分发模块的编译配置和依赖。'
        elif 'src/' in p: return 'UART源文件BUILD.gn构建文件，定义UART示例实现的编译入口和链接依赖。'
        return 'UART示例平台BUILD.gn构建文件，定义UART采样代码的整体编译配置。'
    elif 'hello_uart_dev.c' in p:
        return 'UART设备简单示例实现，演示基本的UART设备初始化和操作流程。'
    elif 'buf_fifo' in p:
        if p.endswith('.h'): return '环形缓冲区头文件，定义FIFO缓冲区的数据结构和操作接口。'
        return '环形缓冲区实现，提供FIFO缓冲区的初始化、读写和状态查询功能。'
    elif 'uart_dev_sample' in p:
        if p.endswith('.h'): return 'UART设备示例头文件，定义UART示例设备的数据结构和接口声明。'
        return 'UART设备示例实现，展示UART设备驱动的完整实现包括收发和中断处理。'
    elif 'uart_dispatch_sample' in p:
        if p.endswith('.h'): return 'UART分发示例头文件，声明UART命令分发回调接口。'
        return 'UART分发示例实现，展示UART命令分发的路由机制和回调注册。'
    elif 'uart_pl011_sample' in p:
        if p.endswith('.h'): return 'PL011 UART控制器示例头文件，定义PL011串口硬件的寄存器映射和参数配置。'
        return 'PL011 UART控制器示例实现，操作PL011硬件寄存器的读写和配置。'
    elif 'uart_sample.c' in p:
        return 'UART完整示例驱动入口，整合设备层、分发层和PL011控制器层，演示完整的UART驱动开发流程。'
    elif 'Kconfig' in p:
        return 'UART示例Kconfig构建选项文件，定义UART采样代码的编译开关和配置选项。'
    elif 'adc_core' in p:
        if p.endswith('.h'): return 'ADC核心头文件，定义模数转换器的核心数据结构和操作接口。'
        return 'ADC核心实现，管理ADC设备注册、通道配置和采样转换操作。'
    elif 'adc_if' in p:
        return 'ADC接口层实现，提供ADC设备与上层服务的对接接口。'
    elif 'adc_if_u.c' in p:
        return 'ADC用户态接口实现，提供ADC设备用户态访问的适配层。'
    elif 'can_client' in p:
        if p.endswith('.h'): return 'CAN客户端头文件，定义CAN总线客户端的数据结构和通信接口。'
        return 'CAN客户端实现，处理CAN消息的发送和接收逻辑。'
    elif 'can_core' in p:
        if p.endswith('.h'): return 'CAN核心头文件，定义CAN控制器的核心操作接口、帧格式和速率配置。'
        return 'CAN核心实现，管理CAN控制器设备注册、速率配置和数据传输。'
    elif 'can_if.c' in p:
        return 'CAN接口层实现，提供CAN总线与上层服务的对接入口。'
    elif 'can_mail' in p:
        if p.endswith('.h'): return 'CAN邮箱头文件，定义CAN邮箱通信的地址和消息格式。'
        return 'CAN邮箱实现，管理CAN邮箱的分配、消息收发和状态维护。'
    elif 'can_manager' in p:
        if p.endswith('.h'): return 'CAN管理器头文件，定义CAN总线设备的全局管理接口。'
        return 'CAN管理器实现，负责CAN控制器实例的全局注册、查找和生命周期管理。'
    elif 'can_msg' in p:
        if p.endswith('.h'): return 'CAN消息头文件，定义CAN消息帧的数据结构和过滤规则。'
        return 'CAN消息实现，提供CAN消息帧的构造、解析和过滤匹配操作。'
    elif 'can_service' in p:
        if p.endswith('.h'): return 'CAN服务头文件，定义CAN总线服务的注册和管理接口。'
        return 'CAN服务实现，管理CAN服务的注册和命令分发。'
    elif 'clock_core' in p:
        if p.endswith('.h'): return '时钟核心头文件，定义时钟控制器的核心数据结构和操作接口。'
        return '时钟核心实现，管理时钟源注册、频率配置和时钟门控操作。'
    elif 'dac_core.h' in p:
        return 'DAC核心头文件，定义数模转换器的核心数据结构和操作接口。'
    elif 'dmac_core.h' in p:
        return 'DMA核心头文件，定义直接内存访问控制器的传输通道、描述符和配置接口。'
    elif 'platform_core.h' in p:
        return '平台核心头文件，定义HDF平台驱动框架的核心数据结构和设备管理宏。'
    elif 'platform_device.h' in p:
        return '平台设备头文件，定义平台设备的数据结构、属性描述和管理操作接口。'
    elif 'platform_dumper.h' in p:
        return '平台调试转储头文件，定义平台设备状态转储和调试信息输出接口。'
    elif 'platform_errno.h' in p:
        return '平台错误码头文件，定义平台驱动层的错误码枚举和错误处理宏。'
    elif 'platform_event.h' in p:
        return '平台事件头文件，定义平台设备的事件类型、事件数据结构和事件通知机制。'
    elif 'platform_listener_common.h' in p:
        return '平台监听器公共头文件，定义事件监听器的通用回调类型和注册接口。'
    elif 'platform_listener_u.h' in p:
        return '平台用户态监听器头文件，定义用户态进程对平台事件监听的回调接口。'
    elif 'platform_log.h' in p:
        return '平台日志头文件，定义平台层的日志输出宏和级别控制。'
    elif 'platform_manager.h' in p:
        return '平台管理器头文件，定义全局平台设备管理器，负责设备的集中注册、查找和配置绑定。'
    elif 'platform_queue.h' in p:
        return '平台队列头文件，定义平台层使用的队列数据结构和操作接口。'
    elif 'platform_trace.h' in p:
        return '平台跟踪头文件，定义平台层的性能跟踪和调用链记录接口。'
    elif 'gpio_core.h' in p:
        return 'GPIO核心头文件，定义通用输入输出引脚的控制接口、中断配置和引脚管理数据结构。'
    elif 'gpio_service.h' in p:
        return 'GPIO服务头文件，定义GPIO服务的注册、查找和命令分发接口。'
    elif 'hdmi_cec.h' in p:
        return 'HDMI CEC协议头文件，定义消费电子控制协议的帧格式、操作码和消息处理接口。'
    elif 'hdmi_common.h' in p:
        return 'HDMI公共头文件，定义HDMI通用的枚举类型、常量定义和公用数据结构。'
    elif 'hdmi_core.h' in p:
        return 'HDMI核心头文件，定义HDMI控制器的核心数据接口、模式管理和传输配置。'
    elif 'hdmi_ddc.h' in p:
        return 'HDMI DDC头文件，定义显示数据通道的I2C通信和EDID读取接口。'
    elif 'hdmi_dfm.h' in p:
        return 'HDMI DFM头文件，定义HDMI驱动故障管理的数据结构和诊断接口。'
    elif 'hdmi_dispatch.h' in p:
        return 'HDMI分发头文件，声明HDMI命令分发的回调接口和路由函数。'
    elif 'hdmi_edid.h' in p:
        return 'HDMI EDID头文件，定义扩展显示标识数据的解析结构、块类型和解析接口。'
    elif 'hdmi_event.h' in p:
        return 'HDMI事件头文件，定义HDMI热插拔、连接状态变化等事件类型和回调。'
    elif 'hdmi_frl.h' in p:
        return 'HDMI FRL头文件，定义固定速率链路的训练过程、速率配置和链路管理接口。'
    elif 'hdmi_hdcp.h' in p:
        return 'HDMI HDCP头文件，定义高带宽数字内容保护协议的认证过程和密钥管理接口。'
    elif 'hdmi_hdr.h' in p:
        return 'HDMI HDR头文件，定义高动态范围视频的元数据、信息帧和传输接口。'
    elif 'hdmi_infoframe.h' in p:
        return 'HDMI InfoFrame头文件，定义AVI、音频、厂商特定等各类信息帧的包结构和封装接口。'
    elif 'hdmi_ncts.h' in p:
        return 'HDMI NCTS头文件，定义音频时钟再生相关的N/CTS参数计算和配置接口。'
    elif 'hdmi_scdc.h' in p:
        return 'HDMI SCDC头文件，定义状态与控制数据通道的寄存器映射和读写操作接口。'
    elif 'i2c_core.h' in p:
        return 'I2C核心头文件，定义I2C总线控制器的核心操作接口、传输消息结构和时序配置。'
    elif 'i2c_msg.h' in p:
        return 'I2C消息头文件，定义I2C传输消息块的数据结构和标志位。'
    elif 'i2c_service.h' in p:
        return 'I2C服务头文件，定义I2C总线服务的注册和命令管理接口。'
    elif 'i2s_core.h' in p:
        return 'I2S核心头文件，定义集成电路内置音频总线的采样率、位宽和通道配置接口。'
    elif 'i3c_core.h' in p:
        return 'I3C核心头文件，定义改进型集成电路总线的核心数据接口、CCC命令和动态地址分配。'
    elif 'mipi_csi_core.h' in p:
        return 'MIPI CSI核心头文件，定义摄像头串行接口的通道配置、数据格式和虚拟通道管理。'
    elif 'mipi_csi_dev.h' in p:
        return 'MIPI CSI设备头文件，定义CSI摄像头设备的属性和配置接口。'
    elif 'mipi_dsi_core.h' in p:
        return 'MIPI DSI核心头文件，定义显示串行接口的通道管理、命令模式和视频模式配置。'
    elif 'pcie_core.h' in p:
        return 'PCIe核心头文件，定义PCI Express总线的配置空间、BAR空间管理和中断配置接口。'
    elif 'pcie_dispatch.h' in p:
        return 'PCIe分发头文件，声明PCIe命令分发和回调注册接口。'
    elif 'pin_core.h' in p:
        return '引脚核心头文件，定义引脚复用和引脚控制的通用操作接口。'
    elif 'pwm_core.h' in p:
        return 'PWM核心头文件，定义脉宽调制器的周期、占空比和极性配置接口。'
    elif 'regulator_core.h' in p:
        return '电源管理核心头文件，定义电压调节器的操作接口、约束管理和电压范围配置。'
    elif 'regulator_tree_mgr.h' in p:
        return '电源树管理器头文件，定义多级电源的树形依赖关系和级联管理接口。'
    elif 'rtc_core.h' in p:
        return 'RTC核心头文件，定义实时时钟的时间读写、闹钟设置和中断配置接口。'
    elif 'spi_core.h' in p:
        return 'SPI核心头文件，定义串行外设接口的模式、速率、位宽和传输操作接口。'
    elif 'spi_service.h' in p:
        return 'SPI服务头文件，定义SPI总线服务的注册和命令分发接口。'
    elif 'timer_core.h' in p:
        return '定时器核心头文件，定义硬件定时器的创建、启动、超时回调和精度控制接口。'
    elif 'uart_core.h' in p:
        return 'UART核心头文件，定义通用异步收发器的波特率、数据格式、流控和操作接口。'
    elif 'watchdog_core.h' in p:
        return '看门狗核心头文件，定义看门狗定时器的超时设置、喂狗操作和复位模式接口。'
    return 'HDF框架源文件，提供驱动功能实现。'

def get_file_tags(path):
    p = path.lower()
    tags = []
    # Check file type
    if p.endswith('.h'):
        tags.append('头文件')
        tags.append('接口定义')
    elif p.endswith('.c'):
        tags.append('驱动实现')
        tags.append('c-source')
    elif p.endswith('.cpp'):
        tags.append('c++-wrapper')

    # Check subsystems
    if 'sensor' in p:
        tags.append('传感器')
        if 'config' in p:
            tags.append('配置解析')
        if 'driver' in p:
            tags.append('设备驱动')
        if 'platform' in p:
            tags.append('平台抽象')
    elif 'mmc' in p:
        tags.append('存储')
        tags.append('mmc')
        if 'protocol' in p: tags.append('协议层')
    elif 'mtd' in p:
        tags.append('存储')
        tags.append('mtd')
        if 'spi' in p: tags.append('spi-flash')
    elif 'usb' in p:
        tags.append('usb')
        tags.append('设备管理')
    elif 'uart' in p:
        tags.append('串口')
        tags.append('示例代码')
    elif 'BUILD.gn' in p:
        tags.append('构建系统')
        tags.append('gn')
    elif 'adc' in p: tags.append('adc')
    elif 'can' in p: tags.append('can-bus')
    elif 'clock' in p: tags.append('时钟')
    elif 'dac' in p: tags.append('dac')
    elif 'dma' in p: tags.append('dma')
    elif 'gpio' in p: tags.append('gpio')
    elif 'hdmi' in p: tags.append('hdmi')
    elif 'i2c' in p: tags.append('i2c')
    elif 'i2s' in p: tags.append('i2s')
    elif 'i3c' in p: tags.append('i3c')
    elif 'mipi' in p: tags.append('mipi')
    elif 'pcie' in p: tags.append('pcie')
    elif 'pin' in p: tags.append('引脚')
    elif 'pwm' in p: tags.append('pwm')
    elif 'regulator' in p: tags.append('电源管理')
    elif 'rtc' in p: tags.append('rtc')
    elif 'spi' in p and 'mtd' not in p: tags.append('spi')
    elif 'timer' in p: tags.append('定时器')
    elif 'watchdog' in p: tags.append('看门狗')
    elif 'fwk' in p or 'platform' in p:
        if 'fwk' in p or 'platform_' in p: tags.append('平台框架')

    if p.endswith('.hcs'):
        tags = ['配置文件', 'hcs', '设备信息']
    elif p.endswith('.gn'):
        tags = ['构建系统', '编译配置']

    # Ensure at least 3 tags
    while len(tags) < 3:
        tags.append('hdf')
    return tags[:5]

def get_function_summary(fname, file_path):
    p = file_path.lower()
    name_l = fname.lower()
    # Sensor config controller functions
    if fname == 'SensorOpsNop': return '空操作回调，占位用。'
    if fname == 'SensorOpsRead': return '执行传感器寄存器读操作并校验结果。'
    if fname == 'GetSensorRegRealValueMask': return '获取传感器寄存器的真实值与掩码计算。'
    if fname == 'SensorOpsWrite': return '执行传感器寄存器写操作，支持掩码。'
    if fname == 'SensorOpsReadCheck': return '执行传感器寄存器读操作，进行值校验。'
    if fname == 'SensorBitwiseCalculate': return '对传感器寄存器值执行位运算计算。'
    if fname == 'SensorOpsUpdateBitwise': return '以位运算方式更新传感器寄存器值。'
    if fname == 'SensorOpsExtBuffRead': return '通过扩展缓冲区批量读取传感器数据。'
    if fname == 'SensorOpsExtBuffWrite': return '通过扩展缓冲区批量写入传感器寄存器。'
    if fname == 'SetSensorRegCfgArray': return '批量设置传感器寄存器组配置数据。'
    if fname == 'SetSensorRegCfgArrayByBuff': return '通过缓冲区批量设置传感器寄存器组。'
    if fname == 'ReadSensorRegCfgArray': return '批量读取传感器寄存器组数据。'
    if fname == 'WriteSensorRegCfgArray': return '批量写入传感器寄存器组数据。'
    # Config parser functions
    if fname == 'GetSensorRegGroupNameIndex': return '获取传感器寄存器组名称对应的索引。'
    if fname == 'ReleaseSensorAllRegConfig': return '释放传感器所有寄存器配置的分配内存。'
    if fname == 'ParseSensorRegItem': return '解析HCS配置中的单个寄存器项。'
    if fname == 'ParseSensorRegGroup': return '解析HCS配置中的寄存器组，将各寄存器项填充到组结构中。'
    if fname == 'ParseSensorRegConfig': return '解析HCS配置中所有传感器寄存器组配置。'
    if fname == 'GetSensorI2cHandle': return '获取传感器的I2C总线操作句柄。'
    if fname == 'GetSensorSpiHandle': return '获取传感器的SPI总线操作句柄。'
    if fname == 'GetSensorBusHandle': return '根据总线类型获取传感器总线句柄。'
    if fname == 'ReleaseSensorBusHandle': return '释放传感器总线句柄和关闭总线连接。'
    if fname == 'DetectSensorDevice': return '通过总线读取设备ID检测传感器设备是否存在。'
    if fname == 'ParseSensorString': return '解析HCS配置中的传感器字符串属性。'
    if fname == 'ParseSensorValue': return '解析HCS配置中的传感器数值属性。'
    if fname == 'ParseSensorInfo': return '解析传感器基础信息（字符串和数值）。'
    if fname == 'ParseSensorSpiBus': return '解析SPI总线配置参数。'
    if fname == 'ParseSensorBus': return '解析传感器总线配置（I2C/SPI）。'
    if fname == 'ParseSensorAttr': return '解析传感器属性配置。'
    if fname == 'ReleaseSensorDirectionConfig': return '释放传感器方向映射配置内存。'
    if fname == 'ParseSensorDirection': return '解析传感器数据方向映射配置。'
    if fname == 'SensorRawDataToRemapData': return '将传感器原始数据根据方向映射转换为重映射数据。'
    if fname == 'GetSensorBaseConfigData': return '获取传感器基础配置数据的人口函数。'
    # Device manager functions
    if fname == 'AddSensorDevice': return '向全局管理器中添加一个传感器设备节点。'
    if fname == 'DeleteSensorDevice': return '从全局管理器中删除指定传感器设备。'
    if fname == 'ReportSensorEvent': return '向HDF框架上报传感器数据事件。'
    if fname == 'GetAllSensorInfo': return '获取当前注册的所有传感器设备信息列表。'
    if fname == 'Enable': return '使能传感器设备的数据采集。'
    if fname == 'Disable': return '禁用传感器设备的数据采集。'
    if fname == 'SetBatch': return '设置传感器批量采样参数和时间间隔。'
    if fname == 'SetMode': return '设置传感器工作模式。'
    if fname == 'SetOption': return '设置传感器可选参数。'
    if fname == 'ReadData': return '从传感器设备读取当前采集数据。'
    if fname == 'DispatchCmdHandle': return '分派传感器命令到对应的处理函数。'
    if fname == 'DispatchSensor': return '传感器命令入口分发函数。'
    if fname == 'BindSensorDevManager': return '绑定传感器设备管理器驱动。'
    if fname == 'InitSensorDevManager': return '初始化传感器设备管理器。'
    if fname == 'ReleaseSensorDevManager': return '释放传感器设备管理器资源。'
    # Platform IF functions
    if fname == 'ReadSensor': return '通过I2C或SPI总线从传感器读取数据。'
    if fname == 'WriteSensor': return '通过I2C或SPI总线向传感器写入数据。'
    if fname == 'SetSensorPinMux': return '设置传感器引脚复用功能。'
    # Generic driver pattern functions
    if name_l.endswith('registerchipops'): return '注册芯片厂商提供的底层操作函数集。'
    if name_l.endswith('dataworkentry'): return '数据采集工作队列回调入口。'
    if name_l.endswith('timerentry'): return '定时器触发回调，启动下一次数据采集。'
    if 'init' in name_l and 'data' in name_l: return '初始化传感器驱动数据的工作队列和定时器。'
    if 'set' in name_l and 'enable' in name_l: return '使能传感器，下发寄存器配置并启动定时采样。'
    if 'set' in name_l and 'disable' in name_l: return '禁用传感器，停止定时采样并清理寄存器配置。'
    if 'set' in name_l and 'batch' in name_l: return '设置传感器采样间隔参数。'
    if 'set' in name_l and 'mode' in name_l: return '设置传感器工作模式。'
    if 'set' in name_l and 'option' in name_l: return '设置传感器附加选项。'
    if 'dispatch' in name_l: return '传感器命令分发入口。'
    if 'bind' in name_l and 'driver' in name_l: return '绑定传感器驱动设备。'
    if 'init' in name_l and 'ops' in name_l: return '初始化传感器操作接口。'
    if 'init' in name_l and 'after' in name_l: return '设备检测成功后初始化传感器配置和操作接口。'
    if 'release' in name_l and 'cfg' in name_l: return '释放传感器配置数据和资源。'
    if 'init' in name_l and 'driver' in name_l: return '传感器驱动初始化入口。'
    if 'release' in name_l and 'driver' in name_l: return '传感器驱动资源释放。'
    if 'read' in name_l and 'data' in name_l: return '读取传感器数据。'
    if 'read' in name_l and 'ppg' in name_l: return '读取PPG传感器数据。'
    if 'GetSensorDeviceManager' in fname: return '获取传感器设备管理器实例。'
    # For anything else
    return f'实现{file_path}中的{fname}功能。'

def get_function_tags(fname, file_path):
    p = file_path.lower()
    tags = []
    if 'init' in fname.lower(): tags.append('初始化')
    if 'bind' in fname.lower(): tags.append('绑定')
    if 'release' in fname.lower(): tags.append('资源释放')
    if 'read' in fname.lower(): tags.append('数据读取')
    if 'write' in fname.lower(): tags.append('数据写入')
    if 'parse' in fname.lower(): tags.append('配置解析')
    if 'get' in fname.lower(): tags.append('数据获取')
    if 'set' in fname.lower(): tags.append('配置设置')
    if 'enable' in fname.lower(): tags.append('使能')
    if 'disable' in fname.lower(): tags.append('禁用')
    if 'dispatch' in fname.lower(): tags.append('命令分发')
    if 'report' in fname.lower(): tags.append('事件上报')
    if 'detect' in fname.lower(): tags.append('设备检测')
    if 'ops' in fname.lower(): tags.append('操作接口')
    if 'timer' in fname.lower(): tags.append('定时器')
    if 'batch' in fname.lower(): tags.append('批量处理')
    if 'mode' in fname.lower(): tags.append('模式控制')
    if 'option' in fname.lower(): tags.append('参数配置')
    if 'drive' in fname.lower() or 'drv' in fname.lower(): tags.append('驱动管理')
    if 'data' in fname.lower(): tags.append('数据处理')
    if 'config' in fname.lower() or 'cfg' in fname.lower(): tags.append('配置管理')
    if 'bus' in fname.lower(): tags.append('总线操作')
    if 'i2c' in fname.lower(): tags.append('i2c')
    if 'spi' in fname.lower(): tags.append('spi')
    if 'mem' in fname.lower(): tags.append('内存管理')
    if 'register' in fname.lower(): tags.append('注册')
    if 'delete' in fname.lower() or 'remove' in fname.lower(): tags.append('删除')
    if 'direction' in fname.lower(): tags.append('方向映射')
    if 'remap' in fname.lower() or 'raw' in fname.lower(): tags.append('数据转换')
    if not tags:
        tags.append('工具函数')
    return tags[:4]

def is_significant_function(func, file_path, exports_list):
    """Apply significance filter."""
    lines = func['endLine'] - func['startLine'] + 1
    if lines >= 10:
        return True
    # Check if exported
    export_names = [e['name'] for e in exports_list]
    if func['name'] in export_names:
        return True
    return False

def get_complexity(nonEmptyLines):
    if nonEmptyLines < 50: return 'simple'
    if nonEmptyLines <= 200: return 'moderate'
    return 'complex'

def process_batch(batch_index):
    input_path = f"{PROJECT_ROOT}/.understand-anything/tmp/ua-file-analyzer-input-{batch_index}.json"
    extract_path = f"{PROJECT_ROOT}/.understand-anything/tmp/ua-file-extract-results-{batch_index}.json"

    input_data = load_json(input_path)
    extract_data = load_json(extract_path)

    batch_import_data = input_data.get('batchImportData', {})
    results = extract_data.get('results', [])

    nodes = []
    edges = []

    for result in results:
        path = result['path']
        language = result['language']
        file_category = result.get('fileCategory', 'code')
        total_lines = result['totalLines']
        non_empty = result['nonEmptyLines']
        metrics = result.get('metrics', {})
        functions = result.get('functions', [])
        classes = result.get('classes', [])
        exports = result.get('exports', [])

        # Create file node
        complexity = get_complexity(non_empty)
        summary = get_file_summary(path)
        tags = get_file_tags(path)
        name = os.path.basename(path)

        node = {
            "id": f"file:{path}",
            "type": "file",
            "name": name,
            "filePath": path,
            "summary": summary,
            "tags": tags,
            "complexity": complexity
        }
        nodes.append(node)

        # Create function nodes
        for func in functions:
            if is_significant_function(func, path, exports):
                fnode = {
                    "id": f"function:{path}:{func['name']}",
                    "type": "function",
                    "name": func['name'],
                    "filePath": path,
                    "lineRange": [func['startLine'], func['endLine']],
                    "summary": get_function_summary(func['name'], path),
                    "tags": get_function_tags(func['name'], path),
                    "complexity": 'simple'
                }
                nodes.append(fnode)
                # contains edge
                edges.append({
                    "source": f"file:{path}",
                    "target": f"function:{path}:{func['name']}",
                    "type": "contains",
                    "direction": "forward",
                    "weight": 1.0
                })

        # Create class nodes (only significant ones)
        for cls in classes:
            cls_lines = cls['endLine'] - cls['startLine'] + 1 if cls['endLine'] > cls['startLine'] else total_lines
            # For struct typedefs, include if it's exported
            export_names = [e['name'] for e in exports]
            if cls['name'] in export_names or cls_lines >= 20:
                cnode = {
                    "id": f"class:{path}:{cls['name']}",
                    "type": "class",
                    "name": cls['name'],
                    "filePath": path,
                    "lineRange": [cls['startLine'], cls['endLine']],
                    "summary": f'{cls["name"]}数据结构，用于{path.split("/")[-1].replace(".c","").replace(".h","")}驱动中的状态管理。',
                    "tags": ['数据结构', '类型定义'],
                    "complexity": 'simple'
                }
                nodes.append(cnode)
                edges.append({
                    "source": f"file:{path}",
                    "target": f"class:{path}:{cls['name']}",
                    "type": "contains",
                    "direction": "forward",
                    "weight": 1.0
                })

        # Export edges
        for exp in exports:
            exp_name = exp['name']
            # Check if this export corresponds to a function or class node we created
            for n in nodes:
                if n.get('filePath') == path and n.get('name') == exp_name:
                    edges.append({
                        "source": f"file:{path}",
                        "target": n['id'],
                        "type": "exports",
                        "direction": "forward",
                        "weight": 0.8
                    })
                    break

        # Import edges
        import_targets = batch_import_data.get(path, [])
        for import_target in import_targets:
            edges.append({
                "source": f"file:{path}",
                "target": f"file:{import_target}",
                "type": "imports",
                "direction": "forward",
                "weight": 0.7
            })

    # Write output
    intermediate_dir = f"{PROJECT_ROOT}/.understand-anything/intermediate"
    os.makedirs(intermediate_dir, exist_ok=True)

    node_count = len(nodes)
    edge_count = len(edges)

    if node_count <= 60 and edge_count <= 120:
        output_path = f"{intermediate_dir}/batch-{batch_index}.json"
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump({"nodes": nodes, "edges": edges}, f, ensure_ascii=False, indent=2)
        print(f"Batch {batch_index}: 1 part, {node_count} nodes, {edge_count} edges -> {output_path}")
    else:
        # Multi-part
        parts = max(int(__import__('math').ceil(node_count / 60)), int(__import__('math').ceil(edge_count / 120)))
        # Group files alphabetically
        file_paths = sorted(set(n.get('filePath', '') for n in nodes if n.get('filePath')))
        N = len(file_paths)
        chunk_size = (N + parts - 1) // parts

        for k in range(parts):
            start_idx = k * chunk_size
            end_idx = min(start_idx + chunk_size, N)
            part_files = set(file_paths[start_idx:end_idx])

            part_nodes = [n for n in nodes if n.get('filePath') in part_files or n['type'] in ('module', 'concept')]
            part_node_ids = set(n['id'] for n in part_nodes)
            part_edges = [e for e in edges if e['source'] in part_node_ids]

            output_path = f"{intermediate_dir}/batch-{batch_index}-part-{k+1}.json"
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump({"nodes": part_nodes, "edges": part_edges}, f, ensure_ascii=False, indent=2)
            print(f"Batch {batch_index}-part-{k+1}: {len(part_nodes)} nodes, {len(part_edges)} edges -> {output_path}")

if __name__ == '__main__':
    for idx in sys.argv[1:]:
        process_batch(int(idx))
