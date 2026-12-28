import { useEffect, useState } from 'react';
import { api, getErrorMessage, type ApiResponse } from '../services/api';
import {
  getCurriculumTerms,
  type CurriculumApiTerm,
  type CurriculumSemester,
} from '../data/curriculumCatalog';

export interface CurriculumPaperFile {
  id: string;
  filename: string;
  path: string;
  size: number;
  title: string;
  description: string;
  folder: string;
  uploadedBy: string;
  uploadedAt: string;
  type: string;
  mimeType: string;
}

interface CurriculumDataState {
  terms: CurriculumSemester[];
  papers: CurriculumPaperFile[];
  coursesError: string | null;
  papersError: string | null;
  loadingCourses: boolean;
  loadingPapers: boolean;
}

export function useCurriculumData(refreshKey = 0, includePapers = true) {
  const [state, setState] = useState<CurriculumDataState>({
    terms: getCurriculumTerms(),
    papers: [],
    coursesError: null,
    papersError: null,
    loadingCourses: true,
    loadingPapers: true,
  });

  useEffect(() => {
    let active = true;

    const loadCourses = async () => {
      try {
        const response = await api.get<ApiResponse<Record<string, CurriculumApiTerm>>>('/curriculum');
        if (!response.data.success || !response.data.data) {
          throw new Error('The curriculum service returned no course data.');
        }
        if (active) {
          setState(current => ({
            ...current,
            terms: getCurriculumTerms(response.data.data),
            coursesError: null,
          }));
        }
      } catch (error) {
        if (active) {
          setState(current => ({ ...current, coursesError: getErrorMessage(error) }));
        }
      } finally {
        if (active) setState(current => ({ ...current, loadingCourses: false }));
      }
    };

    const loadPapers = async () => {
      try {
        const response = await api.get<ApiResponse<CurriculumPaperFile[]>>('/files/curriculum/papers');
        if (!response.data.success || !response.data.data) {
          throw new Error('The semester paper service returned no file data.');
        }
        if (active) {
          setState(current => ({ ...current, papers: response.data.data ?? [], papersError: null }));
        }
      } catch (error) {
        if (active) {
          setState(current => ({ ...current, papersError: getErrorMessage(error) }));
        }
      } finally {
        if (active) setState(current => ({ ...current, loadingPapers: false }));
      }
    };

    void loadCourses();
    if (includePapers) void loadPapers();
    else setState(current => ({ ...current, loadingPapers: false }));
    return () => {
      active = false;
    };
  }, [includePapers, refreshKey]);

  return state;
}
