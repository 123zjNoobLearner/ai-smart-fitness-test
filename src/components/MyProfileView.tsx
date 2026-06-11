import React, { useState, useEffect, useRef } from "react";
import { User, Keyboard, Sparkles, Send, Dumbbell, Flame, Target, MessageSquare, Award, ArrowRight, Save, Trash2, Heart } from "lucide-react";
import { UserProfile, ChatMessage } from "../types";

interface MyProfileViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  chatMessages: ChatMessage[];
  setChatMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  isChatTyping: boolean;
  setIsChatTyping: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function MyProfileView({
  userProfile,
  onUpdateProfile,
  chatMessages,
  setChatMessages,
  isChatTyping,
  setIsChatTyping
}: MyProfileViewProps) {
  // Name & calorie goal edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editCalorieGoal, setEditCalorieGoal] = useState(String(userProfile.calorieGoal));

  // Weight logger state
  const [newWeight, setNewWeight] = useState("");
  const [weightLogs, setWeightLogs] = useState(userProfile.weightHistory);

  // Sync weight logs from userProfile when updated
  useEffect(() => {
    setWeightLogs(userProfile.weightHistory);
  }, [userProfile.weightHistory]);

  // Chat message state
  const [typedMessage, setTypedMessage] = useState("");
  const chatScrollEndRef = useRef<HTMLDivElement | null>(null);

  // Sync scroll on chat updates
  useEffect(() => {
    chatScrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatTyping]);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const g = Number(editCalorieGoal) || 2000;
    onUpdateProfile({
      name: editName,
      calorieGoal: g
    });
    setIsEditing(false);
  };

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newWeight);
    if (!val || isNaN(val)) return;

    const today = new Date();
    const dateStr = `${today.getMonth() + 1}/${today.getDate()}`;
    const updatedHistory = [...weightLogs, { date: dateStr, weight: val }].slice(-7); // Keep last 7 entries for grid symmetry

    setWeightLogs(updatedHistory);
    onUpdateProfile({ weightHistory: updatedHistory });
    setNewWeight("");
  };

  const handleClearWeightLogs = () => {
    if (window.confirm("确定要清空体重记录，恢复出厂默认值吗？")) {
      const defaultHistory = [
        { date: "6/4", weight: 75.2 },
        { date: "6/5", weight: 74.8 },
        { date: "6/6", weight: 74.9 },
        { date: "6/7", weight: 74.5 },
        { date: "6/8", weight: 74.2 },
        { date: "6/9", weight: 74.3 },
        { date: "6/10", weight: 73.8 }
      ];
      setWeightLogs(defaultHistory);
      onUpdateProfile({ weightHistory: defaultHistory });
    }
  };

  // call full-stack API to chat with AI coach
  const sendMessageToAICoach = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: userText,
      timestamp: "现在"
    };

    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);
    setIsChatTyping(true);

    try {
      const response = await fetch("/api/coach-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, userId: "default-user" }),
      });

      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "model",
          text: data.reply || "我刚才有些开小差，您可以重新提问该动作吗？",
          timestamp: "刚刚"
        }
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: "model",
          text: `⚠️ 连接私教助理超时。建议: 在【我的】板里填好 GEMINI_API_KEY。`,
          timestamp: "刚刚"
        }
      ]);
    } finally {
      setIsChatTyping(false);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;
    const msg = typedMessage;
    setTypedMessage("");
    sendMessageToAICoach(msg);
  };

  // Dynamic quick prompt templates
  const quickPrompts = [
    { label: "🧘 肩膀酸痛拉伸", prompt: "我肩膀肌肉酸痛，推荐一些居家拉伸舒缓动作" },
    { label: "🔥 核心腹肌技巧", prompt: "如何配合腹肌卷腹来高效减掉小肚子？" },
    { label: "🍗 运动后恢复饮食", prompt: "刚做完力量运动，推荐一份高性价比的增肌恢复配方餐" },
    { label: "💪 增肌如何防受伤", prompt: "在健身房做杠铃拉举深蹲时，怎么保护膝关节和后背？" }
  ];

  // SVG Weight trend graph coordinate math logic (last 7 logs)
  const chartHeight = 100;
  const chartWidth = 320;
  const weights = weightLogs.map((h) => h.weight);
  const minWeight = Math.min(...weights, 70) - 2;
  const maxWeight = Math.max(...weights, 80) + 2;
  const deltaWeight = maxWeight - minWeight || 1;

  const svgPoints = weightLogs
    .map((log, idx) => {
      const x = (idx / (weightLogs.length - 1 || 1)) * (chartWidth - 40) + 20;
      const y = chartHeight - ((log.weight - minWeight) / deltaWeight) * (chartHeight - 30) - 15;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-6 pb-20 animate-fade-in-up">
      {/* Profile Card Header */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FF6B3D] flex-shrink-0">
            <img
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYz9WsO6luaXTwZykWNMdPnbmIoVu5Ob0mO9CzD36_J15gVCWL-RjTY2oEixrLljNA7lhVBmedMRgC00zSpksPSfNpvdWy20Al0NfJlsQpBVkiNC7ImUMcds-BKtsyPrs0nJaKqdf4-b_U9dwHGx2HYKSCTNdXNQuQf_KKtMGv883S7rpqTEEzOyAGC3Wv96_LoinO7KyHMZdX4znkyhNOXAegDY5AGG3dS-8rDYyMIQZBx_ROA1Jn5nNUYhezlyNUtXNWMk2Qm40"
            />
          </div>

          <div className="flex-grow min-w-0">
            {isEditing ? (
              /* Inline edit form */
              <form onSubmit={handleUpdateProfile} className="space-y-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs font-bold rounded-xl px-2.5 py-1 w-full focus:outline-none focus:border-[#FF6B3D]"
                  placeholder="修改昵称"
                  required
                />
                <input
                  type="number"
                  value={editCalorieGoal}
                  onChange={(e) => setEditCalorieGoal(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-xs font-bold rounded-xl px-2.5 py-1 w-full focus:outline-none focus:border-[#FF6B3D]"
                  placeholder="修改每日目标卡路里 (kcal)"
                  required
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-[#FF6B3D] hover:bg-[#ff5c26] text-white grow py-1 rounded-lg text-[10px] font-black"
                  >
                    保存资料
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="bg-slate-200 text-slate-600 px-3 py-1 rounded-lg text-[10px] font-bold"
                  >
                    取消
                  </button>
                </div>
              </form>
            ) : (
              /* Standard render name and profile */
              <div>
                <h3 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                  {userProfile.name}
                  <button
                    id="edit-profile-btn"
                    onClick={() => {
                      setEditName(userProfile.name);
                      setEditCalorieGoal(String(userProfile.calorieGoal));
                      setIsEditing(true);
                    }}
                    className="text-[10px] text-[#FF6B3D] hover:underline font-extrabold ml-1"
                  >
                    [编辑修改]
                  </button>
                </h3>
                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold mt-1.5">
                  <span className="flex items-center gap-0.5">
                    <Target className="w-3.5 h-3.5 text-[#FF6B3D]" />卡路里目标: {userProfile.calorieGoal} kcal
                  </span>
                  <span>•</span>
                  <span>今日已打卡数: {userProfile.completedSessions}次</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Goal tracker gauge bar */}
        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
          <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase">
            <span>今日消耗卡路里</span>
            <span className="text-[#FF6B3D]">{userProfile.calorieBurned} / {userProfile.calorieGoal} kcal</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#FF6B3D] to-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (userProfile.calorieBurned / userProfile.calorieGoal) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* SVG Interactive weight line progress segment */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-xs font-black text-slate-800 leading-none">近期体重变化记录</h4>
            <span className="text-[9px] text-slate-400 font-bold block mt-1">
              当前: {weightLogs[weightLogs.length - 1]?.weight || 70} kg
            </span>
          </div>
          <button
            id="clear-weight-logs-btn"
            onClick={handleClearWeightLogs}
            className="text-[9px] text-slate-400 hover:text-red-500 underline font-semibold"
          >
            重置
          </button>
        </div>

        {/* Custom graphic SVG */}
        <div className="mx-auto flex justify-center py-1">
          <svg className="w-full h-auto max-w-sm" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
            {/* Background grids */}
            <line x1="20" y1="15" x2="300" y2="15" stroke="#f1f5f9" strokeWidth="1" />
            <line x1="20" y1="50" x2="300" y2="50" stroke="#f1f5f9" strokeWidth="1" />
            <line x1="20" y1="85" x2="300" y2="85" stroke="#f1f5f9" strokeWidth="1" />

            {/* Connecting lines */}
            {svgPoints && (
              <polyline
                fill="none"
                stroke="#FF6B3D"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={svgPoints}
              />
            )}

            {/* Point circles & values coordinates mapping */}
            {weightLogs.map((log, idx) => {
              const x = (idx / (weightLogs.length - 1 || 1)) * (chartWidth - 40) + 20;
              const y = chartHeight - ((log.weight - minWeight) / deltaWeight) * (chartHeight - 30) - 15;
              return (
                <g key={idx} className="group cursor-help">
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#FF6B3D"
                    stroke="#FFF"
                    strokeWidth="1.5"
                    className="hover:r-6 transition-all"
                  />
                  <text
                    x={x}
                    y={y - 8}
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="8"
                    fontWeight="bold"
                    className="opacity-90 font-mono"
                  >
                    {log.weight}
                  </text>
                  <text x={x} y="96" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">
                    {log.date}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Input Add logs */}
        <form onSubmit={handleAddWeight} className="flex gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <input
            id="weight-log-input"
            type="number"
            step="0.1"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            className="bg-white border border-slate-200/80 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6B3D] flex-grow min-w-0"
            placeholder="输入今日体重, 例: 74.5"
            required
          />
          <button
            id="submit-weight-log-btn"
            type="submit"
            className="bg-[#FF6B3D] hover:bg-[#ff5c26] text-white px-4 py-1.5 rounded-xl text-xs font-black transition-all active:scale-95"
          >
            记一笔
          </button>
        </form>
      </div>

      {/* AI Personal Coach Chat Section */}
      <div id="ai-trainer-assistant-section" className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-white space-y-4">
        <div className="flex items-center gap-2 pb-2.5 border-b border-white/5">
          <div className="w-8 h-8 rounded-xl bg-[#FF6B3D]/20 text-[#FF6B3D] flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 fill-current animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black tracking-wide leading-none">AI 智能金牌教练 24h 答疑</h4>
            <span className="text-[9px] text-slate-400 font-bold block mt-1">
              关于动作要领、增肌瓶颈与恢复食谱，一问即答
            </span>
          </div>
        </div>

        {/* Scrollable message container */}
        <div className="space-y-3 max-h-60 overflow-y-auto p-1 hide-scrollbar">
          {chatMessages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-[11px] leading-relaxed font-semibold shadow-sm ${
                  m.role === "user"
                    ? "bg-[#FF6B3D] text-white rounded-tr-none"
                    : "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none whitespace-pre-wrap"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isChatTyping && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl p-3 bg-white/5 text-slate-400 text-[10px] font-bold rounded-tl-none animate-pulse">
                AI 教练正在构思专业示范指引...
              </div>
            </div>
          )}
          <div ref={chatScrollEndRef} />
        </div>

        {/* Quick tap dynamic prompt chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {quickPrompts.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessageToAICoach(chip.prompt)}
              className="bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] text-slate-300 font-bold px-2.5 py-1.5 rounded-xl transition-all active:scale-95"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Message dispatch footer form */}
        <form onSubmit={handleSendChat} className="flex gap-2">
          <input
            id="chat-assistant-input"
            type="text"
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
            className="bg-white/5 border border-white/10 focus:bg-white/10 focus:border-[#FF6B3D] rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none flex-grow min-w-0 placeholder:text-slate-500"
            placeholder="提问AI金牌教练, 如: 有氧运动前吃什么？"
          />
          <button
            id="send-chat-assistant-btn"
            type="submit"
            className="bg-[#FF6B3D] hover:bg-[#ff5c26] text-white p-2 rounded-xl transition-all active:scale-95 flex items-center justify-center flex-shrink-0"
          >
            <Send className="w-4 h-4 fill-current" />
          </button>
        </form>
      </div>
    </div>
  );
}
