---
title: "跳出纯 3D：轨道数据中心与相变热管的 1D/3D 系统级联合仿真范式"
shortTitle: "跳出纯 3D：轨道数据中心与 1D/3D 联合仿真"
description: "拆解轨道数据中心 SST + Amesim + HEEDS 多物理场联合优化架构与相变热管五段式 1D/3D 耦合工作流，提炼纯 3D 等效与系统级联仿的工程选用判据。"
pubDate: 2026-12-19
series: "Simcenter 3D SST 深度译注专栏 · 第一期"
seriesOrder: 5
seriesTotal: 6
tags: ["1D/3D 联合仿真", "Simcenter Amesim", "轨道数据中心", "相变热管"]
cover: "/images/sst-series/fig13_orbital_datacenter_cosim.png"
coverAlt: "轨道数据中心 SST + Amesim + HEEDS 多物理场联合仿真架构图"
wordCount: 5161
readingMinutes: 14
figureCount: 5
---
> **【专栏说明】** 本文为《Simcenter 3D Space Systems Thermal 深度译注专栏》第 5/6 篇。全系列导航见 [专栏总目录（README.md）](/series/simcenter-sst/)，术语基准遵循 [统一术语表（GLOSSARY.md）](/glossary/)。  
> **【版权与编译声明】** 本文核心案例编译自 Siemens Simcenter 官方两篇技术博客（并互证 Maya HTT 原博、TMG 理论文档及 ICES 会议论文，完整出处见文末），结合航天热控工程实践进行了交叉互证与评注。原文版权归原始作者与发布机构所有，仅用于技术学习与交流。

---

## 一、核心导读：为什么新一代高功耗载荷与两相流体回路正在倒逼热控跳出“纯 3D”？

在专栏前四篇中，我们围绕 **Simcenter 3D 空间系统热分析（SST）**，依次拆解了整星三维建模与选型（[第 1 篇](/posts/01-overview-and-selection/)）、GPU **光线追踪（光追）** 轨道辐射求解（[第 2 篇](/posts/02-gpu-raytracing-and-troubleshooting/)）、**多层隔热组件（MLI）** / **热耦合** / **恒导热管（CCHP）** 核心组件建模（[第 3 篇](/posts/03-mli-coupling-and-heat-pipes/)），以及深空行星表面环境与 **热-结构耦合** / **光机热集成分析（STOP）**（[第 4 篇](/posts/04-lunar-martian-and-thermoelastic/)）。对于常规中低功耗卫星，“纯 3D 热模型 + 静态热耗边界 + 简化等温热管”长期以来足够高效可靠。

但随着星上 AI 推理、在轨边缘计算、高通量载荷乃至“轨道数据中心（Orbital Data Center）”的兴起，以及深空和大功率平台广泛引入两相机械泵驱流体回路与 **环路热管（LHP）**，“纯 3D 孤岛式热分析”暴露出两类结构性盲区：

1. **热-电-控强耦合闭环缺失**：纯 3D 模型常将热耗预设为固定常数或静态时间表；而在大功率算力卫星中，太阳翼光电效率与废热随自身温度漂移，蓄电池发热受地影期与 **荷电状态（SoC）** 制约，载荷过温保护关机或降频控制逻辑更会令热耗阶跃突变。脱离电源与控制闭环，纯 3D 算出的只是“失真的假想温度场”。
2. **两相流体热-水力动力学难以等效替代**：如 [第 3 篇](/posts/03-mli-coupling-and-heat-pipes/) 所述，SST 内置的 `Thermal Devices` 简化热管将管壁单元经热导连至单个无几何特征的蒸气节点（Vapor Node），适合常规工况下的 **恒导热管（CCHP）**；但面对包含蒸发器、冷凝器、蓄液器的两相主动流体回路，工质相变、流量压降、蓄液器缓冲及完整热力循环既无法用等效热导表征，强行全 3D CFD 求解又代价高昂。

反之，纯 1D 系统仿真虽能在数秒内跑通全轨道能量账本与热力循环，却无法精确解析三维轨道遮挡、**角系数** 与 **辐射交换系数**、**机构运动（Articulation）** 引发的时变热流以及安装板内的非均匀扩展热阻。

由此，新一代航天热控正走向 **1D/3D 联合仿真** 范式：由 `Simcenter 3D SST / Thermal Multiphysics` 负责三维轨道辐射与结构导热，由 `Simcenter Amesim` 负责一维电-热-控系统与两相流体回路，并串联 `Simcenter HEEDS` 自动寻优与物理感知 **降阶模型（ROM）**。下面通过西门子官方两大前沿案例拆解这一工作流。

---

## 二、前沿案例精译（一）：如何给“太空数据中心”做热与能量闭环设计？

> **本节主源**：编译自 Siemens Simcenter 官方博客 *Designing orbital data centers with confidence using Simcenter Amesim and Simcenter 3D Space Systems Thermal*（作者 Stephane Neyrat，2026 年 9 月 10 日发布；工程仿真与研讨会由 Maya HTT 工程师团队完成）。

### 2.1 为什么拿“太空比特币挖矿”做极限压测？

在轨数据中心无论面向比特币挖矿、在轨 AI 推理、对地观测分析还是边缘计算，都面临同一底层约束：**在真空环境中同步平衡巨额发电、储能与辐射排热。** 地面机房靠风扇对流或液冷散热，只需权衡矿机与风机电耗；而在近地轨道（LEO）真空中不存在外部对流，废热只能经内部导热传至散热面再辐射至深空，能源则完全依赖太阳翼与蓄电池。

Maya HTT 团队选取“低轨比特币挖矿”作为基准案例，是因为其具备**连续满载、高热流密度、边界明确且通信带宽需求相对较低**（主要本地计算，仅需可靠链路收发区块模板与结果）的特点，是暴露卫星能源与热控架构极限的理想标尺。这套基于模型的系统工程（MBSE）框架可无缝复用至在轨 AI 算力、对地观测处理、防务情报及托管计算载荷。

该低轨架构的 1D 电源模型与 3D 热模型除主算力载荷外，共同覆盖以下星上分系统：
- **EPS**（电源系统）与 **EPC**（电子电源调节器）
- **OBC**（星载计算机）与 **C&DH**（指令与数据处理）
- **ADCS**（姿态确定与控制系统）
- **FDIR**（故障检测、隔离与恢复）与 **R&R**（压紧与释放机构）

### 2.2 四步闭环工作流：Amesim → SST → 1D/3D 联合仿真 → HEEDS + PhysicsAI

#### 第一步：Simcenter Amesim 独立 1D 数字孪生——10 秒快筛轨道能源账本
在投入精细三维建模前，工程师先在 `Simcenter Amesim` 中构建整星 1D 物理数字孪生，集成太阳翼发电、蓄电池特性与 SoC、算力载荷耗电、配电网络、热耗散及**过温保护控制逻辑（过热时自动关断载荷）**。独立 1D 模型**仅需约 10 秒即可仿真单个轨道周期内长达数小时的运行工况**，快速判定给定轨道与构型下的能量可行性。

#### 第二步：Simcenter 3D SST 三维轨道热模型——精细化捕捉辐射与星内导热
三维侧直接基于 CAD 构建 `Simcenter 3D SST` 模型，完整计入太阳直射热流、地球反照、行星红外辐射及深空辐射散热，借助 GPU 加速高速完成 **角系数** 与 **光线追踪（光追）** 计算。模型还原了整星运动学与传热细节：天线持续对地指向，太阳翼通过 **机构运动** 自动对日跟踪；舱内含默认被动热控结构导热路径，辅助电源单元内嵌相变热管以均温，并可进一步细化至单机内部印制电路板（PCB）级热耗分布。

#### 第三步：Simcenter Amesim ↔ Simcenter 3D SST 实时双向闭环耦合
工程师在 `Simcenter Amesim` 中添加联合仿真接口模块（Co-simulation Interface Block），并在 `Simcenter 3D` 求解参数中启用联合仿真，提交后两套求解器同步启动、并行监控辐射计算、温度求解与数据交互：

- **3D SST → 1D Amesim**：回传轨道太阳热流以及太阳翼、蓄电池、电气载荷的三维温度；
- **1D Amesim → 3D SST**：输入太阳翼的温变发热损耗（太阳翼同时发电与产热，且发热比例随温度变化，必须闭环耦合）、蓄电池热耗，以及受配电与控制逻辑调制的电气载荷实时热耗。

运行时可在 3D 视图同步查看温度梯度与热流，并切回 Amesim 跟踪蓄电池 SoC 曲线。**Maya HTT 团队正是通过该联合仿真暴露了初始构型的蓄电池 SoC 异常问题**，从而驱动后续的构型寻优。

![图 5-1 轨道数据中心 Simcenter Amesim 与 Simcenter 3D Thermal 1D/3D 双向联合仿真配置](/images/sst-series/source/src_art05_odc_1d3d_cosim_setup.png)

*图 5-1：轨道数据中心 Simcenter Amesim（1D 太阳翼/DC-DC/蓄电池/电负载与分系统网络）与 Simcenter 3D Thermal（3D 整星结构与算力载荷热模型）的实时双向 1D/3D 联合仿真配置。图源：Siemens Simcenter 博客 Designing orbital data centers with confidence using Simcenter Amesim and 3D Thermal（https://blogs.sw.siemens.com/simcenter/designing-orbital-data-centers-with-confidence-using-simcenter-amesim-and-3d-thermal/）。*

#### 第四步：Simcenter HEEDS 自动寻优与 Simcenter PhysicsAI 物理感知代理模型
为提升算力收益而扩大计算节点，必然连锁牵动太阳翼面积、蓄电池容量与散热面面积的系统级权衡。团队引入 **Simcenter HEEDS** 实施流程集成与设计优化（PIDO / MDO），自动生成并求解多组卫星构型以搜索可行工作点与架构边界。随后，基于高保真 3D 热仿真数据集训练 **Simcenter PhysicsAI** 几何深度学习代理模型（数据驱动型 **降阶模型（ROM）**），在训练集覆盖的参数域内，新构型的三维热评估时间可**从分钟级压缩至数秒级**。

![图 5-2 轨道数据中心 1D/3D 系统级联合仿真与 HEEDS + PhysicsAI 寻优架构](/images/sst-series/fig13_orbital_datacenter_cosim.png)

*图 5-2：轨道数据中心系统级联合仿真全景架构（Simcenter 3D SST 轨道辐射/温度场 ↔ Simcenter Amesim 1D 分系统数字孪生 10 s/轨快筛 ↔ HEEDS + PhysicsAI 分钟→秒级加速）。图源：专栏自制（依据 Siemens Simcenter 官方案例整理）。*

> **工程评注**：本节的 `Simcenter PhysicsAI` 几何深度学习代理 ROM 与 [第 6 篇](/posts/06-rom-tbt-correlation-and-nxopen/) 介绍的 TMG `PARAM REDUCE` / **几何数学模型 / 热数学模型（GMM/TMM）** 数学降阶定位不同：前者面向概念与初样阶段的跨构型秒级趋势快筛，后者基于热网络矩阵数学凝聚，严格能量守恒且服务于总体模型交付与 **热平衡试验（TBT）** 标定，二者前后互补。

---

## 三、前沿案例精译（二）：当简化热管不再够用——航天器两相热控回路的 1D/3D 联合仿真

> **本节主源**：编译自 Siemens Simcenter 官方博客 *How to cool a spacecraft with heat pipes: co-simulate with Simcenter 3D Thermal and Simcenter Amesim*（作者 Florian Sanchez、Zouya Zarei、Christian Semler、Jonathan Melvin，2022 年 10 月 7 日发布，2026 年 3 月 26 日更新），并互证其引用的 NASA JPL 论文 Sunada et al. (2016, 46th ICES)。

### 3.1 极端热控需求与“离线传参”协作瓶颈

詹姆斯·韦布空间望远镜（JWST）耗资约 100 亿美元、历时 30 年研制，主镜区工作温度低至 **34.4 K**（-397.8 °F），在地面无法完成全系统等价试验，“只有一次成功机会”决定了高保真数字孪生的不可替代性。然而传统研制中，1D 系统工程师与 3D 热分析工程师常靠邮件/U 盘手工交换边界文件，或编写难以维护的一次性脚本——不仅易错、难收敛，也难以跨求解器复用。

本案例以 NASA JPL 的 Eric Sunada 等人在第 46 届国际环境控制系统会议（46th ICES, 2016）提出的两相机械泵驱流体回路架构为原型，核心包含三大功能单元：
- **蒸发器（Evaporator）**：紧贴电子设备吸热，作为局部冷源导出高密度废热；
- **冷凝器（Condenser）**：连接散热板，将热量通过工质冷凝排向空间环境；
- **蓄液器（Accumulator）**：储存多余工质并发挥压力/容积缓冲作用，稳定系统工况。

### 3.2 直接求解期接口机制：Amesim DLL → `External Conditions` → `Thermal Convecting Zones`

自 **Simcenter 3D Thermal Multiphysics 2206** 起，软件内置了与 `Simcenter Amesim` 的求解期直接联合仿真接口及专用可视化配置界面（Co-simulation UI），标准流程分为四步：

1. **建立 1D 基准回路**：在 `Simcenter Amesim` 中搭建流体回路，将蒸发器与冷凝器盘管按各支管**分别离散为 5 个区段（5 sections）**，作为后续校验基准。
2. **编译共享模型 DLL**：在 Amesim 模型中插入联合仿真模块（Co-simulation Block），设定向 3D 侧发送热流、接收 3D 固体壁面温度的端口，并生成 **Model DLL**。
3. **划分 3D 分段换热界面**：在 `Simcenter 3D Thermal Multiphysics` 中建立蒸发器底板与冷凝器盘管三维几何，将盘管同样划为 **5 个区段**，每段创建对应的 **`Thermal Convecting Zone`**（热对流区）。
4. **图形化映射与同步求解**：在 `Simcenter 3D` 中新建 **`External Conditions`** 建模对象并指向 Amesim DLL；通过专用 Co-simulation UI 将 DLL 暴露的接口变量直接映射至各 `Thermal Convecting Zones`。求解期间两求解器直接实时交换数据——Amesim 输出热流/流体热状态，Simcenter 3D 求解三维结构传热并回传固体壁温。

![图 5-3 Simcenter Amesim 与 Simcenter 3D Thermal 求解期直接联合仿真接口示意](/images/sst-series/source/src_art05_heatpipe_1d3d_interface.png)

*图 5-3：Simcenter Amesim 与 Simcenter 3D Thermal 求解期直接联合仿真接口示意：1D 流体回路模块经 `Interface to Simcenter 3D Thermal` 输出流体温度（`temp_fluid_wall`）与对流换热系数（`htc_fluid_wall`），并实时接收三维管壁对流区的壁面温度反馈（`T_wall`）。图源：Siemens Simcenter 博客 Co-simulation of a 3D spacecraft heat pipe with a 1D thermal control loop（https://blogs.sw.siemens.com/simcenter/heat-pipe-co-simulation/）。*

### 3.3 从“等价基准校验”到“三维创新设计”的四步演进

该案例最具工程示范意义的是一套严谨的**四步递进验证法**：

1. **基准等价性校验**：先令联合模型复现纯 1D 边界——在蒸发器底板施加 **600 W** 均匀热载，在冷凝器盘管直接施加相同温度约束。同步核对两项判据：**热流平衡与瞬态一致性**（蒸发 600 W 吸热与冷凝排热精确平衡、动态响应一致）以及**工质热力循环曲线完全重合**，确认跨求解器耦合未引入失真。
2. **冷凝器边界真实化**：将环境温度约束从盘管移至面向太空的**冷凝器顶板外表面**，引入真实的冷板三维导热扩展热阻。
3. **构型创新——全浸没式冷凝器（Fully Immersed Condenser）**：评估盘管内嵌、**上下双面同时向空间环境排热**的新构型；此类由三维导热主导的散热增益无法靠纯 1D 经验公式准确捕捉。
4. **工况真实化——蒸发器多单机非均匀热耗分布**：打破均匀热载假设，在蒸发器底板布置离散单机热源，直接量化非均匀热耗布局对局部热点与蒸发器整体性能的影响。

![图 5-4 两相流体回路 / 热管 1D/3D 直接联合仿真五段划分与接口耦合机制](/images/sst-series/fig14_heatpipe_1d3d_coupling.png)

*图 5-4：Simcenter 3D Thermal Multiphysics（2206+）与 Simcenter Amesim 两相流体回路的五段划分（5 sections / `Thermal Convecting Zones`）、`External Conditions` + DLL 实时耦合及 600 W 四步递进验证路线。图源：专栏自制（依据 Siemens Simcenter 博客与 Sunada et al. ICES 2016 文献整理）。*

> **工程评注（衔接第 3 篇 CCHP 边界）**：对照 [第 3 篇](/posts/03-mli-coupling-and-heat-pipes/) 与 TMG 热管理论，当对象是蜂窝板内嵌无源 **恒导热管（CCHP）** 且远未逼近毛细传热极限时，SST 内置 `Thermal Devices`（1D 梁 + 单蒸气节点 + 蒸发/冷凝热导动态切换）已足够精准高效；但一旦涉及**两相机械泵驱回路、环路热管（LHP）蓄液器控温、可变热导热管（VCHP）不凝气体调节、强非均匀多热点蒸发器或完整热力循环校验**，就应升级至本节的 1D/3D 直接联合仿真。

---

## 四、工程决策框架：纯 3D 等效模型 vs. 1D/3D 联合仿真选型判据

### 4.1 多学科系统级联合仿真数据流架构

```mermaid
flowchart LR
    subgraph S3D["Simcenter 3D SST / Thermal Multiphysics（三维物理场）"]
        ORB["轨道外热流与机构运动（GPU 光追 / 角系数 / 辐射面片）"]
        SOL3D["三维结构导热与非均匀载荷（PCB / 冷板 / 蒸发器基板）"]
        EXT["External Conditions 与 Thermal Convecting Zones（分段接口）"]
        ORB --> SOL3D
        SOL3D <--> EXT
    end

    subgraph S1D["Simcenter Amesim（一维系统数字孪生与 DLL）"]
        DLL["Co-simulation Interface Block（共享 Model DLL）"]
        TPF["两相流体回路与热管（蒸发器 / 冷凝器 5 段 / 蓄液器）"]
        PWR["星上电源与控制逻辑（太阳翼 / 蓄电池 SoC / 过温关机）"]
        DLL <--> TPF
        DLL <--> PWR
    end

    subgraph OPT["Simcenter HEEDS 与 PhysicsAI（自动寻优与代理 ROM）"]
        HEEDS["Simcenter HEEDS（PIDO 多学科参数扫参与架构寻优）"]
        PAI["Simcenter PhysicsAI（代理 ROM：分钟级压至秒级）"]
        HEEDS --> PAI
    end

    EXT -->|"太阳热流 / 固体壁温 / 太阳翼与电池温度"| DLL
    DLL -->|"流体热流 / 温变太阳翼与电池废热 / 受控载荷功耗"| EXT

    SOL3D -.->|"三维温度场与高保真样本"| HEEDS
    TPF -.->|"两相热力循环指标"| HEEDS
    PWR -.->|"蓄电池 SoC 与能源指标"| HEEDS
    HEEDS -.->|"更新太阳翼 / 散热面 / 电池与算力构型"| ORB
    HEEDS -.->|"更新系统与控制参数"| PWR
```

### 4.2 四类热仿真范式选型对比表

![图 5-5 纯 3D 等效热模型 vs. 1D/3D 系统级联合仿真工程选型决策矩阵](/images/sst-series/fig15_3d_vs_cosim_decision.png)

*图 5-5：四类航天热仿真范式（纯 3D、纯 1D、1D/3D 直接联合仿真、联合仿真+寻优代理）的二维能力象限、多维工程指标与落地准则。图源：专栏自制。*

| 对比维度 | 路线 1：纯 3D + 简化热件（SST 内置） | 路线 2：纯 1D 系统孪生（独立 Amesim） | 路线 3：1D/3D 直接联合仿真（SST + Amesim） | 路线 4：联合仿真 + 寻优与代理模型（+ HEEDS + PhysicsAI） |
| :--- | :--- | :--- | :--- | :--- |
| **核心工具** | `Simcenter 3D SST`（`Thermal Devices`、**热耦合**、**MLI**） | 独立 `Simcenter Amesim` | `Simcenter 3D SST / Thermal Multiphysics`（2206+）+ `Amesim` | 路线 3 + `Simcenter HEEDS` + `Simcenter PhysicsAI` |
| **物理保真度侧重** | 高精度三维辐射与结构导热；热管等效为单蒸气节点，热耗为静态预设 | 高保真一维电源/SoC、控制逻辑与两相热力循环；三维遮挡与扩展热阻粗略等效 | **双域实时闭环**：同步解析三维非均匀温度/辐射场与一维两相流/电控动态反馈 | 在路线 3 闭环基础上实现全局多学科扫参，并训练代理 **降阶模型（ROM）** 快筛 |
| **典型适用场景** | 常规中低功耗卫星、蜂窝板内嵌 **恒导热管（CCHP）** 详细设计（见 [第 3 篇](/posts/03-mli-coupling-and-heat-pipes/)） | 概念初期全轨道能量账本快筛、两相回路一维参数初匹配、控制策略评估 | 轨道数据中心/高功耗 AI 卫星热-电-控闭环；两相泵驱回路/LHP 蒸发器非均匀热点与全浸没冷凝器设计 | 新概念平台大规模权衡（算力规模 vs. 太阳翼/电池/散热面面积）与多变体秒级预测 |
| **计算效率特征** | 中等（GPU **光追** 加速后单工况分钟至小时级） | 极快（单轨道周期数小时运行约 **10 秒** 级） | 较高（双求解器同步步进，受 3D 网格与耦合步长制约） | 前期建库成本高，但代理模型对新构型的预测可从 **分钟级压至秒级** |
| **工程门槛与风险** | 单专业即可闭环；若逼近两相传热极限或强热-电耦合易掩盖风险 | 缺乏三维局部热点与精确 **角系数** 自遮挡信息 | 需规范配置 DLL、`External Conditions`、`Thermal Convecting Zones` 分段及耦合稳定性 | 代理模型仅在训练域内有效，最终冻结构型必须回归高保真仿真复核 |

### 4.3 工程落地四条建议

1. **先分域跑通、再挂载耦合**：先用独立 `Simcenter Amesim` 数秒级校核能源账本与两相热力循环，同时在 `Simcenter 3D SST` 完成提交前模型自检（`Model Checks`，见 [第 2 篇](/posts/02-gpu-raytracing-and-troubleshooting/)），两边独立收敛后再编译 DLL 联调。
2. **强制执行“基准等价性校验”**：首次接通接口后，先在均匀热载与等温边界下复现纯 1D 算例，确认**吸排热平衡**与**热力循环曲线重合**，再引入非均匀热点或双面散热等三维变体。
3. **合理选择分段粒度**：如 5 段 `Thermal Convecting Zones` 足以兼顾沿程相变梯度与接口清晰度；多单机共用蒸发板时应按单机热足迹与梯度区合理分段，避免过度切分拖慢耦合步进。
4. **区分快筛代理 ROM 与交付型 ROM**：概念/初样期可用 `HEEDS` + `PhysicsAI` 压缩权衡周期；进入正样与交付期，则回归物理守恒的 `PARAM REDUCE` / **GMM/TMM** 降阶与 **热平衡试验（TBT）** 标定。

---

## 五、工程小结与参考来源

无论是“轨道数据中心”的热-电-控闭环，还是“两相机械泵驱流体回路”的 5 段盘管实时耦合，核心启示高度一致：**面对超高热流密度与跨学科强耦合，跳出纯 3D 静态边界、以 1D/3D 联合仿真贯通系统级与三维物理场，已成为新一代航天热控的必由之路。** 通过 `Simcenter 3D SST`、`Simcenter Amesim`、`Simcenter HEEDS` 与 `Simcenter PhysicsAI` 的协同，团队可在实物研制前提前暴露蓄电池 SoC 瓶颈、非均匀热点与散热面架构极限。

在专栏收官之作（[第 6 篇：迈向工程闭环——热降阶模型（ROM）、热平衡试验（TBT）修正与 Python 自动化入门](/posts/06-rom-tbt-correlation-and-nxopen/)）中，我们将聚焦交付闭环的“最后一公里”：详解 **GMM/TMM** 数学降阶、伴随灵敏度法自动修正 **TBT** 偏差以及 NXOpen Python 自动化实战。

---

### 参考来源与原文链接

1. **[主篇原文 · 案例一]** *Designing orbital data centers with confidence using Simcenter Amesim and Simcenter 3D Space Systems Thermal* — *Stephane Neyrat, Siemens Simcenter Blog（2026-09-10）*：[查看原文](https://blogs.sw.siemens.com/simcenter/designing-orbital-data-centers-with-confidence-using-simcenter-amesim-and-3d-thermal/)
2. **[主篇原文 · 案例二]** *How to cool a spacecraft with heat pipes: co-simulate with Simcenter 3D Thermal and Simcenter Amesim* — *Florian Sanchez, Zouya Zarei, Christian Semler & Jonathan Melvin, Siemens Simcenter Blog（2022-10-07，2026-03-26 更新）*：[查看原文](https://blogs.sw.siemens.com/simcenter/heat-pipe-co-simulation/)
3. **[原始案例互证]** *Orbital Data Centres: Can Bitcoin Be Mined in Space?* — *Maya HTT Blog / Webinar（注：原页面直连返回 HTTP 403，本文事实均以 Siemens 官方改编全文及公开索引摘要核验）*：[查看链接](https://www.mayahtt.com/blog/orbital-datacenters-can-bitcoin-be-mined-in-space/)
4. **[学术文献 · 两相回路原型]** Sunada, Eric, et al. *"A two-phase mechanically pumped fluid loop for thermal control of deep space science missions."* — *46th International Conference on Environmental Systems (ICES), 2016*：[查看论文归档](https://ttu-ir.tdl.org/handle/2346/67545)
5. **[理论文档 · 简化热管基准]** *TMG Theory — Heat Pipe Modeling* — *Maya HTT Documentation*：[查看文档](https://help.mayahtt.com/tmg/topics/tmg_theory/heat_pipe_modeling.html)
6. **[专栏导航]** [统一术语表（GLOSSARY.md）](/glossary/) ｜ [专栏总目录（README.md）](/series/simcenter-sst/) ｜ [第 3 篇：星上核心组件实战](/posts/03-mli-coupling-and-heat-pipes/) ｜ [第 6 篇：ROM、TBT 修正与 Python 自动化](/posts/06-rom-tbt-correlation-and-nxopen/)
