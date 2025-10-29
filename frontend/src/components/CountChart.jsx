import React from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';

export default function CountChart({ data }) {
  // data expected: [{ label: '2025-09-01', total: 12 }, ...]
  const labels = data.map(d => d.label);
  const values = data.map(d => d.total);

  const chartData = {
    labels,
    datasets: [{ 
      label: 'Conteo total', 
      data: values, 
      tension: 0.3,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      pointBackgroundColor: '#3b82f6',
      pointBorderColor: '#fff',
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Para que ocupe la altura del div contenedor
    scales: {
      y: {
        ticks: { color: '#a0a0a0', beginAtZero: true }, // Color de texto eje Y
        grid: { color: 'rgba(255, 255, 255, 0.1)' } // Líneas de grid claras
      },
      x: {
        ticks: { color: '#a0a0a0' }, // Color de texto eje X
        grid: { color: 'rgba(255, 255, 255, 0.1)' } // Líneas de grid claras
      }
    },
    plugins: {
      legend: {
        labels: { color: '#e0e0e0' } // Color del texto de la leyenda
      }
    }
  };

  return <Line data={chartData} options={options} />;
}
