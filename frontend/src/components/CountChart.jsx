import React from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';

export default function CountChart({ data }) {
  // data expected: [{ label: '2025-09-01', total: 12 }, ...]
  const labels = data.map(d => d.label);
  const values = data.map(d => d.total);

  const chartData = {
    labels,
    datasets: [{ label: 'Conteo total', data: values, tension: 0.3 }]
  };

  return <div style={{maxWidth:900, border:'2px solid #000'}}><Line data={chartData} /></div>;
}
