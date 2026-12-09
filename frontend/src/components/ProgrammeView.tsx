import { useEffect, useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { schemeOf, schemeTotal } from './syllabus';
import { useFetch, Card, Button, Input, Select, Loading, Empty, toast, errMsg } from './ui';

export const TAG_SUGGESTIONS = ['Lab', 'Elective 1', 'Elective 2', 'Choose one', 'Internship', 'Project', 'Finance', 'HR', 'Marketing'];
// Codes are unique across programmes, so "Paper 2.1" of BCA is stored as "BCA 2.1" and shown as "Paper 2.1".
const paperCode = (code: string) => code.replace(/^[A-Z]+\s+(\d+\.\d+)$/, 'Paper $1');
// "3", "Sem 3" and "Semester 3" all show as "Semester 3".
const semLabel = (s: string) => { const n = s.match(/^(?:sem(?:ester)?\.?\s*)?(\d+)$/i)?.[1]; return n ? `Semester ${n}` : s; };
const tagClass = (t: string) => (/lab|practical/i.test(t) ? 'bg-teal-50 text-teal-800'
  : /finance/i.test(t) ? 'bg-emerald-50 text-emerald-800'
  : /^hr$|human/i.test(t) ? 'bg-primary-50 text-primary'
  : /marketing/i.test(t) ? 'bg-rose-50 text-rose-800'
  : /elective|choose/i.test(t) ? 'bg-indigo-50 text-indigo-800'
    : /intern|thesis|project|training|credit/i.test(t) ? 'bg-amber-50 text-amber-800' : 'bg-canvas text-ink-soft');

/** "Assessment: MSE 40 + ESE 60 for each theory paper; ..." built from the schemes of the papers shown. */
function assessmentNote(courses: any[]) {
  const seen = new Map<string, string>();
  courses.forEach((c) => {
    const s = schemeOf(c);
    const text = s.map((p) => `${p.max} marks ${p.label ? `(${p.label})` : p.key}`).join(' + ') + ` = ${schemeTotal(s)}`;
    const kind = c.type === 'sessional' ? 'sessional / lab paper' : 'theory paper';
    if (!seen.has(kind)) seen.set(kind, text);
  });
  return [...seen].map(([kind, text]) => `${text} for each ${kind}`).join('; ');
}

/** Programme curriculum by semester: semester tabs, a heading, then each paper with code, title, subtitle, tag and description. */
export default function ProgrammeView({ programs, onEdit }: { programs: string[]; onEdit?: (id: string) => void }) {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const student = user.role === 'student';
  const [program, setProgram] = useState(student ? user.program || '' : '');
  useEffect(() => { if (!program && !student && programs.length) setProgram(programs[0]); }, [programs, program, student]);
  const { data, loading, setData } = useFetch(student || program ? '/courses/curriculum' : null, program ? { program } : undefined);
  const [sem, setSem] = useState('');
  const [editTitle, setEditTitle] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const courses: any[] = data?.courses || [];
  const semesters = [...new Set(courses.map((c) => c.semester || 'Other'))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const current = semesters.includes(sem) ? sem : semesters[0];
  useEffect(() => { setEditTitle(null); }, [current, program]);
  // Ungrouped (core) papers first, then each group under its sub-heading; code order within each.
  const list = courses.filter((c) => (c.semester || 'Other') === current)
    .sort((a, b) => (a.group ? 1 : 0) - (b.group ? 1 : 0) || (a.group || '').localeCompare(b.group || '') || a.code.localeCompare(b.code, undefined, { numeric: true }));
  const title = (data?.titles || []).find((t) => t.program === (data?.program || program) && t.semester === current)?.title || '';

  const saveTitle = async () => {
    setBusy(true);
    try {
      await api.put('/courses/semester-title', { program: data.program || program, semester: current, title: editTitle });
      setData({ ...data, titles: [...data.titles.filter((t) => !(t.program === (data.program || program) && t.semester === current)), { program: data.program || program, semester: current, title: editTitle }] });
      setEditTitle(null); toast('Semester heading saved');
    } catch (e) { errMsg(e); } finally { setBusy(false); }
  };

  return (
    <div>
      {!student && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-soft">Programme</span>
          <Select className="!w-48" value={program} onChange={(e) => { setProgram(e.target.value); setSem(''); }} placeholder={programs.length ? undefined : 'No programmes'} options={programs} />
        </div>
      )}
      {loading ? <Loading /> : !courses.length ? (
        <Empty title={student && !program ? 'Your programme is not set on your profile' : `No papers added for ${program || 'this programme'} yet`}
          hint={admin && 'Add courses with this programme and a semester to build the curriculum.'} />
      ) : (
        <>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist">
            {semesters.map((s) => (
              <button key={s} role="tab" aria-selected={s === current} onClick={() => setSem(s)}
                className={`rounded-md px-5 py-2.5 text-[15px] font-semibold transition-colors ${s === current ? 'bg-red-900 text-white shadow-sm' : 'bg-canvas text-ink-soft hover:bg-primary-50 hover:text-ink'}`}>
                {semLabel(s)}
              </button>
            ))}
          </div>

          <Card>
            <h3 className="text-[19px] font-semibold">{semLabel(current)}</h3>
            {editTitle !== null ? (
              <div className="mt-1 flex max-w-xl items-center gap-2">
                <Input autoFocus value={editTitle} onChange={(e) => setEditTitle(e.target.value)} placeholder="Foundations of management and economics"
                  onKeyDown={(e) => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') setEditTitle(null); }} />
                <Button size="sm" onClick={saveTitle} loading={busy} aria-label="Save heading"><Check size={14} /></Button>
                <Button size="sm" variant="ghost" onClick={() => setEditTitle(null)} aria-label="Cancel"><X size={14} /></Button>
              </div>
            ) : (
              <p className="mt-0.5 flex items-center gap-2 font-medium text-ink-soft">
                {title || (admin && <span className="font-normal italic text-ink-faint">Add a heading for this semester</span>)}
                {admin && <button onClick={() => setEditTitle(title)} className="text-ink-faint hover:text-primary" aria-label="Edit semester heading"><Pencil size={13} /></button>}
              </p>
            )}

            <ul className="mt-3 divide-y divide-primary-100">
              {list.map((c, i) => (
                <li key={c._id} className={`grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[90px_1fr] ${c.group && c.group !== list[i - 1]?.group ? '!border-t-2 border-primary-200' : ''}`}>
                  {c.group && c.group !== list[i - 1]?.group && <p className="-mt-1 mb-1 text-[12px] font-semibold uppercase tracking-wider text-ink-soft sm:col-span-2">{c.group}</p>}
                  <span className="pt-0.5 text-[13px] font-bold tracking-wide text-blue-700">{paperCode(c.code)}</span>
                  <div>
                    <p className="flex flex-wrap items-center gap-x-2 text-[16px]">
                      <span className="font-semibold">{c.name}</span>
                      {c.paper && <span className="text-ink-soft">[{c.paper}]</span>}
                      {c.tag && <span className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${tagClass(c.tag)}`}>{c.tag}</span>}
                      {admin && onEdit && <button onClick={() => onEdit(c._id)} className="ml-auto text-ink-faint hover:text-primary" aria-label={`Edit ${c.code}`}><Pencil size={14} /></button>}
                    </p>
                    {c.description ? <p className="mt-1 text-[15px] text-ink-soft">{c.description}</p>
                      : admin && <p className="mt-1 text-sm italic text-ink-faint">No description yet</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[14px] text-ink-soft">Assessment: {assessmentNote(courses)}.</p>
        </>
      )}
    </div>
  );
}
