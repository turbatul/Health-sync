import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { goal_type: '', target_value: '', deadline: '' };

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const fetchGoals = async () => {
    const { data } = await api.get('/goals');
    setGoals(data);
  };

  useEffect(() => { fetchGoals(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/goals', form);
    setForm(emptyForm);
    fetchGoals();
  };

  const updateProgress = async (goal, delta) => {
    const newValue = Math.max(0, Number(goal.current_value) + delta);
    const status = newValue >= goal.target_value ? 'completed' : 'active';
    await api.put(`/goals/${goal.id}`, { current_value: newValue, status });
    fetchGoals();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    await api.delete(`/goals/${id}`);
    fetchGoals();
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">Health Goals</h3>

      <div className="card p-3 shadow-sm mb-4">
        <h6>New Goal</h6>
        <form onSubmit={handleSubmit} className="row g-2">
          <div className="col-md-4">
            <input className="form-control" name="goal_type" placeholder="e.g. Lose weight, Drink more water" value={form.goal_type} onChange={handleChange} required />
          </div>
          <div className="col-md-3">
            <input type="number" step="0.1" className="form-control" name="target_value" placeholder="Target value" value={form.target_value} onChange={handleChange} required />
          </div>
          <div className="col-md-3">
            <input type="date" className="form-control" name="deadline" value={form.deadline} onChange={handleChange} />
          </div>
          <div className="col-md-2">
            <button className="btn btn-primary w-100">Add Goal</button>
          </div>
        </form>
      </div>

      <div className="row g-3">
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((g.current_value / g.target_value) * 100));
          return (
            <div className="col-md-4" key={g.id}>
              <div className="card p-3 shadow-sm">
                <div className="d-flex justify-content-between">
                  <h6>{g.goal_type}</h6>
                  <span className={`badge ${g.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>{g.status}</span>
                </div>
                <div className="progress mb-2" style={{ height: 8 }}>
                  <div className="progress-bar" style={{ width: `${pct}%` }} />
                </div>
                <div className="small text-muted mb-2">{g.current_value} / {g.target_value} ({pct}%)</div>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => updateProgress(g, -1)}>-1</button>
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => updateProgress(g, 1)}>+1</button>
                  <button className="btn btn-sm btn-outline-danger ms-auto" onClick={() => handleDelete(g.id)}>Delete</button>
                </div>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && <p className="text-muted">No goals yet. Add one above.</p>}
      </div>
    </div>
  );
}
