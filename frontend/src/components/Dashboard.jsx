import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import CountChart from './CountChart.jsx';
import KpiCarousel from './KpiCarousel.jsx';
import '../styles/dashboard.css';
import calendarIcon from '../assets/date_range.svg';
import { DateRange } from 'react-date-range';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { es } from 'date-fns/locale';

// --- Datos simulados ---
// const mockApiData = {
//   '7d': {
//     kpis: {
//       'Total contadas': { value: 3200, change: 5.2 },
//       'Promedio diario': { value: 457, change: 3.1 },
//       'Máximo': { value: 500, date: 'Día 3' },
//       'Mínimo': { value: 410, date: 'Día 4' },
//     },
//     chart: [
//       { label: 'Día 1', total: 420 }, { label: 'Día 2', total: 460 },
//       { label: 'Día 3', total: 500 }, { label: 'Día 4', total: 410 },
//       { label: 'Día 5', total: 480 }, { label: 'Día 6', total: 490 },
//       { label: 'Día 7', total: 440 },
//     ],
//   },
//   '30d': {
//     kpis: {
//       'Total contadas': { value: 12800, change: 7.4 },
//       'Promedio diario': { value: 426, change: -1.8 },
//       'Máximo': { value: 3300, date: 'Sem 2' },
//       'Mínimo': { value: 3100, date: 'Sem 1' },
//     },
//     chart: [
//       { label: 'Sem 1', total: 3100 }, { label: 'Sem 2', total: 3300 },
//       { label: 'Sem 3', total: 3200 }, { label: 'Sem 4', total: 3200 },
//     ],
//   },
//   '90d': {
//     kpis: {
//       'Total contadas': { value: 38700, change: 12.1 },
//       'Promedio diario': { value: 430, change: 2.2 },
//       'Máximo': { value: 13400, date: 'Mes 3' },
//       'Mínimo': { value: 12500, date: 'Mes 1' },
//     },
//     chart: [
//       { label: 'Mes 1', total: 12500 }, { label: 'Mes 2', total: 12800 },
//       { label: 'Mes 3', total: 13400 },
//     ],
//   },
// };
// --- Fin datos simulados ---

export default function Dashboard() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState('');
  const [range, setRange] = useState('7d');
  const [data, setData] = useState({ kpis: {}, chart: [] });
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(true); 
  const [dateSelection, setDateSelection] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: 'selection'
    }
  ]);

  // Función para crear una instancia de Axios con el token
  const getApiClient = useCallback(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      window.location.href = '/login'; // Si no hay token, redirigir a login
      return null;
    }
    return axios.create({
      baseURL: 'http://127.0.0.1:8000/api',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }, []);

  // Cargar las granjas del usuario al montar el componente
  useEffect(() => {
    async function loadFarms() {
      const apiClient = getApiClient();
      if (!apiClient) return;

      try {
        const res = await apiClient.get('/farms');
        setFarms(res.data);
        if (res.data.length) {
          setSelectedFarm(res.data[0].idfarms); // Usar el ID real
        } else {
          setLoading(false); // No hay granjas, no hay nada que cargar
        }
      } catch (e) {
        console.error("Error al cargar las granjas", e);
        setLoading(false);
      }
    }
    loadFarms();
  }, [getApiClient]);

  // Cargar datos del dashboard cuando cambia la granja o el rango
  useEffect(() => {
    if (!selectedFarm) {
      return;
    }

    async function loadDashboardData() {
      const apiClient = getApiClient();
      if (!apiClient) return;

      setLoading(true);
      let params = { range }; // Parámetros por defecto (7d, 30d, 90d)

      // Si el rango es 'custom', usamos las fechas del calendario
      if (range === 'custom') {
        params = {
          range: 'custom',
          start: dateSelection[0].startDate.toISOString().split('T')[0], // Formato YYYY-MM-DD
          end: dateSelection[0].endDate.toISOString().split('T')[0],
        };
      }
      
      try {
        const res = await apiClient.get(`/dashboard/${selectedFarm}`, { params });
        setData(res.data);
      } catch(e) {
        console.error("Error al cargar datos del dashboard", e);
        setData({ kpis: {}, chart: [] }); // Limpiar datos en caso de error
      } finally {
        setLoading(false); 
      }
    }
  
    loadDashboardData();
  }, [selectedFarm, range, dateSelection, getApiClient]);

  // Handler para rangos predefinidos
  const handleRangeClick = (newRange) => {
    setRange(newRange);
    setShowCalendar(false); // Ocultar calendario al elegir un botón
  };

  // Handler para cuando cambia el calendario
  const handleDateChange = (item) => {
    setDateSelection([item.selection]);
  };
  
  // Aplicar el rango de fechas del calendario
  useEffect(() => {
    // Detectamos si el usuario ha seleccionado un rango válido
    const { startDate, endDate } = dateSelection[0];
    if (startDate && endDate && startDate.getTime() !== endDate.getTime()) {
      setRange('custom');
      setShowCalendar(false); // Ocultar calendario después de seleccionar
    }
  }, [dateSelection]);

  if (loading) {
    return <div className="dashboard-loading">Cargando datos...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Panel Principal</h1>
        <p>Tu dashboard personal de conteo de plagas.</p>
      </header>

      <KpiCarousel kpis={data.kpis} />

      <main className="dashboard-main">
        <section className="chart-section">
          <div className="chart-header">
            <h2>Conteo de moscas</h2>
            <div className="chart-mrr-value">
              <span>{data.kpis['Moscas contadas']?.value || 0}</span>
              <span className={data.kpis['Moscas contadas']?.change >= 0 ? 'positive' : 'negative'}>
                {data.kpis['Moscas contadas']
                  ? `${data.kpis['Moscas contadas'].change > 0 ? '▲' : '▼'} ${Math.abs(data.kpis['Moscas contadas'].change)}%`
                  : ''}
              </span>
            </div>
          </div>
          <div className="chart-wrapper">
            <CountChart data={data.chart} />
          </div>
        </section>

        <aside className="selectors-right">
          <div className="selector">
            <label>Sembradío:</label>
            <select value={selectedFarm} onChange={e => setSelectedFarm(e.target.value)}>
              {farms.map(f => (
                <option key={f.idfarms} value={f.idfarms}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="time-filters">
            <button onClick={() => handleRangeClick('90d')} className={range === '90d' ? 'active' : ''}>90 días</button>
            <button onClick={() => handleRangeClick('30d')} className={range === '30d' ? 'active' : ''}>30 días</button>
            <button onClick={() => handleRangeClick('7d')} className={range === '7d' ? 'active' : ''}>7 días</button>
          </div>

          <div className="calendar-wrapper">
            <button className="action-btn" onClick={() => setShowCalendar(!showCalendar)}>
              <img 
                src={calendarIcon.src} 
                className="calendar-icon" 
                alt="Icono de calendario" 
                width="20" 
                height="20" 
              /> 
              Rango de fechas
            </button>
            
            {showCalendar && (
              <div className="calendar-popup">
                <DateRange
                  editableDateInputs={true}
                  onChange={handleDateChange}
                  moveRangeOnFirstSelection={false}
                  ranges={dateSelection}
                  locale={es}
                  className="minimal-calendar"
                />
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}