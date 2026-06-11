import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config();

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_KEY || "";
let supabase: any = null;

if (supabaseUrl && supabaseKey && supabaseUrl !== "YOUR_SUPABASE_URL" && supabaseKey !== "YOUR_SUPABASE_KEY") {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      realtime: {
        transport: WebSocket as any,
      },
    });
    console.log("Supabase Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err);
  }
} else {
  console.warn("SUPABASE_URL or SUPABASE_KEY is missing. Running in mock DB fallback mode.");
}

// In-Memory Fallback Databases
const mockProfiles: Record<string, any> = {
  "default-user": {
    name: "健身达人",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAYz9WsO6luaXTwZykWNMdPnbmIoVu5Ob0mO9CzD36_J15gVCWL-RjTY2oEixrLljNA7lhVBmedMRgC00zSpksPSfNpvdWy20Al0NfJlsQpBVkiNC7ImUMcds-BKtsyPrs0nJaKqdf4-b_U9dwHGx2HYKSCTNdXNQuQf_KKtMGv883S7rpqTEEzOyAGC3Wv96_LoinO7KyHMZdX4znkyhNOXAegDY5AGG3dS-8rDYyMIQZBx_ROA1Jn5nNUYhezlyNUtXNWMk2Qm40",
    streak: 4,
    completed_sessions: 8,
    calorie_goal: 2000,
    calorie_burned: 350,
    weight_history: [
      { date: "6/4", weight: 75.2 },
      { date: "6/5", weight: 74.8 },
      { date: "6/6", weight: 74.9 },
      { date: "6/7", weight: 74.5 },
      { date: "6/8", weight: 74.2 },
      { date: "6/9", weight: 74.3 },
      { date: "6/10", weight: 73.8 }
    ],
    completed_courses: []
  }
};

const mockPlans: Record<string, any[]> = {
  "default-user": [
    { day: "周一", plannedWorkout: "精选：核心 AI 优化器", duration: "15 分钟", completed: false, notes: "" },
    { day: "周二", plannedWorkout: "居家肩部强化训练", duration: "25 分钟", completed: true, notes: "" },
    { day: "周三", plannedWorkout: "休息日 - 舒展冥想", duration: "10 分钟", completed: false, notes: "" },
    { day: "周四", plannedWorkout: "精选：高级灵活性训练", duration: "30 分钟", completed: false, notes: "" },
    { day: "周五", plannedWorkout: "增肌实验室 - 力量器械", duration: "45 分钟", completed: false, notes: "" },
    { day: "周六", plannedWorkout: "家庭有氧大冲击", duration: "20 分钟", completed: false, notes: "" },
    { day: "周日", plannedWorkout: "休息日 - 肌肉自愈放松", duration: "15 分钟", completed: false, notes: "" }
  ]
};

const mockChatMessages: Record<string, any[]> = {
  "default-user": [
    {
      id: "init",
      role: "model",
      text: "您好！我是您的智能 AI 金牌健身教练顾问。我可以为您提供动作纠偏、膳食食谱量化、酸痛舒缓与拉伸的建议。请问有什么我可以帮您的吗？",
      timestamp: "刚刚"
    }
  ]
};

// Helper function to save chat message in DB or fallback mock store
async function saveChatMessageToDb(uid: string, msg: { id: string, role: string, text: string, timestamp: string }) {
  if (supabase) {
    const { error } = await supabase
      .from("chat_messages")
      .insert({
        id: msg.id || `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        user_id: uid,
        role: msg.role,
        text: msg.text,
        timestamp: msg.timestamp || "刚刚",
        created_at: new Date().toISOString()
      });
    if (error) console.error("Error saving chat message to Supabase:", error);
  } else {
    if (!mockChatMessages[uid]) {
      mockChatMessages[uid] = [];
    }
    mockChatMessages[uid].push(msg);
  }
}

const app = express();
app.use(express.json());

const PORT = 3000;

// REST Route: Initialize all data (Profile, Plans, Chats) from Supabase or Fallback Mock Store
app.get("/api/init-data", async (req, res) => {
  const userId = (req.query.userId as string) || "default-user";
  try {
    let profile: any = null;
    let plans: any[] = [];
    let chatMessages: any[] = [];

    if (supabase) {
      // 1. Fetch Profile
      const { data: dbProfile, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (profileErr) throw profileErr;

      if (!dbProfile) {
        // Initialize in Supabase if doesn't exist
        const defaultProfile = mockProfiles["default-user"];
        const { error: insertErr } = await supabase
          .from("profiles")
          .insert({ id: userId, ...defaultProfile });
        if (insertErr) console.error("Error creating default profile in DB:", insertErr);
        profile = defaultProfile;
      } else {
        profile = {
          name: dbProfile.name,
          avatar: dbProfile.avatar,
          streak: dbProfile.streak,
          completedSessions: dbProfile.completed_sessions,
          calorieGoal: dbProfile.calorie_goal,
          calorieBurned: dbProfile.calorie_burned,
          weightHistory: dbProfile.weight_history,
          completedCourses: dbProfile.completed_courses || []
        };
      }

      // 2. Fetch Plans
      const { data: dbPlans, error: plansErr } = await supabase
        .from("plans")
        .select("*")
        .eq("user_id", userId);

      if (plansErr) throw plansErr;

      if (!dbPlans || dbPlans.length === 0) {
        // Insert default plans in DB
        const defaultPlans = mockPlans["default-user"];
        const insertPlansPayload = defaultPlans.map(p => ({
          user_id: userId,
          day: p.day,
          planned_workout: p.plannedWorkout,
          duration: p.duration,
          completed: p.completed,
          notes: p.notes || ""
        }));
        const { error: insertPlansErr } = await supabase
          .from("plans")
          .insert(insertPlansPayload);
        if (insertPlansErr) console.error("Error creating default plans in DB:", insertPlansErr);
        plans = defaultPlans;
      } else {
        // Map DB plans to front-end DailyWorkout structure, sorted by day order (Monday to Sunday)
        const dayOrder = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
        const mappedPlans = dbPlans.map(p => ({
          day: p.day,
          plannedWorkout: p.planned_workout,
          duration: p.duration,
          completed: p.completed,
          notes: p.notes
        }));
        plans = mappedPlans.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));
      }

      // 3. Fetch Chat Messages
      const { data: dbChats, error: chatsErr } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      if (chatsErr) throw chatsErr;

      if (!dbChats || dbChats.length === 0) {
        // Insert default chat message in DB
        const defaultChats = mockChatMessages["default-user"];
        const { error: insertChatErr } = await supabase
          .from("chat_messages")
          .insert({
            id: defaultChats[0].id,
            user_id: userId,
            role: defaultChats[0].role,
            text: defaultChats[0].text,
            timestamp: defaultChats[0].timestamp
          });
        if (insertChatErr) console.error("Error creating default chat message in DB:", insertChatErr);
        chatMessages = defaultChats;
      } else {
        chatMessages = dbChats.map(c => ({
          id: c.id,
          role: c.role,
          text: c.text,
          timestamp: c.timestamp
        }));
      }
    } else {
      // Fallback to in-memory mocks
      profile = mockProfiles[userId] || mockProfiles["default-user"];
      plans = mockPlans[userId] || mockPlans["default-user"];
      chatMessages = mockChatMessages[userId] || mockChatMessages["default-user"];
    }

    return res.json({ success: true, profile, plans, chatMessages });
  } catch (error: any) {
    console.error("API /api/init-data Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// REST Route: Sync User Profile to Supabase or Mock Store
app.post("/api/profile", async (req, res) => {
  const { userId, name, avatar, calorieGoal, calorieBurned, streak, completedSessions, weightHistory, completedCourses } = req.body;
  const uid = userId || "default-user";

  try {
    if (supabase) {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: uid,
          name,
          avatar,
          streak,
          completed_sessions: completedSessions,
          calorie_goal: calorieGoal,
          calorie_burned: calorieBurned,
          weight_history: weightHistory,
          completed_courses: completedCourses || [],
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
    } else {
      // In-memory update
      mockProfiles[uid] = {
        name,
        avatar,
        streak,
        completed_sessions: completedSessions,
        calorie_goal: calorieGoal,
        calorie_burned: calorieBurned,
        weight_history: weightHistory,
        completed_courses: completedCourses || []
      };
    }
    return res.json({ success: true });
  } catch (error: any) {
    console.error("API /api/profile Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// REST Route: Sync Plans to Supabase or Mock Store
app.post("/api/plans/sync", async (req, res) => {
  const { userId, plans } = req.body; // plans: Array of DailyWorkout
  const uid = userId || "default-user";

  try {
    if (supabase) {
      const upsertPayload = plans.map((p: any) => ({
        user_id: uid,
        day: p.day,
        planned_workout: p.plannedWorkout,
        duration: p.duration,
        completed: p.completed,
        notes: p.notes || "",
        updated_at: new Date().toISOString()
      }));

      const { error } = await supabase
        .from("plans")
        .upsert(upsertPayload, { onConflict: "user_id,day" });

      if (error) throw error;
    } else {
      mockPlans[uid] = plans;
    }
    return res.json({ success: true });
  } catch (error: any) {
    console.error("API /api/plans/sync Error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Lazy-loaded GoogleGenAI client to avoid startup crashes if key is initially absent
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiInstance;
}

// REST Route: Generate customized 7-day gym plan
app.post("/api/generate-plan", async (req, res) => {
  const { goal, level, location, frequency, userId } = req.body;
  const uid = userId || "default-user";

  try {
    const ai = getGeminiClient();
    const prompt = `您是一位专业的AI金牌健身教练。请根据以下用户信息，量身定制一份科学的 7 天（周一至周日）健身计划：
    - 训练目标：${goal} (例如：减肥塑形、增肌、提升韧性与灵活性、强化心肺等)
    - 训练水平：${level} (例如：小白入门、中级挑战、高阶训练等)
    - 训练场地：${location} (例如：居家自重、健身房、公园、器械等)
    - 单周训练频率：${frequency} 次/周

    请严格将结果以 JSON 数组的格式输出，不要包含 Markdown 的包裹标记（例如 \`\`\`json）。JSON 格式必须严格符合以下结构：
    [
      {
        "day": "周一",
        "plannedWorkout": "动作系列名称或计划描述",
        "duration": "持续时间 (例如: '25 分钟')",
        "completed": false,
        "notes": "此日动作的特别要点与AI教练建议"
      },
      ... 到周日
    ]`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              plannedWorkout: { type: Type.STRING },
              duration: { type: Type.STRING },
              completed: { type: Type.BOOLEAN },
              notes: { type: Type.STRING }
            },
            required: ["day", "plannedWorkout", "duration", "completed", "notes"]
          }
        }
      }
    });

    const reply = response.text || "[]";
    const parsedData = JSON.parse(reply.trim());

    // Sync generated plan to DB
    if (supabase) {
      const upsertPayload = parsedData.map((p: any) => ({
        user_id: uid,
        day: p.day,
        planned_workout: p.plannedWorkout,
        duration: p.duration,
        completed: p.completed,
        notes: p.notes || "",
        updated_at: new Date().toISOString()
      }));
      const { error } = await supabase
        .from("plans")
        .upsert(upsertPayload, { onConflict: "user_id,day" });
      if (error) console.error("Error saving generated plan to Supabase:", error);
    } else {
      mockPlans[uid] = parsedData;
    }

    return res.json({ success: true, plan: parsedData });
  } catch (error: any) {
    console.error("AI Plan Generator Error:", error);

    // Fallback Mock System if API Key is not set yet or has quota issues
    const fallbackPlans = [
      { day: "周一", plannedWorkout: `AI计划: ${goal} 核心爆发`, duration: "30 分钟", completed: false, notes: "专注于深层腹横肌激活，保持躯干稳定。" },
      { day: "周二", plannedWorkout: `AI计划: ${goal} 主题拉伸`, duration: "25 分钟", completed: false, notes: "针对训练部位进行离心肌肉舒展，促进血液循环。" },
      { day: "周三", plannedWorkout: "休息复原日 (冥想舒缓)", duration: "15 分钟", completed: false, notes: "深度呼吸调控，舒缓中枢神经系统疲劳。" },
      { day: "周四", plannedWorkout: `AI计划: ${goal} 全身循环`, duration: "35 分钟", completed: false, notes: "多关节复合自重动作相结合，提高热量消耗速度。" },
      { day: "周五", plannedWorkout: `AI计划: ${goal} 专注单侧强化`, duration: "30 分钟", completed: false, notes: "单侧不平衡受力试炼，纠正左右对称度悬殊。" },
      { day: "周六", plannedWorkout: `AI计划: ${goal} 极速燃脂HIIT`, duration: "20 分钟", completed: false, notes: "保持高心率冲刺状态，极限释放多余脂肪。" },
      { day: "周日", plannedWorkout: "户外活动 / 舒缓拉伸", duration: "15 分钟", completed: false, notes: "到户外慢跑或自然散步，充分享受清晨阳光。" }
    ];

    // Sync fallback plans to DB
    if (supabase) {
      const upsertPayload = fallbackPlans.map((p: any) => ({
        user_id: uid,
        day: p.day,
        planned_workout: p.plannedWorkout,
        duration: p.duration,
        completed: p.completed,
        notes: p.notes || "",
        updated_at: new Date().toISOString()
      }));
      await supabase
        .from("plans")
        .upsert(upsertPayload, { onConflict: "user_id,day" })
        .catch((e: any) => console.error("Error saving fallback plans to Supabase:", e));
    } else {
      mockPlans[uid] = fallbackPlans;
    }

    if (error.message === "GEMINI_API_KEY_MISSING") {
      return res.json({
        success: false,
        message: "KeyMissing",
        plan: fallbackPlans
      });
    }

    return res.json({
      success: false,
      message: error.message || "Failed to call Gemini",
      plan: fallbackPlans
    });
  }
});

// REST Route: Coach Chat assistance
app.post("/api/coach-chat", async (req, res) => {
  const { messages, userId } = req.body; // array of ChatMessage { role: 'user'|'model', text: string }
  const uid = userId || "default-user";

  // Extract user's last message to save it
  const userMsg = messages[messages.length - 1];
  if (userMsg) {
    await saveChatMessageToDb(uid, {
      id: userMsg.id || `user-${Date.now()}`,
      role: "user",
      text: userMsg.text,
      timestamp: userMsg.timestamp || "刚刚"
    });
  }

  try {
    const ai = getGeminiClient();

    // Map system instruction context and standard chat payload
    const systemPrompt = "您是这款精美健康运动App的首席智能AI健身与营养学私人教练。擅长利用简洁生动、科学专业的语言提供动作示范指导、能量餐谱、燃脂和增肌建议。回答应保持正面鼓励、积极有动力，语言为简体中文。";
    
    const formattedHistory = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // Generate response
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedHistory,
      config: {
        systemInstruction: systemPrompt
      }
    });

    const reply = response.text || "抱歉，我的思考被某种意外截断了。我们可以换一个动作问题讨论吗？";

    // Save AI reply to DB
    const botMsg = {
      id: `bot-${Date.now()}`,
      role: "model",
      text: reply,
      timestamp: "刚刚"
    };
    await saveChatMessageToDb(uid, botMsg);

    return res.json({ success: true, reply });
  } catch (error: any) {
    console.error("AI Coach Chat Error:", error);

    // Dynamic intelligent rule responses if Offline/Key missing
    let fallbackReply = "我是您的AI健身顾问！由于目前未检测到有效的 API 密钥，我正在离线沙盒模式中为您提供基础指导：训练建议保持每周至少3次有氧，多吃优质蛋白如鸡胸肉 and 鱼，保持规律睡眠。要恢复完全敏捷的AI答疑，请在您的 Secrets 中填好 `GEMINI_API_KEY` 环境变量！";
    
    const lastMessageText = messages[messages.length - 1]?.text || "";
    if (lastMessageText.includes("肩膀") || lastMessageText.includes("肩袖")) {
      fallbackReply = "【离线姿势库】肩部训练最忌盲目上重量！居家推荐利用小矿泉水瓶做水平侧平举（中束），或弹力带推举。训练结束务必用手越过躯干抱肘拉伸，舒缓斜方肌多余压力。";
    } else if (lastMessageText.includes("核心") || lastMessageText.includes("腹肌") || lastMessageText.includes("肚子")) {
      fallbackReply = "【离线姿势库】腹肌雕刻是“吃”出来的！光疯狂做仰卧起坐很难消除皮下脂肪。必须结合高强度核心卷腹、动态平板支撑（激活腹横肌），并严格把控卡路里窗口期，多喝水排盐。";
    } else if (lastMessageText.includes("拉伸") || lastMessageText.includes("瑜伽") || lastMessageText.includes("酸痛")) {
      fallbackReply = "【离线放松库】运动后的酸痛是乳酸堆积与微肌纤维撕裂。切记进行静态拉伸（每次拉扯部分保持15-30秒），不要用力回弹。另外，温水浴及科学的睡眠是肌肉肥大和自愈的生化工厂。";
    } else if (lastMessageText.includes("饮食") || lastMessageText.includes("吃什么") || lastMessageText.includes("营养")) {
      fallbackReply = "【离线营养库】增肌首推蛋白配比（体重公斤数 × 1.5 - 2克），如鸡蛋、牛肉、豆制品。减脂则必须创造负热量缺口，晚餐可用红薯、燕麦等低GI粗粮代替精制主食，控制盐油。";
    }

    // Save fallback AI reply to DB
    const botMsg = {
      id: `bot-${Date.now()}`,
      role: "model",
      text: fallbackReply,
      timestamp: "刚刚"
    };
    await saveChatMessageToDb(uid, botMsg);

    return res.json({
      success: false,
      message: error.message || "Offline Model activated",
      reply: fallbackReply
    });
  }
});

// Configure Vite or Static files fallback
async function bootServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Vite loading development mode middlewares...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static bundle from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Fitness full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

bootServer();
