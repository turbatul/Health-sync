import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [weightData, setWeightData] = useState([]);
  const [stepsData, setStepsData] = useState({ daily: [], averageSteps: 0 });
  const [weekly, setWeekly] = useState([]);

  useEffect(() => {
    api.get('/logs/reports/weight').then((res) => setWeightData(res.data)).catch(() => {});
    api.get('/logs/reports/steps').then((res) => setStepsData(res.data)).catch(() => {});
    api.get('/logs/reports/weekly').then((res) => setWeekly(res.data)).catch(() => {});
  }, []);

  const todaysGlasses = weekly.length ? weekly[weekly.length - 1].water_glasses : 0;

  return (
    <div className="container py-4">
      <div
        className="p-4 mb-4 text-white"
        style={{
          borderRadius: 30,
          background: 'linear-gradient(135deg, #e676a3 0%, #ec94b8 45%, #f2abc6 100%)',
          boxShadow: '0 24px 60px rgba(232,126,168,0.28)'
        }}
      >
        <div className="small text-white-50 fw-bold text-uppercase" style={{ letterSpacing: '0.08em' }}>
          Wellness tracker
        </div>
        <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.03em' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="mb-0 text-white-50">Small habits, lovely progress, one day at a time.</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card p-3 text-center shadow-sm">
            <div className="text-muted small">Avg. Steps (7 days)</div>
            <div className="fs-3 fw-bold">{stepsData.averageSteps}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 text-center shadow-sm">
            <div className="text-muted small">Water Today</div>
            <div className="fs-3 fw-bold">{todaysGlasses} glasses</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 text-center shadow-sm">
            <div className="text-muted small">Logs This Week</div>
            <div className="fs-3 fw-bold">{weekly.length}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 text-center shadow-sm">
            <div className="text-muted small">Latest Weight</div>
            <div className="fs-3 fw-bold">
              {weightData.length ? `${weightData[weightData.length - 1].weight_kg} kg` : '--'}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card p-3 shadow-sm">
            <h6>Weight Loss Journey</h6>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={weightData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="log_date" tick={{ fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="weight_kg" stroke="#0d6efd" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 shadow-sm">
            <h6>Daily Steps (Last 7 Days)</h6>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stepsData.daily}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="log_date" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="steps" fill="#198754" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}