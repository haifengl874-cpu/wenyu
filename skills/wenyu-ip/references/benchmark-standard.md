# 盲测基准标准

只在建立、导入或评估匿名案例库时读取。

## 数据边界

- 只保存随机案例编号，不保存姓名、学校、单位、地址或可识别身份。
- 基准文件不得保存出生日期、时间、地点、性别、四柱或大运；只保存带密钥的 HMAC 命盘指纹与结构化标签。
- 开发集用于改规则，留出集只用于版本评估；看过结果的案例不得转回留出集。

导入前运行：

```powershell
& scripts/run.ps1 --mode benchmark-check --benchmark-file "<匿名基准JSON>"
```

只有 `validation.safe=true` 才能继续。案例号固定使用 `anon-` 随机编号；设置 `fingerprintScheme=hmac-sha256-v1`，用不进入仓库的密钥生成 `chartFingerprint`。不得使用可枚举的普通 SHA-256，更不得把四柱明文当摘要。

## 锁定预测

每条预测必须先记录：

- `caseId`
- `split`
- `algorithmVersion`
- `lockedAt`
- `year`
- `domain`
- `direction`
- `eventLevel`
- `confidence`

结果揭示时间早于或等于锁定时间，或者缺少算法版本时，标记为泄漏并从有效样本中剔除。

## 指标

分别统计：

- 精确命中：年份、领域、方向及已有层级标签一致；
- 部分命中：年份命中，但领域、方向或层级仅部分吻合；
- 未命中；
- 高置信错误率；
- 各领域召回率；
- 泄漏样本数。

不得用事后相容提高命中率，不得把开发集结果宣传为留出盲测成绩。样本量不足时只报告计数，不概括准确率。

## 权重校准

```powershell
& scripts/run.ps1 --mode benchmark-calibrate --benchmark-file "<匿名基准JSON>" --profile-version "profile-v1" --algorithm-version "engine-v1"
```

- 只允许 `development` 预测改变规则权重，`holdout` 必须被统计为 `ignoredHoldoutPredictions`。
- 每条预测用 `ruleIds` 标记实际参与裁决的规则；精确命中计 1、部分命中计 0.5、未命中计 0。
- 默认每条规则至少 10 个有效开发样本；不足时乘数保持 1。
- 使用收缩估计并把调整限制在 0.85–1.15，避免小样本把规则权重拉偏。
- 校准档案必须记录 `profileVersion`、`sourceAlgorithmVersion`、生成时间和样本计数。
- 与 `sourceAlgorithmVersion` 不一致的开发预测必须计入 `ignoredMismatchedAlgorithmPredictions`，不得混入同一权重档案。
- 留出集只用新版本整体评估，绝不参与再次调权。
