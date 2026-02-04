import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Home(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: 16 }}>
      <h1>Home</h1>
      <p>Olá, <strong>{user?.name}</strong> ({user?.email}).</p>
      <button type="button" onClick={handleLogout}>Sair</button>
    </div>
  );
}
