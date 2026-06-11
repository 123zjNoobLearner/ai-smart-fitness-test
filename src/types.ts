export interface ExerciseStep {
  name: string;
  duration: number; // in seconds
  description: string;
}

export interface Course {
  id: string;
  title: string;
  category: string; // 热门推荐, 家庭训练, 健身房技巧, 轴向放松
  tags: string;
  duration: string; // e.g., "25 分钟" or "15 分钟"
  durationMinutes: number;
  level: string; // e.g., "中级", "力量", "瑜伽"
  rating: number; // e.g., 4.9
  image: string;
  description: string;
  steps: ExerciseStep[];
}

export interface Article {
  id: string;
  title: string;
  readTime: string; // e.g., "3 分钟阅读"
  likes: string; // e.g., "1.2k"
  image: string;
  content: string;
}

export interface DailyWorkout {
  day: string; // e.g., "周一"
  plannedWorkout: string;
  duration: string;
  completed: boolean;
  notes?: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  weightHistory: { date: string; weight: number }[];
  streak: number;
  completedSessions: number;
  calorieGoal: number; // e.g., 2200
  calorieBurned: number; // e.g., 450
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
