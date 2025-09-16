import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CountChart from './CountChart.jsx';

export default function Dashboard() {
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [range, setRange] = useState('7d'); // 7d, 30d, custom
  const [data, setData] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await axios.get('/api/farms', { withCredentials: true });
        setFarms(res.data);
        if (res.data.length) setSelectedFarm(res.data[0].id);
      } catch (e) {
        console.error(e);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!selectedFarm) return;
    async function loadData() {
      const params = { farm_id: selectedFarm, range };
      const res = await axios.get('/api/plots', { params, withCredentials: true });
      setData(res.data);
    }
    loadData();
  }, [selectedFarm, range]);

  return (
    <div style={{padding:20}}>
      <h1>Conteo de moscas</h1>
      <div>
        <label>Sembradío:</label>
        <select onChange={e => setSelectedFarm(e.target.value)} value={selectedFarm || ''}>
          {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>

        <label>Rango:</label>
        <select onChange={e => setRange(e.target.value)} value={range}>
          <option value="7d">Últimos 7 días</option>
          <option value="30d">Últimos 30 días</option>
          <option value="90d">Últimos 90 días</option>
        </select>
      </div>

      <CountChart data={data} />
    </div>
  );
}
