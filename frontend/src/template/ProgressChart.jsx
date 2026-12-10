import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

const ProgressChart = function ProgressChart({ history, exerciseName }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Chart.js owns the canvas; destroy each instance before data changes or the component unmounts.
    if (!canvasRef.current || history.length === 0) {
      return undefined;
    }

    const chart = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        // Each point is that workout's top weight; matching labels keep the trend chronological.
        labels: history.map((workout) => workout.date),
        datasets: [
          {
            label: exerciseName,
            data: history.map((workout) => workout.weight),
            borderColor: '#191b18',
            backgroundColor: 'rgba(244, 214, 59, 0.16)',
            borderWidth: 3,
            pointBackgroundColor: '#f4d63b',
            pointBorderColor: '#191b18',
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true,
            tension: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#191b18',
            titleColor: '#f4d63b',
            bodyColor: '#ffffff',
            padding: 12,
            callbacks: {
              label: (context) => {
                // The data index links the chart point back to its full workout record.
                const workout = history[context.dataIndex];

                return `${workout.weight} lb × ${workout.reps} reps`;
              },
              afterLabel: (context) => {
                const workout = history[context.dataIndex];

                return `Workout #${workout.workout_id}`;
              },
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: 'Workout date' },
            grid: { display: false },
            ticks: { maxRotation: 0, maxTicksLimit: 6 },
          },
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Weight (lb)' },
            grid: { color: '#dedfd7' },
          },
        },
      },
    });

    return () => chart.destroy();
  }, [history, exerciseName]);

  if (history.length === 0) {
    return <p>No sets logged for this exercise yet</p>;
  }

  return (
    <section aria-label={`${exerciseName} progress chart`}>
      <p>Each point shows your heaviest set for one workout</p>

      <div
        style={{
          position: 'relative',
          height: '320px',
          width: '100%',
          minWidth: 0,
        }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${exerciseName} heaviest weight in pounds by workout date`}
        />
      </div>
    </section>
  );
};

export default ProgressChart;
