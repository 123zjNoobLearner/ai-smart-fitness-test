import React, { useState } from "react";
import { Calendar, ChevronRight, CheckCircle2, Circle, Sparkles, RefreshCw, Dumbbell, Zap, MapPin, Award, BookOpen, Clock } from "lucide-react";
import { DailyWorkout, Course } from "../types";
import { INITIAL_COURSES } from "../data";

interface PlanViewProps {
  planList: DailyWorkout[];
  onToggleComplete: (day: string) => void;
  onUpdatePlan: (newPlan: DailyWorkout[]) => void;
  onStartCourse: (course: Course) => void;
}

export default function PlanView({ planList, onToggleComplete, onUpdatePlan, onStartCourse }: PlanViewProps) {
  // AI form states
  const [goal, setGoal] = useState("减肥塑形");
  const [level, setLevel] = useState("中级挑战");
  const [location, setLocation] = useState("居家自用无器械");
  const [frequency, setFrequency] = useState("4");

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Helper step simulation for loading
  const runLoadingSteps = () => {
    setIsLoading(true);
    setLoadingStep(0);
    setErrorMessage(null);

    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev >= 2) {
          clearInterval(stepInterval);
          return 2;
        }
        return prev + 1;
      });
    }, 1500);

    return stepInterval;
  };

  // call full-stack Express API to generate customized plan via Gemini
  const handleGenerateAIPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const intervalRef = runLoadingSteps();

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, level, location, frequency }),
      });

      const data = await response.json();
      clearInterval(intervalRef);

      if (data.plan && data.plan.length > 0) {
        onUpdatePlan(data.plan);
        if (data.message === "KeyMissing") {
          setErrorMessage("💡 已启用离线金牌教练数据库方案！若要解锁 100% 动态定制，请在 Secrets 中添加 GEMINI_API_KEY。");
        } else {
          setErrorMessage("🎉 完美！您的 AI 专属训练日程已量身编制完成，请看课表！");
        }
      }
    } catch (err) {
      console.error(err);
      clearInterval(intervalRef);
      setErrorMessage("⚠️ 连接AI规划服务器遇到阻碍，请稍后重试或确认服务运行。");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper matching text workout names to pre-seeded list courses or arbitrary steps
  const handleStartTodayWorkout = (workoutName: string) => {
    // try to find standard course match (by keyword)
    const normalized = workoutName.toLowerCase();
    let courseMatch = INITIAL_COURSES.find((c) => normalized.includes(c.title.toLowerCase()) || c.title.toLowerCase().includes(normalized));

    if (!courseMatch) {
      if (normalized.includes("肩部")) {
        courseMatch = INITIAL_COURSES.find((c) => c.id === "shoulder-home");
      } else if (normalized.includes("灵活") || normalized.includes("瑜伽") || normalized.includes("拉伸")) {
        courseMatch = INITIAL_COURSES.find((c) => c.id === "advanced-flexibility");
      } else if (normalized.includes("增肌") || normalized.includes("力量") || normalized.includes("器械")) {
        courseMatch = INITIAL_COURSES.find((c) => c.id === "muscle-lab");
      } else {
        // default to "核心 AI 优化器"
        courseMatch = INITIAL_COURSES.find((c) => c.id === "core-ai-optimizer");
      }
    }

    if (courseMatch) {
      onStartCourse(courseMatch);
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in-up">
      {/* Top Title */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <Calendar className="w-5.5 h-5.5 text-[#FF6B3D]" /> 智能训练课表规划
        </h2>
        <p className="text-xs text-slate-400 font-medium">
          点击打卡记录今日表现。您还可以使用 AI 模型为您自动配比极高减脂增肌周期！
        </p>
      </div>

      {/* error message banner toast */}
      {errorMessage && (
        <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex items-start gap-2.5 shadow-sm animate-fade-in-up">
          <div className="flex-shrink-0 text-amber-500 mt-0.5">
            <Award className="w-4 h-4 text-[#FF6B3D]" />
          </div>
          <p className="text-[11px] font-semibold text-slate-700 leading-normal">{errorMessage}</p>
        </div>
      )}

      {/* Calendar List Mon - Sun */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-black text-slate-800 tracking-tight">本周计划 (周一至周日)</h3>
        <div className="space-y-2.5">
          {planList.map((dayPlan) => (
            <div
              key={dayPlan.day}
              className={`p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                dayPlan.completed
                  ? "bg-slate-50/70 border-slate-200/50 opacity-80"
                  : "bg-white border-slate-100 shadow-sm hover:border-slate-200"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {/* Custom circular checkbox toggle */}
                <button
                  id={`toggle-complete-${dayPlan.day}`}
                  onClick={() => onToggleComplete(dayPlan.day)}
                  className="flex-shrink-0 text-[#FF6B3D] transition-transform active:scale-90"
                >
                  {dayPlan.completed ? (
                    <CheckCircle2 className="w-6 h-6 fill-[#FF6B3D] text-white" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-300 hover:text-[#FF6B3D]" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[#547C94] whitespace-nowrap bg-[#547C94]/10 px-2 py-0.5 rounded-md">
                      {dayPlan.day}
                    </span>
                    <span className="text-[10px] text-slate-400 font-extrabold flex items-center gap-0.5">
                      <Clock className="w-3 h-3" /> {dayPlan.duration}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold leading-tight block mt-1.5 truncate ${
                      dayPlan.completed ? "line-through text-slate-400" : "text-slate-800"
                    }`}
                  >
                    {dayPlan.plannedWorkout}
                  </span>
                  {dayPlan.notes && (
                    <p className="text-[10px] text-slate-400 font-medium mt-1 leading-relaxed antialiased">
                      💡 {dayPlan.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Start Workout Action Column */}
              {!dayPlan.completed && (
                <button
                  id={`start-workout-day-${dayPlan.day}`}
                  onClick={() => handleStartTodayWorkout(dayPlan.plannedWorkout)}
                  className="ml-3 px-3 py-1.5 bg-[#FF6B3D]/10 text-[#FF6B3D] hover:bg-[#FF6B3D] hover:text-white rounded-xl text-[10px] font-black transition-all whitespace-nowrap active:scale-95"
                >
                  开始练习
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* AI intelligent generation form section */}
      <section className="bg-slate-50 rounded-3xl p-5 border border-slate-100">
        <div className="flex items-center gap-2 mb-3.5">
          <div className="w-8 h-8 rounded-xl bg-[#FF6B3D]/15 flex items-center justify-center text-[#FF6B3D]">
            <Sparkles className="w-4.5 h-4.5 fill-current animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-800 leading-none">智能 AI 专属定制课表</h3>
            <span className="text-[9px] text-slate-400 font-bold block mt-1">使用 Gemini 3.5 量化打造科学计划</span>
          </div>
        </div>

        {isLoading ? (
          /* Staggered loading card output */
          <div className="py-6 text-center space-y-4">
            <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-[#FF6B3D] animate-spin" />
            </div>
            <div className="space-y-1.5 max-w-xs mx-auto">
              <p className="text-xs font-extrabold text-slate-700 animate-pulse">
                {loadingStep === 0 && "🧠 AI正在解读您的运动目标..."}
                {loadingStep === 1 && "🥗 分解关节活动度配比..."}
                {loadingStep === 2 && "🔥 整合7天卡路里燃脂流..."}
              </p>
              <p className="text-[10px] text-slate-400 font-medium">定制配方通常需要 3 至 5 秒左右，请不离开页面</p>
            </div>
          </div>
        ) : (
          /* Parameter selecting form */
          <form onSubmit={handleGenerateAIPlan} className="space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-wider">
                  健身主旨
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-white border border-slate-200/80 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6B3D]"
                >
                  <option value="减肥塑形">减肥卷脂塑形</option>
                  <option value="强力增肌">哑铃器械深层增肌</option>
                  <option value="灵活性拉伸与舒展">柔韧拉伸恢复</option>
                  <option value="心肺体力升级">超凡心肺体能HIIT</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-wider">
                  当前训练水平
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-white border border-slate-200/80 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6B3D]"
                >
                  <option value="小白入门">新手入门级别 (无门槛)</option>
                  <option value="中级挑战">中级适应阶 (有氧/自重)</option>
                  <option value="高阶特训">高阶挑战组 (负重抗阻)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-wider">
                  偏好训练场地
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-white border border-slate-200/80 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6B3D]"
                >
                  <option value="居家自用无器械">居家自用无器械</option>
                  <option value="健身房全套器械">专业健身房力量设备</option>
                  <option value="公园等户外自重">户外慢跑拉伸场地</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 block mb-1 uppercase tracking-wider">
                  单周建议频次
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-white border border-slate-200/80 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6B3D]"
                >
                  <option value="3">每周 3 天锻炼</option>
                  <option value="4">每周 4 天锻炼</option>
                  <option value="5">每周 5 天锻炼 (推荐)</option>
                  <option value="7">本周全满负荷冲刺 🚀</option>
                </select>
              </div>
            </div>

            <button
              id="generate-ai-plan-submit-btn"
              type="submit"
              className="w-full bg-[#FF6B3D] hover:bg-[#ff5c26] text-white py-3.5 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-[#FF6B3D]/10 hover:shadow-lg transition-all duration-300 active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> 生成智能 AI 金牌课表计划
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
