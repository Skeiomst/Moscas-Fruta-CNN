import React, { useState } from 'react';
import axios from 'axios';

export default function LoginForm() {
  const [user, setUser] = useState('');
  const [passw, setPassw] = useState('');
  const [err, setErr] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await axios.post('/api/login', { username: user, password: passw }, { withCredentials: true });
      window.location.href = '/dashboard';
    } catch (e) {
      setErr('Credenciales inválidas');
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto' }}>
      <h2>Iniciar sesión</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Usuario</label>
          <input value={user} onChange={e => setUser(e.target.value)} required />
        </div>
        <div>
          <label>Contraseña</label>
          <input type="password" value={passw} onChange={e => setPassw(e.target.value)} required />
        </div>
        <button type="submit">Entrar</button>
        {err && <p style={{color:'red'}}>{err}</p>}
      </form>
    </div>
  );
}
