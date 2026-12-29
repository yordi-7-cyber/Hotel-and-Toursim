import { useState, type ChangeEvent } from 'react';
import { Download, Eye, FileText, Upload, X } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useToast } from '../components/Toast';
import { api, getErrorMessage } from '../services/api';
import { useCurriculumData } from '../hooks/useCurriculumData';
import type { CurriculumSemester } from '../data/curriculumCatalog';

interface SemesterPaperTerm {
  key: string;
  year: number;
  semester: number;
  schedule?: { path: string; filename: string; format: 'PDF' | 'DOCX' };
}

const paperTerms: SemesterPaperTerm[] = [
  {
    key: 'Y2S1',
    year: 2,
    semester: 1,
    schedule: { path: '/media/Tourism Year-II, Sem-I Class Schedule.pdf', filename: 'Tourism Year-II, Sem-I Class Schedule.pdf', format: 'PDF' as const },
  },
  {
    key: 'Y2S2',
    year: 2,
    semester: 2,
    schedule: { path: '/media/Tourism Year-II, Sem-II Class Schedule.pdf', filename: 'Tourism Year-II, Sem-II Class Schedule.pdf', format: 'PDF' as const },
  },
  {
    key: 'Y3S1',
    year: 3,
    semester: 1,
    schedule: { path: '/media/Tourism 3rd Year Class Schedule.pdf', filename: 'Tourism 3rd Year Class Schedule.pdf', format: 'PDF' as const },
  },
  {
    key: 'Y3S2',
    year: 3,
    semester: 2,
    schedule: { path: '/media/Tourism  Year III, Semester-II class schedule 2026.pdf', filename: 'Tourism  Year III, Semester-II class schedule 2026.pdf', format: 'PDF' as const },
  },
  {
    key: 'Y4S1',
    year: 4,
    semester: 1,
    schedule: { path: '/media/Tourism 4th Year Class schedule updated.pdf', filename: 'Tourism 4th Year Class schedule updated.pdf', format: 'PDF' as const },
  },
  { key: 'Y4S2', year: 4, semester: 2 },
];

export default function CurriculumPage() {
  const isAdmin = Boolean(useAuthStore(state => state.user?.roles.includes('admin')));
  const toast = useToast();
  const [refreshKey, setRefreshKey] = useState(0);
  const [uploadingTerm, setUploadingTerm] = useState<string | null>(null);
  const [previewPaper, setPreviewPaper] = useState<{ path: string; title: string; filename: string } | null>(null);
  const { terms, papers, loadingCourses } = useCurriculumData(refreshKey);

  const uploadPaper = async (termKey: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Choose a PDF semester paper.');
      event.target.value = '';
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast.error('PDF size must be less than 50MB.');
      event.target.value = '';
      return;
    }

    setUploadingTerm(termKey);
    try {
      const CHUNK_THRESHOLD = 3 * 1024 * 1024;
      const CHUNK_SIZE = 2 * 1024 * 1024;
      if (file.size > CHUNK_THRESHOLD) {
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
        const uploadId = `cur-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        for (let i = 0; i < totalChunks; i++) {
          const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          const chunkForm = new FormData();
          chunkForm.append('uploadId', uploadId);
          chunkForm.append('chunkIndex', String(i));
          chunkForm.append('totalChunks', String(totalChunks));
          chunkForm.append('filename', file.name);
          chunkForm.append('mimeType', file.type || 'application/pdf');
          chunkForm.append('title', file.name);
          chunkForm.append('description', `Semester paper for ${termKey}`);
          chunkForm.append('category', termKey);
          chunkForm.append('collection', 'curriculum_paper');
          chunkForm.append('chunk', chunk, file.name);
          await api.post('/files/senior-docs/upload-chunk', chunkForm);
        }
      } else {
        const formData = new FormData();
        formData.append('pdf', file);
        formData.append('title', file.name);
        formData.append('description', `Semester paper for ${termKey}`);
        formData.append('category', termKey);
        await api.post('/files/curriculum/papers/upload', formData);
      }
      toast.success('Semester paper uploaded and saved.');
      setRefreshKey(value => value + 1);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploadingTerm(null);
      event.target.value = '';
    }
  };

  return (
    <div className="container-custom py-10 md:py-14">
      <header className="mb-8 max-w-3xl">
        <p className="editorial-kicker">Academic resources</p>
        <h1 className="editorial-title mt-2 text-4xl">Curriculum &amp; Semester Papers</h1>
        <p className="mt-4 leading-relaxed text-text-secondary">
          Review the harmonized course outlines and open or download semester papers published by the department.
        </p>
      </header>

      {loadingCourses && <p className="sr-only" role="status">Checking for updated course outlines.</p>}

      <div className="grid gap-5 lg:grid-cols-2">
        {paperTerms.map(item => {
          const termKey = `${item.year}-${item.semester}`;
          const term = terms.find(candidate => `${candidate.year}-${candidate.semester}` === termKey);
          const termPapers = item.key === 'Y4S2' ? [] : papers.filter(paper => paper.folder === item.key);
          const isPending = item.key === 'Y4S2';

          return (
            <SemesterPaperCard
              key={item.key}
              termKey={item.key}
              year={item.year}
              semester={item.semester}
              term={term}
              papers={termPapers}
              schedule={item.schedule}
              pending={isPending}
              isAdmin={isAdmin}
              uploading={uploadingTerm === item.key}
              onUpload={event => void uploadPaper(item.key, event)}
              onPreview={setPreviewPaper}
            />
          );
        })}
      </div>

      {previewPaper && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-6" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget) setPreviewPaper(null);
        }}>
          <section className="flex h-[min(90vh,56rem)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="paper-preview-title">
            <header className="flex items-center justify-between gap-4 border-b border-border p-4">
              <h2 id="paper-preview-title" className="min-w-0 truncate font-semibold">{previewPaper.title}</h2>
              <div className="flex shrink-0 items-center gap-2">
                <a className="btn btn-secondary px-3" href={previewPaper.path} download={previewPaper.filename}>
                  <Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span>
                </a>
                <button className="btn btn-secondary px-3" type="button" onClick={() => setPreviewPaper(null)} aria-label="Close paper preview">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>
            <iframe className="min-h-0 flex-1 bg-white" src={previewPaper.path} title={`Preview: ${previewPaper.title}`} />
          </section>
        </div>
      )}
    </div>
  );
}

function SemesterPaperCard({ termKey, year, semester, term, papers, schedule, pending, isAdmin, uploading, onUpload, onPreview }: {
  termKey: string;
  year: number;
  semester: number;
  term?: CurriculumSemester;
  papers: Array<{ id: string; filename: string; path: string; title: string }>;
  schedule?: { path: string; filename: string; format: 'PDF' | 'DOCX' };
  pending: boolean;
  isAdmin: boolean;
  uploading: boolean;
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onPreview: (paper: { path: string; title: string; filename: string }) => void;
}) {
  const semesterName = semester === 1 ? 'Semester I' : 'Semester II';
  const courseCount = term?.courses.length ?? 0;
  const totalCredits = term?.courses.reduce((sum, course) => sum + course.creditHours, 0) ?? 0;
  const totalEcts = term?.courses.reduce((sum, course) => sum + course.ects, 0) ?? 0;

  return (
    <article className="curriculum-paper-card min-w-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="editorial-kicker">Academic year {year}</p>
          <h2 className="editorial-title mt-1 text-2xl">{semesterName}</h2>
        </div>
        {pending ? (
          <span className="curriculum-pending-badge">Pending Upload</span>
        ) : papers.length ? (
          <span className="curriculum-available-badge">Available</span>
        ) : null}
      </div>

      {term?.courses.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
          <span>{courseCount} courses</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{totalCredits} credits</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{totalEcts} ECTS</span>
        </div>
      ) : !term?.pending ? (
        <p className="mt-4 text-sm text-text-secondary">The course outline for this term has not been supplied yet.</p>
      ) : null}

      {term?.courses.length ? (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-semibold text-primary-700 hover:text-primary-800 dark:text-amber-300 dark:hover:text-amber-200">
            Show scheduled courses ({term.courses.length})
          </summary>
          <div className="mt-3 space-y-3">
            {term.courses.map(course => (
              <div key={course.courseCode} className="freshman-course-row">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-primary">{course.title}</p>
                  <p className="freshman-course-code mt-1">{course.courseCode}</p>
                </div>
                <div className="freshman-course-pills">
                  <span className="freshman-course-credit tabular-nums">{course.creditHours} credits · {course.ects} ECTS</span>
                  <span className="freshman-course-category">{course.category}</span>
                </div>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {schedule && (
        <div className="curriculum-paper-file mt-5">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="h-5 w-5 shrink-0 text-primary-600" />
            <div className="min-w-0">
              <p className="text-sm font-medium">Current class schedule</p>
              <p className="truncate text-xs text-text-tertiary">{schedule.filename}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            {schedule.format === 'PDF' && (
              <button
                type="button"
                className="btn btn-secondary px-3 py-2"
                onClick={() => onPreview({
                  path: encodeURI(schedule.path),
                  title: `Year ${year} ${semesterName} class schedule`,
                  filename: schedule.filename,
                })}
              >
                <Eye className="h-4 w-4" /><span className="hidden sm:inline">Preview schedule</span>
              </button>
            )}
            <a className="btn btn-primary px-3 py-2" href={encodeURI(schedule.path)} download={schedule.filename}>
              <Download className="h-4 w-4" /><span className="hidden sm:inline">Download schedule</span>
            </a>
          </div>
        </div>
      )}

      {papers.length > 0 && (
        <div className="mt-5 space-y-3">
          {papers.map(paper => (
            <div key={paper.id} className="curriculum-paper-file">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-5 w-5 shrink-0 text-primary-600" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{paper.title}</p>
                  <p className="text-xs text-text-tertiary">{paper.filename}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" className="btn btn-secondary px-3 py-2" onClick={() => onPreview(paper)} aria-label={`Preview ${paper.title}`}>
                  <Eye className="h-4 w-4" /><span className="hidden sm:inline">Preview</span>
                </button>
                <a className="btn btn-primary px-3 py-2" href={paper.path} download={paper.filename} aria-label={`Download ${paper.title}`}>
                  <Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdmin && !pending && (
        <label className="btn btn-secondary mt-4 w-full cursor-pointer justify-center">
          <Upload className="h-4 w-4" />{uploading ? 'Uploading…' : 'Upload semester paper'}
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            disabled={uploading}
            onChange={onUpload}
            aria-label={`Upload ${termKey} semester paper`}
          />
        </label>
      )}
    </article>
  );
}
