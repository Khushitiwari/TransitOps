import { useState, useEffect } from 'react';
import { AlertTriangle, Download, Trash2, Upload } from 'lucide-react';
import Modal from '../../../components/ui/Modal.jsx';
import Tabs from '../../../components/ui/Tabs.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Card from '../../../components/ui/Card.jsx';
import StatusBadge from '../../../components/ui/StatusBadge.jsx';
import {
  getVehicleDocuments, uploadVehicleDocument, deleteVehicleDocument, getVehicleCostSummary,
} from '../../../api/vehicles.js';
import { DOCUMENT_TYPES } from '../../../utils/constants.js';
import { formatDate, formatCurrency, isExpired, isExpiringSoon } from '../../../utils/format.js';
import { getErrorMessage } from '../../../api/client.js';
import toast from 'react-hot-toast';
import { text } from '../../../utils/theme.js';

const API_BASE = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, '')
  : '';

export default function VehicleDetailModal({ open, onClose, vehicle, canUploadDocs, canDeleteDocs, canViewCost }) {
  const [tab, setTab] = useState('details');
  const [documents, setDocuments] = useState([]);
  const [costSummary, setCostSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'INSURANCE', expiryDate: '', file: null });

  useEffect(() => {
    if (!open || !vehicle) return;
    setTab('details');
    setLoading(true);
    Promise.all([
      getVehicleDocuments(vehicle.id).catch(() => []),
      canViewCost ? getVehicleCostSummary(vehicle.id).catch(() => null) : Promise.resolve(null),
    ]).then(([docs, costs]) => {
      setDocuments(docs);
      setCostSummary(costs);
    }).finally(() => setLoading(false));
  }, [open, vehicle?.id, canViewCost]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file) {
      toast.error('Select a file');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', form.file);
      fd.append('name', form.name || form.file.name);
      fd.append('type', form.type);
      if (form.expiryDate) fd.append('expiryDate', form.expiryDate);
      const doc = await uploadVehicleDocument(vehicle.id, fd);
      setDocuments((prev) => [doc, ...prev]);
      setForm({ name: '', type: 'INSURANCE', expiryDate: '', file: null });
      toast.success('Document uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId) => {
    try {
      await deleteVehicleDocument(vehicle.id, docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      toast.success('Document deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (!vehicle) return null;

  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'documents', label: 'Documents' },
    ...(canViewCost ? [{ id: 'costs', label: 'Costs' }] : []),
  ];

  return (
    <Modal open={open} onClose={onClose} title={vehicle.name} size="lg">
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <div className="mt-6">
      {tab === 'details' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div><p className={`text-xs ${text.muted}`}>Registration</p><p className={`font-medium ${text.primary}`}>{vehicle.registrationNumber}</p></div>
          <div><p className={`text-xs ${text.muted}`}>Type</p><p className={`font-medium ${text.primary}`}>{vehicle.type}</p></div>
          <div><p className={`text-xs ${text.muted}`}>Region</p><p className={`font-medium ${text.primary}`}>{vehicle.region}</p></div>
          <div><p className={`text-xs ${text.muted}`}>Status</p><StatusBadge status={vehicle.status} /></div>
          <div><p className={`text-xs ${text.muted}`}>Max Load</p><p className={`font-medium ${text.primary}`}>{vehicle.maxLoadCapacity} kg</p></div>
          <div><p className={`text-xs ${text.muted}`}>Odometer</p><p className={`font-medium ${text.primary}`}>{vehicle.odometer} km</p></div>
        </div>
      )}

      {tab === 'documents' && (
        <div className="space-y-4">
          {canUploadDocs && (
            <Card className="!p-4">
              <form onSubmit={handleUpload} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label="Document Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Insurance Policy 2026" />
                  <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {Object.entries(DOCUMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </Select>
                  <Input label="Expiry Date (optional)" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
                  <Input label="File" type="file" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} />
                </div>
                <Button type="submit" loading={uploading} className="gap-2"><Upload size={16} /> Upload Document</Button>
              </form>
            </Card>
          )}

          {loading ? (
            <p className={`text-sm ${text.muted}`}>Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className={`text-sm ${text.muted}`}>No documents uploaded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
              {documents.map((doc) => {
                const expired = doc.expiryDate && isExpired(doc.expiryDate);
                const expiring = doc.expiryDate && !expired && isExpiringSoon(doc.expiryDate);
                return (
                  <div key={doc.id} className={`flex items-center justify-between px-4 py-3 ${expired || expiring ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}`}>
                    <div className="flex items-start gap-2">
                      {(expired || expiring) && <AlertTriangle size={16} className="mt-0.5 text-amber-600" />}
                      <div>
                        <p className={`font-medium ${text.primary}`}>{doc.name}</p>
                        <p className={`text-xs ${text.muted}`}>{DOCUMENT_TYPES[doc.type] || doc.type}{doc.expiryDate ? ` · Exp ${formatDate(doc.expiryDate)}` : ''}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <a href={`${API_BASE}${doc.fileUrl}`} target="_blank" rel="noreferrer">
                        <Button variant="ghost" size="sm"><Download size={16} /></Button>
                      </a>
                      {canDeleteDocs && (
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(doc.id)}><Trash2 size={16} className="text-red-500" /></Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'costs' && !canViewCost && (
        <p className={`text-sm ${text.muted}`}>Cost summary is available to Fleet Managers and Financial Analysts.</p>
      )}
      {tab === 'costs' && canViewCost && costSummary && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="!p-4"><p className={`text-xs ${text.muted}`}>Fuel</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(costSummary.totalFuelCost)}</p></Card>
          <Card className="!p-4"><p className={`text-xs ${text.muted}`}>Maintenance</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(costSummary.totalMaintenanceCost)}</p></Card>
          <Card className="!p-4"><p className={`text-xs ${text.muted}`}>Other Expenses</p><p className={`text-lg font-bold ${text.primary}`}>{formatCurrency(costSummary.totalExpenses)}</p></Card>
          <Card className="!p-4"><p className={`text-xs ${text.muted}`}>Total Operational</p><p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(costSummary.totalOperationalCost)}</p></Card>
        </div>
      )}
      </div>
    </Modal>
  );
}
