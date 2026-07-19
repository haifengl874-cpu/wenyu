# 八字排盘核心

`calculateBazi(input)` 是与页面无关的排盘入口，可供网页、桌面软件或 API 共用。

## 当前输入

- 公历出生年月日时分秒
- 性别
- 出生地名称、经度、时区
- 时间标准：钟表时间或真太阳时
- 子时换日：午夜换日或晚子时换日
- 换年：立春或农历正月初一
- 起运折算流派与大运数量

## 当前输出

- 年、月、日、时四柱
- 天干地支五行、十神、藏干、纳音
- 30 项常用子平神煞及查法来源（年干、日干、年支、月支、日支、日柱、命局）
- 盲派巡宫十二神（太岁青龙系），按流年分别标记押运、串宫、守户、巡门
- 起运方向、起运时间
- 大运及每步大运内的十个流年
- 真太阳时修正明细与边界提示

## API 示例

向 `/api/bazi` 发送 POST：

```json
{
  "birth": { "year": 1999, "month": 6, "day": 7, "hour": 9, "minute": 11 },
  "gender": "male",
  "location": { "name": "北京", "longitude": 116.4074, "timezoneOffsetHours": 8 },
  "settings": {
    "timeStandard": "clock",
    "ziHourRule": "midnight",
    "yearBoundary": "liChun",
    "yunSect": 2,
    "daYunCount": 8
  }
}
```

## 验证原则

算法底层使用 `lunar-javascript` 的节气和干支计算，自有规则层负责统一数据结构、真太阳时、十神、藏干和可配置边界。上线前仍应补充经过人工核定的节气交界、子时交界、跨日与跨年金标准样本。
