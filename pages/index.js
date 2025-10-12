import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import Card, { CardHeader, CardBody } from '@/components/UI/Card';
import { StatusBadge } from '@/components/UI/Badge';
import CompletionChart from '@/components/Charts/CompletionChart';
import TaskDistributionChart from '@/components/Charts/TaskDistributionChart';
import {
  Calendar,
  CheckCircle,
  Clock,
  Users,
  TrendingUp,
  ChefHat,
} from 'lucide-react';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [todayAssignments, setTodayAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (status === 'authenticated') {
      fetchDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const fetchDashboardData = async () => {
    try {
      // Fetch current rotation
      const rotationRes = await fetch('/api/rotation/current');
      if (rotationRes.ok) {
        const rotationData = await rotationRes.json();
        processRotationData(rotationData.rotation);
      }

      setLoading(false);
    } catch (error) {
      //console.error('Failed to fetch dashboard data:', error);
      setLoading(false);
    }
  };

  const processRotationData = rotation => {
    if (!rotation) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTasks = rotation.assignments.filter(assignment => {
      const assignmentDate = new Date(assignment.date);
      assignmentDate.setHours(0, 0, 0, 0);
      return assignmentDate.getTime() === today.getTime();
    });

    setTodayAssignments(todayTasks);

    // Calculate stats
    const completed = rotation.assignments.filter(
      a => a.status === 'completed'
    ).length;
    const pending = rotation.assignments.filter(
      a => a.status === 'pending'
    ).length;
    const total = rotation.assignments.length;

    setStats({
      total,
      completed,
      pending,
      completionRate: total > 0 ? ((completed / total) * 100).toFixed(1) : 0,
    });
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back, {session?.user?.name}!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Tasks"
          value={stats?.total || 0}
          icon={Calendar}
          color="blue"
        />
        <StatsCard
          title="Completed"
          value={stats?.completed || 0}
          icon={CheckCircle}
          color="green"
        />
        <StatsCard
          title="Pending"
          value={stats?.pending || 0}
          icon={Clock}
          color="yellow"
        />
        <StatsCard
          title="Completion Rate"
          value={`${stats?.completionRate || 0}%`}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Today's Assignments */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <ChefHat className="h-6 w-6 text-primary-600" />
            <span>Today&apos;s Assignments</span>
          </div>
        </CardHeader>
        <CardBody>
          {todayAssignments.length > 0 ? (
            <div className="space-y-3">
              {todayAssignments.map(assignment => (
                <div
                  key={assignment._id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                      <Users className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {assignment.user?.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {assignment.task?.name}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={assignment.status} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">
              No assignments for today. Enjoy your Sunday!
            </p>
          )}
        </CardBody>
      </Card>

      {/* Charts */}
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>Task Completion Overview</CardHeader>
            <CardBody>
              <CompletionChart
                data={[
                  {
                    name: 'This Week',
                    completed: stats.completed,
                    pending: stats.pending,
                    total: stats.total,
                  },
                ]}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>Task Distribution</CardHeader>
            <CardBody>
              <TaskDistributionChart
                data={[
                  { name: 'Completed', value: stats.completed },
                  { name: 'Pending', value: stats.pending },
                ]}
              />
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, color }) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="rounded-lg bg-white p-6 shadow-md"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${colorClasses[color]}`}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}
