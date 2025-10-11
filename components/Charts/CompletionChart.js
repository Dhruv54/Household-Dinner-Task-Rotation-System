import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function CompletionChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="completed" fill="#10b981" name="Completed" />
        <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
        <Bar dataKey="total" fill="#3b82f6" name="Total" />
      </BarChart>
    </ResponsiveContainer>
  );
}

