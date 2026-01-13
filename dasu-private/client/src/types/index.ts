/**
 * Interfete TypeScript pentru sistemul de management al dizertatiilor
 * Aceste tipuri corespund modelelor din backend
 */

/**
 * Entitatea Student care reprezinta un student in sistem
 */
export interface Student {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Entitatea Professor care reprezinta un profesor ce poate coordona dizertatii
 */
export interface Professor {
  id: number;
  name: string;
  email: string;
  maxStudents: number;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Entitatea Session care reprezinta o perioada de timp pentru cereri de dizertatie
 */
export interface Session {
  id: number;
  professorId: number;
  startDate: string;
  endDate: string;
  Professor?: Professor;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Tipul de status pentru cererile de dizertatie
 */
export type RequestStatus = 'pending' | 'approved' | 'rejected';

/**
 * Entitatea DissertationRequest care leaga studenti, profesori si sesiuni
 */
export interface DissertationRequest {
  id: number;
  studentId: number;
  professorId: number;
  sessionId: number;
  status: RequestStatus;
  title?: string;
  description?: string;
  justification?: string;
  studentFile?: string;
  professorFile?: string;
  Student?: Student;
  Professor?: Professor;
  Session?: Session;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Wrapper pentru raspunsurile API, util la gestionarea erorilor
 */
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Tipuri de date pentru formulare folosite la creare/actualizare entitati
 */
export interface StudentFormData {
  name: string;
  email: string;
  password?: string;
}

export interface ProfessorFormData {
  name: string;
  email: string;
  maxStudents: number;
  password?: string;
}

export interface SessionFormData {
  professorId: number;
  startDate: string;
  endDate: string;
}

export interface RequestFormData {
  studentId: number;
  professorId: number;
  sessionId: number;
  title?: string;
  description?: string;
  status?: RequestStatus;
  justification?: string;
  studentFile?: string;
  professorFile?: string;
}
