import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CountChart from './CountChart.jsx';
import KpiCarousel from './KpiCarousel.jsx';
import '../styles/dashboard.css';
import calendarIcon from '../assets/date_range.svg';

// --- Datos simulados ---
const mockApiData = {
  '7d': {
    kpis: {
      'Total capturas': { value: 3200, change: 5.2 },
      'Promedio diario': { value: 457, change: 3.1 },
      'Máximo': { value: 500, date: 'Día 3' },
      'Mínimo': { value: 410, date: 'Día 4' },
    },
    chart: [
      { label: 'Día 1', total: 420 }, { label: 'Día 2', total: 460 },
      { label: 'Día 3', total: 500 }, { label: 'Día 4', total: 410 },
      { label: 'Día 5', total: 480 }, { label: 'Día 6', total: 490 },
      { label: 'Día 7', total: 440 },
    ],
  },
  '30d': {
    kpis: {
      'Total capturas': { value: 12800, change: 7.4 },
      'Promedio diario': { value: 426, change: -1.8 },
      'Máximo': { value: 3300, date: 'Sem 2' },
      'Mínimo': { value: 3100, date: 'Sem 1' },
    },
    chart: [
      { label: 'Sem 1', total: 3100 }, { label: 'Sem 2', total: 3300 },
      { label: 'Sem 3', total: 3200 }, { label: 'Sem 4', total: 3200 },
    ],
  },
  '90d': {
    kpis: {
      'Total capturas': { value: 38700, change: 12.1 },
      'Promedio diario': { value: 430, change: 2.2 },
      'Máximo': { value: 13400, date: 'Mes 3' },
      'Mínimo': { value: 12500, date: 'Mes 1' },
    },
    chart: [
      { label: 'Mes 1', total: 12500 }, { label: 'Mes 2', total: 12800 },
      { label: 'Mes 3', total: 13400 },
    ],
  },
};
// --- Fin datos simulados ---

export default function Dashboard() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState('');
  const [range, setRange] = useState('7d');
  const [data, setData] = useState({ kpis: {}, chart: [] });
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(true); // 1. Estado de carga

  useEffect(() => {
    async function loadFarms() {
      try {
        const res = { data: [{ id: 'farm1', name: 'Rancho A' }, { id: 'farm2', name: 'Rancho B' }] };
        setFarms(res.data);
        if (res.data.length) setSelectedFarm(res.data[0].id);
      } catch (e) {
        console.error(e);
      }
    }
    loadFarms();
  }, []);

  useEffect(() => {
    if (!selectedFarm) {
    setLoading(false); // ¡Esta es la línea clave que lo soluciona!
    return;
  }

  // Si SÍ hay una granja, procedemos a cargar los datos como antes.
  async function loadDashboardData() {
    setLoading(true); 
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setData(mockApiData[range]);
    } catch(e) {
      console.error("Error al cargar datos del dashboard", e);
    } finally {
      setLoading(false); 
    }
  }
  
  loadDashboardData();
}, [selectedFarm, range]);

  // 4. Renderizado condicional del indicador de carga
  if (loading) {
    return <div className="dashboard-loading">Cargando datos...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
      </header>

      <KpiCarousel kpis={data.kpis} />

      <main className="dashboard-main">
        <section className="chart-section">
          <div className="chart-header">
            <h2>Conteo de moscas</h2>
            <div className="chart-mrr-value">
              <span>{data.kpis['Total capturas']?.value || 0}</span>
              <span className={data.kpis['Total capturas']?.change >= 0 ? 'positive' : 'negative'}>
                {data.kpis['Total capturas']
                  ? `${data.kpis['Total capturas'].change > 0 ? '▲' : '▼'} ${Math.abs(data.kpis['Total capturas'].change)}%`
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
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="time-filters">
            <button onClick={() => setRange('90d')} className={range === '90d' ? 'active' : ''}>90 días</button>
            <button onClick={() => setRange('30d')} className={range === '30d' ? 'active' : ''}>30 días</button>
            <button onClick={() => setRange('7d')} className={range === '7d' ? 'active' : ''}>7 días</button>
          </div>

          <div className="calendar-wrapper">
            <button className="action-btn" onClick={() => setShowCalendar(!showCalendar)}>
              <img 
                src={calendarIcon.src} 
                className="calendar-icon" 
                alt="Icono de calendario" 
                width="24" 
                height="24" 
              /> 
              Calendario
            </button>
            
            {showCalendar && (
              <label htmlFor="date-picker" className="calendar-label">
                <input
                  id="date-picker"
                  type="date"
                  onChange={(e) => console.log("Fecha seleccionada:", e.target.value)}
                  className="calendar-input"
                />
              </label>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}