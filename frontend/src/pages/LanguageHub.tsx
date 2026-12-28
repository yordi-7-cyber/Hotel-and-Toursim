import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Download, ExternalLink, FileText, Headphones, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { api, getErrorMessage } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { useToast } from '../components/Toast';

type ResourceCategory = 'book' | 'website' | 'youtube' | 'telegram';
type ResourceLanguage = 'en' | 'am' | 'fr' | 'so' | 'om' | 'multi';

interface LanguageResource {
  id: string;
  category: ResourceCategory;
  language: ResourceLanguage;
  title: string;
  notes: string;
  resourceUrl: string | null;
  filePath: string | null;
  filename: string | null;
  mimeType: string | null;
  fileSize: number | null;
  isSample: boolean;
  isVerified: boolean;
  isActive: boolean;
}

interface ResourceForm {
  category: ResourceCategory;
  language: ResourceLanguage;
  title: string;
  notes: string;
  resourceUrl: string;
  isSample: boolean;
  isVerified: boolean;
  isActive: boolean;
}

const languageNames: Record<ResourceLanguage, string> = {
  en: 'English',
  am: 'Amharic',
  fr: 'French',
  so: 'Somali',
  om: 'Oromo',
  multi: 'Multiple languages',
};

const categoryNames: Record<ResourceCategory, string> = {
  book: 'Book',
  website: 'Website',
  youtube: 'YouTube',
  telegram: 'Telegram',
};

const defaultResources: LanguageResource[] = [
  {
    id: 'b6f12796-8e02-4ca7-9a13-8a482ac10001',
    category: 'website',
    language: 'multi',
    title: 'Assimil',
    notes: 'Official Assimil language-learning website.',
    resourceUrl: 'https://www.assimil.com/en/',
    filePath: null,
    filename: null,
    mimeType: null,
    fileSize: null,
    isSample: false,
    isVerified: true,
    isActive: true,
  },
  {
    id: 'b6f12796-8e02-4ca7-9a13-8a482ac10002',
    category: 'website',
    language: 'multi',
    title: 'Duolingo',
    notes: 'Official Duolingo language-learning website.',
    resourceUrl: 'https://www.duolingo.com/',
    filePath: null,
    filename: null,
    mimeType: null,
    fileSize: null,
    isSample: false,
    isVerified: true,
    isActive: true,
  },
  {
    id: 'b6f12796-8e02-4ca7-9a13-8a482ac10003',
    category: 'book',
    language: 'en',
    title: 'Starter Book Resource',
    notes: 'Sample/admin-managed placeholder. An administrator can add a verified book file or resource link.',
    resourceUrl: null,
    filePath: null,
    filename: null,
    mimeType: null,
    fileSize: null,
    isSample: true,
    isVerified: false,
    isActive: true,
  },
  {
    id: 'b6f12796-8e02-4ca7-9a13-8a482ac10004',
    category: 'youtube',
    language: 'multi',
    title: 'Starter YouTube Resource',
    notes: 'Sample/admin-managed placeholder. Add a verified YouTube URL before sharing.',
    resourceUrl: null,
    filePath: null,
    filename: null,
    mimeType: null,
    fileSize: null,
    isSample: true,
    isVerified: false,
    isActive: true,
  },
  {
    id: 'b6f12796-8e02-4ca7-9a13-8a482ac10005',
    category: 'telegram',
    language: 'multi',
    title: 'Starter Telegram Resource',
    notes: 'Sample/admin-managed placeholder. Add a verified Telegram URL before sharing.',
    resourceUrl: null,
    filePath: null,
    filename: null,
    mimeType: null,
    fileSize: null,
    isSample: true,
    isVerified: false,
    isActive: true,
  },
];

const emptyForm: ResourceForm = {
  category: 'book',
  language: 'en',
  title: '',
  notes: '',
  resourceUrl: '',
  isSample: false,
  isVerified: false,
  isActive: true,
};

export default function LanguageHub() {
  const user = useAuthStore(state => state.user);
  const isAdmin = Boolean(user?.roles.includes('admin'));
  const toast = useToast();
  const [resources, setResources] = useState<LanguageResource[]>(defaultResources);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ResourceForm>(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'all'>('all');
  const [languageFilter, setLanguageFilter] = useState<ResourceLanguage | 'all'>('all');
  const [search, setSearch] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);

  const loadResources = useCallback(async () => {
    try {
      const response = await api.get<{ success: boolean; data?: LanguageResource[] }>(
        isAdmin ? '/language-hub/admin' : '/language-hub',
      );
      if (response.data.success && Array.isArray(response.data.data) && response.data.data.length > 0) {
        setResources(response.data.data);
      }
    } catch {
      setResources(defaultResources);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadResources();
  }, [loadResources]);

  const visibleResources = useMemo(() => resources.filter(resource =>
    (isAdmin || resource.isActive)
    && (categoryFilter === 'all' || resource.category === categoryFilter)
    && (languageFilter === 'all' || resource.language === languageFilter)
    && `${resource.title} ${resource.notes}`.toLowerCase().includes(search.trim().toLowerCase()),
  ), [resources, isAdmin, categoryFilter, languageFilter, search]);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setFormOpen(true);
  };

  const startEdit = (resource: LanguageResource) => {
    setEditingId(resource.id);
    setForm({
      category: resource.category,
      language: resource.language,
      title: resource.title,
      notes: resource.notes,
      resourceUrl: resource.resourceUrl ?? '',
      isSample: resource.isSample,
      isVerified: resource.isVerified,
      isActive: resource.isActive,
    });
    setSelectedFile(null);
    setFormOpen(true);
  };

  const saveResource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    const body = new FormData();
    body.append('category', form.category);
    body.append('language', form.language);
    body.append('title', form.title.trim());
    body.append('notes', form.notes.trim());
    body.append('resourceUrl', form.resourceUrl.trim());
    body.append('isSample', String(form.isSample));
    body.append('isVerified', String(form.isVerified));
    body.append('isActive', String(form.isActive));
    if (selectedFile) body.append('file', selectedFile);

    try {
      if (editingId) {
        await api.patch(`/language-hub/resources/${editingId}`, body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Language resource updated.');
      } else {
        await api.post('/language-hub/resources', body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Language resource added.');
      }
      setFormOpen(false);
      setEditingId(null);
      setSelectedFile(null);
      await loadResources();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const deleteResource = async (resource: LanguageResource) => {
    if (!window.confirm(`Remove "${resource.title}" from the Language Hub?`)) return;
    try {
      await api.delete(`/language-hub/resources/${resource.id}`);
      toast.success('Language resource removed.');
      await loadResources();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="container-custom py-8 md:py-12">
      <header className="mb-8 max-w-3xl">
        <p className="editorial-kicker">Practice, explore, and build fluency</p>
        <h1 className="editorial-title text-4xl">Language Hub</h1>
        <p className="mt-3 leading-relaxed text-text-secondary">
          Curated books, learning websites, and media for English, Amharic, French, Somali, and Oromo.
        </p>
      </header>

      <section className="card mb-6 p-4 sm:p-5" aria-label="Filter language resources">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_minmax(10rem,0.7fr)_minmax(10rem,0.7fr)]">
          <label className="block">
            <span className="sr-only">Search language resources</span>
            <input className="input" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search resources" />
          </label>
          <label className="block">
            <span className="sr-only">Filter by category</span>
            <select className="input" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value as ResourceCategory | 'all')}>
              <option value="all">All categories</option>
              {Object.entries(categoryNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by language</span>
            <select className="input" value={languageFilter} onChange={event => setLanguageFilter(event.target.value as ResourceLanguage | 'all')}>
              <option value="all">All languages</option>
              {Object.entries(languageNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </section>

      {isAdmin && (
        <section className="card mb-8 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="editorial-kicker">Administrator tools</p>
              <h2 className="editorial-title mt-1 text-2xl">Manage Language Resources</h2>
            </div>
            {!formOpen && <button type="button" className="btn btn-primary" onClick={startCreate}><Plus className="h-4 w-4" />Add Resource</button>}
          </div>

          {formOpen && (
            <form className="space-y-4 border-t border-border pt-5" onSubmit={saveResource}>
              <h3 className="font-semibold">{editingId ? 'Edit Resource' : form.category === 'book' ? 'Upload Book / Add Resource' : 'Add Resource'}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label className="label">Category
                  <select className="input mt-1" value={form.category} onChange={event => setForm({ ...form, category: event.target.value as ResourceCategory })}>
                    {Object.entries(categoryNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label className="label">Language
                  <select className="input mt-1" value={form.language} onChange={event => setForm({ ...form, language: event.target.value as ResourceLanguage })}>
                    {Object.entries(languageNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label className="label">Title
                  <input className="input mt-1" required maxLength={255} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} />
                </label>
              </div>
              <label className="label block">Notes
                <textarea className="input mt-1 min-h-20" maxLength={5000} value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} />
              </label>
              <label className="label block">HTTPS URL (optional)
                <input className="input mt-1" type="url" placeholder="https://" value={form.resourceUrl} onChange={event => setForm({ ...form, resourceUrl: event.target.value, isVerified: false })} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="label block">File (optional)
                  <input
                    className="input mt-1"
                    type="file"
                    accept=".pdf,.epub,.doc,.docx,.jpg,.jpeg,.png,.webp,.mp3,.wav,.ogg,.m4a"
                    onChange={event => setSelectedFile(event.target.files?.[0] ?? null)}
                  />
                  <span className="mt-1 block text-xs font-normal text-text-tertiary">PDF, EPUB, image, audio, or document; maximum 10MB.</span>
                </label>
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isVerified} onChange={event => setForm({ ...form, isVerified: event.target.checked })} /> Mark URL as verified</label>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isSample} onChange={event => setForm({ ...form, isSample: event.target.checked })} /> Sample / admin-managed placeholder</label>
                  {editingId && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={event => setForm({ ...form, isActive: event.target.checked })} /> Visible to students</label>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className="btn btn-primary" disabled={saving}><Upload className="h-4 w-4" />{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add resource'}</button>
                <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => { setFormOpen(false); setEditingId(null); setSelectedFile(null); }}>Cancel</button>
              </div>
            </form>
          )}
        </section>
      )}

      <section aria-label="Available language resources">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="editorial-title text-2xl">Available Resources</h2>
          <span className="text-sm text-text-tertiary">{visibleResources.length} resources</span>
        </div>
        {loading ? (
          <p role="status" className="py-8 text-center text-text-secondary">Loading language resources…</p>
        ) : visibleResources.length === 0 ? (
          <p className="card py-10 text-center text-text-secondary">No resources match these filters.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleResources.map(resource => (
              <article key={resource.id} className="card flex min-w-0 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-border bg-surface-sunken px-3 py-1 text-xs font-semibold">{categoryNames[resource.category]}</span>
                  <span className="text-xs text-text-tertiary">{languageNames[resource.language]}</span>
                </div>
                <h3 className="editorial-title mt-4 text-xl">{resource.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">{resource.notes}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {resource.isSample && <span className="rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-800 dark:text-amber-200">Sample · admin-managed</span>}
                  {resource.resourceUrl && resource.isVerified && <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-200"><CheckCircle2 className="h-3 w-3" />Verified link</span>}
                  {isAdmin && !resource.isActive && <span className="rounded-md bg-surface-sunken px-2 py-1 text-xs text-text-tertiary">Archived</span>}
                </div>

                {resource.filePath && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {isPreviewable(resource.mimeType) && (
                      <button type="button" className="btn btn-secondary" onClick={() => setPreviewId(current => current === resource.id ? null : resource.id)}>
                        <FileText className="h-4 w-4" />{previewId === resource.id ? 'Hide preview' : 'Preview file'}
                      </button>
                    )}
                    <a className="btn btn-primary" href={resource.filePath} download={resource.filename ?? undefined}><Download className="h-4 w-4" />Download</a>
                  </div>
                )}
                {previewId === resource.id && resource.filePath && <ResourcePreview resource={resource} />}

                {resource.resourceUrl && (
                  resource.isVerified ? (
                    <a className="btn btn-secondary mt-4 w-fit" href={resource.resourceUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-4 w-4" />Open verified link
                    </a>
                  ) : (
                    <p className="mt-4 text-xs text-text-tertiary">Link awaiting administrator verification.</p>
                  )
                )}

                {isAdmin && (
                  <div className="mt-5 flex gap-2 border-t border-border pt-4">
                    <button type="button" className="btn btn-secondary px-3" onClick={() => startEdit(resource)}><Pencil className="h-4 w-4" />Edit</button>
                    <button type="button" className="btn btn-secondary px-3" onClick={() => void deleteResource(resource)}><Trash2 className="h-4 w-4" />Delete</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function isPreviewable(mimeType: string | null) {
  return Boolean(mimeType && (mimeType === 'application/pdf' || mimeType.startsWith('image/') || mimeType.startsWith('audio/')));
}

function ResourcePreview({ resource }: { resource: LanguageResource }) {
  if (!resource.filePath || !resource.mimeType) return null;
  if (resource.mimeType.startsWith('image/')) {
    return <img src={resource.filePath} alt={resource.title} className="mt-4 max-h-80 w-full rounded-lg border border-border bg-surface-sunken object-contain" />;
  }
  if (resource.mimeType.startsWith('audio/')) {
    return <div className="mt-4 rounded-lg border border-border bg-surface-sunken p-4"><Headphones className="mb-3 h-5 w-5" /><audio controls preload="metadata" src={resource.filePath} className="w-full">Audio preview is not supported in this browser.</audio></div>;
  }
  return <iframe src={resource.filePath} title={`Preview: ${resource.title}`} className="mt-4 h-80 w-full rounded-lg border border-border bg-white" />;
}
