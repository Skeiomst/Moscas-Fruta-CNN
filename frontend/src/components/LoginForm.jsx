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
    setErr(''); // Limpia errores previos

    // El endpoint de FastAPI espera datos de formulario, no JSON.
    // Usamos URLSearchParams para formatearlos correctamente.
    const formData = new URLSearchParams();
    formData.append('username', user);
    formData.append('password', passw);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // Si el login es exitoso, guardamos el token en localStorage
      const { access_token } = response.data;
      localStorage.setItem('authToken', access_token);

      // Y redirigimos al dashboard
      window.location.href = '/dashboard';

    } catch (error) {
      if (error.response && error.response.status === 401) {
        setErr('Usuario o contraseña incorrectos');
      } else {
        setErr('Ocurrió un error al conectar con el servidor.');
      }
      console.error('Login error:', error);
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
