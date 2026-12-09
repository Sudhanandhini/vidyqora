import { Router } from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import { ah } from '../middleware/auth.js';

const r = Router();

/**
 * Faculty directory for every signed-in user: profile, programmes, subjects and the papers each one teaches
 * (courses whose faculty is them). Admin sees every active faculty member; others see only filled-in profiles.
 */
r.get('/', ah(async (req, res) => {
  const people = await User.find({ role: 'faculty', active: true })
    .select('name designation department experienceYears qualification subjects programs linkedin photo').sort({ name: 1 }).lean();
  const courses = await Course.find({ faculty: { $in: people.map((p) => p._id) } })
    .select('code name program semester faculty').sort({ code: 1 }).lean();
  const out = people.map((p) => ({ ...p, courses: courses.filter((c) => String(c.faculty) === String(p._id)).map(({ faculty: _f, ...c }) => c) }));
  const filled = (p) => p.qualification || p.subjects?.length || p.courses.length;
  res.json(req.user.role === 'admin' ? out : out.filter(filled));
}));

export default r;
