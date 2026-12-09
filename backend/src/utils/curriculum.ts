import Course from '../models/Course.js';
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import FeeStructure from '../models/FeeStructure.js';
import { CURRICULUM, FEES } from '../data/curriculum.js';

/** Writes semester n in the database's own style: "Sem 3" if the semester list uses that, else "3". */
function semesterNamer(list: string[]) {
  const sample = list.find((s) => /\d+\s*$/.test(s) && !/^\d+$/.test(s));
  const prefix = sample ? sample.replace(/\d+\s*$/, '') : '';
  return (n: number) => `${prefix}${n}`;
}
const pickDept = (list: string[], kind: 'management' | 'computer') =>
  list.find((d) => (kind === 'management' ? /manag/i : /comput/i).test(d)) || (kind === 'management' ? 'Management' : 'Computer Science');

/**
 * Adds the BBA, BCA, MBA and MCA curricula to the database without deleting or overwriting anything:
 * - a paper whose code is new is created, and the programme's active students in that semester are enrolled;
 * - a paper that already exists keeps its name, faculty and students; only empty fields (description, tag, ...) are filled;
 * - a paper that was deleted (in the Deleted list) is left alone;
 * - programmes, levels, semesters, programme level/duration and semester headings are added where missing;
 * - a 2026-27 fee structure is created for a programme that has none for that session.
 */
export async function importCurriculum({ log = console.log } = {}) {
  const s = await Settings.getMain();
  const semName = semesterNamer(s.semesters);
  const report = { created: [] as string[], filled: [] as string[], unchanged: 0, skippedDeleted: [] as string[], enrolled: 0, fees: [] as string[] };

  for (const prog of CURRICULUM) {
    const department = pickDept(s.departments, prog.dept);
    for (const sem of prog.semesters) {
      const semester = semName(sem.n);
      for (const p of sem.papers) {
        const fields = {
          name: p.name, description: p.description, paper: p.paper, tag: p.tag, group: p.group,
          program: prog.program, level: prog.level, semester, department,
          ...(p.sessional ? { type: 'sessional', lectures: 0, practicals: 2, credits: p.credits ?? 2 } : { credits: p.credits ?? 4 }),
        };
        const existing: any = await Course.findOne({ code: p.code.toUpperCase() }).setOptions({ withDeleted: true });
        if (existing?.deletedAt) { report.skippedDeleted.push(p.code); continue; }
        if (existing) {
          // Fill only what is empty; never change name, credits, scheme, faculty or students.
          const fill = ['description', 'paper', 'tag', 'group', 'program', 'level', 'semester', 'department'].filter((k) => !existing[k] && fields[k]);
          if (fill.length) { fill.forEach((k) => { existing[k] = fields[k]; }); await existing.save(); report.filled.push(`${p.code} (${fill.join(', ')})`); }
          else report.unchanged++;
          continue;
        }
        // Same rule as creating a course in the app: enrol active students of this programme and semester.
        const students = (await User.find({ role: 'student', active: true, program: prog.program, semester }).select('_id').lean()).map((u) => u._id);
        await Course.create({ code: p.code, ...fields, students });
        report.created.push(p.code);
        report.enrolled += students.length;
      }
    }
  }

  // Master lists and programme rules, added only where missing.
  const addTo = (k: string, values: string[]) => values.forEach((v) => { if (!s[k].includes(v)) s[k].push(v); });
  addTo('programs', CURRICULUM.map((p) => p.program));
  addTo('levels', [...new Set(CURRICULUM.map((p) => p.level))]);
  addTo('semesters', Array.from({ length: Math.max(...CURRICULUM.map((p) => p.years * 2)) }, (_, i) => semName(i + 1)));
  addTo('departments', [...new Set(CURRICULUM.map((p) => pickDept(s.departments, p.dept)))]);
  const info = s.programInfo || [];
  CURRICULUM.forEach((p) => { if (!info.some((x) => x.name === p.program)) info.push({ name: p.program, level: p.level, years: p.years }); });
  s.programInfo = info;
  const titles = s.semesterTitles || [];
  CURRICULUM.forEach((p) => p.semesters.forEach((sem) => {
    const semester = semName(sem.n);
    if (sem.title && !titles.some((t) => t.program === p.program && t.semester === semester)) titles.push({ program: p.program, semester, title: sem.title });
  }));
  s.semesterTitles = titles;
  await s.save();

  for (const prog of CURRICULUM) {
    const f = FEES.byProgram[prog.program];
    if (!f || (await FeeStructure.exists({ program: prog.program, academicYear: FEES.session }))) continue;
    const y = prog.years;
    await FeeStructure.create({ program: prog.program, level: prog.level, years: y, academicYear: FEES.session, components: [
      { name: 'Registration fee', amounts: Array.from({ length: y }, (_, i) => (i ? 0 : FEES.registration)), note: 'Covers uniform and library' },
      { name: 'Tuition fee', amounts: Array(y).fill(f.tuition) },
      { name: 'Examination fee', amounts: Array(y).fill(f.exam) },
      { name: 'Hostel fee', amounts: Array(y).fill(FEES.hostel), optional: true, note: 'Only for students who opt for the hostel' },
    ], note: 'Fees are per academic year. Semester-wise instalments, if allowed, are confirmed by the admission office.' });
    report.fees.push(prog.program);
  }

  log(`Papers created: ${report.created.length}${report.created.length ? ` (${report.enrolled} student enrolments)` : ''}`);
  log(`Existing papers with empty fields filled: ${report.filled.length}${report.filled.length ? `\n  ${report.filled.join('\n  ')}` : ''}`);
  log(`Existing papers already complete: ${report.unchanged}`);
  if (report.skippedDeleted.length) log(`Skipped (in the Deleted list): ${report.skippedDeleted.join(', ')}`);
  log(`Fee structures created: ${report.fees.join(', ') || 'none (already there)'}`);
  return report;
}
