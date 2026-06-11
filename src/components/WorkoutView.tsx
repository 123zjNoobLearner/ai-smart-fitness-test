import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Flame, Trophy, CheckCircle2, ChevronRight, HelpCircle, ArrowRight, X, Music, AlertCircle } from "lucide-react";
import { Course, ExerciseStep } from "../types";
import { INITIAL_COURSES } from "../data";

interface WorkoutViewProps {
  activeCourse: Course | null;
  onCancelWorkout: () => void;
  onFinishWorkout: (course: Course, calories: number) => void;
  onStartCourse: (course: Course) => void;
  streak: number;
  completedCount: number;
}

export default function WorkoutView({
  activeCourse,
  onCancelWorkout,
  onFinishWorkout,
  onStartCourse,
  streak,
  completedCount,
}: WorkoutViewProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCompleteCelebration, setIsCompleteCelebration] = useState(false);
  const [completedCourseName, setCompletedCourseName] = useState("");
  const [gainedCalories, setGainedCalories] = useState(0);

  // Audio simulation state for training beat
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize timers when step changes or course starts
  useEffect(() => {
    if (activeCourse) {
      const step = activeCourse.steps[currentStepIdx];
      if (step) {
        setTimeLeft(step.duration);
        setIsPaused(false);
      }
    }
  }, [activeCourse, currentStepIdx]);

  // Main countdown ticking logic
  useEffect(() => {
    if (activeCourse && !isPaused && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeCourse, isPaused, timeLeft]);

  // Auto-next-step if timer runs down
  useEffect(() => {
    if (activeCourse && timeLeft === 0 && !isPaused) {
      handleNextStep();
    }
  }, [timeLeft]);

  const handleNextStep = () => {
    if (!activeCourse) return;
    if (currentStepIdx < activeCourse.steps.length - 1) {
      setCurrentStepIdx((prev) => prev + 1);
    } else {
      // Completed last step! Trigger celebration modal
      setCompletedCourseName(activeCourse.title);
      const estCalories = activeCourse.durationMinutes * 9; // estimate ~9 kcal/min
      setGainedCalories(estCalories);
      setIsCompleteCelebration(true);
      // Callback to persist completed data
      onFinishWorkout(activeCourse, estCalories);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx((prev) => prev - 1);
    }
  };

  const handleResetStep = () => {
    if (activeCourse) {
      setTimeLeft(activeCourse.steps[currentStepIdx].duration);
    }
  };

  const adjustTime = (seconds: number) => {
    setTimeLeft((prev) => Math.max(0, prev + seconds));
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Close celebration modal and reset local state
  const handleCloseCelebration = () => {
    setIsCompleteCelebration(false);
    onCancelWorkout(); // clears activeCourse reference
    setCurrentStepIdx(0);
  };

  // Active training layout
  if (activeCourse) {
    const totalStepsNum = activeCourse.steps.length;
    const currentStep: ExerciseStep = activeCourse.steps[currentStepIdx] || {
      name: "准备中",
      duration: 10,
      description: "调整呼吸，准备出汗！",
    };
    const progressPercent = ((currentStepIdx + 1) / totalStepsNum) * 100;

    return (
      <div className="space-y-6 pb-20 animate-fade-in-up">
        {/* Active Session Tab Top Header */}
        <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <div className="min-w-0">
            <span className="text-[10px] font-black text-slate-400 block tracking-wide uppercase">
              正在锻炼模块
            </span>
            <h2 className="text-sm font-black text-slate-800 truncate">{activeCourse.title}</h2>
          </div>
          <button
            id="cancel-active-workout-btn"
            onClick={() => {
              if (window.confirm("确定要终止当前的训练吗？您的今日部分能量奖励将无法结算。")) {
                onCancelWorkout();
                setCurrentStepIdx(0);
              }
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-[#FF6B3D]/10 hover:text-[#FF6B3D] flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Steps and Progress indicator */}
        <div className="p-4 bg-white border border-slate-100 rounded-3xl space-y-3 shadow-sm">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500">
            <span className="text-[#FF6B3D]">第 {currentStepIdx + 1} 个动作, 共 {totalStepsNum} 个</span>
            <span>进度 {Math.round(progressPercent)}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#FF6B3D] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Big Interactive Timer Core Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-850 rounded-3xl p-6 text-white text-center shadow-xl space-y-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-slate-800/40 via-transparent to-transparent pointer-events-none"></div>

          {/* Concentric pulsing ripple visualizer */}
          <div className="flex justify-center py-4">
            <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-[#FF6B3D]/30 to-[#FF6B3D]/10 flex items-center justify-center relative">
              <div
                className={`absolute inset-2 rounded-full border border-[#FF6B3D]/40 ${
                  !isPaused ? "animate-ping opacity-65" : "opacity-25"
                }`}
              ></div>
              <div className="w-28 h-28 rounded-full bg-slate-950 flex flex-col items-center justify-center border-2 border-slate-800 shadow-inner">
                <span className="text-3xl font-black font-mono tracking-tight text-white leading-none">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[10px] text-slate-400 font-bold mt-1.5 uppercase tracking-wider">
                  剩余时间
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-base font-extrabold text-[#FF6B3D] tracking-tight truncate leading-tight">
              {currentStep.name}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-semibold mt-2 max-w-sm mx-auto px-1">
              {currentStep.description}
            </p>
          </div>

          {/* Floating metronome audio helper switch */}
          <div className="flex justify-center items-center gap-1">
            <button
              onClick={() => setIsMetronomeActive(!isMetronomeActive)}
              className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1 transition-all ${
                isMetronomeActive
                  ? "bg-[#FF6B3D] border-transparent text-white shadow-md shadow-[#FF6B3D]/25"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              {isMetronomeActive ? "专注指导节奏音：开" : "模拟节奏音助推器"}
            </button>
          </div>

          {/* Interactive controls */}
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              id="sub-10s-btn"
              onClick={() => adjustTime(-10)}
              className="px-3.5 py-2 bg-white/5 hover:bg-white/15 active:scale-95 rounded-xl border border-white/10 text-xs font-black text-slate-300 transition-all"
            >
              -10s
            </button>

            <button
              id="pause-active-timer-btn"
              onClick={() => setIsPaused(!isPaused)}
              className="w-14 h-14 bg-[#FF6B3D] hover:bg-[#ff5c26] active:scale-90 text-white rounded-full flex items-center justify-center shadow-lg shadow-[#FF6B3D]/30 transition-all border border-[#fff]/10"
            >
              {isPaused ? <Play className="w-6 h-6 fill-current ml-0.5" /> : <Pause className="w-6 h-6 fill-current" />}
            </button>

            <button
              id="reset-active-step-btn"
              onClick={handleResetStep}
              className="w-10 h-10 bg-white/5 hover:bg-white/15 active:scale-90 text-white rounded-full flex items-center justify-center border border-white/10 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-slate-300" />
            </button>

            <button
              id="add-10s-btn"
              onClick={() => adjustTime(10)}
              className="px-3.5 py-2 bg-white/5 hover:bg-white/15 active:scale-95 rounded-xl border border-white/10 text-xs font-black text-slate-300 transition-all"
            >
              +10s
            </button>
          </div>
        </div>

        {/* Step navigator buttons */}
        <div className="flex gap-3 justify-between">
          <button
            id="prev-step-btn"
            disabled={currentStepIdx === 0}
            onClick={handlePrevStep}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:hover:bg-slate-100 text-slate-600 rounded-2xl font-bold text-xs"
          >
            上一个动作
          </button>
          <button
            id="next-step-btn"
            onClick={handleNextStep}
            className="flex-1 py-3 bg-[#FF6B3D]/10 hover:bg-[#FF6B3D]/20 text-[#FF6B3D] rounded-2xl font-extrabold text-xs flex items-center justify-center gap-1"
          >
            {currentStepIdx === totalStepsNum - 1 ? "完成训练 🎉" : "跳过 / 下一步"}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Fallback View if NO ACTIVE training currently occurs
  return (
    <div className="space-y-6 pb-20 animate-fade-in-up">
      {/* Header bar */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">运动训练中心</h2>
        <p className="text-xs text-slate-400 font-medium mt-1">
          挑选一项科学训练，立刻开启暴汗、塑形与自愈成长吧！
        </p>
      </div>

      {/* Grid of basic stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50/50 p-4 rounded-3xl border border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FF6B3D]/10 text-[#FF6B3D] flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-black uppercase">连续签到</span>
            <span className="text-base font-black text-slate-800 font-mono leading-none">{streak} 天</span>
          </div>
        </div>

        <div className="bg-slate-50/50 p-4 rounded-3xl border border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block font-black uppercase">累计完成</span>
            <span className="text-base font-black text-slate-800 font-mono leading-none">{completedCount} 场</span>
          </div>
        </div>
      </div>

      {/* Promoted card */}
      <div className="bg-[#FF6B3D] rounded-3xl p-5 text-white shadow-lg shadow-[#FF6B3D]/15 space-y-2 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-y-4 translate-x-3 opacity-15">
          <Flame className="w-36 h-36 text-white" />
        </div>
        <span className="bg-white/20 text-white text-[9px] font-black tracking-wider px-2 py-0.5 rounded-full uppercase">
          本周推荐最佳
        </span>
        <h3 className="text-base font-extrabold tracking-tight">核心 AI 优化器</h3>
        <p className="text-xs text-white/95 leading-normal max-w-[280px]">
          利用 AI 计算调节的间歇卡路里燃脂循环，动作紧凑，在 15 分钟内激发汗水潜能！
        </p>
        <button
          id="promo-course-start-btn"
          onClick={() => {
            const coreCourse = INITIAL_COURSES.find((c) => c.id === "core-ai-optimizer");
            if (coreCourse) onStartCourse(coreCourse);
          }}
          className="bg-white text-[#FF6B3D] px-4 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1 shadow hover:bg-slate-50 transition-all active:scale-95"
        >
          立即开启 <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Select Course item layout */}
      <div className="space-y-3">
        <h3 className="text-sm font-black text-slate-800">全部热点动作资源库</h3>
        <div className="space-y-3">
          {INITIAL_COURSES.map((course) => (
            <div
              key={course.id}
              onClick={() => onStartCourse(course)}
              className="flex justify-between items-center p-3.5 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl cursor-pointer hover:border-slate-200 transition-all active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    alt={course.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    src={course.image}
                  />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 leading-normal">{course.title}</h4>
                  <p className="text-[10px] text-slate-400 font-bold mt-1">
                    {course.category} • {course.duration} • {course.level}
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-[#FF6B3D]/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#FF6B3D] transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Celebration Congratulatory full-screen modal */}
      {isCompleteCelebration && (
        <div className="fixed inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-5 animate-fade-in-up">
          <div className="bg-white w-full max-w-[420px] rounded-3xl overflow-hidden p-6 text-center space-y-6 border border-slate-100 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 fill-current" />
            </div>

            <div>
              <span className="text-xs font-black text-[#FF6B3D] uppercase tracking-wide">
                您太棒了！训练圆满挑战成功
              </span>
              <h3 className="text-lg font-black text-slate-800 tracking-tight mt-1.5 leading-tight">
                已顺利通关《{completedCourseName}》
              </h3>
            </div>

            <p className="text-xs font-medium text-slate-400 text-center leading-relaxed">
              您的肌肉组织已完成拉伸激活并进入自愈肥大的金牌代谢周期。保持这一频率，AI 记录将持续在我的后台累积。
            </p>

            {/* Earned achievements rewards row */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100/80">
              <div className="text-center">
                <span className="text-[10px] text-slate-400 block font-black uppercase">卡路里奖励</span>
                <span className="text-base font-black text-[#FF6B3D] font-mono leading-none mt-1 inline-block">
                  +{gainedCalories} kcal
                </span>
              </div>
              <div className="text-center">
                <span className="text-[10px] text-slate-400 block font-black uppercase">本周连续数</span>
                <span className="text-base font-black text-slate-800 font-mono leading-none mt-1 inline-block">
                  {streak + 1} 天
                </span>
              </div>
            </div>

            <button
              id="confirm-celebration-close-btn"
              onClick={handleCloseCelebration}
              className="w-full bg-[#FF6B3D] hover:bg-[#ff5c26] text-white py-3 rounded-xl font-extrabold text-xs transition-all active:scale-95"
            >
              打卡记录并返回 🏃
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
