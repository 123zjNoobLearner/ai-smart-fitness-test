import React, { useState, useEffect } from "react";
import { Home, Dumbbell, Calendar, User } from "lucide-react";
import HomeView from "./components/HomeView";
import WorkoutView from "./components/WorkoutView";
import PlanView from "./components/PlanView";
import MyProfileView from "./components/MyProfileView";
import { Course, DailyWorkout, UserProfile, ChatMessage } from "./types";
import { INITIAL_PLAN } from "./data";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "workout" | "plan" | "profile">("home");

  // Global Reactive States
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "健身达人",
    avatar: "",
    weightHistory: [
      { date: "6/4", weight: 75.2 },
      { date: "6/5", weight: 74.8 },
      { date: "6/6", weight: 74.9 },
      { date: "6/7", weight: 74.5 },
      { date: "6/8", weight: 74.2 },
      { date: "6/9", weight: 74.3 },
      { date: "6/10", weight: 73.8 }
    ],
    streak: 4,
    completedSessions: 8,
    calorieGoal: 2000,
    calorieBurned: 350
  });

  const [planList, setPlanList] = useState<DailyWorkout[]>(INITIAL_PLAN);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load initial data from database on mount
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/init-data?userId=default-user");
        const data = await res.json();
        if (data.success) {
          if (data.profile) {
            setUserProfile(data.profile);
            if (data.profile.completedCourses) {
              setCompletedIds(data.profile.completedCourses);
            }
          }
          if (data.plans && data.plans.length > 0) {
            setPlanList(data.plans);
          }
          if (data.chatMessages) {
            setChatMessages(data.chatMessages);
          }
        }
      } catch (error) {
        console.error("Failed to load initial data from server:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Callback to update user fields & sync to server
  const handleUpdateProfile = async (updated: Partial<UserProfile>) => {
    const nextProfile = { ...userProfile, ...updated };
    setUserProfile(nextProfile);

    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user",
          name: nextProfile.name,
          avatar: nextProfile.avatar,
          calorieGoal: nextProfile.calorieGoal,
          calorieBurned: nextProfile.calorieBurned,
          streak: nextProfile.streak,
          completedSessions: nextProfile.completedSessions,
          weightHistory: nextProfile.weightHistory,
          completedCourses: completedIds
        })
      });
    } catch (e) {
      console.error("Failed to sync profile updates to server:", e);
    }
  };

  // Switch views and start a workout
  const handleStartCourse = (course: Course) => {
    setActiveCourse(course);
    setActiveTab("workout");
  };

  // Cancel workout
  const handleCancelWorkout = () => {
    setActiveCourse(null);
  };

  // Workout completed successfully & sync to server
  const handleFinishWorkout = async (course: Course, calories: number) => {
    const nextStreak = userProfile.streak + 1;
    const nextCompletedSessions = userProfile.completedSessions + 1;
    const nextCalorieBurned = userProfile.calorieBurned + calories;
    const nextCompletedIds = [...completedIds, course.id];

    setUserProfile((prev) => ({
      ...prev,
      streak: nextStreak,
      completedSessions: nextCompletedSessions,
      calorieBurned: nextCalorieBurned
    }));
    setCompletedIds(nextCompletedIds);

    const nextPlans = planList.map((dayPlan) => {
      if (dayPlan.plannedWorkout.includes(course.title)) {
        return { ...dayPlan, completed: true };
      }
      return dayPlan;
    });
    setPlanList(nextPlans);

    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user",
          name: userProfile.name,
          avatar: userProfile.avatar,
          calorieGoal: userProfile.calorieGoal,
          calorieBurned: nextCalorieBurned,
          streak: nextStreak,
          completedSessions: nextCompletedSessions,
          weightHistory: userProfile.weightHistory,
          completedCourses: nextCompletedIds
        })
      });

      await fetch("/api/plans/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user",
          plans: nextPlans
        })
      });
    } catch (e) {
      console.error("Failed to sync workout completion:", e);
    }
  };

  // Check off or restore calendar days & sync to server
  const handleTogglePlanComplete = async (day: string) => {
    let calDelta = 0;
    const nextPlans = planList.map((p) => {
      if (p.day === day) {
        const nextCompleted = !p.completed;
        calDelta = nextCompleted ? 180 : -180;
        return { ...p, completed: nextCompleted };
      }
      return p;
    });
    setPlanList(nextPlans);

    const nextCalBurned = Math.max(0, userProfile.calorieBurned + calDelta);
    setUserProfile((prevUser) => ({
      ...prevUser,
      calorieBurned: nextCalBurned
    }));

    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user",
          name: userProfile.name,
          avatar: userProfile.avatar,
          calorieGoal: userProfile.calorieGoal,
          calorieBurned: nextCalBurned,
          streak: userProfile.streak,
          completedSessions: userProfile.completedSessions,
          weightHistory: userProfile.weightHistory,
          completedCourses: completedIds
        })
      });

      await fetch("/api/plans/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "default-user",
          plans: nextPlans
        })
      });
    } catch (e) {
      console.error("Failed to sync plan status toggle:", e);
    }
  };

  // Update overall 7 day plan from AI
  const handleUpdatePlan = (newPlan: DailyWorkout[]) => {
    setPlanList(newPlan);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5faff] text-slate-800 flex justify-center items-center selection:bg-[#FF6B3D]/20">
        <div className="w-full max-w-[500px] min-h-screen bg-white shadow-xl flex flex-col justify-center items-center relative border-x border-slate-100 p-8 space-y-6">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-[#FF6B3D] border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            <Dumbbell className="w-6 h-6 text-[#FF6B3D] animate-pulse" />
          </div>
          <div className="text-center space-y-2">
            <h2 className="text-sm font-black text-slate-800 tracking-wider">AI 智能健身达人</h2>
            <p className="text-[10px] text-slate-400 font-bold animate-pulse">正在连接您的 AI 专属私教云端数据库...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5faff] text-slate-800 flex justify-center selection:bg-[#FF6B3D]/20">
      {/* Device containment frame wrapper */}
      <div className="w-full max-w-[500px] min-h-screen bg-white shadow-xl flex flex-col relative border-x border-slate-100 pb-20">
        
        {/* Core View Content wrapper */}
        <main className="flex-grow px-5 pt-4 overflow-x-hidden">
          {activeTab === "home" && (
            <HomeView onStartCourse={handleStartCourse} completedIds={completedIds} />
          )}

          {activeTab === "workout" && (
            <WorkoutView
              activeCourse={activeCourse}
              onCancelWorkout={handleCancelWorkout}
              onFinishWorkout={handleFinishWorkout}
              onStartCourse={handleStartCourse}
              streak={userProfile.streak}
              completedCount={userProfile.completedSessions}
            />
          )}

          {activeTab === "plan" && (
            <PlanView
              planList={planList}
              onToggleComplete={handleTogglePlanComplete}
              onUpdatePlan={handleUpdatePlan}
              onStartCourse={handleStartCourse}
            />
          )}

          {activeTab === "profile" && (
            <MyProfileView
              userProfile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              isChatTyping={isChatTyping}
              setIsChatTyping={setIsChatTyping}
            />
          )}
        </main>

        {/* Global Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] z-50 flex justify-around items-center py-2 pb-safe bg-white border-t border-slate-100 shadow-[0_-4px_16px_rgba(0,0,0,0.03)] rounded-t-2xl">
          <button
            id="nav-tab-home-btn"
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center justify-center p-2 group transition-all text-center relative ${
              activeTab === "home" ? "text-[#FF6B3D] scale-105 font-bold" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Home className="w-5.5 h-5.5 transition-transform group-active:scale-90" />
            <span className="text-[10px] mt-1">首页</span>
            {activeTab === "home" && (
              <span className="absolute bottom-0 w-1 h-1 bg-[#FF6B3D] rounded-full"></span>
            )}
          </button>

          <button
            id="nav-tab-workout-btn"
            onClick={() => setActiveTab("workout")}
            className={`flex flex-col items-center justify-center p-2 group transition-all text-center relative ${
              activeTab === "workout" ? "text-[#FF6B3D] scale-105 font-bold" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <div className="relative">
              <Dumbbell className="w-5.5 h-5.5 transition-transform group-active:scale-90" />
              {activeCourse && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white animate-pulse"></span>
              )}
            </div>
            <span className="text-[10px] mt-1">运动</span>
            {activeTab === "workout" && (
              <span className="absolute bottom-0 w-1 h-1 bg-[#FF6B3D] rounded-full"></span>
            )}
          </button>

          <button
            id="nav-tab-plan-btn"
            onClick={() => setActiveTab("plan")}
            className={`flex flex-col items-center justify-center p-2 group transition-all text-center relative ${
              activeTab === "plan" ? "text-[#FF6B3D] scale-105 font-bold" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <Calendar className="w-5.5 h-5.5 transition-transform group-active:scale-90" />
            <span className="text-[10px] mt-1">计划</span>
            {activeTab === "plan" && (
              <span className="absolute bottom-0 w-1 h-1 bg-[#FF6B3D] rounded-full"></span>
            )}
          </button>

          <button
            id="nav-tab-profile-btn"
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center justify-center p-2 group transition-all text-center relative ${
              activeTab === "profile" ? "text-[#FF6B3D] scale-105 font-bold" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <User className="w-5.5 h-5.5 transition-transform group-active:scale-90" />
            <span className="text-[10px] mt-1">我的</span>
            {activeTab === "profile" && (
              <span className="absolute bottom-0 w-1 h-1 bg-[#FF6B3D] rounded-full"></span>
            )}
          </button>
        </nav>
      </div>
    </div>
  );
}
