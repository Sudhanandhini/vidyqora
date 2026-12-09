import Settings from '../models/Settings.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import FeeStructure from '../models/FeeStructure.js';
import { HttpError } from '../middleware/auth.js';

export interface ProgramInfo { level: string; years: number }

/** Built-in rules; an entry saved under Academic setup > Programs overrides these. */
export const BUILTIN_PROGRAMS: Record<string, ProgramInfo> = {
  BBA: { level: 'UG', years: 3 },
  BCA: { level: 'UG', years: 3 },
  MBA: { level: 'PG', years: 2 },
  MCA: { level: 'PG', years: 2 },
};

/** Level and duration of every known programme, by programme name. */
export async function programInfoMap(settings?: any): Promise<Record<string, ProgramInfo>> {
  const s = settings || (await Settings.getMain());
  const map: Record<string, ProgramInfo> = { ...BUILTIN_PROGRAMS };
  (s.programInfo || []).forEach((p) => { if (p.name && p.level && p.years) map[p.name] = { level: p.level, years: p.years }; });
  return map;
}

/**
 * Applies the programme's fixed level (and, when `withYears`, its duration) to a record being saved,
 * and rejects a semester beyond the programme's last (e.g. semester 5 of a 2-year MBA).
 */
export async function applyProgram(data: any, { withYears = false } = {}) {
  const info = data.program && (await programInfoMap())[data.program];
  if (!info) return data;
  data.level = info.level;
  if (withYears) data.years = info.years;
  // Semester names may be "3" or "Sem 3": the trailing number counts.
  const sem = Number(String(data.semester || '').match(/(\d+)\s*$/)?.[1]);
  if (data.semester && sem > info.years * 2) {
    throw new HttpError(400, `${data.program} is a ${info.years}-year programme with ${info.years * 2} semesters; semester ${data.semester} does not exist`);
  }
  return data;
}

/** Brings the level of existing courses, students and fee structures in line with the programme rules. */
export async function syncProgramLevels(only?: string) {
  const map = await programInfoMap();
  await Promise.all(Object.entries(map).filter(([name]) => !only || name === only).flatMap(([program, { level }]) =>
    [Course, User, FeeStructure].map((M: any) => M.updateMany({ program, level: { $ne: level } }, { level }))));
}
