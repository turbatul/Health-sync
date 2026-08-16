import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = {
  log_date: new Date().toISOString().slice(0, 10),
  water_glasses: 0, sleep_hours: 0, weight_kg: '', steps: 0,
  exercise_type: '', exercise_minutes: 0, mood: '', note: ''
};

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const fetchLogs = async () => {
    const { data } = await api.get('/logs', { params: { search, from, to } });
    setLogs(data);
  };

  useEffect(() => { fetchLogs(); }, [search, from, to]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/logs/${editingId}`, form);
    } else {
      await api.post('/logs', form);
    }
    setForm(emptyForm);
    setEditingId(null);
    fetchLogs();
  };

  const handleEdit = (log) => {
    setForm({ ...log, log_date: log.log_date.slice(0, 10) });
    setEditingId(log.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this log entry?')) return;
    await api.delete(`/logs/${id}`);
    fetchLogs();
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">Health Logs</h3>

      <div className="card p-3 shadow-sm mb-4">
        <h6>{editingId ? 'Edit Entry' : 'Add Today\'s Entry'}</h6>
        <form onSubmit={handleSubmit} className="row g-2">
          <div className="col-md-2">
            <label className="form-label small">Date</label>
            <input type="date" className="form-control" name="log_date" value={form.log_date} onChange={handleChange} required />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Water (glasses)</label>
            <input type="number" className="form-control" name="water_glasses" value={form.water_glasses} onChange={handleChange} min={0} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Sleep (hrs)</label>
            <input type="number" step="0.5" className="form-control" name="sleep_hours" value={form.sleep_hours} onChange={handleChange} min={0} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Weight (kg)</label>
            <input type="number" step="0.1" className="form-control" name="weight_kg" value={form.weight_kg} onChange={handleChange} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Steps</label>
            <input type="number" className="form-control" name="steps" value={form.steps} onChange={handleChange} min={0} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Exercise type</label>
            <input className="form-control" name="exercise_type" value={form.exercise_type} onChange={handleChange} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Exercise (min)</label>
            <input type="number" className="form-control" name="exercise_minutes" value={form.exercise_minutes} onChange={handleChange} min={0} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Mood</label>
            <input className="form-control" name="mood" value={form.mood} onChange={handleChange} />
          </div>
          <div className="col-md-6">
            <label className="form-label small">Note</label>
            <input className="form-control" name="note" value={form.note} onChange={handleChange} />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button className="btn btn-primary w-100">{editingId ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-4">
          <input className="form-control" placeholder="Search notes, exercise, mood..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-md-3">
          <input type="date" className="form-control" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="col-md-3">
          <input type="date" className="form-control" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle bg-white">
          <thead className="table-light">
            <tr>
              <th>Date</th><th>Water</th><th>Sleep</th><th>Weight</th><th>Steps</th>
              <th>Exercise</th><th>Mood</th><th>Note</th><th></th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.log_date.slice(0, 10)}</td>
                <td>{log.water_glasses}</td>
                <td>{log.sleep_hours}</td>
                <td>{log.weight_kg || '-'}</td>
                <td>{log.steps}</td>
                <td>{log.exercise_type} {log.exercise_minutes ? `(${log.exercise_minutes}m)` : ''}</td>
                <td>{log.mood}</td>
                <td>{log.note}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEdit(log)}>Edit</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(log.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={9} className="text-center text-muted py-3">No logs found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
