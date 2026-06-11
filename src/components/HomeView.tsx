import React, { useState, useMemo } from "react";
import { Search, Flame, Home, Dumbbell, Sparkles, Bell, Clock, Bolt, Timer, TrendingUp, Star, Heart, ArrowLeft, Play, Info } from "lucide-react";
import { Course, Article } from "../types";
import { INITIAL_COURSES, INITIAL_ARTICLES } from "../data";

interface HomeViewProps {
  onStartCourse: (course: Course) => void;
  completedIds: string[];
}

export default function HomeView({ onStartCourse, completedIds }: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);

  // Filter logic based on category and search query
  const filteredCourses = useMemo(() => {
    return INITIAL_COURSES.filter((course) => {
      const matchCategory = selectedCategory ? course.category === selectedCategory : true;
      const matchQuery = searchQuery.trim()
        ? course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.tags.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.level.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      return matchCategory && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  // Quick notification messages
  const notifications = [
    { id: 1, text: "🎉 智能 AI 计划助手上线！在【计划】板块定制您的专属课表。", time: "刚刚" },
    { id: 2, text: "💪 今天完成了【居家肩部强化训练】了吗？加油，保持活力！", time: "2小时前" },
    { id: 3, text: "🌾 饮食对增肌减脂至关重要，查看下方【恢复的营养时机】见解文章。", time: "1天前" }
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Header Bar */}
      <header className="flex justify-between items-center py-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 shadow-sm">
            <img
              alt="User Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYz9WsO6luaXTwZykWNMdPnbmIoVu5Ob0mO9CzD36_J15gVCWL-RjTY2oEixrLljNA7lhVBmedMRgC00zSpksPSfNpvdWy20Al0NfJlsQpBVkiNC7ImUMcds-BKtsyPrs0nJaKqdf4-b_U9dwHGx2HYKSCTNdXNQuQf_KKtMGv883S7rpqTEEzOyAGC3Wv96_LoinO7KyHMZdX4znkyhNOXAegDY5AGG3dS-8rDYyMIQZBx_ROA1Jn5nNUYhezlyNUtXNWMk2Qm40"
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#FF6B3D] tracking-tight">嗨，健身达人</h1>
            <p className="text-xs text-slate-500 font-medium">今天也是自律能量满满的一天 👋</p>
          </div>
        </div>

        <div className="relative">
          <button
            id="notifications-bell-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center relative hover:bg-slate-200 transition-all active:scale-95"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#FF6B3D] rounded-full ring-2 ring-white"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-fade-in-up">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="font-bold text-sm text-slate-800">最新通知</span>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-[#FF6B3D] font-bold hover:underline"
                >
                  关闭
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <p className="text-xs text-slate-700 leading-normal font-medium">{n.text}</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Instant Search Widget */}
      <section className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-slate-400 group-focus-within:text-[#FF6B3D] transition-colors" />
        </div>
        <input
          id="workout-search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-3 bg-slate-50/80 hover:bg-slate-100/50 focus:bg-white border border-transparent focus:border-[#FF6B3D]/30 rounded-2xl font-medium text-slate-800 text-sm focus:outline-none focus:ring-4 focus:ring-[#FF6B3D]/5 transition-all placeholder:text-slate-400"
          placeholder="搜索动作、课程或精选技巧..."
          type="text"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3.5 inset-y-0 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            清除
          </button>
        )}
      </section>

      {/* Categories Horizontal Slider Grid */}
      <section>
        <div className="grid grid-cols-4 gap-3">
          <button
            id="cat-hot"
            onClick={() => setSelectedCategory(selectedCategory === "热门推荐" ? null : "热门推荐")}
            className={`flex flex-col items-center gap-1.5 cursor-pointer group transition-transform active:scale-95`}
          >
            <div
              className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 ${
                selectedCategory === "热门推荐"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/20 scale-105"
                  : "bg-[#FF6B3D]/10 text-[#FF6B3D] hover:bg-[#FF6B3D]/20"
              }`}
            >
              <Flame className="w-6 h-6" />
            </div>
            <span className={`text-[11px] font-bold ${selectedCategory === "热门推荐" ? "text-[#FF6B3D]" : "text-slate-700"}`}>
              热门推荐
            </span>
          </button>

          <button
            id="cat-home"
            onClick={() => setSelectedCategory(selectedCategory === "家庭训练" ? null : "家庭训练")}
            className={`flex flex-col items-center gap-1.5 cursor-pointer group transition-transform active:scale-95`}
          >
            <div
              className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 ${
                selectedCategory === "家庭训练"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/20 scale-105"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Home className="w-6 h-6" />
            </div>
            <span className={`text-[11px] font-bold ${selectedCategory === "家庭训练" ? "text-[#FF6B3D]" : "text-slate-700"}`}>
              家庭训练
            </span>
          </button>

          <button
            id="cat-gym"
            onClick={() => setSelectedCategory(selectedCategory === "健身房技巧" ? null : "健身房技巧")}
            className={`flex flex-col items-center gap-1.5 cursor-pointer group transition-transform active:scale-95`}
          >
            <div
              className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 ${
                selectedCategory === "健身房技巧"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/20 scale-105"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Dumbbell className="w-6 h-6" />
            </div>
            <span className={`text-[11px] font-bold ${selectedCategory === "健身房技巧" ? "text-[#FF6B3D]" : "text-slate-700"}`}>
              健身房技巧
            </span>
          </button>

          <button
            id="cat-relax"
            onClick={() => setSelectedCategory(selectedCategory === "轴向放松" ? null : "轴向放松")}
            className={`flex flex-col items-center gap-1.5 cursor-pointer group transition-transform active:scale-95`}
          >
            <div
              className={`w-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 ${
                selectedCategory === "轴向放松"
                  ? "bg-[#FF6B3D] text-white shadow-md shadow-[#FF6B3D]/20 scale-105"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Sparkles className="w-6 h-6" />
            </div>
            <span className={`text-[11px] font-bold ${selectedCategory === "轴向放松" ? "text-[#FF6B3D]" : "text-slate-700"}`}>
              轴向放松
            </span>
          </button>
        </div>
      </section>

      {/* Featured Banner Container */}
      <section>
        <div
          id="featured-shoulder-banner"
          onClick={() => {
            const shoulderCourse = INITIAL_COURSES.find((c) => c.id === "shoulder-home");
            if (shoulderCourse) setSelectedCourse(shoulderCourse);
          }}
          className="relative w-full aspect-[21/10] sm:aspect-[21/9] rounded-3xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 active:scale-[0.99] border border-slate-100"
        >
          <img
            alt="Gym Equipment Banner"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtT0xyfXfM0HpLXoCj2g2ZO1qA6GX0LDUwenSOdvJdNBcP9GEm9XZlxp856Yxh7FYWt9KWcUYWj6kN6pJJak4T005QOMjiartO071vO9kCEyW4tf1dDa2LQ_94z10o4bmcz_dbtsrWQXhIUMWdTTkuoaNXKiorn4MbVjnjxvcFqm_XgjuOCwLhOLvubNnwu4wRurGLgTdCSdwnk6d0BpgIdBB6YIEy_IZLf37F41ySOUkixnWnB8JT575ZyLX348WoIsLskH0PEaE"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent"></div>
          <div className="absolute inset-0 flex flex-col justify-center p-5 text-white">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#FF6B3D] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-wide uppercase animate-pulse">
                今日推荐
              </span>
              <span className="bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                家庭自重
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight mb-2">
              居家肩部强化训练
            </h2>
            <div className="flex items-center gap-4 text-white/90 text-xs font-semibold">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#FF6B3D]" /> 25 分钟
              </span>
              <span className="flex items-center gap-1">
                <Bolt className="w-3.5 h-3.5 text-[#FF6B3D]" /> 中级强度
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Segment */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">精选课程</h3>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-bold text-slate-400 hover:text-[#FF6B3D] transition-colors"
            >
              清除筛选
            </button>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <span className="font-bold text-slate-400 text-sm">未找到相关课程，换个词试试吧</span>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCourses.map((course) => {
              const isCompleted = completedIds.includes(course.id);
              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  id={`course-card-${course.id}`}
                  className="flex gap-4 p-3 bg-white border border-slate-100 hover:border-slate-200 rounded-3xl transition-all duration-300 hover:shadow-md active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-50 relative">
                    <img
                      alt={course.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      src={course.image}
                    />
                    {isCompleted && (
                      <div className="absolute inset-0 bg-[#FF6B3D]/80 flex items-center justify-center">
                        <span className="text-[10px] font-black text-white px-1.5 py-0.5 rounded border border-white/40">
                          已完成
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between flex-grow min-w-0">
                    <div className="flex justify-between items-start gap-1">
                      <h4 className="text-[14px] font-extrabold text-slate-800 truncate leading-snug">
                        {course.title}
                      </h4>
                      <span className="text-[10px] font-black text-[#FF6B3D] bg-[#FF6B3D]/10 px-2 py-0.5 rounded-lg flex items-center gap-0.5 whitespace-nowrap">
                        <Star className="w-2.5 h-2.5 fill-current" /> {course.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-bold truncate">
                      {course.tags}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500 font-extrabold">
                      <span className="flex items-center gap-0.5">
                        <Timer className="w-3.5 h-3.5 text-slate-400" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <TrendingUp className="w-3.5 h-3.5 text-slate-400" /> {course.level}
                      </span>
                      <span className="ml-auto text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">
                        {course.category}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Insights and Tips Section */}
      <section className="pb-8">
        <h3 className="text-lg font-extrabold text-slate-800 tracking-tight mb-4">见解与技巧</h3>
        <div className="grid grid-cols-2 gap-3">
          {INITIAL_ARTICLES.map((article) => (
            <div
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              id={`article-card-${article.id}`}
              className="bg-slate-50/50 hover:bg-slate-50 rounded-2xl overflow-hidden p-3 border border-slate-100 hover:border-slate-200 transition-all duration-300 hover:shadow-sm cursor-pointer group"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden mb-2 bg-slate-100 relative">
                <img
                  alt={article.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                  src={article.image}
                />
              </div>
              <h4 className="text-[13px] font-bold text-slate-800 leading-tight line-clamp-1 group-hover:text-[#FF6B3D] transition-colors">
                {article.title}
              </h4>
              <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400 font-extrabold">
                <span>{article.readTime}</span>
                <span className="flex items-center gap-0.5 text-[#FF6B3D]/70 group-hover:text-[#FF6B3D] transition-colors">
                  <Heart className="w-3 h-3 fill-current" /> {article.likes}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal overlays */}
      {/* 1. Course Details Overlay */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center animate-fade-in-up">
          <div className="bg-white w-full max-w-[500px] h-[90dvh] rounded-t-3xl overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Image Header */}
            <div className="relative h-60 w-full bg-slate-900 flex-shrink-0">
              <img
                alt={selectedCourse.title}
                className="w-full h-full object-cover opacity-80"
                referrerPolicy="no-referrer"
                src={selectedCourse.image}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/35"></div>
              <button
                id="close-course-modal"
                onClick={() => setSelectedCourse(null)}
                className="absolute top-4 left-4 w-9 h-9 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="absolute top-4 right-4 bg-white/95 px-3 py-1 rounded-full text-[10px] font-black text-[#FF6B3D] shadow flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-current" /> {selectedCourse.rating.toFixed(1)} 分
              </div>

              <div className="absolute bottom-4 left-5 right-5 text-slate-900">
                <span className="text-[10px] font-black bg-[#FF6B3D] text-white px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                  {selectedCourse.category}
                </span>
                <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mt-1">
                  {selectedCourse.title}
                </h3>
              </div>
            </div>

            {/* Modal Scrollable Core Content */}
            <div className="flex-grow overflow-y-auto p-5 space-y-5">
              <div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1.5">
                  课程介绍
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {selectedCourse.description}
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <div className="flex-1 text-center border-r border-slate-200">
                  <span className="text-[10px] font-black text-slate-400 block mb-0.5">预估耗时</span>
                  <span className="text-sm font-extrabold text-slate-800">{selectedCourse.duration}</span>
                </div>
                <div className="flex-1 text-center border-r border-slate-200">
                  <span className="text-[10px] font-black text-slate-400 block mb-0.5">训练强度</span>
                  <span className="text-sm font-extrabold text-slate-800">{selectedCourse.level}</span>
                </div>
                <div className="flex-1 text-center">
                  <span className="text-[10px] font-black text-slate-400 block mb-0.5">段落步数</span>
                  <span className="text-sm font-extrabold text-slate-800">{selectedCourse.steps.length} 节</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                  训练大纲 ({selectedCourse.steps.length} 个动作动作)
                </h4>
                <div className="space-y-2.5">
                  {selectedCourse.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 items-center p-3.5 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100/60 transition-colors"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#FF6B3D]/10 text-[#FF6B3D] text-[11px] font-black flex items-center justify-center flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-grow min-w-0">
                        <span className="text-xs font-extrabold text-slate-800 block truncate">
                          {step.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold leading-normal block line-clamp-1">
                          {step.description}
                        </span>
                      </div>
                      <div className="text-[11px] font-black text-slate-600 whitespace-nowrap">
                        {step.duration}s
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Start Button Zone */}
            <div className="p-4 bg-white border-t border-slate-100 flex-shrink-0">
              <button
                id="start-workout-directly-btn"
                onClick={() => {
                  onStartCourse(selectedCourse);
                  setSelectedCourse(null);
                }}
                className="w-full bg-[#FF6B3D] hover:bg-[#ff5c26] text-white py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B3D]/25 hover:shadow-xl transition-all duration-300 active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" /> 开始此项运动
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Article Reader Overlay */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white w-full max-w-[500px] h-[85dvh] rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            {/* Header bar */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
              <span className="text-xs text-slate-400 font-black tracking-wide uppercase">AI 见解深度课</span>
              <button
                id="close-article-modal"
                onClick={() => setSelectedArticle(null)}
                className="text-xs font-black text-[#FF6B3D] bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm hover:bg-slate-50 active:scale-95 transition-all"
              >
                已了解
              </button>
            </div>

            {/* Image top */}
            <div className="relative h-44 w-full bg-slate-100 flex-shrink-0">
              <img
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                src={selectedArticle.image}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <h3 className="absolute bottom-3 left-4 right-4 text-sm font-black text-white leading-snug">
                {selectedArticle.title}
              </h3>
            </div>

            {/* Markdown pseudo body */}
            <div className="flex-grow overflow-y-auto p-5 text-slate-700 space-y-4 font-medium text-xs leading-relaxed">
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-extrabold pb-2 border-b border-slate-100">
                <span>原著发布: 运动营养学实验室</span>
                <span>•</span>
                <span>{selectedArticle.readTime}</span>
                <span>•</span>
                <span className="text-[#FF6B3D] flex items-center gap-0.5 ml-auto">
                  <Heart className="w-3.5 h-3.5 fill-current" /> {selectedArticle.likes}人推荐
                </span>
              </div>

              {selectedArticle.content.split("\n\n").map((para, pIdx) => {
                if (para.startsWith("###")) {
                  return (
                    <h4 key={pIdx} className="text-xs font-black text-slate-800 pt-1.5 flex items-center gap-1.5">
                      <span className="w-1.5 h-4 bg-[#FF6B3D] rounded-full inline-block"></span>
                      {para.replace("###", "").trim()}
                    </h4>
                  );
                }
                if (para.startsWith("*")) {
                  return (
                    <ul key={pIdx} className="space-y-1 pl-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {para
                        .split("\n")
                        .map((li, lIdx) => (
                          <li key={lIdx} className="text-[11px] text-slate-600 flex items-start gap-1">
                            <span className="text-[#FF6B3D] mt-0.5">•</span>
                            <span>{li.replace("*", "").trim()}</span>
                          </li>
                        ))}
                    </ul>
                  );
                }
                return (
                  <p key={pIdx} className="text-[11px] leading-relaxed indent-2 text-slate-600">
                    {para}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
