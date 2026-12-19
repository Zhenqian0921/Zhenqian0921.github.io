---
title: "Simcenter 3D Space Systems Thermal（SST）专栏统一术语表与译注体例规范"
subtitle: "14 项强制基准术语 + 47 条分类核心词条 + 27 条缩略语与译注体例规范"
description: "Simcenter 3D Space Systems Thermal（SST）与航天热控中英术语统一对照表与工程翻译规范。"
updatedDate: 2026-12-20
wordCount: 3780
---
> 本文件为《Simcenter 3D Space Systems Thermal 深度译注专栏（第一期 · 6 篇）》的唯一权威术语基准与翻译体例指南。专栏全系列 6 篇正文、图表标注及衍生版本均应严格遵守本表约定，以确保跨篇术语一致、语义准确且贴合国内航天热控工程惯例。

---

## 一、强制统一基准术语（Mandatory Baseline）

以下 14 项为本专栏核心基准译名，全系列必须保持**逐字一致**，不得在同一篇文章或不同文章中混用非标准别名（如将“角系数”混译为“视角因子”、将“辐射面片”混译为“辐射补丁”）：

| 英文术语 | 专栏标准中文译名 | 常用缩写 | 说明与禁用混译提醒 |
| :--- | :--- | :---: | :--- |
| Space Systems Thermal | **空间系统热分析（SST）** | SST | 模块全称 Simcenter 3D Space Systems Thermal；避免直译为“太空系统热力” |
| View Factor | **角系数** | VF | 传热学与国内航天热控标准译名；避免直译为“视角系数 / 视图因子” |
| Radiative Exchange Factor | **辐射交换系数** | REF | 含多次漫/镜反射效应的总辐射传递因子（TMG 中常关联 Gebhart 系数） |
| Radiation Patch | **辐射面片** | — | 将多个网格单元合并以缩减角系数矩阵规模的辐射单元组；勿译为“辐射补丁” |
| Ray Tracing | **光线追踪（光追）** | RT | 首次出现用“光线追踪（光追）”，后文可简称“光追” |
| Multi-Layer Insulation | **多层隔热组件（MLI）** | MLI | 航天器表面核心隔热件；工程语境中亦俗称“多层”，专栏统一用标准全称 |
| Constant Conductance Heat Pipe | **恒导热管（CCHP）** | CCHP | 区别于可变热导热管（VCHP）与环路热管（LHP） |
| Thermal Coupling | **热耦合** | — | Simcenter 3D 中连接非共节点网格或跨部件导热/辐射关系的边界对象 |
| Articulation | **机构运动** | — | 指太阳翼对日定向、天线扫描、月球车机械臂/轮系等时变运动几何定义 |
| Reduced-Order Model | **降阶模型（ROM）** | ROM | 用于系统级集成、快速工况评估或向总体方交付的精简热网络模型 |
| Geometric / Thermal Mathematical Model | **几何数学模型 / 热数学模型（GMM/TMM）** | GMM / TMM | 航天热控交付标准模型划分（辐射几何模型与热网络节点模型） |
| Thermal Balance Test | **热平衡试验（TBT）** | TBT | 用于验证整星热设计与标定热数学模型的关键真空环境试验 |
| Thermo-Mechanical / Thermoelastic | **热-结构耦合 / 热弹性** | — | 描述温度场映射至结构求解器以评估热变形与热应力的多物理场流程 |
| Structural-Thermal-Optical Performance | **光机热集成分析（STOP）** | STOP | 光学载荷（激光通信终端、空间望远镜等）的核心多学科闭环分析 |

---

## 二、分类专业术语词典（47 项）

### 2.1 辐射与轨道环境（Radiation & Orbital Environment）

| 英文术语 | 标准中文译名 | 工程释义与 SST 语境说明 |
| :--- | :--- | :--- |
| Space Systems Thermal (SST) | 空间系统热分析（SST） | Simcenter 3D 面向航天器轨道与行星表面热环境的专用求解模块 |
| View Factor (VF) | 角系数 | 表面 $i$ 发出辐射直接落到表面 $j$ 的几何份额，仅取决于几何遮挡与相对姿态 |
| Radiative Exchange Factor (REF) | 辐射交换系数 | 计入漫反射与镜面反射后两表面间的净辐射传递因子（Gebhart 系数） |
| Radiation Patch | 辐射面片 | 将细密有限元表面分组聚合为辐射计算单元，以控制角系数矩阵计算与内存开销 |
| Ray Tracing | 光线追踪（光追） | 通过发射射线计算遮挡、角系数及镜面/透射辐射的数值方法；SST 支持 GPU 加速 |
| Monte Carlo Ray Tracing (MCRT) | 蒙特卡洛光线追踪 | 基于随机采样射线的辐射求解方法，擅长处理复杂遮挡、镜面反射与半透明表面 |
| Hemicube Method | 半立方体法 | 经典的基于图形投影的角系数计算方法，适用于纯漫反射大规模表面 |
| Solar Flux | 太阳热流（太阳常数） | 太阳直射辐射通量，近地轨道标称值约 $1361\text{ W/m}^2$（随日地距离季节性波动） |
| Earth Albedo | 地球反照 | 地球大气与地表反射太阳光的短波辐射热流，与太阳吸收率 $\alpha$ 强相关 |
| Earth Infrared (Earth IR / OLR) | 地球红外辐射 | 地球自身向外太空发射的长波红外热流，与表面半球发射率 $\varepsilon$ 强相关 |
| Beta Angle ($\beta$ Angle) | 太阳 $\beta$ 角 | 太阳矢量与航天器轨道平面之间的夹角，决定轨道光照比与地影时长 |
| Eclipse / Shadowing | 地影期 / 自遮挡 | 天体遮挡太阳的轨道阴影段（Eclipse）以及航天器部件间相互遮挡（Shadowing） |
| Absorptivity ($\alpha$) / Emissivity ($\varepsilon$) | 太阳吸收率（$\alpha$）/ 半球发射率（$\varepsilon$） | 决定热控涂层在太阳短波与红外长波段能量收支的核心光学参数（常关注 $\alpha/\varepsilon$ 比） |
| Regolith / Dust Storm Radiative Transfer | 月壤（行星风化层）/ 沙尘暴辐射传输 | 月面极低热导松散表层土壤，以及火星稀薄大气与悬浮沙尘引发的太阳衰减与散射 |

### 2.2 热控组件与传热建模（Thermal Components & Heat Transfer Modeling）

| 英文术语 | 标准中文译名 | 工程释义与 SST 语境说明 |
| :--- | :--- | :--- |
| Multi-Layer Insulation (MLI) | 多层隔热组件（MLI） | 由多叠低发射率反射屏与低导热间隔层构成的航天器隔热包覆组件 |
| Effective Emissivity ($e^*$ / $\varepsilon^*$) | 等效发射率 | 将 MLI 内部辐射与残余导热合并表征的工程等效参数，是 SST 壳单元 MLI 建模核心输入 |
| Constant Conductance Heat Pipe (CCHP) | 恒导热管（CCHP） | 依靠工质蒸发-冷凝相变与毛细芯回流实现高效等温传热的无源热管 |
| Variable Conductance Heat Pipe (VCHP) | 可变热导热管（VCHP） | 通过不凝气体（NCG）气室调节冷凝段有效长度，实现热导随工况自适应变化 |
| Loop Heat Pipe (LHP) | 环路热管（LHP） | 蒸发器与冷凝器通过独立蒸气管路与液体管路连接的高能力两相传热回路 |
| Thermal Coupling | 热耦合 | 在非共节点装配体之间建立导热或辐射连接关系的 SST 关键边界条件 |
| Thermal Contact Conductance / Resistance | 接触热导 / 接触热阻 | 两固体贴合面间的界面传热能力（单位 $\text{W/(m}^2\cdot\text{K)}$ 或 $\text{W/K}$）及其倒数 |
| Optical Solar Reflector (OSR) | 光学太阳反射镜（OSR） | 低 $\alpha$、高 $\varepsilon$ 的经典散热面热控涂层/二次表面镜 |
| Thermal Strap | 导热索（柔性导热带） | 用于隔离振动同时维持高导热通路的柔性金属/石墨烯热连接件 |
| Honeycomb Sandwich Panel | 蜂窝夹层板 | 由上下蒙皮与铝/复材蜂窝芯构成、常内嵌热管的典型卫星结构承载板 |
| Heater / Thermostat Control | 加热器 / 温控开关控制 | 维持低温段星上设备不低于最低工作/存储温度的主动热控逻辑 |
| Phase Change Material (PCM) | 相变材料（PCM） | 利用固-液相变潜热平抑瞬态高热耗脉冲的储能热控介质 |

### 2.3 多物理场、降阶与试验修正（Multiphysics, ROM & Test Correlation）

| 英文术语 | 标准中文译名 | 工程释义与 SST 语境说明 |
| :--- | :--- | :--- |
| Articulation | 机构运动 | SST 中定义太阳翼、天线、机械臂等部件随轨道位置或时间发生旋转/平移的运动学设置 |
| Thermo-Mechanical / Thermoelastic | 热-结构耦合 / 热弹性 | 将热分析温度场作为载荷输入结构求解器（如 Simcenter Nastran）计算热应力与热变形 |
| STOP | 光机热集成分析（STOP） | Structural-Thermal-Optical Performance，连接热控、结构形变与光学波前像差（Zernike）的跨学科分析 |
| Heterogeneous Mesh Mapping | 异构网格映射 | 在网格密度、单元类型不一致的热模型与结构模型之间传递温度场的空间插值机制 |
| Reduced-Order Model (ROM) | 降阶模型（ROM） | 在保留关键接口热特性的前提下，将高自由度 3D 热模型压缩为紧凑热网络的模型 |
| Geometric / Thermal Mathematical Model (GMM/TMM) | 几何数学模型 / 热数学模型（GMM/TMM） | 航天热分析标准双模型体系：GMM 负责轨道外热流与角系数，TMM 负责节点热平衡方程求解 |
| Model Reduction (`PARAM REDUCE`) | 模型降阶（`PARAM REDUCE`） | TMG/SST 求解器用于生成缩减线性导热/辐射矩阵及 GMM/TMM 交付物的内置降阶机制 |
| Thermal Balance Test (TBT) | 热平衡试验（TBT） | 在空间环境模拟器内模拟典型冷/热工况，用于实测温度并与热模型对标修正的试验 |
| Thermal Vacuum Test (TVAC) | 热真空试验（TVAC） | 考核星上单机或整星在真空高低温度循环下功能与性能可靠性的环境试验 |
| Model Correlation | 热模型修正（模型对标） | 依据 TBT 实测温度调整接触热导、MLI $e^*$、涂层光学参数等，使仿真与试验偏差满足判据 |
| Adjoint Sensitivity Method | 伴随灵敏度法 | 高效计算目标温度偏差对大量不确定热参数梯度的方法，用于加速自动模型修正 |

### 2.4 软件架构、网格与自动化工作流（Software, Meshing & Automation Workflow）

| 英文术语 | 标准中文译名 | 工程释义与 SST 语境说明 |
| :--- | :--- | :--- |
| TMG Solver | TMG 热求解器 | Maya HTT 研发并深度集成于 Simcenter 3D 的空间热辐射与有限体积/有限元热求解核心 |
| Assembly FEM (AFEM) | 装配有限元模型（Assembly FEM） | 支持多工程师并行维护子部件网格并按装配层级动态组装整星有限元模型的架构 |
| Idealized Part (i-Part) | 理想化零件（i-Part） | 与原始 CAD 保持关联、专用于去特征化/抽中面等 CAE 前处理清理的派生几何层 |
| Non-Conformal Mesh | 非共节点网格 | 相邻装配部件各自独立划分网格、接触边界节点不一一对齐的建模方式 |
| Model Checks | 提交前模型自检 | SST 内置的模型诊断功能，用于在正式求解前检查法向、孤立节点、材料、热耦合等错误 |
| 1D/3D Co-Simulation | 1D/3D 联合仿真 | 将 Simcenter 3D SST 的三维辐射/导热场与 Simcenter Amesim 一维流体/能源系统动态双向耦合 |
| Simcenter Amesim | Simcenter Amesim | 西门子一维多学科系统仿真平台，常用于两相热管、流体回路、电源与电池系统建模 |
| HEEDS | HEEDS | 西门子多学科设计空间探索与自动优化平台，可串联 1D/3D 仿真开展参数寻优 |
| NXOpen | NXOpen（二次开发接口） | Simcenter 3D / NX 官方提供的 Python / C++ / .NET 编程接口，用于批处理建模、求解与后处理 |
| Relaxation Factor / Convergence | 松弛因子 / 热求解收敛 | 迭代求解非线性辐射与瞬态热平衡方程时的步长阻尼与残差收敛判据控制 |

---

## 三、常用缩写速查表（Abbreviations）

| 缩写 | 英文全称 | 标准中文释义 |
| :---: | :--- | :--- |
| **AFEM** | Assembly Finite Element Model | 装配有限元模型 |
| **BOL / EOL** | Beginning of Life / End of Life | 寿命初期 / 寿命末期（常用于描述热控涂层 $\alpha/\varepsilon$ 退化） |
| **CAD / CAE** | Computer-Aided Design / Engineering | 计算机辅助设计 / 工程 |
| **CCHP** | Constant Conductance Heat Pipe | 恒导热管 |
| **DEM** | Digital Elevation Model | 数字高程模型（如 NASA LRO 月面地形数据） |
| **ESA** | European Space Agency | 欧洲航天局 |
| **FEM** | Finite Element Model | 有限元模型 |
| **GEO / LEO / MEO** | Geostationary / Low / Medium Earth Orbit | 地球静止轨道 / 近地轨道 / 中地球轨道 |
| **GMM / TMM** | Geometric / Thermal Mathematical Model | 几何数学模型 / 热数学模型 |
| **ICES** | International Conference on Environmental Systems | 国际环境控制系统会议 |
| **LHP** | Loop Heat Pipe | 环路热管 |
| **LRO** | Lunar Reconnaissance Orbiter | 月球勘测轨道飞行器（NASA） |
| **MCRT** | Monte Carlo Ray Tracing | 蒙特卡洛光线追踪 |
| **MLI** | Multi-Layer Insulation | 多层隔热组件 |
| **NCG** | Non-Condensable Gas | 不凝气体 |
| **OSR** | Optical Solar Reflector | 光学太阳反射镜 |
| **PCM** | Phase Change Material | 相变材料 |
| **PSR** | Permanently Shadowed Region | 永久阴影区（月球极区） |
| **REF** | Radiative Exchange Factor | 辐射交换系数 |
| **ROM** | Reduced-Order Model | 降阶模型 |
| **SST** | Space Systems Thermal | 空间系统热分析 |
| **STOP** | Structural-Thermal-Optical Performance | 光机热集成分析 |
| **TBT** | Thermal Balance Test | 热平衡试验 |
| **TFAWS** | Thermal & Fluids Analysis Workshop | NASA 热与流体分析研讨会 |
| **TVAC** | Thermal Vacuum Test | 热真空试验 |
| **VCHP** | Variable Conductance Heat Pipe | 可变热导热管 |
| **VF** | View Factor | 角系数 |

---

## 四、译注体例与排版规范（Editorial Style Guide）

本专栏采用**“主篇精译 + 多源互证 + 工程评注”**的译注体写法，写作与审校统一遵循以下 6 条准则：

1. **首次加注、全文统一**：核心专业术语在单篇文章首次出现时采用 `中文标准译名（English Term, 缩写）` 或 `中文标准译名（缩写）` 格式（如“多层隔热组件（MLI）”），后文可自然使用简称，但不得切换为其他译法。
2. **界面路径与求解器关键字保留英文原样**：Simcenter 3D 的 UI 菜单项、边界条件名称、TMG 求解器卡片与命令行关键字（如 `Radiation Patch`、`Thermal Coupling`、`PARAM REDUCE`、`Thermal Devices`、`Model Checks`）原则上保留官方英文写法（必要时用行内代码标记或括号加中文释义），方便工程师直接对照软件操作与官方文档检索。
3. **来源可追溯、严禁杜撰**：所有性能基准数字（如建模周期缩短比例、GPU 光追加速倍数）、工况温度、软件版本缺陷（如特定版本 CCHP 求解器修复说明）与学术论文数据，均须精确对应已核验的原始出处；对于无法直接访问全文或受权限限制的外部链接，应如实说明核验边界，禁止脑补参数、UI 路径或 API 签名。
4. **译文与工程评注分层清晰**：精译自 Maya HTT / Siemens 原博的核心论点与案例应忠实还原原意；结合 NASA TFAWS、ICES 论文、Maya HTT 知识库或国内工程实践补充的背景解释与避坑建议，宜通过小节结构或引用块（`> **工程评注**：...`）加以区分，避免读者混淆原文声明与编者评注。
5. **排版与符号规范**：
   - 中文与英文单词、阿拉伯数字之间保留一个半角空格（如 `Simcenter 3D SST 2406 版本`），标点符号紧邻处不加多余空格。
   - 物理量与单位采用国际单位制（SI）规范书写（如 $\text{W/m}^2$、$\text{W/(m}\cdot\text{K)}$、$\text{K}$、$^\circ\text{C}$）。
   - 所有 Mermaid 图表仅使用标准流程图/架构图语法（`flowchart LR` / `flowchart TD` 等），节点文案包含中英文括号或特殊符号时**必须**使用英文双引号包裹（例如 `A["辐射面片（Radiation Patch）"]`），且禁止在标签内嵌套 HTML 标签。
6. **互链与版权标注**：系列文章之间相互引用时使用相对路径链接（如 `[第 3 篇](/posts/03-mli-coupling-and-heat-pipes/)`）；对外发布至公众号、知乎或技术博客时，应保留文首编译声明与文末原始英文出处列表（见 [README.md](/series/simcenter-sst/) 版权与转载模板）。
