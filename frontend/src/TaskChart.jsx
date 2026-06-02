import {Chart as ChartJS,ArcElement,Tooltip,Legend} from 'chart.js';
import { Pie } from 'react-chartjs-2';
ChartJS.register(ArcElement, Tooltip, Legend);

export default function TaskChart({ data, onSelect }) {
  const normalizedData = Array.isArray(data)
    ? data
    : data && typeof data === "object" && data.riskBreakdown
      ? [
          { key: "overdue", _id: "Overdue", count: data.riskBreakdown.overdue ?? 0 },
          { key: "dueSoon", _id: "Due Soon", count: data.riskBreakdown.dueSoon ?? 0 },
          { key: "highPriority", _id: "High Priority", count: data.riskBreakdown.highPriority ?? 0 }
        ]
      : data && typeof data === "object"
        ? [
            { key: "open", _id: "Open", count: data.openTasks ?? 0 },
            { key: "completed", _id: "Completed", count: data.completedTasks ?? 0 }
          ]
        : [];

  if (normalizedData.length === 0) {
    return <p style={{ margin: 0, color: "#64748b" }}>No task data available.</p>;
  }

  const isRiskChart = !!(data && typeof data === "object" && data.riskBreakdown);

  const chartData = {
    labels: normalizedData.map((d) => `${d._id} (${d.count})`),
    datasets: [
      {
        label: isRiskChart ? "Task Delay Risk" : "Tasks by Status",
        data: normalizedData.map((d) => d.count),
        backgroundColor: isRiskChart
          ? ["#ef4444", "#f59e0b", "#8b5cf6"]
          : ["#38bdf8", "#22c55e", "#f97316", "#a855f7"]
      }
    ]
  };

  const options = {
    plugins: {
      legend: {
        onClick: (e, legendItem) => {
          if (isRiskChart && onSelect) {
            const selected = normalizedData[legendItem.index];
            if (selected?.key) {
              onSelect(selected.key);
            }
          }
        }
      }
    },
    onClick: (event, elements) => {
      if (!isRiskChart || !onSelect || elements.length === 0) return;
      const selected = normalizedData[elements[0].index];
      if (selected?.key) {
        onSelect(selected.key);
      }
    }
  };

  return <Pie data={chartData} options={options} />;
}
