import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, Table, TableColumn, Modal } from '../components/UI';
import { requestApi, studentApi, sessionApi } from '../services/api';
import { DissertationRequest, Student, Session, RequestStatus } from '../types';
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

const ProfessorPortal: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const routeId = Number(id);

  const [user, setUser] = useState<PortalUser | null>(null);
  const [requests, setRequests] = useState<DissertationRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingRequestId, setUploadingRequestId] = useState<number | null>(null);

  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<DissertationRequest | null>(null);
  const [justification, setJustification] = useState('');

  // 🔐 user din localStorage
  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) return;

    const parsed = JSON.parse(raw) as PortalUser;
    if (parsed.role === 'professor') {
      setUser(parsed);
    }
  }, []);

  // 🔁 validare URL
  useEffect(() => {
    if (user && routeId && routeId !== user.id) {
      navigate(`/professor/${user.id}`, { replace: true });
    }
  }, [user, routeId, navigate]);

  // 📡 fetch date (API dedicat profesorului)
  const fetchRequests = async (professorId: number) => {
    const data = await requestApi.getByProfessorId(professorId);
    setRequests(data);
  };

  useEffect(() => {
    if (!user) return;

    (async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          fetchRequests(user.id),
          studentApi.getAll().then(setStudents),
          sessionApi.getAll().then(setSessions),
        ]);
      } catch {
        toast.error('Nu s-au putut incarca datele');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  const getStudentName = (id: number): string =>
    students.find((s) => s.id === id)?.name || 'Necunoscut';

  const getSessionLabel = (id: number): string => {
    const s = sessions.find((x) => x.id === id);
    if (!s) return 'Necunoscut';
    return `${new Date(s.startDate).toLocaleDateString()} - ${new Date(
      s.endDate
    ).toLocaleDateString()}`;
  };

  const handleApprove = async (request: DissertationRequest) => {
    setIsSubmitting(true);
    try {
      await requestApi.update(request.id, { status: 'approved' });
      toast.success('Cerere aprobata');
      await fetchRequests(user!.id);
    } catch (err: any) {
      toast.error(err.message || 'Aprobarea a esuat');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openRejectModal = (request: DissertationRequest) => {
    setSelectedRequest(request);
    setJustification(request.justification || '');
    setIsRejectModalOpen(true);
  };

  const handleReject = async () => {
    if (!selectedRequest || !justification.trim()) {
      toast.error('Introdu o justificare');
      return;
    }

    setIsSubmitting(true);
    try {
      await requestApi.update(selectedRequest.id, {
        status: 'rejected' as RequestStatus,
        justification,
      });
      toast.success('Cerere respinsa');
      setIsRejectModalOpen(false);
      setSelectedRequest(null);
      setJustification('');
      await fetchRequests(user!.id);
    } catch {
      toast.error('Respingerea a esuat');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadProfessorFile = async (
    requestId: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingRequestId(requestId);
    setIsUploading(true);
    try {
      await requestApi.uploadProfessorFile(requestId, file);
      toast.success('Fisier incarcat');
      await fetchRequests(user!.id);
    } catch {
      toast.error('Incarcarea a esuat');
    } finally {
      setIsUploading(false);
      setUploadingRequestId(null);
      e.target.value = '';
    }
  };

  const columns: TableColumn<DissertationRequest>[] = [
    { key: 'studentId', header: 'Student', render: (r) => getStudentName(r.studentId) },
    { key: 'sessionId', header: 'Sesiune', render: (r) => getSessionLabel(r.sessionId) },
    { key: 'title', header: 'Titlu', render: (r) => r.title || '-' },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        const cfg = statusConfig[r.status];
        return <span className={cfg.className}>{cfg.icon}{cfg.label}</span>;
      },
    },
    {
      key: 'professorFile',
      header: 'PDF profesor',
      render: (r) => {
        if (r.status === 'pending') return <span>Disponibil dupa decizie</span>;

        const filePath = r.professorFile || r.studentFile;
        if (filePath) {
          return (
            <a href={buildFileUrl(filePath)} target="_blank" rel="noreferrer">
              Vezi PDF
            </a>
          );
        }

        return (
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => handleUploadProfessorFile(r.id, e)}
          />
        );
      },
    },
    {
      key: 'actions',
      header: 'Actiuni',
      render: (r) => (
        <div className="actions-row">
          <Button
            size="sm"
            variant="success"
            disabled={r.status === 'approved' || isSubmitting}
            onClick={() => handleApprove(r)}
          >
            Accepta
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={r.status === 'rejected' || isSubmitting}
            onClick={() => openRejectModal(r)}
          >
            Respinge
          </Button>
        </div>
      ),
    },
  ];

  if (!user) {
    return <p>Nu esti autentificat ca profesor.</p>;
  }

  return (
    <div className="page">
      <h1>Bun venit, {user.name}</h1>

      <Card title="Cereri primite">
        <Table
          columns={columns}
          data={requests}
          keyExtractor={(r) => r.id}
          isLoading={isLoading}
          emptyMessage="Nu exista cereri."
        />
      </Card>

      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Respinge cerere"
      >
        <textarea
          className="form-textarea"
          rows={4}
          value={justification}
          onChange={(e) => setJustification(e.target.value)}
        />
        <div className="actions-right">
          <Button variant="secondary" onClick={() => setIsRejectModalOpen(false)}>
            Anuleaza
          </Button>
          <Button variant="danger" isLoading={isSubmitting} onClick={handleReject}>
            Confirma
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ProfessorPortal;
