import { memo, useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Activity } from 'lucide-react';
import './SatelliteMovementChart.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function SatelliteMovementChart({ satellite, history }) {
  const [yAxisMode, setYAxisMode] = useState('altitude');

  const isAltitudeMode = yAxisMode === 'altitude';
  const yAxisTitle = isAltitudeMode
    ? 'Altitude Above Earth (km)'
    : "Distance from Earth's Center (km)";
  const datasetLabel = isAltitudeMode
    ? `${satellite.shortName} Simulated Altitude (km)`
    : `${satellite.shortName} Simulated Center Distance (km)`;

  const chartData = useMemo(
    () => ({
      labels: history.map((point) => point.label),
      datasets: [
        {
          label: datasetLabel,
          data: history.map((point) =>
            isAltitudeMode ? point.altitudeKm : point.distanceFromCenterKm
          ),
          borderColor: satellite.simulation.accentColor,
          backgroundColor: 'rgba(56, 189, 248, 0.18)',
          pointBackgroundColor: '#ffffff',
          pointBorderColor: satellite.simulation.accentColor,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          borderWidth: 2.5,
          tension: 0.32,
          fill: true,
        },
      ],
    }),
    [history, datasetLabel, isAltitudeMode, satellite.simulation.accentColor]
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 180,
      },
      plugins: {
        legend: {
          display: true,
          labels: {
            color: '#e2e8f0',
            font: {
              family: 'Nunito, sans-serif',
              weight: '700',
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: 'rgba(11, 16, 48, 0.95)',
          titleColor: '#fde047',
          bodyColor: '#f8fafc',
          borderColor: 'rgba(103, 232, 249, 0.5)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            title: (items) => `Simulation Time: ${items[0]?.label ?? ''}`,
            label: (ctx) =>
              ` ${isAltitudeMode ? 'Altitude' : 'Center Distance'}: ${Number(
                ctx.parsed.y
              ).toLocaleString()} km (Simulated)`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Simulation Time (minutes)',
            color: '#a5f3fc',
            font: {
              family: 'Nunito, sans-serif',
              weight: '800',
              size: 12,
            },
          },
          ticks: {
            color: '#98a6d9',
            maxTicksLimit: 7,
          },
          grid: {
            color: 'rgba(148, 179, 255, 0.1)',
          },
        },
        y: {
          title: {
            display: true,
            text: yAxisTitle,
            color: '#a5f3fc',
            font: {
              family: 'Nunito, sans-serif',
              weight: '800',
              size: 12,
            },
          },
          ticks: {
            color: '#98a6d9',
            callback: (value) => `${Number(value).toLocaleString()} km`,
          },
          grid: {
            color: 'rgba(148, 179, 255, 0.12)',
          },
        },
      },
    }),
    [isAltitudeMode, yAxisTitle]
  );

  return (
    <section
      className="movement-chart-card"
      aria-labelledby="movement-chart-heading"
    >
      <div className="chart-card-header">
        <div>
          <div className="chart-card-eyebrow">
            <Activity size={13} aria-hidden="true" />
            <span>SIMULATED DATA • Movement Graph</span>
          </div>
          <h3 id="movement-chart-heading" className="chart-card-title">
            Orbit Height Over Simulation Time
          </h3>
          <p className="chart-card-subtitle">
            Watch how {satellite.shortName}’s simulated height gently rises and dips along its oval orbit path.
          </p>
        </div>

        <div className="chart-metric-toggle" role="group" aria-label="Graph Y-axis measurement">
          <button
            type="button"
            className={`chart-toggle-btn ${isAltitudeMode ? 'is-active' : ''}`}
            onClick={() => setYAxisMode('altitude')}
            aria-pressed={isAltitudeMode}
          >
            Altitude (km)
          </button>
          <button
            type="button"
            className={`chart-toggle-btn ${!isAltitudeMode ? 'is-active' : ''}`}
            onClick={() => setYAxisMode('center')}
            aria-pressed={!isAltitudeMode}
          >
            Center Distance (km)
          </button>
        </div>
      </div>

      <div className="chart-canvas-wrap">
        <Line data={chartData} options={chartOptions} />
      </div>
    </section>
  );
}

export default memo(SatelliteMovementChart);
