import { Course, Article, DailyWorkout } from "./types";

export const INITIAL_COURSES: Course[] = [
  {
    id: "shoulder-home",
    title: "居家肩部强化训练",
    category: "家庭训练",
    tags: "无器械动作 • 肩袖强化",
    duration: "25 分钟",
    durationMinutes: 25,
    level: "中级",
    rating: 4.9,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAtT0xyfXfM0HpLXoCj2g2ZO1qA6GX0LDUwenSOdvJdNBcP9GEm9XZlxp856Yxh7FYWt9KWcUYWj6kN6pJJak4T005QOMjiartO071vO9kCEyW4tf1dDa2LQ_94z10o4bmcz_dbtsrWQXhIUMWdTTkuoaNXKiorn4MbVjnjxvcFqm_XgjuOCwLhOLvubNnwu4wRurGLgTdCSdwnk6d0BpgIdBB6YIEy_IZLf37F41ySOUkixnWnB8JT575ZyLX348WoIsLskH0PEaE",
    description: "本课程专为想要在居家环境下有效增强肩部肌肉力量、巩固肩关节稳定性的朋友们定制。不需要复杂的健身器械，通过精巧的自体重与拉伸动作，全面激活和刺激前束、中束与后束。",
    steps: [
      { name: "热身：肩部环绕激活", duration: 120, description: "双臂自然下垂，均匀顺时针旋转双肩 60 秒，随后逆时针旋转 60 秒，保持顺畅呼吸。" },
      { name: "静力托举与推展", duration: 180, description: "双臂水平向外展开，双手掌心向上，微微向上做高频小幅度点动力推展练习，紧绷肩部中束肌肉。" },
      { name: "手支撑俯卧向后画圆", duration: 240, description: "俯趴在瑜伽垫上，胸口下颌微抬离地，双臂向头部上方伸直并缓慢在两侧画大半圆至臀部，激活后束与背部。" },
      { name: "直臂靠墙滑行", duration: 180, description: "背部紧靠墙壁，双臂呈W字紧贴墙面，缓慢向上推直呈I字，随后缓慢收回，增强肩袖稳定性。" },
      { name: "波比跳全身调动", duration: 120, description: "全身性复合动作，快速提升心率，将力量训练余热转化为心肺泵感。" },
      { name: "肩颈舒缓拉伸", duration: 180, description: "身体放松，左手臂横向拉伸30秒，右臂拉伸30秒。随后单侧头部侧倾，拉伸斜方肌与颈侧。" }
    ]
  },
  {
    id: "core-ai-optimizer",
    title: "核心 AI 优化器",
    category: "热门推荐",
    tags: "动态难度调整 • HIIT",
    duration: "15 分钟",
    durationMinutes: 15,
    level: "力量",
    rating: 4.9,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD08jVmx6UXEIGCXX7iWQH97r6vnGNp8q5D67zUHm3zTu_cLKoPMnNJKq19ZjGswHlNp6FVQZar8M_bQNMeijbSxHIGgKwOiKewv63pVPSNPZ1N3pS7pOUJWcaNgEZ0kV1dvyrBU6Sipla2xRR8XGeCSh040P4n8wHbD4QccmF2Ab99Bo2JVLmmfKBW54lPR_sVeuwU5PwTORAsVL7ff67P6dl4T9NaGzk1bEj1M-B1nEzkYolLdeOLbZZkidbu0ltLpTN3jn75w-8",
    description: "利用AI智能反馈调整运动节奏，高强度间歇训练（HIIT）能激活深层核心肌群，在极短时间内爆发极高热量燃脂潜力，让你的核心肌肉随时保持雕刻状态。",
    steps: [
      { name: "热身：登山跑激活", duration: 90, description: "俯撑在垫子上，双手与肩同宽，双腿快速交替在胸前攀爬，快速提升核心体温与警觉性。" },
      { name: "俄罗斯旋转雕刻", duration: 180, description: "坐在垫子上，上半身微微后仰，双脚抬离地面，双手合十交替旋转点垫两侧，深层锻炼腹内侧斜肌。" },
      { name: "平板支撑动态提膝", duration: 240, description: "双肘支撑，全身呈直线。交替向外侧提膝触碰同侧手肘，考验核心对抗旋转力。" },
      { name: "仰卧起坐两头起", duration: 180, description: "仰卧在垫子上，双手双脚同时离地在空中折叠，手指尽量触碰脚趾，高效折叠腹直肌。" },
      { name: "臀桥保持与震颤", duration: 180, description: "双脚踩地平躺，臀部发力抬起至膝髋肩在一条直线，并在高位进行极小幅度的挺腰震颤强化后链。" }
    ]
  },
  {
    id: "advanced-flexibility",
    title: "高级灵活性训练",
    category: "轴向放松",
    tags: "关节追踪 • 灵活性",
    duration: "30 分钟",
    durationMinutes: 30,
    level: "瑜伽",
    rating: 4.8,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBauOkem1_k5VkWhu7WH1kVpGIJOoTSAS3-IUGidz39g8Aj04VeIPV086i2htFwfvgkBj2oQw7I5SATMnsd12Bp7rBk-SH5iDSGOYk4D8V3o2yEROOF66dnuii3yEu4yduHcn_UIKTCmNapoH51xaL6L3T0jJxCltqluN9ZzKlY05Hw3_l2Yf5uDo5ijtdWaX8IDMZO1KJhVtFzWly_Xv0T72Q3u1HiLD4rG1RJ2K36rXhuMc2AqoMcyAFt0-iEC7Wpqxh4ywS_xfQ",
    description: "一堂专注于关节活动度扩展与深层筋膜舒张的高级灵活性流瑜伽。旨在消除肌肉粘连，增强髋关节、踝关节及脊椎的活动范围，改善姿态不良。",
    steps: [
      { name: "猫牛式脊椎流转", duration: 180, description: "跪在瑜伽垫上，吸气抬头塌腰、呼气弓步低头，温柔唤醒紧绷的脊椎骨骼与深层神经系统。" },
      { name: "下犬式至低位下撑", duration: 240, description: "双手推地、脚跟尽量向下踩踩实，感受腘绳肌及腿部后侧的强力舒展，再顺滑滑入单侧弓步拉伸。" },
      { name: "鸽子式深层开髋", duration: 300, description: "单腿折叠横卧在大腿前方，另一条腿直直向后延伸。上身随呼吸向前平铺在地面上，重拾骨盆平衡。" },
      { name: "深度脊椎扭转", duration: 180, description: "平躺在垫上，双膝弯曲倒向身体左侧，双臂大展，头看右侧，保持3分钟的静息冥想扭转。" },
      { name: "婴儿式静力舒展", duration: 180, description: "膝盖微大张，臀部坐于后足踵上，双臂朝前方宽广延伸，额头贴垫深慢呼吸，全身重获空明平静。" }
    ]
  },
  {
    id: "muscle-lab",
    title: "增肌实验室",
    category: "健身房技巧",
    tags: "容量追踪计划 • 力量",
    duration: "45 分钟",
    durationMinutes: 45,
    level: "器械",
    rating: 4.7,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCXCk1HtdDLDrZaOeOSJZwZk4DbEKkXcmXtjIpvlQTwzCY7XjCQ-Nr2upZeq6Pqh-WxGHvGmpPEwgfo4H1VOr3-Zd9gQt3SkDMLwkR2C1hCmnYX0vcN-m-33gdJfGVuw0lO-ujLmGIXUyL_MiIuuzsSldPSs2dGvQe6Nl0UNivS2qsX5rHHyj6xSqe_PVT2H2RMkc9lDfdAoy4FfKqQCLPz21jWh83ilrHkDRLk5wp23wPTCouQOvmIkEnITBXuI9LHIe4CAdRrgxY",
    description: "适合渴望力量攀登、肌肉肥大的健身房铁粉。精选多关节复合动作与高效孤立技巧相结合，精确管理组间间歇与每组负荷，打造精钢一般饱满的肌肉维度。",
    steps: [
      { name: "深蹲组：爆发力积淀", duration: 360, description: "杠铃平稳负于颈后斜方肌上，吸气起步。控制下蹲角度深至大腿水平面以下，再由腿臀协同蹬地爆发顶起。" },
      { name: "杠铃仰卧推胸", duration: 360, description: "平躺在平凳上，双脚抓牢地面。双手握杠铃间距略宽于肩，稳定匀速下放至贴胸，配合呼气稳步推展起。" },
      { name: "哑铃单臂划船", duration: 300, description: "背部保持平直、屈髋支撑。单手抓起哑铃发力拉至肋骨外侧，感受宽阔背外侧肌和斜方肌中下部挤压。" },
      { name: "哑铃交替弯举", duration: 240, description: "身体微挺直，双臂自然下垂。交替转腕向上将哑铃向肩部弯折发力，顶峰收缩双头肌1秒。" },
      { name: "硬拉：后链爆发试炼", duration: 300, description: "直立于哑铃或杠铃前，以标准臀部转轴下弯，蓄力蹬拉地面将重心沿着大腿提至锁死锁紧。" }
    ]
  }
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: "stride-efficiency",
    title: "优化步幅效率",
    readTime: "3 分钟阅读",
    likes: "1.2k",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDi5PSlcbFKNtx3eEhFj4ZXUEMbafT-s9lshKNel-JY2fOORtASAUQaAFMNuD6Bdr8XciIlYt_Sz-2WqYgHmzpyKJ2l39X6bbH47iUcMXdoxEYO1R_AqsQcEGQEjNgPAPXVlH_mV6k1RPge-BJwG6XR0LH5M9E2j3tBlhdYxEi09JHqEi3d128hRZ3sGiCDc9Zs2xUkVg4KGp-kEndq1W1jZNOYTz-nqs9ofepQ-Rty_yBeZ56g4EhF1rtQiVkooVlEYsKMjTVsPhs",
    content: `跑步不仅仅是把一条腿放到另一条腿前面，更是一门关于杠杆与效率的力量哲学。
一个完美的跑者，必然在步频与步幅之间找到了数学般的终极平衡。

### 1. 步幅过大的隐藏伤害
跑者最常见的错误之一是“过度跨步(Overstriding)”。当你的脚落在身体重心（COG）前方过远时，
地面的反作用力实际上会变成一股**制动闸力**，不仅会显著拖慢跑步速率，还会直接把巨大的冲击波转送到膝关节和髋关节。

### 2. 什么是黄金配速频率？
资深马拉松教练通常推荐将步频调整在 **170-180步/分钟** (SPM)。
高步频自然缩短单次腾空，迫使落地点贴近重力中心，顺应身体本身韧带的弹簧势能。

### 3. 如何优化？
*   **稍微前倾**：确保前倾来自于双侧踝关节，而非腰部。
*   **轻盈落地**：尝试在中足或前脚掌平稳过渡落地，避免脚跟生硬着地。
*   **使用摆臂导航**：大幅缩短手臂前后挥动幅度，加快两手往返划动节奏，两腿步频自然就会加快。`
  },
  {
    id: "nutritional-timing",
    title: "恢复的营养时机",
    readTime: "5 分钟阅读",
    likes: "856",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCFqMXlYLOfTiCQfk8ut_KIT351L9WgiEXy6CbsRaRQe3Askc9x6msbZb3LSh1zVefczRIWS7picvtyF3Yz2oT1TnKAuY2O5riSqlkagwQ4GY7_tivh1iSu6OagoAe5lKA-S4k8eg8sBOoQGSxhrECddVnBvow3N34DenwmfiNm2JovdCnwxfiPR7fSeriLSxXpLM5ukqaZDPNMF0JiugyOuSa2TpwwH8RYJCXoDzM_YvExYQUe49F5Ia0OXtYzX3ZJg8X67ANEqTI",
    content: `在健身界，流传着一句话：“你的好身材，70%来自于厨房的辛勤修复。”
训练只是撕裂肌纤维和消耗能源的过程，而生长和变强的魔法却发生在你放下哑铃、走向餐桌的时刻。

### 1. 所谓的“合成代谢窗口期(Anabolic Window)”
过去健身圈盛传运动后必须在30分钟内摄入蛋白质，否则前半小时的汗水就白费了。
现代分子运动营养学已经纠正了这一偏见——这个合成代谢窗口实际上可以拉长到**训练后 2 至 3 小时**。
但这并不意味着你要故意推迟进餐，尽快补充能让糖原合成速率成倍增长。

### 2. 碳水与蛋百质的最佳配比
重体力或高强度力量训练后，身体糖原储备几近枯竭。
最佳的选择是遵循 **3:1 或者是 4:1 的碳水：蛋白质比例**：
-   **高升糖碳水化合物**：能让胰岛素水平迅速上升，加快养分输入，减少皮质醇（肌肉分解酶）的肆虐。
-   **优质蛋白质**：补充氨基酸池，开启核心通路信号，加速受损伤蛋白质小亚基的重组重建。

### 3. 经典恢复配方清单
*   香蕉一根 + 清水过滤乳清蛋白粉1勺。
*   香气扑鼻的燕麦粥配切片熟番茄与全熟煮鸡蛋。
*   全麦吐司面包 + 鸡胸肉/金枪鱼罐头。

保障睡眠、水分充足且在适当的时机进行营养摄入，不仅能避免第二天的DOMS（酸痛），还会让下一次训练的力量指数倍增。`
  }
];

export const INITIAL_PLAN: DailyWorkout[] = [
  { day: "周一", plannedWorkout: "精选：核心 AI 优化器", duration: "15 分钟", completed: false },
  { day: "周二", plannedWorkout: "居家肩部强化训练", duration: "25 分钟", completed: true },
  { day: "周三", plannedWorkout: "休息日 - 舒展冥想", duration: "10 分钟", completed: false },
  { day: "周四", plannedWorkout: "精选：高级灵活性训练", duration: "30 分钟", completed: false },
  { day: "周五", plannedWorkout: "增肌实验室 - 力量器械", duration: "45 分钟", completed: false },
  { day: "周六", plannedWorkout: "家庭有氧大冲击", duration: "20 分钟", completed: false },
  { day: "周日", plannedWorkout: "休息日 - 肌肉自愈放松", duration: "15 分钟", completed: false }
];
