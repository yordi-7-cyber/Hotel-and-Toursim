import { useEffect, useState } from 'react';
import { Check, RefreshCw, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '../services/api';
import { useToast } from './Toast';

interface PendingStudent {
  userId: string;
  email: string;
  displayName: string;
  verificationStatus: string;
  registeredAt: string;
}

export function AdminVerificationQueue() {
  const toast = useToast();
  const [students, setStudents] = useState<PendingStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadPending = async () => {
    try {
      const response = await api.get('/auth/admin/pending-verifications');
      setStudents(response.data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPending();
  }, []);

  const approveStudent = async (studentId: string) => {
    setApprovingId(studentId);
    try {
      await api.post(`/auth/admin/users/${studentId}/verify`);
      toast.success('Student email verified');
      await loadPending();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <section className="mb-8 rounded-xl border border-border bg-surface-elevated p-5 shadow-sm" aria-label="Student verification approvals">
      <div className="mb-4 flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-primary-600" />
        <h2 className="editorial-title text-2xl">Student email verification</h2>
        <button type="button" onClick={() => void loadPending()} className="ml-auto btn btn-secondary px-3 py-2" aria-label="Refresh pending verifications">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>
      {loading ? (
        <p className="text-sm text-text-secondary">Loading pending verifications...</p>
      ) : students.length === 0 ? (
        <p className="text-sm text-text-secondary">No students are awaiting verification.</p>
      ) : (
        <ul className="divide-y divide-border">
          {students.map(student => (
            <li key={student.userId} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-primary">{student.displayName}</p>
                <p className="truncate text-sm text-text-secondary">{student.email}</p>
              </div>
              <time className="text-xs text-text-tertiary" dateTime={student.registeredAt}>
                {new Date(student.registeredAt).toLocaleDateString()}
              </time>
              <button
                type="button"
                onClick={() => void approveStudent(student.userId)}
                disabled={approvingId !== null}
                className="btn btn-primary px-3 py-2"
              >
                <Check className="h-4 w-4" />
                {approvingId === student.userId ? 'Approving...' : 'Verify email'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
