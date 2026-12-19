---
title: "星上核心组件实战：多层隔热（MLI）、界面热耦合与恒导热管（CCHP）建模指南"
shortTitle: "星上核心组件：MLI、热耦合与恒导热管"
description: "系统拆解多层隔热组件（MLI）四类建模法、装配体非共节点热耦合与 1:5 网格规范，以及蜂窝板内嵌恒导热管（CCHP）实操与 2406 版本 Bug 101709 避坑指南。"
pubDate: 2026-12-17
series: "Simcenter 3D SST 深度译注专栏 · 第一期"
seriesOrder: 3
seriesTotal: 6
tags: ["MLI 多层隔热", "热耦合", "恒导热管 CCHP", "组件建模"]
cover: "/images/sst-series/fig09_cchp_honeycomb_case.png"
coverAlt: "蜂窝板内嵌恒导热管传热路径与实测降温效果对比图"
wordCount: 6120
readingMinutes: 16
figureCount: 5
---
> **【专栏说明】** 本文为《Simcenter 3D Space Systems Thermal 深度译注专栏》第 3/6 篇。全系列术语基准见 [GLOSSARY.md](/glossary/)，专栏总目录见 [README.md](/series/simcenter-sst/)。  
> **【版权与编译声明】** 本文核心案例、操作规范与底层理论编译自 Maya HTT 知识库（KB）、TMG 热求解器理论手册、Siemens Community 官方社区文章及 Siemens Simcenter 官方博客（完整出处见文末），并结合国内航天热控工程实践进行多源互证与评注。原文版权归原始作者与发布机构所有，仅作技术学习与交流之用。

---

## 一、核心导读：为什么 MLI、热耦合与热管最容易拖垮整星热模型

在 [第 1 篇](/posts/01-overview-and-selection/) 明确了 **Simcenter 3D Space Systems Thermal（空间系统热分析，SST）** 的整星架构，并在 [第 2 篇](/posts/02-gpu-raytracing-and-troubleshooting/) 攻克了轨道辐射、GPU 光线追踪（光追）与角系数效率瓶颈后，决定几何数学模型 / 热数学模型（GMM/TMM）预测精度与求解稳定性的关键，往往落在了星上最常见的三大基础件上：**多层隔热组件（MLI）**、**非共节点装配的热耦合（Thermal Coupling）**，以及**蜂窝夹层板内嵌恒导热管（CCHP）**。

从传统热网络软件转向 Simcenter 3D SST 时，绝大多数温度偏差与迭代不收敛都源于这三类组件的建模误区：

1. **MLI 法向与双面属性失真**：MLI 覆盖航天器绝大部分外表面。壳单元法向颠倒、漏建双面热阻，或图省事直接用等效光学属性粗略替代，会直接导致外热流加载错面、星表漏热失真及 MLI 外膜温度缺失。
2. **非共节点热耦合失当**：在装配有限元模型（Assembly FEM）下，各单机与蜂窝板独立划网。滥用 `Perfect Contact`、主从面颠倒或投影自重叠，极易引发虚假热集中、有效接触面积缩水甚至求解发散。
3. **热管过度简化与版本踩坑**：把恒导热管（CCHP）简单等效为“超高导热实心棒”，会丢掉两相传热的长度无关热阻、$QL_{\text{eff}}$ 传热极限及冻结/干烧截断机制；若忽略特定版本修复说明，还会撞上隐蔽的求解器历史缺陷。

下文结合 Maya HTT 知识库、TMG 理论手册与 Siemens Community 实操指南，逐一拆解三大基础件的标准建模范式与工程核查闭环。

---

## 二、多层隔热组件（MLI）深度建模：等效发射率、壳单元双面属性与边界注意事项

**多层隔热组件（Multi-Layer Insulation，MLI）** 由交替叠放的低发射率高反射薄膜与低导热间隔层组成，在星上主要分为**自由悬挂式（Free-Standing，如帐篷式包覆）** 与 **贴附安装式（Mounted，敷设于金属钣金板或蜂窝夹层板表面）**。三维整星模型不会逐层划分几十层薄膜网格，而是通过**等效发射率（Effective Emissivity，$e^*$ / $\varepsilon^*$）** 合并表征内部多次辐射与间隔层残余导热。

### 2.1 四种官方 MLI 建模路径与实操要点

依据 Maya HTT 官方技术文档（*Multi-layer insulation modeling*），Simcenter 3D SST 提供四种 MLI 建模方法：

1. **显式空壳法（Explicit MLI / Null Shell）**
   - **自由悬挂式**：为 MLI 单独建一层 2D 空壳单元（`Null Shell`），赋予顶/底面热光学属性；在 Mesh Collector 层级设置 `Top and Bottom Coupling`（输入等效发射率），并在星体内建立 `Enclosure Radiation` 连接 MLI 与星体结构（通常忽略固定件局部导热）。
   - **贴附安装式（钣金板 / 蜂窝夹层板）**：结构蒙皮用独立 2D Thin Shell（蜂窝上下蒙皮间建导热 `Thermal Coupling`），MLI 用独立 `Null Shell`（赋予外表面太空侧热光学属性），两者间建立 `Thermal Coupling - Radiation` 并输入等效发射率。
   - **评判**：MLI 与结构蒙皮完全独立、后处理直观；代价是需额外维护壳面与耦合边界。
2. **双层壳法（Two-Layer Shells）**
   - 在外蒙皮 2D Thin Shell 属性中启用 **`Create Top and Bottom as Two-Layer Shells`**，直接于单层壳单元顶/底面间构建基于 MLI 等效发射率的热阻，并定义星内外 `Enclosure Radiation`。
   - **关键法向铁律**：必须将顶层 2D Thin Shell 的单元法向**反转指向结构内部**（Reverse the top 2D thin shell element normals to point inside the panel），以确保求解器把 **Bottom 层自动作为 MLI 空壳**、把蒙皮结构厚度赋予 **Top 层**。
   - **评判**：免建额外壳层与耦合；但必须严查法向，后处理需在 `Bottom` 位置查看 MLI 温度，或配合 `Backface Culling` 同时查看顶/底两面。
3. **非均匀多层壳法（Multi-Layer Shell Non-Uniform）**
   - 在 2D 网格收集器中选用 **`Multi-Layer Shell Non-Uniform`**，将“MLI + 上蒙皮”乃至整张蜂窝夹层板栈层定义在单一壳网格内；通过 `Coupling to Layer above` 指定层间辐射等效发射率或导热系数（在 Maya HTT 多层壳实操指南 *Model multi-layer shells and thermal protection system* 中，还可按栈层逐一设置 `Radiation` 开关，如顶层开 `Top`、底层开 `Bottom`、中间层设 `None`）。
   - **评判**：单网格统管全栈层且**无需翻转法向**；缺点是须为 MLI 定义名义厚度与近零导热空材料属性，后处理按自底向上 `Ply 1` 至 `Ply N` 逐层切换。
4. **等效热光学属性法（Effective Thermo-Optical Properties）**
   - 不建独立 MLI 层，手工折算等效发射率与吸收率后直接赋给结构顶蒙皮。
   - **评判**：建模最简，但**缺失 MLI 外表面温度输出**且精度偏低。

### 2.2 官方蜂窝板 MLI 算例量化对标

Maya HTT 官方 16 页对比文档针对蜂窝夹层板贴附 MLI 算例给出了四种方法的稳态温度对标（下表忠实保留原文表格数值；原幻灯片未单列温度单位符号，可直接横向对比方法间精度偏差）：

| 建模方法 | MLI 最低温 | MLI 最高温 | 上蒙皮最低温 | 上蒙皮最高温 | 下蒙皮最低温 | 下蒙皮最高温 | 核心特点 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **显式空壳法（Explicit MLI）** | 57.714 | 58.175 | 91.041 | 99.724 | 91.071 | 100.496 | 基准高保真，独立可视 |
| **双层壳法（Two-Layer Shells）** | 57.713 | 58.173 | 91.040 | 99.722 | 91.070 | 100.494 | 偏差仅 0.001–0.002，需翻法向 |
| **非均匀多层壳法（Multi-Layer Shell）** | 57.714 | 58.175 | 91.041 | 99.724 | 91.071 | 100.496 | 与显式法完全一致，免翻法向 |
| **等效热光学属性法（Effective TO）** | —（无输出） | —（无输出） | 89.840 | 98.525 | 89.870 | 99.297 | 无 MLI 温度，蒙皮偏低约 1.2 |

![图 3-1 多层隔热组件（MLI）四种 SST 建模方法原理与官方算例量化对标图](/images/sst-series/fig07_mli_modeling_comparison.png)
*图 3-1 贴附式多层隔热组件（MLI）四种 SST 建模路径结构剖面（含双层壳法向朝内铁律）与 Maya HTT 16 页官方案例稳态温度量化对标图。图源：专栏自绘，数据据 Maya HTT 官方 MLI 建模对比文档*

> **工程评注**：可见前三种分层方法物理精度几乎完全等价，而等效热光学属性法因忽略 MLI 外膜热平衡及其与周围部件的再辐射耦合，产生了约 1.2 的系统性偏低。国内型号实践中，MLI 实测 $e^*$ 受接缝、开口、排气孔与绑扎压缩影响，显著高于理想平面理论值，初设常按 $0.015\text{–}0.05$ 取值并在**热平衡试验（TBT）**修正阶段重点标定（见 [第 6 篇](/posts/06-rom-tbt-correlation-and-nxopen/)）。求解前务必结合热光学着色与 `Model Checks`（见 [第 2 篇](/posts/02-gpu-raytracing-and-troubleshooting/)）复核全部 MLI 法向。

---

## 三、非共节点装配的桥梁：Simcenter 3D 热耦合（Thermal Coupling）类型全景辨析

在 Assembly FEM 模式下，单机、结构板与散热面各自独立划网，跨部件传热全靠**热耦合（Thermal Coupling）**建立连接。

### 3.1 热耦合类型全景选型对比表

编译自 Maya HTT KB 与 Siemens Community *Thermal coupling types*，核心类型与工程边界如下：

| 传热机理 | 仿真对象 | 具体类型（Type） | 核心机制与输入方式 | 适用场景与避坑提醒 |
| :---: | :--- | :--- | :--- | :--- |
| **导热** | `Thermal Coupling` | `Thermal Coupling`（标准导热） | 支持总热导 $G$、总热阻 $1/G$、换热系数 $h=G/A$、线接触 `Edge Contact`（W/(m·K)）与间隙导热 `Conductive Gap` | 最常用：单机导热垫、蜂窝芯等效（`Conductive Gap`）、1D 热管耦合（`Edge Contact`） |
| **导热** | `Thermal Coupling` | `Perfect Contact` | 主单元与最近从单元间建立**无限大热导** | **慎用！** 仅限网格近乎对齐且面内梯度极小处，否则易发散；建议用有限等效 $h_{\text{eq}}$ 替代 |
| **导热** | `Thermal Coupling` | `Additional Conductance` | 主单元直连全部从单元，**不查邻近/重叠、不计面积** | 仅用于极简集总子系统拓扑连接，严禁用于三维贴合面 |
| **导热** | `Interface Resistance` | `Surface Resistance` / `Edge Interface` / `Interface Between 2 Sets` | 前两类在**共节点** 3D 共享面或 2D 共享边上**串联**附加接触热阻；`Interface Between 2 Sets` 作用于任意面/边组合（等价于单元细分法 `Thermal Coupling`），不限于共节点 | 已共节点网格补加涂胶/接触热阻或任意双集界面热阻；**注意：仅支持有限体积法，不支持有限元法** |
| **导热（高级）** | `Thermal Coupling - Advanced` | `1 Way` / `User Function` | `1 Way` 为单向导热；`User Function` 由 `USERF` 子程序定义与时间或他处温度相关的 `VDEP` 关联式 | `1 Way` 仅用于平流/流体单向输运近似；`User Function` 可用于温控热开关等温度/时间相关定制传热逻辑 |
| **导热（多物理场）** | `Surface-to-Surface` / `Edge-to-Edge` Contact & Gluing | `Contact` / `Gluing` / `Contact/Gluing`（自动或手动） | 热-结构耦合中直接复用结构接触/粘接对；`Contact` 支持接触态与间隙态双换热系数 | 3D 结构与 2D 轴对称/平面应力混合模型开展热-结构耦合分析 |
| **对流** | `Thermal Coupling - Convection` | `Convection` / `Forced` / `Free` / `Across Gap` / `Duct Node` | 固体壁面与 1D 流体管网/流体间换热；`Duct Node` 专用于多支管混合节点 | 密封舱内对流、单相液冷 1D 管网冷板或地面常压测试段 |
| **辐射** | `Thermal Coupling - Radiation` | `Gap Radiation` / `Object to Object Radiation` | `Gap` 面向窄间隙平行大面；`Object to Object` 基于已知发射率与角系数、按组平均温度换热 | MLI/蜂窝板窄隙辐射，或非贴近部件间的简化辐射连接 |

针对替代 `Perfect Contact` 的等效换热系数，Maya HTT 知识库基于两侧材料导热系数 $k_1, k_2$ 及法向单元高度 $\Delta x_1, \Delta x_2$ 给出换算基准（六面体单元质心至界面距离为 $\Delta x_1/2$ 与 $\Delta x_2/2$），串联热阻倒数即为：

$$h_{\text{eq}} = \frac{1}{\dfrac{\Delta x_1}{2 k_1} + \dfrac{\Delta x_2}{2 k_2}}$$

### 3.2 重叠映射算法、主从面铁律与校验闭环

非共节点网格间通过两种底层算法计算重叠面积：

1. **单元细分法（Element Subdivision）**：按 `Coupling Resolution` 将主单元细分，以子单元质心是否落入从单元判定重叠（未勾选 `Only Connect Overlapping Elements` 时则退化为最近邻搜索，面积取主单元全额）。**大主单元耦合单个小从单元会造成虚假热集中**，官方建议相邻耦合网格尺寸比控制在 **1:5 以内**。
2. **投影求交法（Projective Intersection）**：沿主/从法向或自定义方向精确求交，精度高于单元细分法，支持 0D/1D/2D、2D 边与 3D 面，但**不支持轴对称单元及无厚度空壳边涂层**。须确保所选投影方向不会引发同区域内多层单元自重叠，否则会产生重复双倍连接。

指定主区域（Primary）与从区域（Secondary）必须遵守四条规则：**较小面作 Primary；0D 单元必作 Secondary；粗网格作 Primary、细网格作 Secondary；主从顺序不决定热流方向**。

![图 3-2 非共节点装配体热耦合类型辨析与网格尺寸 1:5 比例规范图](/images/sst-series/fig08_thermal_coupling_guide.png)
*图 3-2 Simcenter 3D 共节点界面热阻（Surface Resistance / Edge Interface）与非共节点装配热耦合（Thermal Coupling / Interface Between 2 Sets）类型区分、网格尺寸 1:5 比例规范、主从面四条铁律及三步校验闭环示意图。图源：专栏自绘，综合 Maya HTT KB 与 Siemens Community 热耦合文档*

> **工程评注**：建议建立热耦合“三步校验闭环”：（1）求解前对 `Projective Intersection` 开启 `Show Ancillary Display` 预览连线；（2）求解设置（Results Options → Thermal）勾选 `Thermal Connections`、`Coupled Area Ratio` 与 `Create Groups for Boundary Conditions`，正常贴合面的 `Coupled Area Ratio` 应趋近 `1.0`（多耦合共享可大于 `1.0`，局部远小于 `1.0` 则表明存在漏连或间隙超差）；（3）大型装配体首次建网可移除辐射与外热流、施加两端定温做一次**纯导热抽检**，配合 `Report` 热流汇总表或 `FILES MODLCF, VUFF, MODLF IN ASCII` 核查单单元热导。

---

## 四、蜂窝板内嵌恒导热管（CCHP）实战与底层方程

**恒导热管（Constant Conductance Heat Pipe，CCHP）** 依靠工质蒸发-冷凝相变与吸液芯毛细回流实现高效等温传热。若将其草率等效为超高导热系数（$10^4\text{–}10^5\text{ W/(m}\cdot\text{K)}$）实心棒，不仅会引入违背物理的长度相关轴向热阻、恶化矩阵条件数，更无法在求解中校核 $QL_{\text{eff}}$ 最大传热能力以及冻结/干烧失效温区。

### 4.1 TMG 底层数学模型：蒸汽节点星型热网络

依据 *TMG Theory — Heat Pipe Modeling* 及求解器 `Card 9 - HEAT_PIPE` 规范，TMG/SST 将每根热管抽象为**非几何蒸汽节点（Vapor Node）星型热网络**：

- 求解器内部为每根热管自动创建一个非几何蒸汽节点，代表饱和蒸汽温度 $T_{\text{vapor}}$；所有壁面单元 $i$ 分别通过热导 $G_i$（综合相变换热与管壁/吸液芯径向导热）连向该节点。
- 每次非线性迭代中，求解器自动判别单元角色：$T_i > T_{\text{vapor}}$ 为**蒸发段**（热量流入蒸汽节点），$T_i < T_{\text{vapor}}$ 为**冷凝段**（热量流出蒸汽节点），并动态求解 $T_{\text{vapor}}$ 满足能量守恒：

$$\sum_{i \in \text{evap}} G_i \left( T_i - T_{\text{vapor}} \right) = \sum_{j \in \text{cond}} G_j \left( T_{\text{vapor}} - T_j \right)$$

求解器支持四种核心定义与物理限幅选项（对应 `HEAT_PIPE` 卡片参数）：
1. **分蒸发/冷凝换热系数（`HTC_EVAPORATION` / `HTC_CONDENSATION`）**：按单元角色及壁面面积（1D 梁取内腔周长 $P \times \Delta L_i$）计算 $G_i$，支持随壁温查表或表达式变化。
2. **总热导模式（`COND`）**：直接指定整管总热导 $G$（可随 $T_{\text{vapor}}$ 变化），按单元面积/长度比例分配热流，使总传热量满足 $Q = G(\bar{T}_{\text{evap, avg}} - \bar{T}_{\text{cond, avg}})$。
3. **最大传热极限（`QMAX` / Maximum Power Transport Limit）**：总热流超限时自动按比例下调全部热导实现限幅（可随 $T_{\text{vapor}}$ 变化）。
4. **工作温区截断（`TMIN` / `TMAX`）**：当 $T_{\text{vapor}}$ 超出下限（冻结）或上限（干烧）时，蒸汽节点热导全部置零，热管自动退化为纯金属壳体导热。

![图 3-3 Simcenter 3D TMG 恒导热管（CCHP）底层蒸汽节点星型热网络官方原理图](/images/sst-series/source/src_art03_tmg_cchp_network.png)
*图 3-3 Simcenter 3D TMG 恒导热管（CCHP）底层数学模型示意图：蒸发段吸热、吸液芯（Wick）毛细回流、冷凝段排热与全部壁面单元（Wall elements）汇聚至单一等温蒸汽节点（Vapor node）的星型热网络拓扑。图源：Maya HTT / Simcenter 3D TMG Theory 手册 Heat pipe modeling（https://help.mayahtt.com/tmg/topics/tmg_theory/heat_pipe_modeling.html）*

下图展示了“单机—蜂窝板—嵌入式 CCHP—MLI/辐射面—深空”在 Simcenter 3D SST 中的完整热传递路径：

```mermaid
flowchart LR
    PSU["星上单机（PSU, 125 W）"] -->|"底板导热"| SkinIn["蜂窝板内蒙皮（2D Thin Shell）"]
    SkinIn -->|"Conductive Gap（蜂窝芯 2.8 W/m·K）"| SkinOut["蜂窝板外蒙皮（2D Thin Shell）"]
    SkinIn -->|"Thermal Coupling（Edge Contact）"| BeamEvap["1D 梁热管蒸发段（Al 壳体）"]
    BeamEvap -->|"蒸发相变热导（壁温高于蒸汽温度）"| Vapor["内部蒸汽节点（Vapor Node）"]
    Vapor -->|"冷凝相变热导（壁温低于蒸汽温度）"| BeamCond["1D 梁热管冷凝段（Al 壳体）"]
    BeamEvap -.->|"管壁轴向导热（失效时保留）"| BeamCond
    BeamCond -->|"Thermal Coupling（Edge Contact）"| SkinOut
    SkinOut -->|"Enclosure Radiation"| Space["深空热沉（Space Environment）"]
    SkinOut -.->|"局部包覆（Two-Layer / Null Shell）"| MLI["多层隔热组件（MLI, 等效发射率 e*）"]
    MLI -.->|"外表面辐射换热"| Space
```

### 4.2 蜂窝板内嵌 CCHP 全流程实战与 2406 版本避坑

> **【强制版本避坑提醒】**  
> Siemens Community 与 Maya HTT 官方指南（*How to model a constant conductance heat pipe?*）在文首明确警示：**请务必使用 Simcenter 3D 2406 及以上版本**。此前版本存在影响热管正常功能的已知求解器缺陷，该问题已于 **2025 年 1 月关键修复列表（January 2025 critical fixes）中的 Bug 101709** 正式修复。老版本用户切勿直接套用热管对象而不核查补丁。

该官方基准算例对比了无热管与内嵌径向 CCHP 蜂窝夹层板的完整建模步骤与降温成效：

1. **无热管基准模型（最高温 $178.24^\circ\text{C}$）**
   - $0.5\text{ m} \times 0.5\text{ m}$ 铝蜂窝板（芯厚 $25\text{ mm}$、密度 $50\text{ kg/m}^3$、导热系数 $2.8\text{ W/(m}\cdot\text{K)}$；上下铝蒙皮厚 $0.5\text{ mm}$，铝材密度 $2780\text{ kg/m}^3$、导热系数 $151\text{ W/(m}\cdot\text{K)}$），中心 $0.1\text{ m} \times 0.1\text{ m}$ 电源模块（PSU）耗散 **$125\text{ W}$**（4.5 mm 底板叠厚为 5 mm 蒙皮）。
   - 外蒙皮涂镀银特氟龙面向深空，按发射率 $\varepsilon = 0.78$ 手算全板理想均温约为 **$53^\circ\text{C}$**（注：原 KB 参数条目误将镀银特氟龙的发射率与吸收率文字对调，下文手算公式正确采用发射率 $0.78$，符合镀银特氟龙 $\alpha \approx 0.07$、$\varepsilon \approx 0.78$ 的物理特性）。
   - 上下蒙皮用 `Conductive Gap`（$2.8\text{ W/(m}\cdot\text{K)}$、`medium`、勾选 `Only Connect Overlapping Elements`）连接，外蒙皮设 `Enclosure Radiation`（`Hemicube Rendering`、启用 `Include Radiative Environment`）。无热管时峰值温度高达 **$178.24^\circ\text{C}$**。
2. **1D 梁结构建模与子模型标定界面热导**
   - 沿 $25\text{ mm}$ 蜂窝芯内径向布管轨迹划分 1D 梁单元，赋铝材，截面积 $A = 478.3\text{ mm}^2$（若已知线密度 $m_L$ 则按 $A = m_L/\rho$ 换算；原 KB 表格内 $(m\cdot L)/\rho$ 属量纲笔误，须注意校核），流体通道湿周 `Perimeter` 取不含微槽道内圆周 $\pi \times 15\text{ mm} = 47.1\text{ mm}$。
   - 建立 $0.1\text{ m}$ 长热管真实截面局部导热子模型，顶面定温 $0^\circ\text{C}$、内腔定温 $10^\circ\text{C}$（等效 $1.0\text{ m}$ 长、$1^\circ\text{C}$ 温差），由 `.log` 文件末尾热流汇总读得 **$523.8\text{ W}$**；因 1D 梁位于中面，半厚耦合至单侧蒙皮的单位长度热导为 **$2 \times 523.8\text{ W/(m}\cdot{}^\circ\text{C)}$**。
3. **施加 `Thermal Devices` 与 `Edge Contact` 热耦合**
   - 为 8 段径向热管**分别创建 8 个独立的 `Thermal Devices`（类型 `Heat Pipe`）**，以确保后处理能逐根输出独立数据；采用 `Equivalent Heat Transfer Coefficient` 填入 **$7500\text{ W/(m}^2\cdot{}^\circ\text{C)}$**（轴向槽道铝热管典型值：冷凝段约 $7500$、蒸发段约 $5000\text{ W/(m}^2\cdot{}^\circ\text{C)}$，烧结吸液芯更高；敏感性分析显示减半对板温影响微弱）。
   - 在 1D 梁（Primary）与外/内蒙皮（Secondary）间分别建立 `Thermal Coupling`：`Edge Contact`，`Conductance per Length = 2*523.8 W/(m·°C)`，`Coupling Resolution = One-to-One`，且**取消勾选 `Only Connect Overlapping Elements`**（允许跨越厚度偏置搜索连接）。
4. **均温成效与后处理诊断（最高温降至 $65.38^\circ\text{C}$）**
   - 嵌入 CCHP 后，最高温度由 **$178.24^\circ\text{C}$ 骤降至 $65.38^\circ\text{C}$**，逼近 $53^\circ\text{C}$ 理想均温极限。
   - 在高级控制中开启 **`PLOT BC SUMMARY`** 与 **`DISPLAY BC SUMMARY TABLES`**，可在 `<sim>-<sol>data.html` 中逐管检视蒸汽温度 `Tvap`、蒸发/冷凝传热率（`CHR-EVAP` / `CHR-COND`）与有效面积（`AREA-EVAP` / `AREA-COND`），直观评估全长贴合 vs. 仅两端贴合的冷凝面积差异与有效长度（$L_{\text{eff}}$），并可通过 `Maximum Power Transport Limit` 和 `Minimum / Maximum Operating Temperature` 验证过载限幅及超温关断行为。

![图 3-4 蜂窝夹层板内嵌恒导热管（CCHP）传热路径与 125 W 热源降温实测对比图](/images/sst-series/fig09_cchp_honeycomb_case.png)
*图 3-4 蜂窝夹层板内嵌 8 段径向 1D 梁恒导热管（CCHP）+ Thermal Devices 传热路径与 125 W 电源单机蜂窝板实测峰值降温对比（178.24 °C → 65.38 °C，降幅 63.3%，逼近 ~53 °C 理想均温极限）及 Simcenter 3D ≥ 2406 版本提醒。图源：专栏自绘，数据据 Siemens Community / Maya HTT 基准算例与 TMG Theory*

![图 3-5 蜂窝夹层板内嵌星形布局恒导热管（CCHP）稳态温度场官方云图](/images/sst-series/source/src_art03_cchp_honeycomb_contour.png)
*图 3-5 蜂窝夹层板内嵌星形布局恒导热管（CCHP）在 Simcenter 3D 中的稳态温度场云图（42.65–65.38 °C）：相较无热管基线（峰值 178.24 °C），热管网络将 125 W 中心热源高效均温并大幅压低峰值温度。图源：Maya HTT Simcenter 3D 知识库 How to model a constant conductance heat pipe（https://help.mayahtt.com/kb/topics/constant_conductance_heat_pipe.html）*

> **工程评注**：当设计升级为机械泵驱两相流体回路（MPFL）或环路热管（LHP），需要追踪两相热力学循环、气液沿程压降及蓄液器动态平衡时，单蒸汽节点的 1D 简化 CCHP 模型不再适用。正如 Siemens 官方博客（*How to cool a spacecraft with heat pipes*）所阐述的，此时应转向 Simcenter 3D 与 **Simcenter Amesim** 的 1D/3D 求解时联合仿真——其接口配置与验证方法将在本专栏 [第 5 篇](/posts/05-1d-3d-cosim-orbital-datacenter/) 深入展开。

---

## 五、工程小结、常见误区检查表与延伸预告

MLI、热耦合与 CCHP 分别对应 SST 求解器中三类核心物理抽象：**壳单元双面热阻与法向归属**、**非共节点面积守恒映射**、**蒸汽节点动态变角色星型热网络**。只要守住下表中的核查红线，即可避免绝大多数整星建模返工：

| 组件类别 | 常见建模误区 | 典型后果与症状 | SST 规范做法与核查手段 |
| :--- | :--- | :--- | :--- |
| **多层隔热组件（MLI）** | 双层壳法未反转外蒙皮单元法向 | MLI 与结构蒙皮内外倒置，外热流加载错面 | 反转顶层薄壳法向使其**指向结构内部**；提交前用 `Model Checks` 与热光学着色复核 |
| **多层隔热组件（MLI）** | 全星用等效热光学属性法省去独立层 | 无 MLI 外膜温度输出，蒙皮温度系统性偏低 | 优先选用显式空壳法、双层壳法或非均匀多层壳法，保留 $e^*$ 用于 TBT 修正 |
| **热耦合（Thermal Coupling）** | 非共节点网格普遍滥用 `Perfect Contact` | 局部热奇异、迭代振荡或求解发散 | 改用标准导热热耦合，按真实接触热导或 $h_{\text{eq}}$ 公式给有限值 |
| **热耦合（Thermal Coupling）** | 主从面颠倒、网格比过大或投影自重叠 | 虚假热集中、双倍重复连接或接触面积缩水 | 遵循“小面/粗网作 Primary、0D 作 Secondary、网格比 ≤ 1:5”；查 `Ancillary Display`、`Coupled Area Ratio` 并做纯导热抽检 |
| **恒导热管（CCHP）** | 用高导热实心棒代替，或多根合并为一个热管对象 | 丢失 $QL_{\text{eff}}$/温区截断能力，无法分管诊断超载 | 采用“1D 梁 + 逐管独立 `Thermal Devices` + `Edge Contact`（关闭仅连重叠）”，开启 `PLOT BC SUMMARY` |
| **恒导热管（CCHP）** | 在 Simcenter 3D 2406 之前版本直接启用热管对象 | 触发历史求解器缺陷，热管传热异常或失效 | **核查版本 ≥ 2406**（含 2025 年 1 月 Bug 101709 修复），并做单板首件校验 |

### 延伸预告

夯实星上核心基础件建模后，接下来两篇将进入更复杂的深空边界与跨学科仿真：
- [第 4 篇](/posts/04-lunar-martian-and-thermoelastic/)：走进月球南极永久阴影区与火星沙尘暴环境，详解月壤/大气辐射建模、机构运动（Articulation）以及热-结构耦合 / 光机热集成分析（STOP）；
- [第 5 篇](/posts/05-1d-3d-cosim-orbital-datacenter/)：接续本文第四节，深入拆解两相热管与轨道数据中心的 1D/3D（Simcenter 3D + Simcenter Amesim + HEEDS）系统级联合仿真范式。

---

### 参考来源与原文链接

1. **[知识库/主篇]** *Multi-layer insulation modeling in Simcenter 3D Thermal*（含 16 页官方对比 PDF）& *Model multi-layer shells and thermal protection system* — *Maya HTT Knowledge Base*：[MLI 指南](https://help.mayahtt.com/kb/topics/multi_layer_insulation_modeling.html) ｜ [多层壳实操](https://help.mayahtt.com/kb/topics/model_multi_layer_shells_and_thermal_protection_system.html)
2. **[社区/主篇]** *Multi-layer insulation modeling in Simcenter 3D Thermal* — *Siemens Digital Industries Software Community*：[查看原文](https://community.sw.siemens.com/s/article/Multi-layer-insulation-modeling-in-Simcenter-3D-Thermal)
3. **[知识库/社区]** *Thermal coupling types* — *Siemens Community*：[查看原文](https://community.sw.siemens.com/s/article/Thermal-coupling-types) ｜ *Maya HTT KB 全文*：[查看原文](https://help.mayahtt.com/kb/topics/thermal_coupling_types.html)
4. **[知识库/辅助]** *Thermal coupling methods* / *How to check connections in thermal coupling?* / *How to verify if thermal couplings are correctly defined?* — *Maya HTT Knowledge Base*：[耦合算法](https://help.mayahtt.com/kb/topics/thermal_coupling_methods.html) ｜ [连接检查](https://help.mayahtt.com/kb/topics/check_connections_thermal_coupling.html) ｜ [校验清单](https://help.mayahtt.com/kb/topics/verify_thermal_couplings.html)
5. **[知识库/社区]** *How to model a constant conductance heat pipe?*（含 Simcenter 3D 2406 / Bug 101709 修复说明）— *Siemens Community*：[查看原文](https://community.sw.siemens.com/s/article/How-to-model-a-constant-conductance-heat-pipe) ｜ *Maya HTT KB 全文*：[查看原文](https://help.mayahtt.com/kb/topics/constant_conductance_heat_pipe.html)
6. **[理论手册]** *Heat pipe modeling* & *Card 9 - HEAT_PIPE Heat Pipe Definition* — *Maya HTT TMG Thermal-Flow Solvers Documentation*：[热管理论](https://help.mayahtt.com/tmg/topics/tmg_theory/heat_pipe_modeling.html) ｜ [Card 9 规范](https://help.mayahtt.com/tmg/topics/tmg_ref/card_9_heat_pipe.html)
7. **[官方博客/延伸]** *How to cool a spacecraft with heat pipes: co-simulate with Simcenter 3D Thermal and Simcenter Amesim* — *Siemens Simcenter Blog*：[查看原文](https://blogs.sw.siemens.com/simcenter/heat-pipe-co-simulation/)
