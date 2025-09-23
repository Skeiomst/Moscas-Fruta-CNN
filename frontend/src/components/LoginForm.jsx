import React, { useState } from 'react';
import axios from 'axios';
import '../styles/login.css';

import {Icon} from 'react-icons-kit'
import {eyeOff} from 'react-icons-kit/feather/eyeOff'
import {eye} from 'react-icons-kit/feather/eye'


export default function LoginForm() {
  const [user, setUser] = useState('');
  const [passw, setPassw] = useState('');
  const [err, setErr] = useState('');
  const [showPassw, setShowPassw] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      // await axios.post('/api/login', { username: user, password: passw }, { withCredentials: true });
      window.location.href = '/dashboard';
    } catch (e) {
      setErr('Usuario o contraseña incorrectos');
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassw(!showPassw);
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Bienvenido</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Usuario</label>
            <input type="text" id="username" placeholder="Ingrese su usuario" value={user} onChange={e => setUser(e.target.value)} required />
          </div>
          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-wrapper">
              <input 
                type={showPassw ? 'text' : 'password'}
                id="password"
                placeholder="Ingrese su contraseña"
                value={passw}
                onChange={(e) => setPassw(e.target.value)}
                />
                <span onClick={togglePasswordVisibility} className="toggle-password-icon">
                  <Icon icon={showPassw ? eyeOff : eye} size={20} />
                </span>
            </div>
          </div>
          <button type="submit" className="login-button">Ingresar</button>
          {err && <p style={{color:'red'}}>{err}</p>}
        </form>
        <div className="forgot-password">
          <a href="#">¿Olvidó su contraseña?</a>
        </div>
      </div>
    </div>
  );
}
