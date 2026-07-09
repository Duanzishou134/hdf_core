import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const results = JSON.parse(readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-file-extract-results-1.json', 'utf-8')).results;
const input = JSON.parse(readFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-file-analyzer-input-1.json', 'utf-8'));
const batchImportData = input.batchImportData;

const nodes = [];
const edges = [];
const basePath = 'framework/tools/hc-gen/src';

// ===== FILE SUMMARIES =====
const fileSummaries = {
  'ast.cpp': 'HCS配置编译器AST节点实现文件，提供AstObject、ConfigNode、ConfigTerm、ConfigArray等核心AST类的构造函数和方法实现，支持节点增删改查、引用展开、继承展开、字节码反序列化构建及AST遍历变换功能。',
  'ast.h': 'HCS配置编译器AST类型定义头文件，声明AstObject基类及ConfigNode、ConfigTerm、ConfigArray派生类，定义节点类型枚举、引用类型枚举及AST树的Walk遍历方法，是hc-gen的核心数据结构层。',
  'bytecode_gen.cpp': 'HCS字节码生成器实现，将AST树转换为二进制字节码格式并写入文件，包含字节码大小计算、对齐填充、十六进制dump输出等功能，按字节码操作码逐节点序列化AST。',
  'bytecode_gen.h': 'HCS字节码生成器头文件，声明ByteCodeGen类及其Output、Initialize等接口，负责将HCS配置AST编译为紧凑的二进制字节码。',
  'decompile.cpp': 'HCS字节码反编译模块实现，从二进制字节码文件读取并重建AST树，支持按操作码类型重建节点、数组、数字对象、字符串对象和节点引用对象。',
  'decompile.h': 'HCS字节码反编译头文件，声明Decompile类和文件读取、对齐、字节码验证及AST重建接口。',
  'decompile_gen.cpp': 'HCS反编译输出生成器实现，将反编译重建的AST树重新生成为HCS文本格式，支持数组类型打印、基础类型输出及引用路径追溯。',
  'decompile_gen.h': 'HCS反编译输出生成器头文件，声明DecompileGen类及其文本输出接口。',
  'file.cpp': '文件路径工具函数实现，提供绝对路径转换、文件后缀去除、目录路径获取及文件名基名提取等实用函数。',
  'file.h': '文件路径工具函数头文件，声明AbsPath、StripSuffix、GetDir、FileNameBase等路径处理接口。',
  'lexer.cpp': 'HCS词法分析器实现，负责将输入源文件解析为Token流，支持字符串字面量、十六进制/二进制数字、十进制数字、标识符及注释的词法识别和预处理指令解析。',
  'lexer.h': 'HCS词法分析器头文件，声明Lexer类及其词法分析核心接口Lex和各类Token识别方法。',
  'logger.h': '日志工具类头文件，提供Debug、Error、Logger等级别的格式化日志输出，支持Verbose模式控制，是hc-gen工具统一的日志基础设施。',
  'macro_gen.cpp': 'HCS宏定义生成器实现，将AST配置树转换为C语言宏定义格式输出，支持节点遍历生成foreach宏、数组展开、引用对象名生成及类型数据序列化。',
  'macro_gen.h': 'HCS宏定义生成器头文件，声明MacroGen类及其C宏输出接口。',
  'main.cpp': 'hc-gen工具主入口文件，解析命令行选项，根据选项调用词法分析、语法解析，并协调各生成器（字节码、文本、宏、启动配置、反编译）执行对应的编译流程。',
  'opcode.h': 'HCS字节码操作码定义头文件，定义各AST节点类型对应的字节码操作码枚举值，是字节码生成与反编译的协议定义。',
  'option.cpp': '命令行选项解析实现，使用getopt解析标准选项（帮助、版本、输出名、反编译、字节码/文本/宏/启动配置生成），提供选项查询接口。',
  'option.h': '命令行选项解析头文件，声明Option单例类，提供所有生成输出类型的布尔开关及源文件路径、输出文件名、符号前缀等配置项。',
  'parser.cpp': 'HCS语法解析器实现，将Token流解析为AST树，支持节点定义、属性定义、模板、引用（copy/ref/delete/inherit）、数组及include指令处理。',
  'parser.h': 'HCS语法解析器头文件，声明Parser类及其语法解析核心接口Parse和各类语法规则解析方法。',
  'startup_cfg_gen.cpp': '启动配置生成器实现，从AST提取host信息并生成C语言启动配置文件，支持动态加载、路径信息、ID信息、沙箱、Secon等驱动框架启动配置项的序列化。',
  'startup_cfg_gen.h': '启动配置生成器头文件，声明StartupCfgGen类及其启动配置输出接口。',
  'text_gen.cpp': 'HCS文本配置生成器实现，将AST转换为C语言头文件和HCS文本格式输出，支持驼峰命名转换、模板变量声明、数组成员声明、节点定义结构体生成及重复名称检查。',
  'text_gen.h': 'HCS文本配置生成器头文件，声明TextGen类及其文本/C头文件输出接口。',
  'types.h': 'hc-gen通用类型定义头文件，定义对齐大小、制表符、字节宽度常量、HCS错误码枚举及跨平台路径分隔符宏，是整个工具的基础常量层。'
};

const fileComplexity = {
  'ast.cpp': 'complex', 'ast.h': 'complex', 'bytecode_gen.cpp': 'complex', 'bytecode_gen.h': 'moderate',
  'decompile.cpp': 'complex', 'decompile.h': 'moderate', 'decompile_gen.cpp': 'moderate', 'decompile_gen.h': 'simple',
  'file.cpp': 'simple', 'file.h': 'simple', 'lexer.cpp': 'complex', 'lexer.h': 'moderate',
  'logger.h': 'moderate', 'macro_gen.cpp': 'complex', 'macro_gen.h': 'moderate', 'main.cpp': 'simple',
  'opcode.h': 'simple', 'option.cpp': 'complex', 'option.h': 'moderate', 'parser.cpp': 'complex',
  'parser.h': 'moderate', 'startup_cfg_gen.cpp': 'complex', 'startup_cfg_gen.h': 'moderate',
  'text_gen.cpp': 'complex', 'text_gen.h': 'complex', 'types.h': 'simple'
};

const fileTags = {
  'ast.cpp': ['ast', 'data-model', 'serialization', 'configuration', 'tree-traversal'],
  'ast.h': ['type-definition', 'data-model', 'ast', 'core-data-structure'],
  'bytecode_gen.cpp': ['compiler', 'serialization', 'binary-format', 'code-generation'],
  'bytecode_gen.h': ['compiler', 'interface', 'binary-format'],
  'decompile.cpp': ['decompiler', 'deserialization', 'binary-parser', 'ast-reconstruction'],
  'decompile.h': ['decompiler', 'interface', 'deserialization'],
  'decompile_gen.cpp': ['code-generation', 'text-output', 'formatting'],
  'decompile_gen.h': ['interface', 'code-generation'],
  'file.cpp': ['utility', 'file-system', 'path-handling'],
  'file.h': ['utility', 'interface', 'path-handling'],
  'lexer.cpp': ['lexer', 'tokenizer', 'parsing', 'string-processing'],
  'lexer.h': ['lexer', 'interface', 'tokenizer'],
  'logger.h': ['logging', 'debugging', 'utility'],
  'macro_gen.cpp': ['code-generation', 'macro', 'template'],
  'macro_gen.h': ['code-generation', 'interface', 'macro'],
  'main.cpp': ['entry-point', 'orchestration', 'cli'],
  'opcode.h': ['protocol', 'enum', 'bytecode'],
  'option.cpp': ['cli', 'option-parsing', 'configuration'],
  'option.h': ['cli', 'interface', 'configuration'],
  'parser.cpp': ['parser', 'syntax-analysis', 'ast-builder'],
  'parser.h': ['parser', 'interface', 'syntax-analysis'],
  'startup_cfg_gen.cpp': ['code-generation', 'startup-config', 'driver-framework'],
  'startup_cfg_gen.h': ['code-generation', 'interface', 'startup-config'],
  'text_gen.cpp': ['code-generation', 'text-output', 'template', 'c-header'],
  'text_gen.h': ['code-generation', 'interface', 'template'],
  'types.h': ['constants', 'enum', 'type-definition']
};

// Build function summary descriptions for important ones
const funcDescriptions = {
  'AstObject': 'AstObject类构造函数，初始化AST对象的基本属性（名称、类型、整数值、字符串值、源码位置）。',
  '~AstObject': 'AstObject析构函数，清理子节点链表。',
  'AddChild': '向当前节点添加子节点，若子节点与已有节点同名同类型则合并。',
  'AddPeer': '将兄弟节点插入到当前节点的同级位置，处理链表操作。',
  'Merge': '合并两个AST对象，将源对象的属性和子节点合并到目标对象中。',
  'Copy': '复制源AST对象的内容到当前对象，支持覆盖模式。',
  'Move': '移动源AST对象的子节点到当前对象。',
  'SourceInfo': '生成包含文件名和行号的源码位置信息字符串。',
  'Separate': '将当前节点从父节点的子节点链表中分离出来。',
  'Lookup': '按名称和类型在子节点链表中查找匹配的AST对象。',
  'IsElders': '判断给定子节点是否为当前节点的上级节点（在父链上）。',
  'ConfigNode': 'ConfigNode类构造函数，表示HCS中的配置节点（大括号块）。',
  'InheritExpand': '展开继承引用，将模板节点的属性复制到引用该模板的节点中。',
  'RefExpand': '展开节点引用，将引用目标节点的内容展开到当前节点中。',
  'NodeRefExpand': '处理节点引用展开，对引用路径进行解析并调用RefExpand。',
  'NodeCopyExpand': '处理节点复制展开，对复制引用路径进行解析并调用Copy。',
  'Compare': '递归比较两个AST节点的结构是否相同。',
  'IsBaseNode': '判断当前配置节点是否为基类节点（非模板、非引用）。',
  'ConfigTerm': 'ConfigTerm类构造函数，表示HCS中的属性键值对。',
  'ConfigArray': 'ConfigArray类构造函数，表示HCS中的数组类型。',
  'Build': 'AST对象工厂方法，根据对象类型创建对应的ConfigNode/ConfigTerm/ConfigArray实例。',
  'Dump': '调试输出AST树的结构信息，递归打印节点和子节点。',
  'GetAstRoot': '获取AST树的根节点。',
  'Expand': '执行AST的完整展开流程，依次处理节点引用展开、删除引用展开、属性引用展开及继承展开。',
  'NodeExpand': '执行节点级展开，协调NodeExpandRef、NodeExpandDelete和NodeExpandTermRef。',
  'RedefineCheck': '检查AST树中是否存在重复定义的节点。',
  'SplitNodePath': '将用点号分隔的节点路径字符串拆分为路径段列表。',
  'ByteCodeGen': 'ByteCodeGen类构造函数，初始化字节码生成器。',
  'Output': '执行字节码生成输出的主流程，包括初始化、转换、写入和可选的hexdump生成。',
  'Initialize': '初始化字节码生成器，打开输出文件并设置输出名称。',
  'ByteCodeConvert': '遍历AST树并将每个节点的类型转换为对应的字节码操作码。',
  'Write': '将数据写入字节码输出流，支持字节对齐填充。',
  'CalculateSize': '递归计算AST树序列化为字节码所需的总字节数。',
  'ByteCodeWrite': '执行字节码写入的主流程，写入头部信息和所有节点数据。',
  'ByteCodeWriteWalk': 'AST遍历回调，将每个节点按操作码格式序列化写入。',
  'Hexdump': '生成字节码文件的十六进制可读输出。',
  'HexdumpInitialize': '初始化hexdump输出文件。',
  'HexdumpOutput': '将字节码内容格式化为十六进制dump文本输出。',
  'Decompile': 'Decompile类构造函数，初始化反编译器。',
  'DoDecompile': '执行反编译的主流程，初始化文件、验证文件头、重建AST并输出结果。',
  'VerifyDecompileFile': '验证字节码文件的头部信息和版本号是否正确。',
  'ReadUint8': '从字节码文件读取并对齐读取uint8类型的值。',
  'ReadUint16': '从字节码文件读取并对齐读取uint16类型的值。',
  'ReadString': '从字节码文件读取字符串，包括长度前缀和内容。',
  'GetNextByteCode': '读取下一个字节码操作码，处理字节对齐。',
  'RebuildNode': '根据字节码操作码重建ConfigNode AST节点。',
  'RebuildTerm': '根据字节码操作码重建ConfigTerm AST属性节点。',
  'RebuildNumberObject': '根据数值类型（uint8/uint16/uint32/uint64）重建数字AST对象。',
  'RebuildArray': '根据字节码操作码重建ConfigArray AST数组节点。',
  'RebuildStringObject': '根据字节码操作码重建字符串AST对象。',
  'RebuildObject': '根据操作码类型分发到对应的重建方法（节点/属性/数组/数字/字符串/引用）。',
  'RebuildAst': '执行AST重建的主流程，循环读取字节码并重建AST对象。',
  'DecompileGen': 'DecompileGen类构造函数，初始化反编译输出生成器。',
  'GetNodeRefPath': '从AST根节点遍历获取指定hash值的节点的完整引用路径。',
  'PrintArrayType': '打印数组类型的定义，输出数组元素类型信息。',
  'PrintBaseType': '打印基础类型的值，包括数字、字符串和引用路径。',
  'OutPutWalk': 'AST遍历回调，按节点类型分别输出节点定义、属性和值。',
  'CloseBrace': '输出闭合大括号，根据AST树的层级正确关闭代码块。',
  'AbsPath': '将相对路径转换为绝对路径（跨平台实现）。',
  'StripSuffix': '去除文件路径的后缀名（扩展名）。',
  'FileNameBase': '提取文件名的基名（不含目录和后缀的部分）。',
  'Lexer': 'Lexer类构造函数，初始化词法分析器。',
  'Initialize': '初始化词法分析器，打开源文件并创建输入流。',
  'SetTokenCharacter': '根据当前字符设置Token的类型（字符串、数字、标识符、操作符等）。',
  'Lex': '执行词法分析的主入口，循环读取字符并生成Token流。',
  'GetChar': '从输入流读取下一个字符，跳过空白字符。',
  'PeekChar': '预览输入流中的下一个字符但不消费，跳过空白字符。',
  'FillBuffer': '从文件流读取数据填充内部缓冲区。',
  'ProcessComment': '处理注释内容，支持C风格（//）和多行注释（/* */）的跳过。',
  'LexFromString': '解析字符串字面量，处理转义字符并提取字符串内容。',
  'LexHexAndBinaryNum': '解析十六进制（0x前缀）和二进制（0b前缀）数字字面量。',
  'LexFromNumber': '解析十进制数字字面量，支持小数点和负号。',
  'LexFromLiteral': '解析标识符/关键字字面量，包括include预处理指令的关键字。',
  'LexInclude': '解析include预处理指令，提取被包含的文件路径。',
  'Logger': 'Logger类构造函数，创建日志记录器实例。',
  'MacroGen': 'MacroGen类构造函数，初始化宏定义生成器。',
  'HeaderTopOutput': '输出宏定义头文件的顶部内容（include保护宏和头文件引用）。',
  'HeaderBottomOutput': '输出宏定义头文件的底部内容（闭合保护宏）。',
  'Initialize': '初始化宏定义生成器，打开输出文件。',
  'TemplateNodeSeparate': '遍历AST并将模板节点从普通节点中分离出来。',
  'GenArray': '生成数组类型的宏定义。',
  'GenNodeForeach': '生成节点foreach遍历宏，递归处理子节点并生成完整的节点路径宏定义。',
  'GenRefObjName': '生成引用对象的宏名称。',
  'NodeWalk': 'AST节点遍历回调，对每个节点调用类型数据序列化方法。',
  'SetTypeData': '根据节点属性类型序列化数据，处理数字、字符串、数组和子节点。',
  'main': 'hc-gen工具主入口函数，解析命令行参数，根据选项协调各编译器模块执行HCS配置文件的编译流程。',
  'Parse': '语法分析主入口，协调词法分析和语法解析。',
  'ParseOneContent': '解析单个HCS文件的完整内容，包括词法分析和节点/属性解析。',
  'ParseOne': '递归解析HCS文件及其include的文件，支持循环包含检测。',
  'ProcessInclude': '处理include指令，解析被包含文件的完整路径并递归解析。',
  'ParseNode': '解析HCS节点定义（关键字后跟大括号块），创建ConfigNode。',
  'ParseTerm': '解析HCS属性定义（键值对），创建ConfigTerm。',
  'ParseTemplate': '解析模板节点定义，设置节点类型为模板。',
  'ParseNodeAndTerm': '解析节点和属性的混合体，在节点定义后继续解析其内部的属性和子节点。',
  'ParseNodeWithRef': '解析带引用类型的节点，分发到copy/ref/delete/inherit处理。',
  'ParseNodeCopy': '解析节点复制语法（::前缀），创建复制引用节点。',
  'ParseNodeRef': '解析节点引用语法（&前缀），创建引用节点。',
  'ParseNodeDelete': '解析节点删除语法（~前缀），创建删除引用节点。',
  'ParseNodeInherit': '解析节点继承语法（^前缀），创建继承引用节点。',
  'ParseArray': '解析数组定义（方括号语法），创建ConfigArray并解析数组元素。',
  'ParseOptions': '解析命令行选项，使用getopt处理参数并设置Option单例。',
  'SetOptionData': '设置具体的选项数据，根据opt字符设置对应的布尔开关。',
  'ShowUsage': '输出工具的完整使用帮助信息，包括所有可用选项的说明。',
  'SetSourceOption': '设置源文件选项，验证文件可读性并提取文件名信息。',
  'StartupCfgGen': 'StartupCfgGen类构造函数，初始化启动配置生成器。',
  'HostInfoOutput': '输出单个host的配置信息，包括动态加载、路径、ID、能力、沙箱、Secon和init配置。',
  'InitHostInfo': '初始化host信息结构体，设置默认值。',
  'HostInfosOutput': '输出所有host的配置信息，按host名称排序后逐个输出。',
  'GetConfigArray': '从AST节点中提取配置数组的字符串值列表。',
  'GetConfigIntArray': '从AST节点中提取配置数组的整数值列表。',
  'GetConfigVector': '从AST节点中提取配置向量（键值对列表）。',
  'GetProcessPriority': '从AST节点提取进程优先级配置。',
  'GetMallocOpt': '从AST节点提取内存分配优化配置。',
  'GetHostLoadMode': '从AST节点提取host加载模式配置。',
  'GetHostGID': '从AST节点提取host的GID（组ID）配置。',
  'GetHostInfo': '遍历AST提取完整的host信息，包括名称、优先级、uid/gid、加载模式、caps等。',
  'TextGen': 'TextGen类构造函数，初始化文本配置生成器。',
  'HeaderOutput': '生成C头文件的输出主流程，包括头文件保护宏和结构体定义。',
  'HeaderOutputTraversal': '遍历AST树并生成C头文件中的结构体定义。',
  'ImplOutput': '生成C实现文件的输出主流程，包括模板展开和变量声明。',
  'ToUpperCamelString': '将下划线分隔的字符串转换为大驼峰命名（首字母大写）。',
  'ToLowerCamelString': '将下划线分隔的字符串转换为小驼峰命名（首字母小写）。',
  'ToCamelString': '将下划线分隔的字符串转换为驼峰命名的核心实现。',
  'InitOutput': '初始化输出文件，打开C头文件和C实现文件。',
  'GenNodeDefinition': '生成C结构体的节点定义，处理模板节点的特殊逻辑。',
  'GenObjectDefinitionGen': '生成AST对象对应的C结构体定义，递归处理子节点。',
  'GenTermDefinition': '生成属性项的C定义，根据类型生成对应的成员变量声明。',
  'IsInTemplate': '检查当前节点是否位于模板节点内部。',
  'OutputImplGlobalVariables': '输出实现文件的全局变量声明和模板展开。',
  'ImplementCloseBraceGen': '生成实现文件中结构体数据初始化的闭合大括号。',
  'ImplementGenTraversal': '遍历AST节点并生成实现文件中的数据初始化代码。',
  'IsInSubClassNode': '检查当前节点是否为子类节点（在另一个节点内部的节点）。',
  'ObjectImplementGen': '生成对象的实现代码，处理模板节点的特殊展开逻辑。',
  'TemplateObjectImplGen': '生成模板对象的实现代码，包括变量声明和模板实例化。',
  'GenTemplateVariableName': '生成模板变量的唯一名称，基于节点名和模板签名序号。',
  'PrintTermImplement': '打印属性值的数据初始化代码，支持基础类型和数组类型。',
  'PrintBaseTypeValue': '打印基础类型值（整数或字符串）。',
  'PrintArrayImplement': '打印数组类型的实现代码。',
  'HcsPrintArrayContent': '递归打印数组内容的值序列。',
  'HcsBuildObjectPath': '构建AST节点的完整对象路径（从根到当前节点的点分隔路径）。',
  'OutputTemplateImpl': '输出模板的实现代码，包括模板变量声明和实例化展开。',
  'OutputTemplateVariablesDeclare': '输出模板变量的声明代码。',
  'ArrayVariablesDeclareGen': '生成数组变量的声明代码。',
  'GenArrayName': '生成数组的唯一名称，基于父节点名和序号。',
  'TemplateVariableGen': '遍历模板子节点并生成每个子节点的实现代码。',
  'DuplicateNodeNameCheck': '检查AST树中是否存在重复的节点名称并报错。',
  'WalkForward': 'AST前向遍历模板方法，从当前节点沿parent链向前遍历并对每个节点执行回调。',
  'WalkBackward': 'AST后向遍历模板方法，从根节点沿child链向后遍历并对每个节点执行回调。',
  'WalkRound': 'AST双向遍历模板方法，先执行backward回调再执行forward回调。',
  '~Logger': 'Logger析构函数，在销毁时输出Verbose日志并检查Option实例。',
  'Operator': 'AST对象比较运算符重载，输出对象的字符串表示。'
};

// ===== FILE NODES =====
for (const r of results) {
  const name = r.path.split('/').pop();
  nodes.push({
    id: 'file:' + r.path,
    type: 'file',
    name: name,
    filePath: r.path,
    summary: fileSummaries[name] || name,
    tags: fileTags[name] || ['utility'],
    complexity: fileComplexity[name] || 'moderate',
    languageNotes: (name === 'types.h') ? '定义字节对齐常量、HCS错误码枚举（NOERR~EASTWALKBREAK）及跨平台路径分隔符宏' :
                   (name === 'ast.h') ? '包含对象类型枚举（PARSEROP_UINT8~PARSEROP_DELETE）和节点引用类型枚举（NODE_NOREF~NODE_INHERIT），AstObject为基类含Copy/Move/Merge虚方法，派生类ConfigNode/ConfigTerm/ConfigArray分别表示配置节点、属性和数组' :
                   (name === 'opcode.h') ? '定义18种字节码操作码（BYTECODE_NODE_OP~BYTECODE_TERM_OP），对应AST各节点类型的二进制编码' :
                   (name === 'logger.h') ? '基于模板的日志工具类，使用std::cerr输出带颜色标记的日志，支持Debug/Error/Logger三级日志，Verbose模式通过Option单例控制' :
                   undefined
  });
}

// ===== FUNCTION NODES =====
for (const r of results) {
  const funcs = r.functions || [];
  const exports = r.exports || [];
  const expNames = new Set(exports.map(e => e.name));
  for (const f of funcs) {
    const lineCount = f.endLine - f.startLine + 1;
    // Create node if 10+ lines OR exported
    if (lineCount >= 10 || expNames.has(f.name)) {
      const isExported = expNames.has(f.name);
      const desc = funcDescriptions[f.name] || (f.name + '函数');
      nodes.push({
        id: 'function:' + r.path + ':' + f.name,
        type: 'function',
        name: f.name,
        filePath: r.path,
        lineRange: [f.startLine, f.endLine],
        summary: desc,
        tags: isExported ? ['exported', 'function'] : ['function'],
        complexity: lineCount >= 50 ? 'complex' : lineCount >= 20 ? 'moderate' : 'simple'
      });
      // contains edge
      edges.push({
        source: 'file:' + r.path,
        target: 'function:' + r.path + ':' + f.name,
        type: 'contains',
        direction: 'forward',
        weight: 1.0
      });
      // exports edge if exported
      if (isExported) {
        edges.push({
          source: 'file:' + r.path,
          target: 'function:' + r.path + ':' + f.name,
          type: 'exports',
          direction: 'forward',
          weight: 0.8
        });
      }
    }
  }
}

// ===== IMPORT EDGES =====
for (const [filePath, importPaths] of Object.entries(batchImportData)) {
  for (const imp of importPaths) {
    edges.push({
      source: 'file:' + filePath,
      target: 'file:' + imp,
      type: 'imports',
      direction: 'forward',
      weight: 0.7
    });
  }
}

// ===== DEPENDS_ON EDGES (from .cpp to its .h) =====
for (const r of results) {
  if (r.path.endsWith('.cpp')) {
    const headerPath = r.path.replace('.cpp', '.h');
    // Check if header exists in the batch
    const headerExists = results.some(r2 => r2.path === headerPath);
    if (headerExists) {
      edges.push({
        source: 'file:' + r.path,
        target: 'file:' + headerPath,
        type: 'depends_on',
        direction: 'forward',
        weight: 0.6
      });
    }
  }
}

// ===== CALLS EDGES (cross-file calls) =====
const funcToFile = {};
for (const r of results) {
  for (const f of (r.functions || [])) {
    funcToFile[f.name] = r.path;
  }
}

for (const r of results) {
  const localFuncs = new Set((r.functions || []).map(f => f.name));
  const callGraph = r.callGraph || [];
  for (const cg of callGraph) {
    const calleeName = cg.callee;
    if (funcToFile[calleeName] && funcToFile[calleeName] !== r.path && !localFuncs.has(calleeName)) {
      edges.push({
        source: 'function:' + r.path + ':' + cg.caller,
        target: 'function:' + funcToFile[calleeName] + ':' + calleeName,
        type: 'calls',
        direction: 'forward',
        weight: 0.8
      });
    }
  }
}

// ===== BACKFILL: Create function nodes for cross-file callers/callees missing nodes =====
// Build set of existing function node IDs
const existingFuncIds = new Set();
const existingFuncFilepaths = new Set();
for (const n of nodes) {
  if (n.type === 'function') {
    existingFuncIds.add(n.id);
    existingFuncFilepaths.add(n.filePath + ':' + n.name);
  }
}

// Collect missing functions from cross-file calls edges
const missingFuncs = new Map(); // key: 'path:name' -> {path, name, lineRange}
for (const r of results) {
  for (const f of (r.functions || [])) {
    const key = r.path + ':' + f.name;
    if (!existingFuncFilepaths.has(key)) {
      missingFuncs.set(key, {
        path: r.path,
        name: f.name,
        lineRange: [f.startLine, f.endLine]
      });
    }
  }
}

// Also check callGraph entries for header-file inline functions referenced as callers
const neededCallerIds = new Set();
for (const r of results) {
  const callGraph = r.callGraph || [];
  for (const cg of callGraph) {
    const callerId = 'function:' + r.path + ':' + cg.caller;
    if (!existingFuncIds.has(callerId)) {
      neededCallerIds.add(callerId);
    }
  }
}

// Create missing function nodes (only for those needed as callers in cross-file calls)
for (const id of neededCallerIds) {
  // Parse id: function:path:name
  const parts = id.split(':');
  const fname = parts[parts.length - 1];
  const fpath = parts.slice(1, -1).join(':');
  const key = fpath + ':' + fname;
  const info = missingFuncs.get(key);
  const lineCount = info ? (info.lineRange[1] - info.lineRange[0] + 1) : 1;
  const desc = funcDescriptions[fname] || (fname + '函数（头文件内联/模板定义）');
  nodes.push({
    id: id,
    type: 'function',
    name: fname,
    filePath: fpath,
    lineRange: info ? info.lineRange : [0, 0],
    summary: desc,
    tags: ['function', 'inline'],
    complexity: lineCount >= 20 ? 'moderate' : 'simple'
  });
  edges.push({
    source: 'file:' + fpath,
    target: id,
    type: 'contains',
    direction: 'forward',
    weight: 1.0
  });
}

// Deduplicate edges
const seenEdges = new Set();
const dedupEdges = [];
for (const e of edges) {
  const key = e.source + '|||' + e.target + '|||' + e.type;
  if (!seenEdges.has(key)) {
    seenEdges.add(key);
    dedupEdges.push(e);
  }
}

// Count
const importEdgeCount = Object.values(batchImportData).reduce((sum, arr) => sum + arr.length, 0);
console.log('Total nodes:', nodes.length);
console.log('Total edges:', dedupEdges.length);
console.log('Import edges (expected):', importEdgeCount);

const importEdgesActual = dedupEdges.filter(e => e.type === 'imports').length;
console.log('Import edges (actual):', importEdgesActual);
console.log('Import match:', importEdgeCount === importEdgesActual ? 'OK' : 'MISMATCH!');

// Write output
const output = { nodes, edges: dedupEdges };
mkdirSync('D:/driver/drivers_hdf_core-master/.understand-anything/intermediate', { recursive: true });
writeFileSync('D:/driver/drivers_hdf_core-master/.understand-anything/intermediate/batch-1.json', JSON.stringify(output, null, 2), 'utf-8');
console.log('Written to batch-1.json');
