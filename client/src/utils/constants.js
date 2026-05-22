import { Code2, Plane, BookOpen, CheckSquare } from 'lucide-react';

export const MODES = {
  codequest: {
    key: 'codequest',
    label: 'CodeQuest',
    tagline: 'Code smarter, not harder',
    description: 'Turn any coding problem into a guided 6-phase learning journey. No answer dumping — step by step, like a senior engineer beside you.',
    accent: '#6EE7B7',
    accentClass: 'mint',
    glowClass: 'glow-mint',
    gradientClass: 'gradient-text-mint',
    icon: Code2,
    path: '/codequest',
    phases: ['Understand', 'I/O Patterns', 'Brute Force', 'Optimize', 'Dry Run', 'Solution'],
    tags: ['#algorithms', '#dsa', '#interview'],
  },
  tripflow: {
    key: 'tripflow',
    label: 'TripFlow',
    tagline: 'Plan less. Explore more.',
    description: 'Replace travel planning chaos with one AI-powered planner. Budget routes, maps, local tips — all in one place.',
    accent: '#60A5FA',
    accentClass: 'sky',
    glowClass: 'glow-sky',
    gradientClass: 'gradient-text-sky',
    icon: Plane,
    path: '/tripflow',
    phases: ['Plan Route'],
    tags: ['#travel', '#maps', '#budget'],
  },
  learnsprint: {
    key: 'learnsprint',
    label: 'LearnSprint',
    tagline: 'From zero to fluent, fast.',
    description: 'Any topic, any time constraint — get a structured roadmap with YouTube resources and a quiz to test your knowledge.',
    accent: '#F59E0B',
    accentClass: 'amber',
    glowClass: 'glow-amber',
    gradientClass: 'gradient-text-amber',
    icon: BookOpen,
    path: '/learnsprint',
    phases: ['Roadmap', 'Videos', 'Quiz'],
    tags: ['#learning', '#roadmap', '#quiz'],
  },
  taskpilot: {
    key: 'taskpilot',
    label: 'TaskPilot',
    tagline: 'Goals crushed. Daily.',
    description: 'Convert vague goals into concrete, time-estimated action plans. Step-by-step with tools, resources, and pro tips.',
    accent: '#C084FC',
    accentClass: 'violet',
    glowClass: 'glow-violet',
    gradientClass: 'gradient-text-violet',
    icon: CheckSquare,
    path: '/taskpilot',
    phases: ['Generate Plan'],
    tags: ['#productivity', '#planning', '#tasks'],
  },
};

export const CATEGORY_MAP = {
  tech:     { label: 'Tech',     color: '#6EE7B7', emoji: '💻' },
  study:    { label: 'Study',    color: '#60A5FA', emoji: '📚' },
  work:     { label: 'Work',     color: '#F59E0B', emoji: '💼' },
  life:     { label: 'Life',     color: '#C084FC', emoji: '🌱' },
  creative: { label: 'Creative', color: '#F87171', emoji: '🎨' },
  health:   { label: 'Health',   color: '#34D399', emoji: '💪' },
};

export const COMPLEXITY_COLORS = {
  'O(1)':    '#6EE7B7',
  'O(log n)':'#34D399',
  'O(n)':    '#6EE7B7',
  'O(n log n)':'#F59E0B',
  'O(n²)':   '#FB923C',
  'O(2ⁿ)':   '#F87171',
  'O(n!)':   '#F87171',
};

export const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'python', label: 'Python' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'c', label: 'C' },
];

export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', color: '#6EE7B7' },
  { value: 'medium', label: 'Medium', color: '#F59E0B' },
  { value: 'hard', label: 'Hard', color: '#F87171' },
];

export const AVATAR_COLORS = ['#6EE7B7','#60A5FA','#F59E0B','#C084FC','#F87171','#34D399','#818CF8','#FB923C'];

export const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/codequest', label: 'CodeQuest', icon: 'Code2' },
  { path: '/tripflow', label: 'TripFlow', icon: 'Plane' },
  { path: '/learnsprint', label: 'LearnSprint', icon: 'BookOpen' },
  { path: '/taskpilot', label: 'TaskPilot', icon: 'CheckSquare' },
  { path: '/history', label: 'History', icon: 'History' },
  { path: '/favourites', label: 'Favourites', icon: 'Star' },
];
