import basics from './basics.js';
import middle from './middle.js';
import advanced from './advanced.js';
const by = Object.fromEntries([...basics, ...middle, ...advanced].map((c) => [c.id, c]));
export const COURSES = ['first-steps', 'tactics', 'mates', 'principles', 'openings', 'strategy', 'attack', 'endgames', 'advanced', 'classics'].map((k) => by[k]);
export const lessonById = (id) => { for (const c of COURSES) { const i = c.lessons.findIndex((l) => l.id === id); if (i >= 0) return { course: c, lesson: c.lessons[i], next: c.lessons[i + 1] || null }; } return null; };
export const LESSON_COUNT = COURSES.reduce((n, c) => n + c.lessons.length, 0);
