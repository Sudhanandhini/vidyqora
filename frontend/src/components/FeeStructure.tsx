import { useState } from 'react';
import { Plus, X, Pencil, Trash2, Send } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { feeNote } from './FeeAssign';
import { useFetch, Card, Button, Modal, Field, Input, Select, MasterSelect, useMasters, programInfo, programHint, Loading, Empty, Badge, isoDate, toast, errMsg } from './ui';

/** Fee structure of a programme for one session: components with one amount per year (0 = not charged that year). */
export interface FeeComponent { name: string; amounts: (number | string)[]; optional?: boolean; note?: string }
export interface FeeStructureDoc { _id?: string; program: string; academicYear: string; level?: string; years: number; components: FeeComponent[]; note?: string; updatedAt?: string }

const rs = (n: unknown) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
const yearLabel = (i: number) => `${ORD[i] || `Year ${i + 1}`} year`;
const sum = (xs: (number | string)[]) => xs.reduce<number>((t, x) => t + Number(x || 0), 0);
const oneTime = (c: FeeComponent) => c.amounts.filter((a) => Number(a) > 0).length === 1 && Number(c.amounts[0]) > 0 && c.amounts.length > 1;

/** Year-by-year totals: academic (without optional components) and with optional ones. */
export function totals(s: FeeStructureDoc) {
  const yrs = Array.from({ length: s.years }, (_, i) => i);
  const col = (list: FeeComponent[]) => yrs.map((i) => sum(list.map((c) => c.amounts[i] || 0)));
  const academic = col(s.components.filter((c) => !c.optional));
  const all = col(s.components);
  return { academic, all, academicTotal: sum(academic), allTotal: sum(all), hasOptional: s.components.some((c) => c.optional) };
}

/** The component x year table, styled after the published brochure table. */
export function FeeStructureTable({ s }: { s: FeeStructureDoc }) {
  const t = totals(s);
  const yrs = Array.from({ length: s.years }, (_, i) => i);
  const amt = (a: unknown) => (Number(a) > 0 ? rs(a) : <span className="text-ink-faint">—</span>);
  return (
    <div className="overflow-x-auto rounded-xl border border-primary-100">
      <table className="w-full min-w-[560px] text-[14px]">
        <thead>
          <tr className="bg-primary-900 text-left text-[12px] font-semibold uppercase tracking-wide text-white">
            <th className="px-4 py-3.5">Fee component</th>
            {yrs.map((i) => <th key={i} className="px-4 py-3.5 text-right">{yearLabel(i)}</th>)}
            <th className="px-4 py-3.5 text-right">{s.years}-year total</th>
          </tr>
        </thead>
        <tbody>
          {s.components.map((c, k) => (
            <tr key={k} className={`border-t border-primary-50 ${c.optional ? 'bg-sand-50' : k % 2 ? 'bg-canvas/60' : 'bg-white'}`}>
              <td className="px-4 py-3.5">
                <span className="font-medium">{c.name}</span>{oneTime(c) && !/one-time/i.test(c.name) && <span className="text-ink-soft"> (one-time)</span>}
                {c.optional && <span className="ml-2"><Badge tone="amber">Optional</Badge></span>}
                {c.note && <p className="text-xs text-ink-faint">{c.note}</p>}
              </td>
              {yrs.map((i) => <td key={i} className="px-4 py-3.5 text-right tabular-nums">{amt(c.amounts[i])}</td>)}
              <td className="px-4 py-3.5 text-right font-semibold tabular-nums">{rs(sum(c.amounts))}</td>
            </tr>
          ))}
          <tr className="border-t border-primary-100 bg-red-50/60 font-semibold">
            <td className="px-4 py-3.5">{t.hasOptional ? 'Academic fee (without optional)' : 'Total'}</td>
            {t.academic.map((v, i) => <td key={i} className="px-4 py-3.5 text-right tabular-nums">{rs(v)}</td>)}
            <td className="px-4 py-3.5 text-right font-bold tabular-nums">{rs(t.academicTotal)}</td>
          </tr>
          {t.hasOptional && (
            <tr className="border-t border-primary-50 bg-white font-semibold">
              <td className="px-4 py-3.5">Total with optional</td>
              {t.all.map((v, i) => <td key={i} className="px-4 py-3.5 text-right tabular-nums">{rs(v)}</td>)}
              <td className="px-4 py-3.5 text-right font-bold tabular-nums">{rs(t.allTotal)}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/** Year-wise payment breakdown and what the fee covers. */
function Breakdown({ s }: { s: FeeStructureDoc }) {
  const t = totals(s);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="overflow-hidden rounded-xl border border-primary-100">
        <p className="bg-primary-900 px-4 py-2.5 text-[13px] font-semibold text-white">When {s.program} fee falls due (academic fee, without optional)</p>
        <table className="w-full text-[14px]">
          <tbody>
            {t.academic.map((v, i) => (
              <tr key={i} className="border-t border-primary-50">
                <td className="px-4 py-2.5">Year {i + 1}{s.years > 1 && ` (Semesters ${i * 2 + 1} & ${i * 2 + 2})`}{i === 0 && <span className="text-ink-soft"> — at admission</span>}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{rs(v)}</td>
              </tr>
            ))}
            <tr className="border-t border-primary-100 bg-canvas font-semibold"><td className="px-4 py-2.5">Total</td><td className="px-4 py-2.5 text-right tabular-nums">{rs(t.academicTotal)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-primary-100 p-4">
        <p className="mb-2 font-semibold">What is included</p>
        <ul className="space-y-1.5 text-[14px]">
          {s.components.filter((c) => !c.optional).map((c) => <li key={c.name} className="flex gap-2"><span className="text-green-700">✓</span><span><b className="font-medium">{c.name}</b>{oneTime(c) ? ' — charged once, in the first year' : ' — charged each year it is listed'}{c.note && `. ${c.note}`}</span></li>)}
        </ul>
        {t.hasOptional && (
          <>
            <p className="mb-1 mt-3 text-[13px] text-ink-soft">Not included (charged only if you choose it):</p>
            <ul className="space-y-1 text-[14px]">
              {s.components.filter((c) => c.optional).map((c) => <li key={c.name} className="flex gap-2"><span className="text-ink-faint">○</span><span>{c.name} — {rs(c.amounts.find((a) => Number(a) > 0))} per year{c.note && `. ${c.note}`}</span></li>)}
            </ul>
          </>
        )}
        {s.note && <p className="mt-3 rounded-md bg-sand-50 px-3 py-2 text-[13px] text-ink-soft">{s.note}</p>}
      </div>
    </div>
  );
}

/** "At a glance" card for one programme. */
function GlanceCard({ s, active, onClick }: { s: FeeStructureDoc; active: boolean; onClick: () => void }) {
  const t = totals(s);
  const opt = s.components.filter((c) => c.optional).map((c) => c.name.replace(/ fee$/i, '').toLowerCase());
  return (
    <button type="button" onClick={onClick} className={`flex flex-col rounded-xl border bg-white p-4 text-left shadow-panel transition-colors ${active ? 'border-primary ring-1 ring-primary' : 'border-primary-100 hover:border-primary-300'}`}>
      {s.level && <span className="text-[11px] font-semibold uppercase tracking-wider text-red-800">{s.level}</span>}
      <span className="font-serif text-[22px] font-semibold leading-tight text-primary">{s.program}</span>
      <span className="text-xs text-ink-faint">{s.academicYear && `Session ${s.academicYear} · `}{s.years} year{s.years > 1 ? 's' : ''}</span>
      <span className="mt-3 text-xs text-ink-soft">Total academic fee ({s.years} year{s.years > 1 ? 's' : ''})</span>
      <span className="font-serif text-[26px] font-semibold leading-tight">{rs(t.academicTotal)}</span>
      {!!opt.length && <span className="text-xs text-ink-faint">Excludes optional {opt.join(', ')}</span>}
      <dl className="mt-3 space-y-1 border-t border-primary-50 pt-2 text-[13px]">
        {t.academic.map((v, i) => <div key={i} className="flex justify-between"><dt className="text-ink-soft">{yearLabel(i)}</dt><dd className="tabular-nums">{rs(v)}</dd></div>)}
      </dl>
      <span className="mt-3 text-[13px] font-medium text-primary">View fee details →</span>
    </button>
  );
}

const TEMPLATE = (years: number): FeeComponent[] => [
  { name: 'Registration fee', amounts: Array.from({ length: years }, (_, i) => (i ? 0 : '')), note: 'Covers uniform and library' },
  { name: 'Tuition fee', amounts: Array(years).fill('') },
  { name: 'Examination fee', amounts: Array(years).fill('') },
  { name: 'Hostel fee', amounts: Array(years).fill(''), optional: true, note: 'Only for students who opt for the hostel' },
];

/** Create / edit form: programme, session, duration and the component grid with live totals. */
function Editor({ value, onClose, onSaved }: { value: FeeStructureDoc; onClose: () => void; onSaved: (s: FeeStructureDoc) => void }) {
  const masters = useMasters();
  const [s, setS] = useState<FeeStructureDoc>(value);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof FeeStructureDoc) => (e) => setS({ ...s, [k]: e.target.value });
  // Added years copy the last year's amount, except one-time fees (charged in year 1 only), which get 0.
  const resize = (x: FeeStructureDoc, years: number): FeeStructureDoc => ({ ...x, years, components: x.components.map((c) => ({ ...c,
    amounts: Array.from({ length: years }, (_, i) => c.amounts[i] ?? (oneTime(c) ? 0 : c.amounts[c.amounts.length - 1] ?? '')) })) });
  const setYears = (e) => setS(resize(s, Number(e.target.value)));
  // A programme with fixed rules sets the level and duration (BBA: UG, 3 years; MBA: PG, 2 years).
  const info = programInfo(masters, s.program);
  const setProgram = (e) => {
    const i = programInfo(masters, e.target.value);
    setS(i ? { ...resize(s, i.years), program: e.target.value, level: i.level } : { ...s, program: e.target.value });
  };
  const setComp = (k: number, patch: Partial<FeeComponent>) => setS({ ...s, components: s.components.map((c, j) => (j === k ? { ...c, ...patch } : c)) });
  const setAmt = (k: number, i: number, v: string) => setComp(k, { amounts: s.components[k].amounts.map((a, j) => (j === i ? v : a)) });
  const t = totals(s);
  const yrs = Array.from({ length: s.years }, (_, i) => i);
  const grid = { gridTemplateColumns: `minmax(160px,1.6fr) repeat(${s.years}, minmax(90px,1fr)) 70px 28px` };

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const { data } = s._id ? await api.put(`/fees/structures/${s._id}`, s) : await api.post('/fees/structures', s);
      toast('Fee structure saved'); onSaved(data);
    } catch (err) { errMsg(err); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} wide title={s._id ? `Edit ${s.program} fee structure` : 'New fee structure'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button form="fs-form" type="submit" loading={busy}>Save structure</Button></>}>
      <form id="fs-form" onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Programme" className="sm:col-span-2" hint={!masters.programs.length && 'Add programmes under Academic setup to pick from a list.'}>
            {masters.programs.length ? <MasterSelect required list={masters.programs} value={s.program} onChange={setProgram} placeholder="Choose a programme" />
              : <Input required value={s.program} onChange={setProgram} placeholder="BBA" />}
          </Field>
          <Field label="Level"><MasterSelect list={masters.levels.length ? masters.levels : ['UG', 'PG']} value={s.level} onChange={set('level')} placeholder="—" disabled={!!info} /></Field>
          <Field label="Session"><Input value={s.academicYear} onChange={set('academicYear')} placeholder="2026-27" /></Field>
          <Field label="Duration"><Select value={s.years} onChange={setYears} disabled={!!info} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} year${n > 1 ? 's' : ''}` }))} /></Field>
        </div>
        {info && <p className="-mt-2 text-xs text-ink-faint">{programHint(info)}. Change it under Academic setup &gt; Programs.</p>}

        <fieldset className="rounded-md border border-primary-100 p-3">
          <legend className="px-1 text-[13px] font-semibold text-primary">Fee components (amounts in ₹ per year; 0 = not charged that year)</legend>
          <div className="overflow-x-auto">
            <div className="min-w-[560px]">
              <div className="mb-1 grid gap-2 text-xs font-medium text-ink-soft" style={grid}>
                <span>Component</span>{yrs.map((i) => <span key={i}>Year {i + 1}</span>)}<span>Optional</span><span />
              </div>
              <datalist id="fee-types">{masters.feeTypes.map((x) => <option key={x} value={x} />)}</datalist>
              {s.components.map((c, k) => (
                <div key={k} className="mb-2 grid items-center gap-2" style={grid}>
                  <Input required list="fee-types" value={c.name} onChange={(e) => setComp(k, { name: e.target.value })} placeholder="Tuition fee" />
                  {yrs.map((i) => <Input key={i} type="number" min={0} value={c.amounts[i] ?? ''} onChange={(e) => setAmt(k, i, e.target.value)} placeholder="0" />)}
                  <input type="checkbox" className="h-4 w-4 justify-self-center accent-primary" checked={!!c.optional} onChange={(e) => setComp(k, { optional: e.target.checked })} aria-label="Optional" />
                  <button type="button" onClick={() => setS({ ...s, components: s.components.filter((_, j) => j !== k) })} className="text-ink-faint hover:text-red-700" aria-label="Remove component"><X size={16} /></button>
                </div>
              ))}
              <div className="mt-1 grid gap-2 border-t border-primary-50 pt-2 text-[13px] font-semibold" style={grid}>
                <span>Academic total {rs(t.academicTotal)}</span>{t.academic.map((v, i) => <span key={i} className="tabular-nums">{rs(v)}</span>)}
              </div>
            </div>
          </div>
          <Button type="button" size="sm" variant="secondary" className="mt-2" onClick={() => setS({ ...s, components: [...s.components, { name: '', amounts: Array(s.years).fill('') }] })}><Plus size={14} />Add component</Button>
        </fieldset>
        <Field label="Note" hint="Shown under the structure, e.g. scholarship or instalment terms"><Input value={s.note || ''} onChange={set('note')} /></Field>
      </form>
    </Modal>
  );
}

/** Charge one year of a structure to a batch of the programme's students. */
function ApplyModal({ s, onClose }: { s: FeeStructureDoc; onClose: () => void }) {
  const masters = useMasters();
  const [f, setF] = useState({ year: '1', batch: '', section: '', dueDate: isoDate(new Date(Date.now() + 15 * 864e5)), includeOptional: false });
  const [busy, setBusy] = useState(false);
  const y = Number(f.year) - 1;
  const lines = s.components.filter((c) => (f.includeOptional || !c.optional) && Number(c.amounts[y]) > 0);
  const apply = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const { data } = await api.post(`/fees/structures/${s._id}/apply`, f);
      toast(data.created ? `Fees added for ${data.students} student${data.students === 1 ? '' : 's'}.${feeNote(data)}` : 'Every matching student already has these fees.');
      onClose();
    } catch (err) { errMsg(err); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} title={`Apply ${s.program} fees to a batch`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button form="fs-apply" type="submit" loading={busy} disabled={!lines.length}>Add fees</Button></>}>
      <form id="fs-apply" onSubmit={apply} className="grid gap-4 sm:grid-cols-2">
        <Field label="Year of study"><Select value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} options={Array.from({ length: s.years }, (_, i) => ({ value: String(i + 1), label: yearLabel(i) }))} /></Field>
        <Field label="Due date"><Input type="date" required value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
        <Field label="Batch"><MasterSelect required list={masters.batches} value={f.batch} onChange={(e) => setF({ ...f, batch: e.target.value })} /></Field>
        <Field label="Section" hint="Blank for all sections"><MasterSelect list={masters.sections} value={f.section} onChange={(e) => setF({ ...f, section: e.target.value })} placeholder="All sections" /></Field>
        {s.components.some((c) => c.optional) && (
          <label className="flex items-center gap-2 text-[14px] sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-primary" checked={f.includeOptional} onChange={(e) => setF({ ...f, includeOptional: e.target.checked })} />Include optional components (hostel etc.) for everyone</label>
        )}
        <div className="rounded-md bg-canvas p-3 text-[14px] sm:col-span-2">
          <p className="mb-1 text-xs font-medium text-ink-soft">Each {s.program} student in the batch is charged</p>
          {lines.length ? lines.map((c) => <p key={c.name} className="flex justify-between"><span>{c.name}</span><span className="tabular-nums">{rs(c.amounts[y])}</span></p>) : <p className="text-ink-faint">Nothing is charged in this year.</p>}
          {!!lines.length && <p className="mt-1 flex justify-between border-t border-primary-100 pt-1 font-semibold"><span>Total</span><span className="tabular-nums">{rs(sum(lines.map((c) => c.amounts[y])))}</span></p>}
          <p className="mt-2 text-xs text-ink-faint">Students who already have the same fee for this year are skipped.</p>
        </div>
      </form>
    </Modal>
  );
}

/** Fee structure tab of the Fees page. Admin creates and edits; staff can apply; students see their programme's structure. */
export default function FeeStructures() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const isOffice = ['admin', 'staff'].includes(user.role);
  const { data, loading, reload } = useFetch<FeeStructureDoc[]>('/fees/structures');
  const [sel, setSel] = useState<string | null>(null);
  const [edit, setEdit] = useState<FeeStructureDoc | null>(null);
  const [apply, setApply] = useState<FeeStructureDoc | null>(null);
  if (loading || !data) return <Loading />;
  const current = data.find((s) => s._id === sel) || data[0];
  const remove = async (s: FeeStructureDoc) => {
    if (!window.confirm(`Delete the ${s.program} ${s.academicYear} fee structure? Fees already assigned to students are kept.`)) return;
    try { await api.delete(`/fees/structures/${s._id}`); toast('Fee structure deleted'); setSel(null); reload(); } catch (e) { errMsg(e); }
  };
  const blank = (): FeeStructureDoc => ({ program: '', academicYear: '', level: '', years: 3, components: TEMPLATE(3) });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider text-red-800">Fee structure{current?.academicYear && ` · ${current.academicYear}`}</p>
          <p className="text-ink-soft">{isOffice ? 'Programme-wise fee, year by year. Apply a year to a batch to create the fee dues.' : 'Your programme fee, year by year, so you can see exactly what is due and when.'}</p>
        </div>
        {isAdmin && <Button onClick={() => setEdit(blank())}><Plus size={16} />New structure</Button>}
      </div>

      {!data.length ? (
        <Card><Empty title={isOffice ? 'No fee structures yet' : 'No fee structure has been published for your programme'} hint={isAdmin && 'Create one per programme and session, then apply it to a batch.'} /></Card>
      ) : (
        <>
          {data.length > 1 && (
            <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {data.map((s) => <GlanceCard key={s._id} s={s} active={s._id === current._id} onClick={() => setSel(s._id!)} />)}
            </div>
          )}
          <Card>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                {current.level && <p className="text-[11px] font-semibold uppercase tracking-wider text-red-800">{current.level} · {current.years} years</p>}
                <h2 className="font-serif text-[26px] font-semibold leading-tight">{current.program} Fee Structure{current.academicYear && `, ${current.academicYear}`}</h2>
                <p className="text-[13px] text-ink-soft">{current.program} fee structure (amounts in ₹)</p>
              </div>
              {isOffice && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setApply(current)}><Send size={14} />Apply to batch</Button>
                  {isAdmin && <Button size="sm" variant="secondary" onClick={() => setEdit(current)}><Pencil size={14} />Edit</Button>}
                  {isAdmin && <Button size="sm" variant="danger" onClick={() => remove(current)}><Trash2 size={14} />Delete</Button>}
                </div>
              )}
            </div>
            <FeeStructureTable s={current} />
            <div className="mt-6"><Breakdown s={current} /></div>
          </Card>
        </>
      )}

      {edit && <Editor value={edit} onClose={() => setEdit(null)} onSaved={(s) => { setEdit(null); setSel(s._id!); reload(); }} />}
      {apply && <ApplyModal s={apply} onClose={() => setApply(null)} />}
    </>
  );
}
