import { useMemo, useState } from 'react';
import api, { fileUrl } from '../api';
import { useFetch, Field, Input, Textarea, useMasters } from './ui';
import { SearchBox } from './listTools';

/** Extra fields a faculty member's form carries; `teaches` stays null until the papers list is touched. */
export const FACULTY_BLANK = { experienceYears: '', qualification: '', subjectsText: '', programs: [] as string[], linkedin: '', teaches: null as string[] | null, photoFile: null as File | null };
export const facultyEditState = (u: any) => ({ ...FACULTY_BLANK, ...u, subjectsText: (u.subjects || []).join(', '), programs: u.programs || [], teaches: null, photoFile: null });

/** Body fields for /users (subjects as comma text; the server splits it). Removes form-only keys. */
export function facultyBody(body: any) {
  const { subjectsText, teaches: _t, photoFile: _p, ...rest } = body;
  if (body.role === 'faculty') return { ...rest, subjects: subjectsText ?? '' };
  const { experienceYears: _e, qualification: _q, programs: _g, linkedin: _l, ...other } = rest; // not for students, staff or admins
  return other;
}

/** After the user is saved: link the papers taught and upload the photo. Returns a note for the toast. */
export async function saveFacultyExtras(id: string, edit: any) {
  if (edit.role !== 'faculty') return '';
  const notes: string[] = [];
  if (edit.teaches) {
    const { data } = await api.put(`/users/${id}/courses`, { courses: edit.teaches });
    notes.push(`${data.total} paper${data.total === 1 ? '' : 's'} linked`);
  }
  if (edit.photoFile) {
    const fd = new FormData(); fd.append('photo', edit.photoFile);
    await api.post(`/users/${id}/photo`, fd);
    notes.push('photo updated');
  }
  return notes.length ? ` ${notes.join(', ')}.` : '';
}

const semNum = (s?: string) => Number(String(s || '').match(/(\d+)\s*$/)?.[1] || 99);

/** Profile (experience, programmes, qualification, subjects, LinkedIn, photo) and the papers this faculty member teaches. */
export function FacultyProfileFields({ edit, setEdit }: { edit: any; setEdit: (e: any) => void }) {
  const masters = useMasters();
  const courses = useFetch<any[]>('/courses');
  const [q, setQ] = useState('');
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });
  const all = courses.data || [];
  // Until the list is touched, the papers already linked to this faculty member are ticked.
  const teaches: string[] = edit.teaches ?? all.filter((c) => edit._id && c.faculty?._id === edit._id).map((c) => c._id);
  const toggleProgram = (p) => setEdit({ ...edit, programs: edit.programs.includes(p) ? edit.programs.filter((x) => x !== p) : [...edit.programs, p] });
  const toggleCourse = (id) => setEdit({ ...edit, teaches: teaches.includes(id) ? teaches.filter((x) => x !== id) : [...teaches, id] });
  // Papers of the chosen programmes (all papers if none chosen), ticked ones always listed; grouped by programme and semester.
  const list = useMemo(() => {
    const rx = q.trim().toLowerCase();
    return all.filter((c) => teaches.includes(c._id) || ((!edit.programs.length || edit.programs.includes(c.program))
      && (!rx || `${c.code} ${c.name}`.toLowerCase().includes(rx))))
      .sort((a, b) => (a.program || '').localeCompare(b.program || '') || semNum(a.semester) - semNum(b.semester) || a.code.localeCompare(b.code, undefined, { numeric: true }));
  }, [all, teaches, edit.programs, q]);
  const preview = edit.photoFile ? URL.createObjectURL(edit.photoFile) : edit.photo ? fileUrl(edit.photo) : '';

  return (
    <fieldset className="grid gap-4 rounded-md border border-primary-100 p-3 sm:col-span-2 sm:grid-cols-2">
      <legend className="px-1 text-[13px] font-semibold text-primary">Faculty profile (shown on the Faculty page)</legend>
      <Field label="Experience (years)"><Input type="number" min={0} value={edit.experienceYears ?? ''} onChange={set('experienceYears')} /></Field>
      <Field label="Programmes taught">
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
          {masters.programs.map((p) => <label key={p} className="flex items-center gap-1.5 text-[14px]"><input type="checkbox" className="h-4 w-4 accent-[#062a52]" checked={edit.programs.includes(p)} onChange={() => toggleProgram(p)} />{p}</label>)}
        </div>
      </Field>
      <Field label="Highest qualification" className="sm:col-span-2"><Textarea rows={2} value={edit.qualification || ''} onChange={set('qualification')} placeholder="Ph.D. in ... from ... University" /></Field>
      <Field label="Subjects taught" hint="Separate with commas, e.g. Python, C Programming, Data Structures" className="sm:col-span-2"><Input value={edit.subjectsText || ''} onChange={set('subjectsText')} /></Field>
      <Field label="LinkedIn profile"><Input type="url" value={edit.linkedin || ''} onChange={set('linkedin')} placeholder="https://www.linkedin.com/in/..." /></Field>
      <Field label="Photo" hint="JPG, PNG or WebP">
        <div className="flex items-center gap-3">
          {preview && <img src={preview} alt="" className="h-12 w-12 rounded object-cover object-top" />}
          <input type="file" accept=".jpg,.jpeg,.png,.webp" className="text-sm" onChange={(e) => setEdit({ ...edit, photoFile: e.target.files?.[0] || null })} />
        </div>
      </Field>
      <Field label={`Papers taught (${teaches.length})`} hint="Ticking a paper makes this faculty member its teacher (attendance, marks, lesson plan). A paper taught by someone else moves to this faculty member." className="sm:col-span-2">
        <SearchBox placeholder="Search papers by code or name" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mt-2 max-h-64 overflow-y-auto rounded-md border border-primary-100">
          {courses.loading ? <p className="p-3 text-sm text-ink-faint">Loading papers...</p> : !list.length ? <p className="p-3 text-sm text-ink-faint">No papers match.</p> : list.map((c, i) => {
            const head = `${c.program || 'Other'} · ${c.semester || '-'}`;
            const prev = list[i - 1] && `${list[i - 1].program || 'Other'} · ${list[i - 1].semester || '-'}`;
            const other = c.faculty && c.faculty._id !== edit._id ? c.faculty.name : '';
            return (
              <div key={c._id}>
                {head !== prev && <p className="sticky top-0 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary">{head}</p>}
                <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-[14px] hover:bg-sand-50">
                  <input type="checkbox" className="h-4 w-4 accent-[#062a52]" checked={teaches.includes(c._id)} onChange={() => toggleCourse(c._id)} />
                  <b className="w-20 shrink-0 font-semibold text-blue-700">{c.code}</b><span className="flex-1">{c.name}</span>
                  {other && <span className="text-xs text-ink-faint">now: {other}</span>}
                </label>
              </div>
            );
          })}
        </div>
      </Field>
    </fieldset>
  );
}
