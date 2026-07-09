#!/usr/bin/env node
/**
 * Generate batch-2 graph output for the file-analyzer agent.
 * Reads structural extraction results and produces knowledge graph nodes/edges.
 */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const resultsPath = 'D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-file-extract-results-2.json';
const inputPath = 'D:/driver/drivers_hdf_core-master/.understand-anything/tmp/ua-file-analyzer-input-2.json';
const outDir = 'D:/driver/drivers_hdf_core-master/.understand-anything/intermediate';

const results = JSON.parse(readFileSync(resultsPath, 'utf-8'));
const input = JSON.parse(readFileSync(inputPath, 'utf-8'));
const batchImportData = input.batchImportData;

// Sort files alphabetically by path for deterministic part splitting
const sortedResults = [...results.results].sort((a, b) => a.path.localeCompare(b.path));

// ============================================================================
// FILE SUMMARIES AND TAGS (semantic analysis)
// ============================================================================
const fileMetadata = {
  'framework/tools/hcs-view/hcsWebView/src/AttrEditor.js': {
    summary: 'HCS 属性编辑器，提供节点类型的属性编辑面板，支持数据节点、复制节点、删除节点、模板节点和属性定义节点的表单式编辑界面，并通过 AttributeArea 渲染 UI 控件。',
    tags: ['hcs', 'editor', 'attribute', 'ui-panel', 'form'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/MainEditor.js': {
    summary: 'HCS 可视化编辑器的主入口，负责整体画布绘制、节点树渲染、搜索定位、剪切/复制/粘贴操作、触摸与键盘交互，以及主题色配置，是 UI 渲染管线的核心控制器。',
    tags: ['hcs', 'editor', 'canvas', 'entry-point', 'rendering'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/attr/AttributeArea.js': {
    summary: '属性编辑区域 UI 组件，动态生成输入框、选择器、标签按钮等交互控件，用于编辑 HCS 节点的属性值，并支持回调注册与事件通知。',
    tags: ['hcs', 'editor', 'ui-component', 'form', 'attribute'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js': {
    summary: 'WebGL 帧循环框架，封装了 WebGL 上下文的初始化、渲染循环调度、触摸/鼠标/键盘事件分发，并导出 GLFrame 类和 gl 全局上下文供图形渲染使用。',
    tags: ['webgl', 'rendering', 'event-handling', 'canvas', 'engine'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/RightMenu.js': {
    summary: '右键菜单组件，支持按钮和分组布局的动态渲染、点击检测与回调，用于编辑器的上下文菜单交互。',
    tags: ['ui-component', 'context-menu', 'interaction', 'engine'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js': {
    summary: '屏幕定义模块，封装逻辑屏幕尺寸与像素比率计算，为所有 UI 和图形组件提供坐标基准和缩放参数。',
    tags: ['engine', 'screen', 'coordinate', 'scaling'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/XTools.js': {
    summary: '通用工具集，提供矩形碰撞检测、角度/距离计算、高精度计时器、随机数生成和 URL 参数解析等基础函数。',
    tags: ['utility', 'math', 'geometry', 'timer', 'engine'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/control/XButton.js': {
    summary: '可移动按钮控件，支持位置调整、自定义绘制和触摸/点击检测，用于编辑器的交互式 UI 按钮。',
    tags: ['ui-component', 'button', 'interaction', 'control'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/control/XSelect.js': {
    summary: '下拉选择器控件，支持选项列表重置、自定义颜色绘制和触摸交互，带回调注册机制用于通知选择变更。',
    tags: ['ui-component', 'select', 'dropdown', 'interaction'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js': {
    summary: '高性能 2D 图形渲染器，封装 WebGL 绘制原语（圆形、矩形、直线、文本），支持剪切区域、变换矩阵和缓冲区管理，用于编辑器的快速渲染管线。',
    tags: ['webgl', '2d-graphics', 'rendering', 'canvas', 'engine'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js': {
    summary: '4x4 矩阵数学库，提供旋转、缩放、平移、透视投影和正交投影矩阵的构建与复合运算，为 WebGL 3D 变换管线提供底层支持。',
    tags: ['math', 'matrix', 'transform', '3d', 'webgl'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js': {
    summary: 'WebGL 着色器管理器，负责着色器程序的编译、链接和使用，封装 GLSL 源码初始化与上下文绑定。',
    tags: ['webgl', 'shader', 'glsl', 'compilation', 'rendering'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js': {
    summary: '纹理资源管理器，处理图片纹理的加载、存储、裁剪区域管理和文本纹理生成，为 2D 绘制提供纹理素材缓存。',
    tags: ['webgl', 'texture', 'image', 'cache', 'rendering'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/shaders/shader_fast.js': {
    summary: '快速渲染管线 GLSL 着色器源码，包含顶点着色器和片段着色器的完整 GLSL 字符串定义，被 XShader 加载编译。',
    tags: ['glsl', 'shader', 'rendering', 'vertex-shader', 'fragment-shader'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js': {
    summary: 'Canvas 输入法适配模块，管理安全区域设置和输入法面板显示/隐藏，确保编辑器在移动端输入法弹出时布局正常。',
    tags: ['hcs', 'input', 'canvas', 'mobile', 'layout'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js': {
    summary: 'HCS 代码生成器，实现 AST 与 HCS 源文本之间的双向转换，支持 obj 配置对象格式的序列化与反序列化，以及节点合并和展开展开。',
    tags: ['hcs', 'code-generation', 'serialization', 'ast', 'generator'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js': {
    summary: '节点修改工具模块，提供节点查找（getParent）、重复名检查、节点增删改（addChildNode、deleteNode、modifyName、addChildAttr）等 HCS AST 树操作函数。',
    tags: ['hcs', 'ast-modification', 'node-operations', 'tree-manipulation'],
    complexity: 'moderate'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js': {
    summary: '日志记录模块，提供带时间戳和级别的日志输出功能，支持将日志持久化到文件，用于调试和错误追踪。',
    tags: ['logging', 'debug', 'utility', 'napi'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js': {
    summary: 'HCS 节点工具集，封装 AST 树的根查找、节点分隔、错误标记、字符串解析等核心操作，是编辑器与 AST 交互的关键桥接层。',
    tags: ['hcs', 'ast', 'node-operations', 'utility', 'bridge'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/ast.js': {
    summary: 'HCS AST（抽象语法树）核心模块，定义 AstObject、ConfigNode、ConfigTerm、ConfigArray、Ast 等节点类，提供树遍历、查找、合并、继承展开等完整操作。',
    tags: ['hcs', 'ast', 'data-model', 'tree', 'compiler'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js': {
    summary: 'HCS 词法分析器，将 HCS 源文本扫描为 Token 流，支持数字（十进制/十六进制/八进制/二进制）、字符串、注释的词法识别和错误处理。',
    tags: ['hcs', 'lexer', 'tokenizer', 'compiler', 'parsing'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/parser.js': {
    summary: 'HCS 语法分析器，将 Token 流解析为 AST，支持 include 指令处理、节点定义、模板、引用、复制、删除和继承等 HCS 语法结构的递归下降解析。',
    tags: ['hcs', 'parser', 'compiler', 'ast', 'parsing'],
    complexity: 'complex'
  },
  'framework/tools/hcs-view/hcsWebView/src/hcs/re.js': {
    summary: '正则表达式工具模块，封装带有位置跟踪的 search/match 操作、去除/获取正则、以及字符串全量替换功能，供词法分析和 AST 处理使用。',
    tags: ['utility', 'regex', 'string-processing', 'hcs'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/index.js': {
    summary: '应用入口，负责接收 NAPI 消息并分发到 MainEditor 进行绘制和交互处理，是 Native 层与 Web 编辑器的桥接点。',
    tags: ['entry-point', 'bridge', 'napi', 'message-handling'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/message/XMessage.js': {
    summary: '消息通信管理器，封装 postMessage 发送和接收回调注册，实现 WebView 与宿主 Native 层之间的双向消息传递。',
    tags: ['messaging', 'ipc', 'postmessage', 'bridge'],
    complexity: 'simple'
  },
  'framework/tools/hcs-view/hcsWebView/src/message/mock.js': {
    summary: 'Mock 消息模块，提供离线调试时的模拟消息通道，支持从本地 JSON 加载测试数据并模拟 Native 层消息交互。',
    tags: ['mock', 'testing', 'messaging', 'offline', 'debug'],
    complexity: 'moderate'
  }
};

// ============================================================================
// CLASS/FUNCTION SUMMARIES AND TAGS
// ============================================================================
const symbolMetadata = {
  // AttrEditor.js
  'class:framework/tools/hcs-view/hcsWebView/src/AttrEditor.js:AttrEditor': {
    summary: '属性编辑器类，管理 HCS 节点的属性编辑面板生命周期，根据节点类型动态生成编辑表单并处理用户输入变更。',
    tags: ['hcs', 'editor', 'attribute-editing', 'singleton']
  },

  // MainEditor.js
  'class:framework/tools/hcs-view/hcsWebView/src/MainEditor.js:MainEditor': {
    summary: '可视化编辑器核心类，统一管理画布绘制、节点树布局与检索、交互事件处理和历史记录，是 HCS 编辑体验的中枢。',
    tags: ['hcs', 'canvas', 'rendering', 'interaction', 'singleton']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/MainEditor.js:getVsCodeTheme': {
    summary: '解析 URL 参数中的主题色值并计算明暗色变体，为编辑器提供适配 VS Code 风格的明暗主题配色方案。',
    tags: ['theme', 'color', 'vscode']
  },

  // AttributeArea.js
  'class:framework/tools/hcs-view/hcsWebView/src/attr/AttributeArea.js:AttributeArea': {
    summary: '属性编辑区域 UI 管理类，动态创建和管理输入控件（文本框、选择器、按钮等），提供编辑面板的完整生命周期方法。',
    tags: ['hcs', 'ui-component', 'form-controls', 'singleton']
  },

  // GLFrame.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:GLFrame': {
    summary: 'WebGL 帧循环管理类，封装主循环调度、事件回调和视口调整，驱动编辑器渲染管线的持续刷新。',
    tags: ['webgl', 'render-loop', 'singleton']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:touchStart': {
    summary: '触摸开始事件处理器，记录触摸起始坐标。',
    tags: ['event-handler', 'touch']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:touchMove': {
    summary: '触摸移动事件处理器，转发移动事件。',
    tags: ['event-handler', 'touch']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:touchEnd': {
    summary: '触摸结束事件处理器，转发抬起事件。',
    tags: ['event-handler', 'touch']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:mouseDown': {
    summary: '鼠标按下事件处理器，获取 Canvas 相对坐标并转发点击事件，包含坐标计算和事件对象构建逻辑。',
    tags: ['event-handler', 'mouse']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:mouseMove': {
    summary: '鼠标移动事件处理器，跟踪鼠标移动坐标。',
    tags: ['event-handler', 'mouse']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:mouseUp': {
    summary: '鼠标释放事件处理器，计算释放时的 Canvas 坐标并转发事件。',
    tags: ['event-handler', 'mouse']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:keyDown': {
    summary: '键盘事件处理器，将键盘事件映射到编辑器命令（方向键移动、Ctrl+操作等），支持文本输入捕获。',
    tags: ['event-handler', 'keyboard', 'input']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:mainLoop': {
    summary: '渲染主循环入口函数，通过 requestAnimationFrame 驱动逐帧绘制。',
    tags: ['render-loop', 'webgl']
  },

  // RightMenu.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/RightMenu.js:RightMenu': {
    summary: '右键菜单管理类，支持按钮项和分组项的增删、布局绘制和触摸命中检测，为编辑器提供上下文操作入口。',
    tags: ['ui-component', 'context-menu']
  },

  // XDefine.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js:Scr': {
    summary: '逻辑屏幕配置类，根据设备像素比计算逻辑尺寸，为所有 UI 组件提供统一的坐标缩放基准。',
    tags: ['screen', 'coordinate', 'dpi']
  },

  // XTools.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:XTools': {
    summary: '工具类封装，提供矩形碰撞检测（InRect）等通用辅助方法。',
    tags: ['utility', 'geometry']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:fAngle': {
    summary: '计算点 (x, y) 相对于原点的角度（弧度）。',
    tags: ['math', 'geometry', 'angle']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:iDistance': {
    summary: '计算点 (x, y) 到原点的欧几里得距离。',
    tags: ['math', 'geometry', 'distance']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:freshTime': {
    summary: '基于 performance.now() 的高精度时间戳获取函数，用于帧同步。',
    tags: ['timer', 'performance']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:TimeMS': {
    summary: '获取当前毫秒级时间戳。',
    tags: ['timer']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:RandInt': {
    summary: '生成指定范围内的随机整数。',
    tags: ['random', 'utility']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:GetURL': {
    summary: '解析 URL 查询参数并返回键值对对象，用于加载页面初始化参数。',
    tags: ['url', 'parameter-parsing']
  },

  // XButton.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/control/XButton.js:XButton': {
    summary: '可交互按钮控件类，支持坐标移动、自定义绘制样式（圆角、边框、渐变）和触摸命中检测。',
    tags: ['ui-component', 'button', 'interaction']
  },

  // XSelect.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/control/XSelect.js:XSelect': {
    summary: '下拉选择器控件类，管理选项列表、选中状态、颜色样式和触摸交互，带回调通知机制。',
    tags: ['ui-component', 'select', 'dropdown']
  },

  // X2DFast.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast': {
    summary: '高性能 2D 图形渲染器类，封装 WebGL 原语绘制、变换矩阵管理、剪切区域操作和文本渲染，是编辑器的核心渲染后端。',
    tags: ['webgl', '2d-graphics', 'rendering', 'singleton']
  },

  // XMat4.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js:XMat4': {
    summary: '4x4 矩阵类，提供三维空间变换矩阵的构建（旋转、缩放、平移、透视、正交）和复合运算，为 WebGL 管线的基础数学模块。',
    tags: ['math', 'matrix', '3d-transform', 'webgl']
  },

  // XShader.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js:XShader': {
    summary: 'WebGL 着色器程序管理器（单例），封装着色器编译、链接和激活逻辑，是 GLSL 与 JavaScript 的桥接层。',
    tags: ['webgl', 'shader', 'glsl', 'singleton']
  },

  // XTexture.js
  'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js:XTexture': {
    summary: '纹理资源管理器（单例），管理图片/文字纹理的 GPU 上传、裁剪区域计算和缓存生命周期。',
    tags: ['webgl', 'texture', 'cache', 'singleton']
  },

  // CanvasInput.js
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js:CanvasInput': {
    summary: 'Canvas 输入法适配类，管理移动端输入法面板的安全区域偏移和显示/隐藏切换。',
    tags: ['input', 'canvas', 'mobile', 'ime']
  },

  // Generator.js
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js:Generator': {
    summary: 'HCS 代码生成器类，实现完整 AST 与 HCS 源文本的双向转换管线（hcsToAst / astToHcs），支持 configNode 格式的中间表示和节点合并/展开展开。',
    tags: ['hcs', 'code-generation', 'serialization', 'ast']
  },

  // NapiLog.js
  'function:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js:recordLog': {
    summary: '日志记录核心函数，格式化日志字符串（含时间戳、级别、调用位置）并输出到控制台和文件。',
    tags: ['logging', 'debug', 'formatting']
  },

  // NodeTools.js
  'function:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js:separate': {
    summary: '节点分离函数，将 HCS AST 中引用类型节点拆分为独立副本，用于模板/引用展开展开操作。',
    tags: ['hcs', 'ast', 'node-separation', 'tree-manipulation']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js:stringToArrayWithQuote': {
    summary: '字符串数组解析器，将 HCS 属性值字符串按引号和逗号分割为数组元素，处理转义和嵌套引号。',
    tags: ['hcs', 'string-parsing', 'utility']
  },

  // ast.js
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:AstObject': {
    summary: 'AST 基础节点类，封装 AST 树节点的核心操作：子节点增删查、类型判断（isNumber/isNode/isTerm/isArray）、分离、移动、复制和合并。',
    tags: ['hcs', 'ast', 'tree-node', 'data-model']
  },
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:ConfigNode': {
    summary: '配置节点类，继承 AstObject，扩展节点类型（root/node/attr）、引用路径、模板展开、复制展开和继承相关操作。',
    tags: ['hcs', 'ast', 'config-node', 'inheritance']
  },
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:ConfigTerm': {
    summary: '配置项叶子类，表示 HCS 树的终端节点（属性值），支持引用展开和签名计数。',
    tags: ['hcs', 'ast', 'leaf-node', 'term']
  },
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:ConfigArray': {
    summary: '配置数组类，表示 HCS 中的数组类型节点，支持元素添加、合并和类型校验。',
    tags: ['hcs', 'ast', 'array', 'collection']
  },
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:Ast': {
    summary: 'AST 树管理器类，封装整棵 AST 的构建、遍历、查找、展开（nodeExpand/expand）、继承扩展（inheritExpand）和属性重定义检查等顶层操作。',
    tags: ['hcs', 'ast', 'tree', 'traversal', 'expansion']
  },

  // lexer.js
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js:Lexer': {
    summary: 'HCS 词法分析器类，将源文本流式转换为 Token 序列，支持多种数字进制、字符串引号、include 指令和注释的词法规则。',
    tags: ['hcs', 'lexer', 'tokenizer', 'compiler']
  },

  // parser.js
  'class:framework/tools/hcs-view/hcsWebView/src/hcs/parser.js:Parser': {
    summary: 'HCS 递归下降语法分析器类，将 Token 流解析为 AST，支持 include 文件导入、节点定义、模板、引用（:="、"）、复制（::）和继承（parent:）等全部 HCS 语法结构。',
    tags: ['hcs', 'parser', 'compiler', 'recursive-descent']
  },

  // re.js
  'function:framework/tools/hcs-view/hcsWebView/src/hcs/re.js:search': {
    summary: '正则搜索函数，在字符串中搜索所有匹配项并返回包含位置信息的匹配对象数组。',
    tags: ['regex', 'search', 'utility']
  },

  // index.js
  'function:framework/tools/hcs-view/hcsWebView/src/index.js:myDraw': {
    summary: '应用入口绘制函数，接收 NAPI 渲染消息，遍历 AST 树结构并调用 MainEditor 进行全量绘制和布局计算。',
    tags: ['entry-point', 'rendering', 'bridge', 'napi']
  },

  // XMessage.js
  'class:framework/tools/hcs-view/hcsWebView/src/message/XMessage.js:XMessage': {
    summary: '消息通信管理类，封装 postMessage 发送接口和接收回调的注册/触发机制，实现 WebView 与 Native 层的双向 IPC。',
    tags: ['messaging', 'ipc', 'bridge', 'postmessage']
  },

  // mock.js
  'class:framework/tools/hcs-view/hcsWebView/src/message/mock.js:MockMessage': {
    summary: 'Mock 消息通道类，拦截消息发送并模拟 Native 层消息响应，支持从本地测试数据文件加载预置的 AST 数据。',
    tags: ['mock', 'testing', 'messaging', 'offline']
  },
  'function:framework/tools/hcs-view/hcsWebView/src/message/mock.js:getArray': {
    summary: '测试数据加载函数，通过 DOM 注入 script 标签的方式动态加载本地 mock JSON 数据文件。',
    tags: ['mock', 'testing', 'data-loading']
  }
};

// ============================================================================
// BUILD NODES
// ============================================================================
const nodes = [];

// File nodes
for (const file of sortedResults) {
  const meta = fileMetadata[file.path] || {};
  nodes.push({
    id: `file:${file.path}`,
    type: 'file',
    name: file.path.split('/').pop(),
    filePath: file.path,
    summary: meta.summary || `${file.path.split('/').pop()}`,
    tags: meta.tags || ['javascript', 'code'],
    complexity: meta.complexity || (file.nonEmptyLines > 200 ? 'complex' : file.nonEmptyLines > 50 ? 'moderate' : 'simple')
  });
}

// Class and function nodes
for (const file of sortedResults) {
  // Classes
  if (file.classes) {
    for (const cls of file.classes) {
      const classId = `class:${file.path}:${cls.name}`;
      // Check if there's metadata for this class
      const meta = symbolMetadata[classId];
      if (meta) {
        nodes.push({
          id: classId,
          type: 'class',
          name: cls.name,
          filePath: file.path,
          lineRange: [cls.startLine, cls.endLine],
          summary: meta.summary,
          tags: meta.tags,
          complexity: (cls.methods || []).length > 10 ? 'complex' : (cls.methods || []).length > 3 ? 'moderate' : 'simple'
        });
      }
    }
  }

  // Functions
  if (file.functions) {
    for (const func of file.functions) {
      const funcId = `function:${file.path}:${func.name}`;
      const meta = symbolMetadata[funcId];
      if (meta) {
        nodes.push({
          id: funcId,
          type: 'function',
          name: func.name,
          filePath: file.path,
          lineRange: [func.startLine, func.endLine],
          summary: meta.summary,
          tags: meta.tags,
          complexity: (func.endLine - func.startLine) > 15 ? 'moderate' : 'simple'
        });
      }
    }
  }
}

// ============================================================================
// BUILD EDGES
// ============================================================================
const edges = [];

// 1. contains edges (file -> class/function)
for (const node of nodes) {
  if (node.type === 'class' || node.type === 'function') {
    edges.push({
      source: `file:${node.filePath}`,
      target: node.id,
      type: 'contains',
      direction: 'forward',
      weight: 1.0
    });
  }
}

// 2. imports edges (file -> file) from batchImportData
for (const file of sortedResults) {
  const imports = batchImportData[file.path];
  if (imports && imports.imports) {
    for (const imp of imports.imports) {
      edges.push({
        source: `file:${file.path}`,
        target: `file:${imp}`,
        type: 'imports',
        direction: 'forward',
        weight: 0.7
      });
    }
  }
}

// 3. exports edges (file -> exported class/function)
const exportedSymbols = {
  'framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js': ['GLFrame', 'touchStart', 'touchMove', 'touchEnd', 'mouseDown', 'mouseMove', 'mouseUp', 'keyDown', 'mainLoop'],
  'framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js': ['Scr'],
  'framework/tools/hcs-view/hcsWebView/src/engine/XTools.js': ['XTools', 'fAngle', 'iDistance', 'freshTime', 'TimeMS', 'RandInt', 'GetURL'],
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js': ['X2DFast'],
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js': ['XMat4'],
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js': ['XShader'],
  'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js': ['XTexture']
};

for (const [filePath, symbols] of Object.entries(exportedSymbols)) {
  for (const sym of symbols) {
    // Determine if it's a class or function
    const clsNode = nodes.find(n => n.id === `class:${filePath}:${sym}`);
    const funcNode = nodes.find(n => n.id === `function:${filePath}:${sym}`);
    const targetNode = clsNode || funcNode;
    if (targetNode) {
      edges.push({
        source: `file:${filePath}`,
        target: targetNode.id,
        type: 'exports',
        direction: 'forward',
        weight: 0.8
      });
    }
  }
}

// 4. Cross-file calls edges (inferred from class usage patterns in callGraph + imports)
// Key calls relationships based on the extraction call graph and import data:
const crossFileCalls = [
  // AttrEditor -> AttributeArea (heavily used)
  { file: 'framework/tools/hcs-view/hcsWebView/src/AttrEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/attr/AttributeArea.js:AttributeArea' },
  // AttrEditor -> ModifyNode (modifyName, addChildNode, addChildAttr, deleteNode)
  { file: 'framework/tools/hcs-view/hcsWebView/src/AttrEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js:ModifyNode' },
  // MainEditor -> X2DFast (渲染核心)
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast' },
  // MainEditor -> XTexture (纹理)
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js:XTexture' },
  // MainEditor -> GLFrame (帧循环)
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js:GLFrame' },
  // MainEditor -> RightMenu
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/RightMenu.js:RightMenu' },
  // MainEditor -> AttributeArea
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/attr/AttributeArea.js:AttributeArea' },
  // MainEditor -> NodeTools
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js:NodeTools' },
  // MainEditor -> ast classes
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:Ast' },
  { file: 'framework/tools/hcs-view/hcsWebView/src/MainEditor.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:ConfigNode' },
  // GLFrame -> XShader
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js:XShader' },
  // GLFrame -> XMat4
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js:XMat4' },
  // RightMenu -> XTools (InRect)
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/RightMenu.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:XTools' },
  // XButton -> X2DFast (绘制)
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/control/XButton.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast' },
  // XSelect -> X2DFast (绘制)
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/control/XSelect.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast' },
  // XSelect -> XTools
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/control/XSelect.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:XTools' },
  // X2DFast -> XShader
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js:XShader' },
  // X2DFast -> XMat4
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js:XMat4' },
  // X2DFast -> XTexture
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js:XTexture' },
  // XShader -> XTools
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js:XTools' },
  // XTexture -> XDefine
  { file: 'framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js:Scr' },
  // CanvasInput -> NodeTools
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js:NodeTools' },
  // Generator -> ast
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:Ast' },
  // Generator -> lexer
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js:Lexer' },
  // Generator -> parser
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/parser.js:Parser' },
  // ModifyNode -> X2DFast
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast' },
  // ModifyNode -> CanvasInput
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js:CanvasInput' },
  // ModifyNode -> Generator
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js:Generator' },
  // ModifyNode -> NodeTools
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js:NodeTools' },
  // NodeTools -> X2DFast
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js:X2DFast' },
  // NodeTools -> XMat4
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js:XMat4' },
  // ast -> lexer (for parsing tokens in stringToAst paths)
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/ast.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js:Lexer' },
  // parser -> lexer
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/parser.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js:Lexer' },
  // parser -> ast classes
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/parser.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:Ast' },
  { file: 'framework/tools/hcs-view/hcsWebView/src/hcs/parser.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js:ConfigNode' },
  // index -> XMessage
  { file: 'framework/tools/hcs-view/hcsWebView/src/index.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/message/XMessage.js:XMessage' },
  // index -> MainEditor
  { file: 'framework/tools/hcs-view/hcsWebView/src/index.js', target: 'class:framework/tools/hcs-view/hcsWebView/src/MainEditor.js:MainEditor' },
  // XMessage -> index (circular for message registration)
  { file: 'framework/tools/hcs-view/hcsWebView/src/message/XMessage.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/index.js' },
  // mock -> index
  { file: 'framework/tools/hcs-view/hcsWebView/src/message/mock.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/index.js' },
];

for (const call of crossFileCalls) {
  const sourceFile = nodes.find(n => n.id === `file:${call.file}`);
  const targetNode = nodes.find(n => n.id === call.target);
  if (sourceFile && targetNode) {
    edges.push({
      source: sourceFile.id,
      target: targetNode.id,
      type: 'calls',
      direction: 'forward',
      weight: 0.8
    });
  }
}

// 5. depends_on edges for auxiliary relationships
const dependsOnEdges = [
  // XShader depends on shader_fast for GLSL source
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XShader.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/shaders/shader_fast.js', type: 'depends_on', weight: 0.6 },
  // GLFrame depends on shader_fast for initial shader setup
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/shaders/shader_fast.js', type: 'depends_on', weight: 0.6 },
  // X2DFast depends on XDefine for screen sizing
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js', type: 'depends_on', weight: 0.6 },
  // XButton depends on XSelect (dependency relationship)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/control/XButton.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/control/XSelect.js', type: 'depends_on', weight: 0.6 },
  // ModifyNode -> ast (uses AST classes for node manipulation)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js', type: 'depends_on', weight: 0.6 },
  // ModifyNode -> lexer (uses lexer for re-parsing)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js', type: 'depends_on', weight: 0.6 },
  // ModifyNode -> parser (uses parser for re-parsing)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/parser.js', type: 'depends_on', weight: 0.6 },
  // Generator -> re (regex utilities)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/re.js', type: 'depends_on', weight: 0.6 },
  // Generator -> NodeTools
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js', type: 'depends_on', weight: 0.6 },
  // XMat4 -> NapiLog (logging dependency)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XMat4.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // X2DFast -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/X2DFast.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // XTexture -> XTools
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/XTools.js', type: 'depends_on', weight: 0.6 },
  // XTexture -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/graphics/XTexture.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // GLFrame -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/GLFrame.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // NodeTools -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NodeTools.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // ast -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // ast -> re
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ast.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/re.js', type: 'depends_on', weight: 0.6 },
  // lexer -> re
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/lexer.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/re.js', type: 'depends_on', weight: 0.6 },
  // parser -> re
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/parser.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/re.js', type: 'depends_on', weight: 0.6 },
  // CanvasInput -> XDefine
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/engine/XDefine.js', type: 'depends_on', weight: 0.6 },
  // Generator -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/Generator.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // ModifyNode -> re
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/re.js', type: 'depends_on', weight: 0.6 },
  // ModifyNode -> NapiLog
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/ModifyNode.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/NapiLog.js', type: 'depends_on', weight: 0.6 },
  // RightMenu -> index (needs global window.xObjects)
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/engine/RightMenu.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/index.js', type: 'depends_on', weight: 0.6 },
  // CanvasInput -> index
  { source: 'file:framework/tools/hcs-view/hcsWebView/src/hcs/CanvasInput.js', target: 'file:framework/tools/hcs-view/hcsWebView/src/index.js', type: 'depends_on', weight: 0.6 },
];

for (const dep of dependsOnEdges) {
  const src = nodes.find(n => n.id === dep.source);
  const tgt = nodes.find(n => n.id === dep.target);
  if (src && tgt && dep.source !== dep.target) {
    edges.push({ source: dep.source, target: dep.target, type: dep.type, direction: 'forward', weight: dep.weight });
  }
}

// ============================================================================
// SPLIT INTO PARTS
// ============================================================================
const nodeCount = nodes.length;
const edgeCount = edges.length;
console.log(`Total nodes: ${nodeCount}, Total edges: ${edgeCount}`);

// Compute parts needed
const maxNodePart = Math.ceil(nodeCount / 60);
const maxEdgePart = Math.ceil(edgeCount / 120);
const parts = Math.max(maxNodePart, maxEdgePart);
console.log(`Splitting into ${parts} part(s)`);

// Assign each node to a part based on sorted file ordering
const fileList = sortedResults.map(r => r.path);
const chunkSize = Math.ceil(fileList.length / parts);
const fileChunks = [];
for (let i = 0; i < fileList.length; i += chunkSize) {
  fileChunks.push(fileList.slice(i, i + chunkSize));
}

for (let partIdx = 0; partIdx < parts; partIdx++) {
  const chunkFiles = new Set(fileChunks[partIdx]);

  // Nodes: all whose filePath is in this chunk
  const partNodes = nodes.filter(n => {
    // File nodes: check filePath
    if (n.type === 'file' || n.type === 'config' || n.type === 'document' || n.type === 'service' || n.type === 'pipeline' || n.type === 'schema' || n.type === 'resource') {
      return chunkFiles.has(n.filePath);
    }
    // Sub-file nodes: check filePath
    return chunkFiles.has(n.filePath);
  });

  // Edges: all whose source node is in this part's nodes
  const partNodeIds = new Set(partNodes.map(n => n.id));
  const partEdges = edges.filter(e => partNodeIds.has(e.source));

  const partNum = partIdx + 1;
  const suffix = parts === 1 ? '' : `-part-${partNum}`;
  const filename = `batch-2${suffix}.json`;
  const filepath = `${outDir}/${filename}`;

  writeFileSync(filepath, JSON.stringify({ nodes: partNodes, edges: partEdges }, null, 2), 'utf-8');
  console.log(`Wrote ${filename}: ${partNodes.length} nodes, ${partEdges.length} edges`);
}

// Verify import edge count matches batchImportData total
let importEdgeCount = 0;
for (const e of edges) { if (e.type === 'imports') importEdgeCount++; }
let totalImports = 0;
for (const [fp, data] of Object.entries(batchImportData)) {
  if (data.imports) totalImports += data.imports.length;
}
console.log(`Import edges emitted: ${importEdgeCount}, Expected from batchImportData: ${totalImports}`);
if (importEdgeCount !== totalImports) {
  console.log(`WARNING: Import edge count mismatch!`);
}
