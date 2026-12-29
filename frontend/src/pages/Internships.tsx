import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Briefcase, MapPin, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api, getErrorMessage } from '../services/api';
import { defaultInternships, type InternshipPlacement } from '../data/internshipCatalog';
import { useAuthStore } from '../stores/authStore';

type PlacementForm = Omit<InternshipPlacement, 'opportunity_id'>;

interface ApplicationForm {
  applicantName: string;
  applicantEmail: string;
  yearOfStudy: string;
  cgpa: string;
  preferredDepartment: string;
  motivationNote: string;
}

const emptyPlacement: PlacementForm = {
  title: '',
  host_organization: '',
  location: '',
  sector: '',
  description: '',
  eligibility: '',
  status: 'published',
};

const emptyApplication: ApplicationForm = {
  applicantName: '',
  applicantEmail: '',
  yearOfStudy: '',
  cgpa: '',
  preferredDepartment: 'Tourism & Hotel Management',
  motivationNote: '',
};

export default function InternshipsPage({ onSignIn }: { onSignIn: () => void }) {
  const { user, isAuthenticated } = useAuthStore();
  const isAdmin = Boolean(user?.roles.includes('admin'));
  const isStudent = Boolean(user?.roles.some(role => role === 'student' || role === 'verified_student'));
  const [placements, setPlacements] = useState<InternshipPlacement[]>(defaultInternships);
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingPlacement, setEditingPlacement] = useState<InternshipPlacement | null>(null);
  const [placementEditorOpen, setPlacementEditorOpen] = useState(false);
  const [placementForm, setPlacementForm] = useState<PlacementForm>(emptyPlacement);
  const [applyingTo, setApplyingTo] = useState<InternshipPlacement | null>(null);
  const [applicationForm, setApplicationForm] = useState<ApplicationForm>(emptyApplication);
  const [formError, setFormError] = useState('');
  const [submissionNotice, setSubmissionNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const loadPlacements = useCallback(async () => {
    try {
      const response = await api.get<{
        success: boolean;
        data?: InternshipPlacement[];
      }>(isAdmin ? '/internships/admin/all' : '/internships');
      if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const merged = new Map(defaultInternships.map(placement => [placement.opportunity_id, placement]));
        response.data.data.forEach(placement => {
          merged.set(placement.opportunity_id, {
            ...placement,
            location: placement.location || 'Location details pending',
            sector: placement.sector || 'Tourism and Hotel Management',
            description: placement.description || '',
            eligibility: placement.eligibility || 'Contact the department for eligibility details.',
          });
        });
        setPlacements([...merged.values()]);
      }
    } catch {
      // The local catalog keeps the placement directory browsable if the API is offline.
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadPlacements();
  }, [loadPlacements]);

  const locations = useMemo(
    () => [...new Set(placements.map(placement => placement.location).filter(Boolean))].sort(),
    [placements],
  );
  const categories = useMemo(
    () => [...new Set(placements.flatMap(placement => placement.sector.split('·').map(category => category.trim())).filter(Boolean))].sort(),
    [placements],
  );
  const filteredPlacements = placements.filter(placement => {
    const searchText = `${placement.title} ${placement.host_organization} ${placement.location} ${placement.sector}`.toLowerCase();
    return (isAdmin || placement.status === 'published')
      && searchText.includes(query.trim().toLowerCase())
      && (locationFilter === 'all' || placement.location === locationFilter)
      && (categoryFilter === 'all' || placement.sector.split('·').some(category => category.trim() === categoryFilter));
  });

  const startApplication = (placement: InternshipPlacement) => {
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    if (!isStudent) return;
    setFormError('');
    setSubmissionNotice('');
    setApplicationForm({
      ...emptyApplication,
      applicantName: user?.displayName ?? '',
      applicantEmail: user?.email ?? '',
    });
    setApplyingTo(placement);
  };

  const submitApplication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!applyingTo) return;
    setBusy(true);
    setFormError('');
    try {
      await api.post(`/internships/${applyingTo.opportunity_id}/eligibility-application`, {
        ...applicationForm,
        yearOfStudy: Number(applicationForm.yearOfStudy),
        cgpa: Number(applicationForm.cgpa),
      });
      setSubmissionNotice('Your application was submitted successfully.');
      setApplyingTo(null);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const openPlacementEditor = (placement?: InternshipPlacement) => {
    setFormError('');
    setEditingPlacement(placement ?? null);
    setPlacementEditorOpen(true);
    setPlacementForm(placement ? {
      title: placement.title,
      host_organization: placement.host_organization,
      location: placement.location,
      sector: placement.sector,
      description: placement.description,
      eligibility: placement.eligibility,
      status: placement.status,
    } : emptyPlacement);
  };

  const savePlacement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      if (editingPlacement) {
        await api.patch(`/internships/admin/${editingPlacement.opportunity_id}`, placementForm);
      } else {
        await api.post('/internships/admin', placementForm);
      }
      setPlacementEditorOpen(false);
      setEditingPlacement(null);
      await loadPlacements();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const archivePlacement = async (placement: InternshipPlacement) => {
    if (!window.confirm(`Archive ${placement.host_organization}?`)) return;
    setBusy(true);
    try {
      await api.delete(`/internships/admin/${placement.opportunity_id}`);
      await loadPlacements();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-custom min-h-[65vh] py-10 md:py-14">
      <header className="mx-auto max-w-3xl text-center">
        <p className="editorial-kicker">Learn by doing</p>
        <h1 className="editorial-title mt-2 text-4xl sm:text-5xl">Internships &amp; Industry Placements</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-[1.75] text-text-secondary">
          Explore Ethiopian hospitality, aviation, heritage, and ecotourism placements. Review each location and eligibility notes before applying.
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-border bg-surface-sunken p-4 sm:p-5" aria-label="Filter internship placements">
        <div className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,0.75fr)_minmax(12rem,0.75fr)]">
          <label className="relative block">
            <span className="sr-only">Search placements</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-tertiary" />
            <input className="input pl-9" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search organization or field" />
          </label>
          <label>
            <span className="sr-only">Filter by location</span>
            <select className="input" value={locationFilter} onChange={event => setLocationFilter(event.target.value)}>
              <option value="all">All locations</option>
              {locations.map(location => <option key={location} value={location}>{location}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select className="input" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}>
              <option value="all">All categories</option>
              {categories.map(category => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-primary mt-4" onClick={() => openPlacementEditor()}>
            <Plus className="h-4 w-4" /> Add placement
          </button>
        )}
      </section>

      {submissionNotice && <p role="status" className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-800 dark:text-emerald-200">{submissionNotice}</p>}
      {formError && !applyingTo && !placementEditorOpen && (
        <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-200">{formError}</p>
      )}

      <section className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-label="Internship placements">
        {filteredPlacements.map(placement => (
          <article key={placement.opportunity_id} className="card flex min-w-0 flex-col p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-200">
                <Briefcase className="h-3.5 w-3.5" /> {placement.status}
              </span>
              {isAdmin && (
                <div className="flex gap-1">
                  <button type="button" className="rounded-md p-2 text-text-secondary hover:bg-surface-sunken" aria-label={`Edit ${placement.host_organization}`} onClick={() => openPlacementEditor(placement)}><Pencil className="h-4 w-4" /></button>
                  <button type="button" className="rounded-md p-2 text-text-secondary hover:bg-surface-sunken" aria-label={`Archive ${placement.host_organization}`} onClick={() => void archivePlacement(placement)}><Trash2 className="h-4 w-4" /></button>
                </div>
              )}
            </div>
            <h2 className="editorial-title mt-4 text-2xl leading-snug">{placement.host_organization}</h2>
            <p className="mt-2 flex items-start gap-2 text-sm text-text-secondary"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-700 dark:text-amber-300" />{placement.location}</p>
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Category</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{placement.sector}</p>
            </div>
            <p className="mt-4 flex-1 text-sm leading-[1.7] text-text-secondary">{placement.description}</p>
            <div className="mt-4 rounded-lg bg-surface-sunken p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-tertiary">Eligibility</p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{placement.eligibility}</p>
            </div>
            {!isAdmin && (
              <button
                type="button"
                className="btn btn-primary mt-5 w-full"
                disabled={placement.status !== 'published' || (isAuthenticated && !isStudent)}
                onClick={() => startApplication(placement)}
              >
                {isAuthenticated && !isStudent ? 'Student account required' : isAuthenticated ? 'Apply / Eligibility Form' : 'Sign in to apply'}
              </button>
            )}
          </article>
        ))}
        {filteredPlacements.length === 0 && <p className="col-span-full py-12 text-center text-text-secondary">No placements match these filters.</p>}
      </section>

      {applyingTo && (
        <Modal title={`Apply: ${applyingTo.host_organization}`} onClose={() => setApplyingTo(null)}>
          <form className="space-y-4" onSubmit={submitApplication}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required><input className="input" required value={applicationForm.applicantName} onChange={event => setApplicationForm({ ...applicationForm, applicantName: event.target.value })} /></Field>
              <Field label="Email" required><input className="input" type="email" required value={applicationForm.applicantEmail} onChange={event => setApplicationForm({ ...applicationForm, applicantEmail: event.target.value })} /></Field>
              <Field label="Year of study" required><select className="input" required value={applicationForm.yearOfStudy} onChange={event => setApplicationForm({ ...applicationForm, yearOfStudy: event.target.value })}><option value="">Select year</option>{[3, 4].map(year => <option key={year} value={year}>Year {year}</option>)}</select></Field>
              <Field label="Current CGPA" required><input className="input" type="number" min="0" max="4" step="0.01" required value={applicationForm.cgpa} onChange={event => setApplicationForm({ ...applicationForm, cgpa: event.target.value })} /></Field>
            </div>
            <Field label="Preferred department" required><input className="input" required value={applicationForm.preferredDepartment} onChange={event => setApplicationForm({ ...applicationForm, preferredDepartment: event.target.value })} /></Field>
            <Field label="Motivation note" required><textarea className="input min-h-28" required maxLength={3000} value={applicationForm.motivationNote} onChange={event => setApplicationForm({ ...applicationForm, motivationNote: event.target.value })} /></Field>
            {formError && <p role="alert" className="text-sm text-red-700 dark:text-red-200">{formError}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
          </form>
        </Modal>
      )}

      {placementEditorOpen && (
        <Modal title={editingPlacement ? 'Edit placement' : 'Add placement'} onClose={() => setPlacementEditorOpen(false)}>
          <form className="space-y-4" onSubmit={savePlacement}>
            <Field label="Placement title" required><input className="input" required value={placementForm.title} onChange={event => setPlacementForm({ ...placementForm, title: event.target.value })} /></Field>
            <Field label="Host organization" required><input className="input" required value={placementForm.host_organization} onChange={event => setPlacementForm({ ...placementForm, host_organization: event.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Location" required><input className="input" required value={placementForm.location} onChange={event => setPlacementForm({ ...placementForm, location: event.target.value })} /></Field>
              <Field label="Category / fields" required><input className="input" required value={placementForm.sector} onChange={event => setPlacementForm({ ...placementForm, sector: event.target.value })} /></Field>
            </div>
            <Field label="Description" required><textarea className="input min-h-24" required value={placementForm.description} onChange={event => setPlacementForm({ ...placementForm, description: event.target.value })} /></Field>
            <Field label="Eligibility" required><textarea className="input min-h-20" required value={placementForm.eligibility} onChange={event => setPlacementForm({ ...placementForm, eligibility: event.target.value })} /></Field>
            <Field label="Status"><select className="input" value={placementForm.status} onChange={event => setPlacementForm({ ...placementForm, status: event.target.value as PlacementForm['status'] })}><option value="published">Published</option><option value="draft">Draft</option><option value="closed">Closed</option><option value="archived">Archived</option></select></Field>
            {formError && <p role="alert" className="text-sm text-red-700 dark:text-red-200">{formError}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Save placement'}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      {children}
    </label>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-label={title} className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface-elevated p-5 shadow-2xl sm:p-7">
        <header className="mb-5 flex items-start justify-between gap-4">
          <h2 className="editorial-title text-2xl">{title}</h2>
          <button type="button" className="rounded-md p-2 text-text-secondary hover:bg-surface-sunken" onClick={onClose} aria-label="Close dialog"><X className="h-5 w-5" /></button>
        </header>
        {children}
      </section>
    </div>
  );
}
