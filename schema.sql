-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT,
    streak INTEGER DEFAULT 0,
    completed_sessions INTEGER DEFAULT 0,
    calorie_goal INTEGER DEFAULT 2000,
    calorie_burned INTEGER DEFAULT 0,
    weight_history JSONB DEFAULT '[]'::jsonb,
    completed_courses JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create plans table
CREATE TABLE IF NOT EXISTS public.plans (
    user_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    planned_workout TEXT NOT NULL,
    duration TEXT NOT NULL,
    completed BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    PRIMARY KEY (user_id, day)
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL, -- 'user' or 'model'
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Disable Row Level Security (RLS) for testing simplicity in this demo, or use service_role key to bypass.
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages DISABLE ROW LEVEL SECURITY;

-- Insert default user if not exists
INSERT INTO public.profiles (id, name, avatar, streak, completed_sessions, calorie_goal, calorie_burned, weight_history, completed_courses)
VALUES (
    'default-user',
    '健身达人',
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAYz9WsO6luaXTwZykWNMdPnbmIoVu5Ob0mO9CzD36_J15gVCWL-RjTY2oEixrLljNA7lhVBmedMRgC00zSpksPSfNpvdWy20Al0NfJlsQpBVkiNC7ImUMcds-BKtsyPrs0nJaKqdf4-b_U9dwHGx2HYKSCTNdXNQuQf_KKtMGv883S7rpqTEEzOyAGC3Wv96_LoinO7KyHMZdX4znkyhNOXAegDY5AGG3dS-8rDYyMIQZBx_ROA1Jn5nNUYhezlyNUtXNWMk2Qm40',
    4,
    8,
    2000,
    350,
    '[{"date": "6/4", "weight": 75.2}, {"date": "6/5", "weight": 74.8}, {"date": "6/6", "weight": 74.9}, {"date": "6/7", "weight": 74.5}, {"date": "6/8", "weight": 74.2}, {"date": "6/9", "weight": 74.3}, {"date": "6/10", "weight": 73.8}]'::jsonb,
    '[]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Insert default plans for default-user
INSERT INTO public.plans (user_id, day, planned_workout, duration, completed, notes)
VALUES 
('default-user', '周一', '精选：核心 AI 优化器', '15 分钟', false, NULL),
('default-user', '周二', '居家肩部强化训练', '25 分钟', true, NULL),
('default-user', '周三', '休息日 - 舒展冥想', '10 分钟', false, NULL),
('default-user', '周四', '精选：高级灵活性训练', '30 分钟', false, NULL),
('default-user', '周五', '增肌实验室 - 力量器械', '45 分钟', false, NULL),
('default-user', '周六', '家庭有氧大冲击', '20 分钟', false, NULL),
('default-user', '周日', '休息日 - 肌肉自愈放松', '15 分钟', false, NULL)
ON CONFLICT (user_id, day) DO NOTHING;

-- Insert default chat message for default-user
INSERT INTO public.chat_messages (id, user_id, role, text, timestamp)
VALUES (
    'init',
    'default-user',
    'model',
    '您好！我是您的智能 AI 金牌健身教练顾问。我可以为您提供动作纠偏、膳食食谱量化、酸痛舒缓与拉伸的建议。请问有什么我可以帮您的吗？',
    '刚刚'
)
ON CONFLICT (id) DO NOTHING;
