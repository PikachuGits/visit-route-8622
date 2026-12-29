# 《周末看房拼线》交付核对

1. 一道完整的「房产中介·Visual Coding 网站开发·中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。

[两轮委托](brief/README.md) 对应 [原始素材](inputs/README.md)、[完整源码](reference/) 与 [验收表](rubric/acceptance.md)。发题时只给 brief 和 inputs，答案留给评测方。

2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。

[构建说明](README.md) 和 [离线入口](dist/index.html) 可独立使用。R1–R3 见 [顺序计时](reference/plan.js)、[时间轴](reference/view.js) 与 [130 分钟直切证据](evidence/1280-direct.json)。R4–R5 见 [键盘](evidence/390-T4.png)、[重复选择](evidence/390-T3.json)、[重置](evidence/390-T8.json)。R6 对照 [桌面](evidence/1280-T1.png) 及 [手机](evidence/390-T1.png)。R7 见 [构建器](reference/build.mjs)、[非法输入记录](evidence/invalid.json) 和 [本地文件运行](evidence/offline.json)。

3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。

[验收表](rubric/acceptance.md) 逐步列出 V1–V4、T1–T8、F9–F11、Q1–Q6 和反向验证 N1–N3。[独立期望](rubric/expected.json) 与 [原始实测索引](evidence/run.json) 配套。70、100、130 分钟分别为 2、2、3 次。故意停在 2 次时，[首差](evidence/390-stale.json) 必须指向 count。

4. 附素材来源与授权说明（覆盖训练并允许改写）。

[来源表](SOURCES.md) 覆盖逐文件制作方式、作者、版本及许可证。[原创授权](LICENSE.md) 明列 AI 模型训练、评测及改写加工。开发依赖见 [锁文件](package-lock.json) 和 [随附许可](licenses/)。

5. 属指定场景与题型，不与其他单重复。

[去标题核对](rubric/uniqueness.md) 对照《楼层日照档案》的目标、输入、算法、画面、操作及判错样例。本题要求沿固定房源计算完整带看次数、各站时间、终点与空余。将第三档改成 150 后见 [四套全程](evidence/390-four.png)，把第一档改成 29 后见 [不足第一套](evidence/1280-none.png)。
