import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, Select, Input, Table, TableColumn } from '../components/UI';
import { requestApi, professorApi, sessionApi } from '../services/api';
import { DissertationRequest, Professor, Session } from '../types';
import { toast } from 'react-toastify';
import { CheckCircle, Clock, XCircle } from 'lucide-react';

interface PortalUser {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'professor';
}

const FILE_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:3000/api')
  .replace(/\/api$/, '');

const buildFileUrl = (path: string): string =>
  path.startsWith('http') ? path : `${FILE_BASE_URL}${path}`;

const statusConfig: Record<
  DissertationRequest['status'],
  { icon: React.ReactNode; className: string; label: string }
> = {
  pending: { icon: <Clock />, className: 'status-badge status-badge--pending', label: 'In asteptare' },
  approved: { icon: <CheckCircle />, className: 'status-badge status-badge--approved', label: 'Aprobata' },
  rejected: { icon: <XCircle />, className: 'status-badge status-badge--rejected', label: 'Respinsa' },
};

const StudentPortal: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const routeId = Number(id);

  const [user, setUser] = useState<PortalUser | null>(null);
  const [requests, setRequests] = useState<DissertationRequest[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingRequestId, setUploadingRequestId] = useState<number | null>(null);

  const [professorId, setProfessorId] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // 🔐 user din localStorage
  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) return;
    const parsed = JSON.parse(raw) as PortalUser;
    if (parsed.role === 'student') setUser(parsed);
  }, []);

  // 🔁 validare URL
  useEffect(() => {
    if (user && routeId && routeId !== user.id) {
      navigate(`/student/${user.id}`, { replace: true });
    }
  }, [user, routeId, navigate]);

  // 📡 fetch date (DOAR endpoint-uri dedicate)
  const fetchRequests = async (studentId: number) => {
    const data = await requestApi.getByStudentId(studentId);
    setRequests(data);
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          fetchRequests(user.id),
          professorApi.getAll().then(setProfessors),
          sessionApi.getAll().then(setSessions),
        ]);
      } catch {
        toast.error('Nu s-au putut incarca datele');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  const professorOptions = useMemo(
    () => professors.map(p => ({ value: p.id, label: p.name })),
    [professors]
  );

  const sessionOptions = useMemo(() => {
    const pid = Number(professorId);
    if (!pid) return [];
    return sessions
      .filter(s => s.professorId === pid)
      .map(s => ({
        value: s.id,
        label: `${new Date(s.startDate).toLocaleDateString()} - ${new Date(s.endDate).toLocaleDateString()}`,
      }));
  }, [sessions, professorId]);

  const columns: TableColumn<DissertationRequest>[] = [
    { key: 'professorId', header: 'Profesor', render: r => professors.find(p => p.id === r.professorId)?.name || '-' },
    { key: 'sessionId', header: 'Sesiune', render: r => sessions.find(s => s.id === r.sessionId)
        ? `${new Date(sessions.find(s => s.id === r.sessionId)!.startDate).toLocaleDateString()} - ${new Date(sessions.find(s => s.id === r.sessionId)!.endDate).toLocaleDateString()}`
        : '-' },
    { key: 'title', header: 'Titlu' },
    {
      key: 'status',
      header: 'Status',
      render: r => {
        const cfg = statusConfig[r.status];
        return <span className={cfg.className}>{cfg.icon}{cfg.label}</span>;
      },
    },
    {
      key: 'studentFile',
      header: 'PDF',
      render: r => {
        if (r.status !== 'approved') return <span>-</span>;
        if (r.studentFile) {
          return <a href={buildFileUrl(r.studentFile)} target="_blank" rel="noreferrer">Vezi PDF</a>;
        }
        return (
          <input
            type="file"
            accept="application/pdf"
            onChange={e => handleUploadStudentFile(r.id, e)}
          />
        );
      },
    },
  ];

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      await requestApi.create({
        studentId: user.id,
        professorId: Number(professorId),
        sessionId: Number(sessionId),
        title: title || undefined,
        description: description || undefined,
      });
      toast.success('Cerere trimisa');
      await fetchRequests(user.id);
      setProfessorId(''); setSessionId(''); setTitle(''); setDescription('');
    } catch (err: any) {
      toast.error(err.message || 'Eroare la trimitere');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadStudentFile = async (
    requestId: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    setUploadingRequestId(requestId);
    try {
      await requestApi.uploadStudentFile(requestId, file);
      toast.success('Fisier incarcat');
      await fetchRequests(user.id);
    } catch {
      toast.error('Upload esuat');
    } finally {
      setIsUploading(false);
      setUploadingRequestId(null);
      e.target.value = '';
    }
  };

  if (!user) return <p>Neautorizat</p>;

  return (
    <div className="page">
      <h1>Bun venit, {user.name}</h1>

      <div className="grid-2">
        <Card title="Cerere noua">
          <form onSubmit={handleCreateRequest} className="form-vertical">
            <Select label="Profesor" value={professorId} onChange={e => setProfessorId(e.target.value)} options={professorOptions} />
            <Select label="Sesiune" value={sessionId} onChange={e => setSessionId(e.target.value)} options={sessionOptions} />
            <Input label="Titlu" value={title} onChange={e => setTitle(e.target.value)} />
            <textarea className="form-textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
            <Button type="submit" isLoading={isSubmitting}>Trimite</Button>
          </form>
        </Card>

        <Card title="Cererile mele">
          <Table
            columns={columns}
            data={requests}
            keyExtractor={r => r.id}
            isLoading={isLoading}
            emptyMessage="Nu ai cereri"
          />
        </Card>
      </div>
    </div>
  );
};

export default StudentPortal;
