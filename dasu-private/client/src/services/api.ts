/**
 * Strat de servicii API
 * Gestioneaza toate cererile HTTP catre backend (REST API)
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  Student,
  Professor,
  Session,
  DissertationRequest,
  StudentFormData,
  ProfessorFormData,
  RequestFormData,
} from '../types';

const API_BASE_URL = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3000/api';

/**
 * Instanta Axios
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Handler erori API
 */
const handleApiError = (error: AxiosError): string => {
  if (error.response) {
    const data = error.response.data as { message?: string };
    return data.message || `Eroare: ${error.response.status}`;
  }
  if (error.request) {
    return 'Serverul nu raspunde. Verifica conexiunea.';
  }
  return error.message || 'A aparut o eroare neasteptata';
};

/* =========================
   STUDENTI
========================= */
export const studentApi = {
  getAll: async (): Promise<Student[]> => {
    try {
      const response = await apiClient.get<Student[]>('/students');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  create: async (data: StudentFormData): Promise<Student> => {
    try {
      const response = await apiClient.post<Student>('/students', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },
};

/* =========================
   PROFESORI
========================= */
export const professorApi = {
  getAll: async (): Promise<Professor[]> => {
    try {
      const response = await apiClient.get<Professor[]>('/professors');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  create: async (data: ProfessorFormData): Promise<Professor> => {
    try {
      const response = await apiClient.post<Professor>('/professors', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },
};

/* =========================
   SESIUNI
========================= */
export const sessionApi = {
  getAll: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get<Session[]>('/sessions');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },
};

/* =========================
   CERERI DIZERTATIE
========================= */
export const requestApi = {
  getAll: async (): Promise<DissertationRequest[]> => {
    try {
      const response =
        await apiClient.get<DissertationRequest[]>('/requests');
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  // ✅ NOU — cererile unui student
  getByStudentId: async (
    studentId: number
  ): Promise<DissertationRequest[]> => {
    try {
      const response = await apiClient.get<DissertationRequest[]>(
        `/students/${studentId}/requests`
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  create: async (
    data: RequestFormData
  ): Promise<DissertationRequest> => {
    try {
      const response =
        await apiClient.post<DissertationRequest>('/requests', data);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  update: async (
    id: number,
    data: Partial<RequestFormData>
  ): Promise<DissertationRequest> => {
    try {
      const response = await apiClient.put<DissertationRequest>(
        `/requests/${id}`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  uploadStudentFile: async (
    id: number,
    file: File
  ): Promise<DissertationRequest> => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<DissertationRequest>(
        `/requests/${id}/student-file`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  uploadProfessorFile: async (
    id: number,
    file: File
  ): Promise<DissertationRequest> => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<DissertationRequest>(
        `/requests/${id}/professor-file`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },

  getByProfessorId: async (professorId: number): Promise<DissertationRequest[]> => {
  try {
    const response = await apiClient.get<DissertationRequest[]>(
      `/professors/${professorId}/requests`
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error as AxiosError));
  }
},

};



/* =========================
   AUTENTIFICARE
========================= */
export const authApi = {
  login: async (data: {
    role: 'student' | 'professor';
    email: string;
    password: string;
  }) => {
    try {
      const response = await apiClient.post('/login', data);
      return response.data as {
        id: number;
        name: string;
        email: string;
        role: 'student' | 'professor';
      };
    } catch (error) {
      throw new Error(handleApiError(error as AxiosError));
    }
  },
};
