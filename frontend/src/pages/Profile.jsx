import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', height_cm: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user?.profile_picture || '');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/users/profile').then(({ data }) => {
      setForm({ name: data.name, height_cm: data.height_cm || '' });
      setPreview(data.profile_picture || '');
    });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    if (selected) setPreview(URL.createObjectURL(selected));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.put('/users/profile', form);
    setMessage('Profile updated.');
  };

  const handleUploadPicture = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('picture', file);
    const { data } = await api.post('/users/profile/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    const updatedUser = { ...user, profile_picture: data.profile_picture };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    setMessage('Profile picture updated.');
  };

  return (
    <div className="container py-4" style={{ maxWidth: 500 }}>
      <h3 className="mb-4">My Profile</h3>
      {message && <div className="alert alert-success py-2">{message}</div>}

      <div className="card p-3 shadow-sm mb-4 text-center">
        <img
          src={preview || 'https://via.placeholder.com/120'}
          alt="profile"
          className="rounded-circle mx-auto mb-3"
          width="120" height="120"
          style={{ objectFit: 'cover' }}
        />
        <input type="file" accept="image/*" className="form-control mb-2" onChange={handleFileChange} />
        <button className="btn btn-outline-primary" onClick={handleUploadPicture} disabled={!file}>
          Upload Picture
        </button>
      </div>

      <div className="card p-3 shadow-sm">
        <form onSubmit={handleSaveProfile}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input className="form-control" name="name" value={form.name} onChange={handleChange} />
          </div>
          <div className="mb-3">
            <label className="form-label">Height (cm)</label>
            <input type="number" className="form-control" name="height_cm" value={form.height_cm} onChange={handleChange} />
          </div>
          <button className="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
