---
title: "Simcenter 3D Space Systems Thermal（SST）深度译注专栏（第一期）"
subtitle: "从软件选型到热平衡试验，按问题查阅案例与原始资料。"
description: "Simcenter 3D Space Systems Thermal（SST）中文深度译注专栏第一期完整目录、三条角色阅读路径、配图总览与官方原始链接索引。"
updatedDate: 2026-12-20
wordCount: 2952
---
从建模到试验修正，六篇文章按同一个问题展开。模型里的每一项简化，会怎样影响最终的判断？

## 一、怎样使用这个专栏

第一次接触 SST，可以按篇号阅读。已有具体问题，可以从下面的阅读路线进入对应章节。遇到缩写可查阅[术语表](/glossary/)。文中的基准数据来自相应的公开资料，工程评注单独标明。

## 二、推荐阅读路线

- **第一次建立热模型**　从[工具选型](/posts/01-overview-and-selection/)开始，再查[辐射求解](/posts/02-gpu-raytracing-and-troubleshooting/)和[装配界面的传热](/posts/03-mli-coupling-and-heat-pipes/)。
- **改变任务环境**　先看[月球与火星的边界条件](/posts/04-lunar-martian-and-thermoelastic/)，再比较[系统模型与三维模型](/posts/05-1d-3d-cosim-orbital-datacenter/)。
- **交付计算结果**　直接查阅[模型降阶、试验对比和 Python 自动化](/posts/06-rom-tbt-correlation-and-nxopen/)。

## 三、章节关系

```mermaid
flowchart LR
    P1["第 1 篇：软件选型与建模"]
    P2["第 2 篇：GPU 光追与收敛"]
    P3["第 3 篇：MLI、热耦合与热管"]
    P4["第 4 篇：行星环境与温度映射"]
    P5["第 5 篇：1D/3D 联合仿真"]
    P6["第 6 篇：降阶、试验与自动化"]

    P1 --> P2
    P2 --> P3
    P3 --> P4
    P3 --> P5
    P4 --> P6
    P5 --> P6
```

---

## 四、原始资料索引

以下汇总本专栏 6 篇文章引用的全部核心英文原始资源，便于读者回溯原文、下载公开 PDF 或开展进一步专题调研。

### 4.1 Maya HTT 官方技术博客（Maya HTT Blog）

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| *The race to develop spacecraft faster, without compromise*（GPU 光线追踪加速轨道辐射仿真） | 第 2 篇 | [Maya HTT Blog](https://www.mayahtt.com/blog/the-race-to-develop-spacecraft-faster-without-compromise/) |
| *Simulating to the Moon and Mars*（月球与火星表面热环境仿真） | 第 4 篇 | [Maya HTT Blog](https://www.mayahtt.com/blog/simulating-to-the-moon-and-mars/) |
| *Orbital Data Centres: Can Bitcoin Be Mined in Space?*（轨道数据中心原始案例互证；注：原页面直连返回 HTTP 403） | 第 5 篇 | [Maya HTT Blog](https://www.mayahtt.com/blog/orbital-datacenters-can-bitcoin-be-mined-in-space/) |
| *Validating ROMs for Quick and Accurate Space Systems Thermal Modeling*（空间热降阶模型构建与验证） | 第 6 篇 | [Maya HTT Blog](https://www.mayahtt.com/blog/validating-roms-quick-accurate-space-systems-thermal-modeling/) |

### 4.2 Siemens Simcenter 官方博客与客户案例（Siemens Blog & Case Studies）

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| *Mynaric Case Study*（激光通信终端热建模周期缩短 83% 实战案例） | 第 1 篇 | [Siemens Case Study](https://resources.sw.siemens.com/en-US/case-study-mynaric/) |
| *Simcenter Space Systems Industry Blog Hub*（航天领域官方博客总入口） | 第 1 篇 | [Siemens Blog Hub](https://blogs.sw.siemens.com/simcenter/industry/space-systems/) |
| *Spacecraft thermal simulation – Where would you park your best spacecraft?*（Ganesh Sethuraman & Jonathan Melvin, 2026-04-10；月球南极着陆点热环境选址） | 第 4 篇 | [Siemens Blog](https://blogs.sw.siemens.com/simcenter/spacecraft-thermal-simulation-parking-your-spacecraft/) |
| *From Apollo to Artemis: How the digital twin is accelerating lunar rover development*（Jean-Francois Labrecque-Piedboeuf & Adam Martin, 2026-07-20；Artemis 月球车数字孪生与热-结构开发） | 第 4 篇 | [Siemens Blog](https://blogs.sw.siemens.com/simcenter/accelerating-lunar-rover-development/) |
| *Astrolab uses Siemens Xcelerator to cut iteration time by 50 percent and win NASA contract to advance LTV*（Astrolab FLEX 月球车 150 小时极夜生存与迭代提速 50% 官方案例） | 第 4 篇 | [Siemens Case Study](https://resources.sw.siemens.com/en-US/case-study-astrolab/) |
| *Designing orbital data centers with confidence using Simcenter Amesim and Simcenter 3D Space Systems Thermal*（Stephane Neyrat, 2026-09-10；轨道数据中心系统级联合仿真） | 第 5 篇 | [Siemens Blog](https://blogs.sw.siemens.com/simcenter/designing-orbital-data-centers-with-confidence-using-simcenter-amesim-and-3d-thermal/) |
| *How to cool a spacecraft with heat pipes: co-simulate with Simcenter 3D Thermal and Simcenter Amesim*（Florian Sanchez, Zouya Zarei, Christian Semler & Jonathan Melvin；热管两相传热 1D/3D 联合仿真） | 第 3、5 篇 | [Siemens Blog](https://blogs.sw.siemens.com/simcenter/heat-pipe-co-simulation/) |

### 4.3 Maya HTT 知识库与 TMG 理论手册（Maya HTT KB & TMG Theory）

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| *Getting Started with Space Systems Thermal*（SST 新手 22 课快速入门指南） | 第 1 篇 | [Maya HTT KB](https://help.mayahtt.com/kb/topics/space_system_thermal_new_user_quick_guide.html) |
| *Demo Video: Introducing SST Workflow*（SST 标准分析工作流概览） | 第 1 篇 | [Maya HTT KB](https://help.mayahtt.com/kb/topics/introducing_space_systems_thermal_workflow.html) |
| *Radiation modeling* & *Radiation modeling methods and optical properties (SST)*（辐射建模总览与 SST 光学属性） | 第 2 篇 | [Radiation Overview](https://help.mayahtt.com/kb/topics/radiation.html) ｜ [SST Radiation](https://help.mayahtt.com/kb/topics/radiation_modeling_sst.html) |
| *TMG Theory — Orbital view factors / GPU-based radiation calculation methods / Radiation patches / View factor sum*（轨道角系数、GPU 光追、辐射面片与角系数和理论） | 第 2 篇 | [Orbital VF](https://help.mayahtt.com/tmg/topics/tmg_theory/orbital_vf.html) ｜ [GPU Methods](https://help.mayahtt.com/tmg/topics/tmg_theory/gpu_based_radiation_calculation_methods.html) ｜ [Radiation Patches](https://help.mayahtt.com/tmg/topics/tmg_theory/radiation_patches.html) ｜ [VF Sum](https://help.mayahtt.com/tmg/topics/tmg_theory/view_factor_sum.html) |
| *Model checks in Space Systems Thermal (PDF)* / *Troubleshooting Thermal Convergence Issues* / *Resolving Warning 4410*（自检与收敛排坑知识库） | 第 2 篇 | [Model Checks PDF](https://help.mayahtt.com/kb/files/Model_checks_SST.pdf) ｜ [Convergence KB](https://help.mayahtt.com/kb/topics/troubleshooting_convergence_issues.html) ｜ [Warning 4410](https://help.mayahtt.com/kb/topics/resolving_warning_4410.html) |
| *Multi-layer insulation modeling in Simcenter 3D Thermal* & *Model multi-layer shells and thermal protection system*（多层隔热组件 MLI 与多层壳建模知识库） | 第 3 篇 | [MLI Modeling](https://help.mayahtt.com/kb/topics/multi_layer_insulation_modeling.html) ｜ [Multi-Layer Shells](https://help.mayahtt.com/kb/topics/model_multi_layer_shells_and_thermal_protection_system.html) |
| *Thermal coupling types / Thermal coupling methods / Check & Verify thermal couplings*（非共节点热耦合类型与校验知识库） | 第 3 篇 | [Types](https://help.mayahtt.com/kb/topics/thermal_coupling_types.html) ｜ [Methods](https://help.mayahtt.com/kb/topics/thermal_coupling_methods.html) ｜ [Check](https://help.mayahtt.com/kb/topics/check_connections_thermal_coupling.html) ｜ [Verify](https://help.mayahtt.com/kb/topics/verify_thermal_couplings.html) |
| *How to model a constant conductance heat pipe?*（恒导热管 CCHP 建模知识库全文） | 第 3 篇 | [Maya HTT KB](https://help.mayahtt.com/kb/topics/constant_conductance_heat_pipe.html) |
| *TMG Theory — Heat pipe modeling* & *Card 9 - HEAT_PIPE Heat Pipe Definition*（TMG 热管数学理论与卡片规范） | 第 3、5 篇 | [Heat Pipe Theory](https://help.mayahtt.com/tmg/topics/tmg_theory/heat_pipe_modeling.html) ｜ [Card 9](https://help.mayahtt.com/tmg/topics/tmg_ref/card_9_heat_pipe.html) |
| *How to Generate Reduced Thermal Models in Simcenter 3D*（GMM/TMM、`PARAM REDUCE` 与 Gebhardt 降阶实操） | 第 6 篇 | [Maya HTT KB](https://help.mayahtt.com/kb/topics/reducing_thermal_models.html) |

### 4.4 Siemens Community 社区实操与排坑指南（Siemens Community）

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| *Simcenter 3D Thermal/Flow/SST/ESC Multiphysics Knowledge Base Table of Contents*（官方知识库总目录） | 第 1 篇 | [Siemens Community](https://community.sw.siemens.com/s/article/Simcenter-3D-Thermal-Flow-SST-ESC-Multiphysics-Knowledge-Base-Table-of-contents) |
| *Model checks in Space Systems Thermal*（SST 提交前模型自检指南） | 第 2 篇 | [Siemens Community](https://community.sw.siemens.com/s/article/Model-checks-in-Space-Systems-Thermal) |
| *Space System Thermal Radiation View Factors ("No Earth/Solar view factors" GPU warning)*（GPU 辐射角系数告警排查） | 第 2 篇 | [Siemens Community](https://community.sw.siemens.com/s/question/0D5Vb00000EeuOQKAZ/space-system-thermal-radiation-view-factors) |
| *Space System Thermal Convergence Problem*（瞬态轨道求解收敛与辐射面片排查） | 第 2 篇 | [Siemens Community](https://community.sw.siemens.com/s/question/0D5Vb00000HrfD1KAJ/space-system-thermal-convergence-problem-) |
| *Multi-layer insulation modeling in Simcenter 3D Thermal*（MLI 建模社区详解） | 第 3 篇 | [Siemens Community](https://community.sw.siemens.com/s/article/Multi-layer-insulation-modeling-in-Simcenter-3D-Thermal) |
| *Thermal coupling types*（热耦合类型全景解析） | 第 3 篇 | [Siemens Community](https://community.sw.siemens.com/s/article/Thermal-coupling-types) |
| *How to model a constant conductance heat pipe?*（恒导热管 CCHP 建模及 Simcenter 3D 2406 / Bug 101709 修复说明） | 第 3 篇 | [Siemens Community](https://community.sw.siemens.com/s/article/How-to-model-a-constant-conductance-heat-pipe) |
| *Video: Community Conversations — NXOpen FAQs, Examples and Python Tips & Tricks*（Frederik Vanhee / `@theScriptingEngineer`） | 第 6 篇 | [Siemens Community](https://community.sw.siemens.com/s/question/0D5Vb000017Tsi1KAC/video-community-conversations-nxopen-faqs-examples-and-python-tips-tricks) |

### 4.5 NASA TFAWS / ICES / ESA 学术与工程文献

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| Robert Krylo (NASA JPL), *Thermal Analysis Using Assembly FEMs*（`TFAWS2012-PT-009`，NASA TFAWS 2012） | 第 1 篇 | [NASA TFAWS PDF](https://tfaws.nasa.gov/TFAWS12/Proceedings/TFAWS2012-PT-009.pdf) |
| Jean-Frédéric Ruel, *Fast GPU based ray tracing methods for radiation calculations: Applications to thermal analysis for space systems*（`TFAWS23-ID-6`，NASA TFAWS 2023） | 第 2 篇 | [NASA TFAWS PDF](https://tfaws.nasa.gov/wp-content/uploads/TFAWS23-ID-6-Presentation.pdf) |
| Armin Veshkini, Kevin Lee, Chris Jackson, Christopher Pye (Maya HTT Ltd.), *Modeling Lunar and Martian Environments with Simcenter 3D Space Systems Thermal*（`ICES-2019-167`，49th ICES，2019） | 第 4 篇 | [TTU-IR PDF](https://ttu-ir.tdl.org/server/api/core/bitstreams/a5b4b3db-0882-4a32-9973-05fbddfb579d/content) |
| Eric Sunada et al., *A two-phase mechanically pumped fluid loop for thermal control of deep space science missions*（46th ICES，2016；两相 MPFL 原型文献） | 第 5 篇 | [TTU-IR Handle](https://ttu-ir.tdl.org/handle/2346/67545) |
| Stefano Cappucci, Michael T. Pauken, Jacob A. Moulton, Derek W. Hengeveld, *Assessment of the Mars Helicopter Thermal Design Sensitivities Using the Veritrek Software*（NASA TFAWS 2018；火星直升机 ROM 灵敏度分析研究） | 第 6 篇 | [NASA NTRS](https://ntrs.nasa.gov/citations/20210008821) |
| Derek Hengeveld, Jacob Moulton, David Tobin, Ryan Vasas, Emmett Nelson, Alice Liu, Hume Peabody, *Reduced-Order Modeling for Spacecraft Thermal-Structural Applications*（`ICES-2022-110`，NASA NTRS / ICES 2022） | 第 6 篇 | [NASA NTRS PDF](https://ntrs.nasa.gov/api/citations/20220006037/downloads/2022%20-%20Hengeveld%20-%20Reduced-order%20modeling%20for%20spacecraft%20thermal-structural%20applications%20-%2020220418.pdf) |
| Florian Sanchez, Nayli Hayi-Slayman, Jean-Frédéric Ruel, Joel Gagnon (Maya HTT), *Thermal Correlation of a Mechanically Driven Loop Heat Pipe for Deep Space Science Missions*（ESA ESTEW 2025，Contribution 11295） | 第 6 篇 | [ESA Indico](https://indico.esa.int/event/568/contributions/11295/) |

### 4.6 行业方案指南、地形平台、选型讨论与 NXOpen 自动化资源

| 资源名称 | 对应专栏 | 原始链接 |
| :--- | :---: | :--- |
| Siemens / ATA Engineering — *Simcenter 3D for thermal simulation Solution Guide*（航天热仿真能力白皮书） | 第 1 篇 | [ATA Engineering PDF](https://www.ata-e.com/wp-content/uploads/2024/10/Siemens_Simcenter_3D_Thermal_Simulation_Solution_Guide_SET.pdf) |
| Reddit `r/MechanicalEngineering` — *What Thermal/Orbital Analysis Software Are Being Used?*（一线工程师软件选型讨论） | 第 1 篇 | [Reddit Thread](https://www.reddit.com/r/MechanicalEngineering/comments/1sa4k9i/what_thermalorbital_analysis_software_are_being/) |
| NASA Lunar Reconnaissance Orbiter Camera (LROC) QuickMap — Arizona State University（月面高分辨率地形 DEM 数据参考平台） | 第 4 篇 | [LROC QuickMap](https://quickmap.lroc.asu.edu/) |
| Angel Pop (inteliScience) — *NXOpen Python Setup: A Working Journal*（NXOpen Python 开发环境配置实战） | 第 6 篇 | [inteliScience Guide](https://inteliscience.net/nxopen-python-setup/) |

---

*本目录索引与术语规范将随第一期 6 篇正文定稿同步维护。如发现外链失效或新版本软件（如 Simcenter 3D 2412+）行为更新，请在后续修订记录中统一标注。*
