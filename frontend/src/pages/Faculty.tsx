import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Linkedin } from 'lucide-react';
import { fileUrl } from '../api';
import { useAuth } from '../context/AuthContext';
import { useFetch, PageHeader, Loading, Empty } from '../components/ui';

/** "Department of Management" -> "Management" for the filter chips. */
const shortDept = (d: string) => d.replace(/^department of\s+/i, '');
const initials = (n: string) => n.replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const joinAnd = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function FacultyCard({ f, admin }: { f: any; admin: boolean }) {
  const label = 'text-[11.5px] font-medium uppercase tracking-wider text-ink-soft';
  const incomplete = !f.qualification && !f.subjects?.length;
  return (
    <article className="flex flex-col rounded-xl border border-primary-100 bg-white p-5 shadow-panel">
      <div className="flex items-center gap-5 border-b border-primary-100 pb-5">
        <div className="h-[120px] w-[120px] shrink-0 overflow-hidden rounded-lg border border-primary-100 bg-canvas">
          {f.photo ? <img src={fileUrl(f.photo)} alt={f.name} className="h-full w-full object-cover object-top" />
            : <span className="flex h-full items-center justify-center font-serif text-3xl text-primary-300">{initials(f.name)}</span>}
        </div>
        <div className="min-w-0">
          <h3 className="font-serif text-[21px] leading-tight">{f.name}</h3>
          <span className="mt-1.5 inline-block rounded bg-sand-100 px-2 py-0.5 text-[13px] text-sand-600">{f.designation || 'Faculty'}</span>
          {f.department && <p className="mt-1.5 text-[14px] text-ink-soft">{f.department}</p>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div><p className={label}>Experience</p><p className="font-semibold">{f.experienceYears != null ? `${f.experienceYears} year${f.experienceYears === 1 ? '' : 's'}` : '-'}</p></div>
        <div><p className={label}>Programs</p><p className="font-semibold">{f.programs?.length ? f.programs.join(' · ') : '-'}</p></div>
      </div>
      {f.qualification && <><p className={`${label} mt-4`}>Highest qualification</p><p className="mt-1 text-[14px] font-medium">{f.qualification}</p></>}
      {!!f.subjects?.length && (
        <>
          <p className={`${label} mt-4`}>Subjects taught</p>
          <ul className="mt-2 flex flex-wrap gap-2">{f.subjects.map((s) => <li key={s} className="rounded-full bg-canvas px-3 py-1 text-[13px]">{s}</li>)}</ul>
        </>
      )}
      <p className={`${label} mt-4`}>Papers at the institute</p>
      {f.courses.length ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {f.courses.map((c) => (
            <li key={c._id} className="rounded-md border border-primary-100 px-2.5 py-1 text-[13px]" title={[c.program, c.semester].filter(Boolean).join(' · ')}>
              <b className="font-semibold text-blue-700">{c.code}</b> {c.name}
            </li>
          ))}
        </ul>
      ) : <p className="mt-1 text-[13px] text-ink-faint">No papers linked yet{admin && ' (Users › Faculty › Edit › Papers taught)'}</p>}

      <div className="mt-auto flex items-end justify-between gap-2 pt-5">
        {admin && incomplete ? <span className="text-xs text-red-700">Profile incomplete: only admins see this card</span> : <span />}
        {f.linkedin && (
          <a href={f.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-primary-100 px-3 py-1.5 text-[13px] font-medium hover:bg-canvas">
            <Linkedin size={15} />LinkedIn
          </a>
        )}
      </div>
    </article>
  );
}

/** Faculty directory by department: who teaches, their background, and the papers each one is linked to. */
export default function Faculty() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const { data, loading } = useFetch<any[]>('/faculty');
  const [dept, setDept] = useState('');
  if (loading || !data) return <Loading />;
  const depts = [...new Set(data.map((f) => f.department || 'Other'))].sort();
  const shown = depts.filter((d) => !dept || d === dept);
  const chip = (active: boolean) => `rounded-full border px-4 py-2 text-[14px] transition-colors ${active ? 'border-red-900 bg-red-900 text-white' : 'border-primary-200 bg-white hover:border-primary-400'}`;

  return (
    <>
      <PageHeader title="Faculty" subtitle="Who teaches each programme, their qualifications and experience, and the papers they take."
        actions={admin && <Link to="/users" className="text-sm font-medium text-primary underline">Edit profiles under Users › Faculty</Link>} />
      {!data.length ? <Empty title="No faculty profiles yet" hint={admin && 'Add faculty under Users and fill in their profile.'} /> : (
        <>
          <div className="mb-8 flex flex-wrap items-center gap-2 rounded-lg bg-sand-50 px-4 py-3">
            <span className="mr-1 text-[14px] text-ink-soft">Show faculty by department:</span>
            <button className={chip(!dept)} onClick={() => setDept('')}>All departments ({data.length})</button>
            {depts.map((d) => <button key={d} className={chip(dept === d)} onClick={() => setDept(d)}>{shortDept(d)} ({data.filter((f) => (f.department || 'Other') === d).length})</button>)}
          </div>
          {shown.map((d) => {
            const people = data.filter((f) => (f.department || 'Other') === d);
            const programs = [...new Set(people.flatMap((f) => f.programs || []))].sort();
            const subjects = [...new Set(people.flatMap((f) => f.subjects || []))];
            return (
              <section key={d} className="mb-12">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-3xl">
                    <h2 className="font-serif text-[30px] leading-tight">{d}</h2>
                    <p className="mt-2 text-ink-soft">
                      {programs.length > 0 && <>Teaches the {joinAnd(programs)} programme{programs.length > 1 ? 's' : ''}. </>}
                      {subjects.length > 0 && <>Current faculty cover {joinAnd(subjects.slice(0, 8))}{subjects.length > 8 ? ' and more' : ''}.</>}
                    </p>
                  </div>
                  <span className="text-sm text-ink-soft">{people.length} faculty member{people.length === 1 ? '' : 's'}</span>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">{people.map((f) => <FacultyCard key={f._id} f={f} admin={admin} />)}</div>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
