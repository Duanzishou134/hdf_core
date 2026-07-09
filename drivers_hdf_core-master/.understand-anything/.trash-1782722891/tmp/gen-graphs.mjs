const fs = require('fs');

function loadBatch(bi) {
    return JSON.parse(fs.readFileSync('.understand-anything/tmp/ua-file-extract-results-'+bi+'.json', 'utf-8'));
}

const summaries = {};
summaries['c_service_driver_code_emitter.cpp'] = '生成C语言驱动端代码，包含内核态和用户态驱动的低级绑定、分发、初始化和释放逻辑的代码发射器。';
summaries['c_service_driver_code_emitter.h'] = 'C语言服务驱动代码发射器的头文件，声明了C语言驱动端代码生成的接口方法。';
summaries['c_service_impl_code_emitter.cpp'] = '生成C语言服务实现代码，包含低级和标准服务实现的头文件、源文件及方法体实现的代码发射器。';
summaries['c_service_impl_code_emitter.h'] = 'C语言服务实现代码发射器的头文件，声明了服务端实现代码生成的接口方法。';
summaries['c_service_stub_code_emitter.cpp'] = '生成C语言服务Stub代码，包含回调服务桩、参数序列化/反序列化、方法调用转发等完整Stub逻辑的代码发射器。';
summaries['c_service_stub_code_emitter.h'] = 'C语言服务Stub代码发射器的头文件，声明了Stub代码生成的接口方法。';
summaries['code_emitter.cpp'] = '代码发射器基类实现，提供AST输出、命名转换、文件路径解析、方法命令ID生成等通用代码生成工具函数。';
summaries['code_emitter.h'] = '代码发射器基类的头文件，定义了所有代码发射器的公共接口和基础方法签名。';
summaries['code_generator.cpp'] = '代码生成器主控制器，根据目标语言和IPC/直通/内核模式分发到对应的C/C++/Java代码生成流水线。';
summaries['cpp_client_proxy_code_emitter.cpp'] = '生成C++客户端代理代码，包含直通代理、IPC代理方法实现、重连逻辑、CastFrom模板等完整代理层的代码发射器。';
summaries['cpp_client_proxy_code_emitter.h'] = 'C++客户端代理代码发射器的头文件，声明了代理端代码生成的接口方法。';
summaries['cpp_code_emitter.cpp'] = 'C++代码发射器基类实现，提供命名空间管理、参数读写、License注释、宏生成、标准库引入等通用C++代码生成工具函数。';
summaries['cpp_code_emitter.h'] = 'C++代码发射器基类的头文件，声明了C++代码生成的公共接口方法。';
summaries['cpp_custom_types_code_emitter.cpp'] = '生成C++自定义类型序列化/反序列化代码，包含Marshalling和Unmarshalling实现的代码发射器。';
summaries['cpp_custom_types_code_emitter.h'] = 'C++自定义类型代码发射器的头文件，声明了类型序列化代码生成的接口方法。';
summaries['cpp_interface_code_emitter.cpp'] = '生成C++接口代码，包含接口定义、方法声明、GetMethod、CastFrom、版本控制、命令ID等接口层完整代码的发射器。';
summaries['cpp_interface_code_emitter.h'] = 'C++接口代码发射器的头文件，声明了接口定义代码生成的接口方法。';
summaries['cpp_service_driver_code_emitter.cpp'] = '生成C++服务驱动代码，包含Driver入口、服务注册、DriverBind/Dispatch/Release等驱动端完整代码的发射器。';
summaries['cpp_service_driver_code_emitter.h'] = 'C++服务驱动代码发射器的头文件，声明了驱动端代码生成的接口方法。';
summaries['cpp_service_impl_code_emitter.cpp'] = '生成C++服务实现代码，包含服务实现类声明、方法实现、GetMethod实现等完整服务端代码的发射器。';
summaries['cpp_service_impl_code_emitter.h'] = 'C++服务实现代码发射器的头文件，声明了服务端实现代码生成的接口方法。';
summaries['cpp_service_stub_code_emitter.cpp'] = '生成C++服务Stub代码，包含接口令牌校验、内存标记、OnRequest分发、静态方法Stub等完整Stub逻辑的代码发射器。';
summaries['cpp_service_stub_code_emitter.h'] = 'C++服务Stub代码发射器的头文件，声明了Stub代码生成的接口方法。';
summaries['java_client_interface_code_emitter.cpp'] = '生成Java客户端接口代码，包含接口定义、方法声明、包导入等Java接口层完整代码的发射器。';
summaries['java_client_interface_code_emitter.h'] = 'Java客户端接口代码发射器的头文件，声明了Java接口代码生成的接口方法。';
summaries['java_client_proxy_code_emitter.cpp'] = '生成Java客户端代理代码，包含代理实现类、构造函数、方法体实现等完整Java代理层代码的发射器。';
summaries['java_client_proxy_code_emitter.h'] = 'Java客户端代理代码发射器的头文件，声明了Java代理代码生成的接口方法。';
summaries['java_code_emitter.cpp'] = 'Java代码发射器基类实现，提供包声明、方法命令ID生成、方法命名转换等通用Java代码生成工具函数。';
summaries['java_code_emitter.h'] = 'Java代码发射器基类的头文件，声明了Java代码生成的公共接口方法。';
summaries['hash.cpp'] = '哈希值生成工具，为IDL文件计算MD5哈希，用于检测接口变更和版本管理。';
summaries['lexer.cpp'] = '词法分析器实现，负责将IDL源代码分解为Token流，支持标识符、数字、运算符、注释的解析。';
summaries['lexer.h'] = '词法分析器的头文件，定义了Token读取、跳过、前瞻等词法分析接口。';
summaries['token.cpp'] = 'Token数据结构实现，提供Token调试输出和位置信息格式化功能。';
summaries['token.h'] = 'Token数据结构的头文件，定义了Token值和位置的基础数据结构。';
summaries['parser.cpp'] = 'IDL解析器实现，将Token流解析为AST，支持接口定义、方法、类型、包、导入等完整IDL语法解析。';
summaries['preprocessor.cpp'] = 'IDL预处理器实现，负责解析包声明、处理import依赖关系、检测循环引用等编译前准备工作。';
summaries['autoptr.h'] = '自动指针模板类，提供引用计数的智能指针实现，用于管理对象的生命周期。';
summaries['common.h'] = '通用定义头文件，提供项目范围内使用的基础宏定义和常用类型别名。';
summaries['file.cpp'] = '文件操作工具类实现，支持文件的读写、缓冲管理、目录创建等底层文件I/O操作。';
summaries['light_refcount_base.cpp'] = '轻量级引用计数基类实现，提供原子的引用计数增减操作。';
summaries['light_refcount_base.h'] = '轻量级引用计数基类的头文件，声明了AddRef和Release接口。';
summaries['logger.cpp'] = '日志系统实现，提供Debug、Error、Verbose等分级日志输出，支持格式化输出。';
summaries['options.cpp'] = '命令行选项解析器实现，处理-gen、-system、-version等参数，管理源文件收集和输出目录配置。';
summaries['string_builder.cpp'] = '字符串构建器实现，提供高效的动态字符串拼接功能，支持自动扩容。';
summaries['string_builder.h'] = '字符串构建器的头文件，声明了字符串拼接和输出接口。';
summaries['string_helper.cpp'] = '字符串辅助工具实现，提供分割、替换、大小写转换、格式化等常用字符串操作函数。';
summaries['string_helper.h'] = '字符串辅助工具的头文件，声明了字符串处理的公共接口函数。';
summaries['device_resource_if.c'] = '设备资源配置接口实现，提供HCS配置解析的通用接口构造器。';
summaries['hcs_blob_if.c'] = 'HCS二进制配置解析接口实现，提供Blob格式数据的字节对齐、数据类型偏移计算、大小端转换和格式校验功能。';
summaries['hcs_buildin_parser.c'] = 'HCS内建解析器实现，构建设备资源节点树结构。';
summaries['hcs_tree_if.c'] = 'HCS配置树访问接口实现，提供从配置节点中按名称读取各种类型属性值的功能。';
summaries['hdf_config_test.cpp'] = 'HDF配置解析单元测试，验证HCS配置数据的解析正确性。';
summaries['hdf_cstring.c'] = 'HDF C字符串实现，提供基于哈希的字符串管理和回收功能。';
summaries['hdf_map.c'] = 'HDF哈希映射实现，提供基于链地址法的键值对存储，支持动态扩容和删除。';
summaries['hdf_message_looper.c'] = 'HDF消息循环器实现，管理消息队列的事件循环，支持启动和停止。';
summaries['hdf_message_task.c'] = 'HDF消息任务实现，提供消息的延迟发送和分发机制。';
summaries['hdf_sbuf_impl_raw.c'] = 'HDF序列化缓冲区底层实现，提供原始数据的序列化和反序列化操作。';
summaries['hdf_sbuf.c'] = 'HDF序列化缓冲区实现，提供各种数据类型的序列化和反序列化接口。';
summaries['hdf_slist.c'] = 'HDF单向链表实现，支持有序插入、遍历、删除、计数等完整链表操作。';
summaries['hdf_sref.c'] = 'HDF安全引用计数实现，提供线程安全的引用计数获取、增加和释放操作。';
summaries['hdf_task_queue.c'] = 'HDF任务队列实现，在线程中循环执行任务，支持任务的入队和执行。';
summaries['hdf_thread_ex.c'] = 'HDF线程扩展实现，提供线程的启动、停止、状态查询和实例管理。';
summaries['osal_message.c'] = 'OSAL消息实现，提供消息的回收和删除功能。';
summaries['osal_msg_queue.c'] = 'OSAL消息队列实现，提供消息队列的初始化、销毁、入队和清空功能。';
summaries['hdf_device_class.h'] = 'HDF设备类定义，声明了设备类的基础操作接口。';
summaries['hdf_io_service_if.h'] = 'HDF IO服务接口定义，声明了IO服务的完整操作接口，包含同步/异步消息处理和IPC通信协议。';
summaries['hdf_io_service.h'] = 'HDF IO服务定义，声明了IO服务的基础结构和操作。';
summaries['hdf_object.h'] = 'HDF对象定义，声明了HDF基础对象结构。';
summaries['hdf_service_status.h'] = 'HDF服务状态定义，声明了服务状态监听和查询接口。';
summaries['ioservstat_listener.h'] = 'IO服务状态监听器定义，声明了服务状态变化回调接口。';
summaries['svcmgr_ioservice.h'] = '服务管理器IO服务定义，声明了服务管理器与IO服务的交互接口。';
summaries['buffer_handle.h'] = '缓冲区句柄定义，声明了共享内存缓冲区的句柄结构和管理接口。';
summaries['buffer_util.h'] = '缓冲区工具定义，声明了缓冲区创建、映射、同步等操作接口。';
summaries['hdi_smq_meta.h'] = 'HDI共享内存队列元数据定义，声明了SMQ的元数据结构和操作接口。';
summaries['hdi_smq_syncer.h'] = 'HDI共享内存队列同步器定义，声明了生产者-消费者同步机制。';
summaries['hash_test.py'] = '哈希测试脚本，验证不同场景下IDL文件的哈希计算正确性，包括正常情况和错误校验。';
summaries['unit_test.py'] = '单元测试脚本，包含9个测试用例验证IDL代码生成的各个功能模块。';
summaries['test_header_parser.py'] = '头文件解析器单元测试，包含对HeaderParser类的全面测试用例。';
summaries['test_idl_generator.py'] = 'IDL生成器单元测试，包含对IDLGenerator类的全面测试用例。';
summaries['_header_parser.py'] = 'C语言头文件解析器，将头文件中的接口、枚举、结构体、回调定义解析为中间表示，供IDL生成器使用。';
summaries['idl_generator.py'] = 'IDL生成器核心模块，从解析后的头文件中间表示生成标准的OpenHarmony IDL接口定义文件。';
summaries['README.md'] = 'IDL Generator工具使用说明文档，包含工具简介、安装配置和命令行使用指南。';
summaries['IDLGenerator-1-0.md'] = 'IDL Generator 1.0版本发布说明，记录了新特性、修复和改进。';
summaries['OWNER'] = 'IDL Generator模块的代码所有者清单。';
summaries['__init__.py'] = 'IDL Generator测试包的初始化文件（空文件）。';
summaries['README.txt'] = 'IDL Generator测试用例的说明文件（空文件）。';
summaries['Makefile'] = 'HDI-GEN工具的GNU Make构建文件，定义了编译器、链接选项和构建目标。';
summaries['MakefileLinux'] = 'HDI-GEN工具的Linux平台构建文件，配置了Linux环境下的编译选项和依赖库。';
summaries['MakefileWin'] = 'HDI-GEN工具的Windows平台构建文件，配置了Windows环境下的编译选项和依赖库。';
summaries['hash.txt'] = '哈希测试预期输出文件，包含正常IDL文件的预期哈希校验值。';

function getSummary(path, name) {
    if (summaries[name]) return summaries[name];
    if (name.endsWith('.idl') && path.includes('/test/')) {
        if (name.includes('ArrayTest')) return 'IDL接口测试文件，定义了数组类型相关数据类型的接口方法声明和序列化注解。';
        if (name.includes('Callback')) return 'IDL回调接口测试文件，定义了回调方法的接口声明。';
        if (name.includes('CbTest')) return 'IDL回调测试接口文件，定义了需要回调机制的接口方法声明。';
        if (name.includes('DataTest')) return 'IDL接口测试文件，定义了基本数据类型传递的接口方法声明和序列化注解。';
        if (name.includes('ListTest')) return 'IDL接口测试文件，定义了链表类型相关数据结构的接口方法声明和序列化注解。';
        if (name.includes('StructTest')) return 'IDL接口测试文件，定义了结构体类型相关数据类型的接口方法声明和序列化注解。';
        if (name.includes('MapTest')) return 'IDL接口测试文件，定义了映射类型相关数据结构的接口方法声明和序列化注解。';
        if (name === 'Types.idl') return 'IDL类型定义测试文件，定义了接口使用的枚举、结构体和自定义数据类型。';
        if (name === 'IFoo.idl') return 'IDL Foo接口测试文件，用于单元测试场景验证IDL代码生成正确性。';
        if (name === 'IFooCallback.idl') return 'IDL Foo回调接口测试文件，定义了回调通知方法的接口声明。';
        if (name.includes('Types.idl')) return 'IDL类型定义文件，定义了测试接口所需的枚举和结构体类型。';
    }
    if (name.endsWith('.h') && path.includes('/include/')) {
        return name.replace('.h','').replace(/_/g,' ') + ' 头文件，定义了对应的接口和数据结构。';
    }
    return '源文件：' + path;
}

function getTags(path, name, lang, fc) {
    const t = [];
    if (path.includes('/codegen/')) { t.push('code-generation'); t.push('code-emitter'); }
    if (path.includes('/lexer/')) { t.push('lexer'); t.push('tokenizer'); }
    if (path.includes('/parser/') && name.includes('parser')) { t.push('parser'); t.push('ast-parsing'); }
    if (path.includes('/hash/')) { t.push('hash'); t.push('version-management'); }
    if (path.includes('/preprocessor/')) { t.push('preprocessor'); t.push('dependency-analysis'); }
    if (path.includes('/util/')) { t.push('utility'); t.push('helper'); }
    if (path.includes('/test/') || path.includes('/testcase/')) { t.push('test'); t.push('testing'); }
    if (path.includes('/include/')) { t.push('api-header'); t.push('interface'); }
    if (path.includes('/src/') && !path.includes('/test/')) { t.push('implementation'); }
    if (path.includes('/hcs_parser/')) { t.push('hcs-config'); t.push('config-parser'); }
    if (path.includes('/inner_api/')) { t.push('internal-api'); t.push('interface'); }
    if (path.includes('/hdi/')) { t.push('hdi'); t.push('driver-interface'); }
    if (lang === 'cpp') t.push('c++');
    if (lang === 'c') t.push('c-language');
    if (lang === 'python') t.push('python');
    if (lang === 'idl') t.push('idl-definition');
    if (fc === 'docs') t.push('documentation');
    if (fc === 'infra') t.push('build-system');
    if (name.includes('_stub_')) t.push('stub-layer');
    if (name.includes('_proxy_')) t.push('proxy-layer');
    if (name.includes('_driver_')) t.push('driver-entry');
    if (name.includes('_impl_')) t.push('service-implementation');
    if (name === 'code_generator.cpp') t.push('orchestrator');
    if (name === 'parser.cpp') t.push('heavy-computation');
    if (name === 'idl_generator.py') t.push('entry-point');
    return [...new Set(t)].slice(0, 5);
}

function getComplexity(lines, fc) {
    if (fc === 'docs') return lines > 50 ? 'moderate' : 'simple';
    if (lines > 500) return 'complex';
    if (lines > 150) return 'moderate';
    return 'simple';
}

function getFnSummary(fnName) {
    if (fnName.startsWith('Emit')) return '代码发射：' + fnName.replace('Emit','').replace(/([A-Z])/g,' $1').trim() + '片段。';
    if (fnName === 'ResolveDirectory') return '解析并创建目标输出目录结构。';
    if (fnName === 'EmitCode') return '主入口函数，协调代码发射流程。';
    if (fnName === 'Generate') return '总控函数，协调整个代码生成流水线。';
    if (fnName === 'Preprocess') return '预处理IDL文件，解析import依赖关系。';
    if (fnName === 'Parse') return '解析命令行参数和配置选项。';
    if (fnName === 'Reset') return '重置状态，准备新一轮代码生成。';
    if (fnName === 'CleanData') return '清理内部缓存数据。';
    if (fnName.startsWith('Hdf') || fnName.startsWith('Hcs')) return 'HDF框架函数：' + fnName;
    return '函数：' + fnName;
}

function processBatch(bi) {
    const data = loadBatch(bi);
    const nodes = [];
    const edges = [];

    for (const r of data.results) {
        const path = r.path;
        const name = path.split('/').pop();
        const fc = r.fileCategory;
        const lang = r.language;
        const lines = r.totalLines;
        const fns = r.functions || [];
        const cls = r.classes || [];

        let nodeType = (fc === 'docs') ? 'document' : (fc === 'infra') ? 'config' : 'file';
        let nodeId = nodeType + ':' + path;

        nodes.push({
            id: nodeId,
            type: nodeType,
            name: name,
            filePath: path,
            summary: getSummary(path, name),
            tags: getTags(path, name, lang, fc),
            complexity: getComplexity(lines, fc)
        });

        for (const fn of fns) {
            const fnLen = fn.endLine - fn.startLine + 1;
            const exported = (r.exports || []).some(e => e.name === fn.name);
            if (fnLen >= 10 || exported) {
                nodes.push({
                    id: 'function:' + path + ':' + fn.name,
                    type: 'function',
                    name: fn.name,
                    filePath: path,
                    lineRange: [fn.startLine, fn.endLine],
                    summary: getFnSummary(fn.name),
                    tags: getTags(path, name, lang, fc).slice(0, 3),
                    complexity: fnLen > 40 ? 'complex' : fnLen > 20 ? 'moderate' : 'simple'
                });
                edges.push({ source: nodeId, target: 'function:' + path + ':' + fn.name, type: 'contains', direction: 'forward', weight: 1.0 });
                if (exported) {
                    edges.push({ source: nodeId, target: 'function:' + path + ':' + fn.name, type: 'exports', direction: 'forward', weight: 0.8 });
                }
            }
        }

        for (const c of cls) {
            const clLen = c.endLine - c.startLine + 1;
            const mc = (c.methods || []).length;
            if (mc >= 2 || clLen >= 20) {
                let clsSummary;
                if (c.name === 'HeaderParser') clsSummary = 'C头文件解析器类，将头文件中的接口和类型定义解析为结构化中间表示。';
                else if (c.name === 'IDLGenerator') clsSummary = 'IDL生成器类，从解析的头文件中间表示生成标准IDL文件。';
                else if (c.name === 'HeaderParserTestCase') clsSummary = 'HeaderParser单元测试类，包含对头文件解析功能的全面测试用例。';
                else if (c.name === 'IDLGeneratorTestCase') clsSummary = 'IDLGenerator单元测试类，包含对IDL生成功能的全面测试用例。';
                else if (c.name.includes('Test')) clsSummary = '测试用例类：' + c.name;
                else clsSummary = '类：' + c.name;

                nodes.push({
                    id: 'class:' + path + ':' + c.name,
                    type: 'class',
                    name: c.name,
                    filePath: path,
                    lineRange: [c.startLine, c.endLine],
                    summary: clsSummary,
                    tags: [...new Set([...getTags(path, name, lang, fc).slice(0, 3), 'class'])].slice(0, 5),
                    complexity: clLen > 100 ? 'complex' : clLen > 50 ? 'moderate' : 'simple'
                });
                edges.push({ source: nodeId, target: 'class:' + path + ':' + c.name, type: 'contains', direction: 'forward', weight: 1.0 });
            }
        }
    }

    return { nodes, edges };
}

let totalNodes = 0, totalEdges = 0;
for (const bi of [117,118,119,120,121,122]) {
    const result = processBatch(bi);
    const outPath = '.understand-anything/intermediate/batch-' + bi + '.json';
    fs.writeFileSync(outPath, JSON.stringify(result, null, 2));
    console.log('Batch ' + bi + ': ' + result.nodes.length + ' nodes, ' + result.edges.length + ' edges');
    totalNodes += result.nodes.length;
    totalEdges += result.edges.length;
}
console.log('TOTAL: ' + totalNodes + ' nodes, ' + totalEdges + ' edges across 6 batches');
