import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Card, { CardHeader, CardBody } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import Table, {
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from '@/components/UI/Table';
import { StatusBadge } from '@/components/UI/Badge';
import { Calendar, Plus } from 'lucide-react';
import { format } from 'date-fns';

export default function Rotation() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rotation, setRotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (status === 'authenticated') {
      fetchCurrentRotation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const fetchCurrentRotation = async () => {
    try {
      const res = await fetch('/api/rotation/current');
      if (res.ok) {
        const data = await res.json();
        setRotation(data.rotation);
      }
    } catch (error) {
      //console.error('Failed to fetch rotation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRotation = async () => {
    if (!confirm('Generate a new rotation for the current week?')) return;

    setGenerating(true);
    try {
      // Fetch users and tasks
      const [usersRes, tasksRes] = await Promise.all([
        fetch('/api/users?limit=50'),
        fetch('/api/tasks?limit=50'),
      ]);

      if (!usersRes.ok || !tasksRes.ok) {
        alert('Failed to fetch users or tasks. Please ensure they are seeded.');
        return;
      }

      const usersData = await usersRes.json();
      const tasksData = await tasksRes.json();

      if (!usersData.users || usersData.users.length < 6) {
        alert(
          `Only ${usersData.users?.length || 0} users found. Need exactly 6 users. Please run: npm run seed`
        );
        return;
      }

      if (!tasksData.tasks || tasksData.tasks.length < 6) {
        alert(
          `Only ${tasksData.tasks?.length || 0} tasks found. Need exactly 6 tasks. Please run: npm run seed`
        );
        return;
      }

      const userIds = usersData.users.slice(0, 6).map(u => u._id);
      const taskIds = tasksData.tasks.slice(0, 6).map(t => t._id);

      const res = await fetch('/api/rotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weekStartDate: new Date(),
          userIds,
          taskIds,
        }),
      });

      if (res.ok) {
        await fetchCurrentRotation();
        alert('✅ Rotation generated successfully!');
      } else {
        const error = await res.json();
        if (error.error?.includes('already exists')) {
          if (
            confirm(
              'A rotation already exists for this week. Would you like to clear it and create a new one?'
            )
          ) {
            await handleClearRotations();
            // Retry generation after clearing
            setTimeout(() => handleGenerateRotation(), 1000);
          }
        } else {
          alert(error.error || 'Failed to generate rotation');
        }
      }
    } catch (error) {
      //console.error('Error generating rotation:', error);
      alert('An error occurred: ' + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleClearRotations = async () => {
    if (!confirm('⚠️ This will delete ALL rotations. Are you sure?')) return;

    try {
      const res = await fetch('/api/rotation/clear', {
        method: 'DELETE',
      });

      if (res.ok) {
        const data = await res.json();
        alert(`✅ ${data.deletedCount} rotation(s) cleared successfully!`);
        setRotation(null);
      } else {
        alert('Failed to clear rotations');
      }
    } catch (error) {
      //console.error('Error clearing rotations:', error);
      alert('An error occurred');
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Group assignments by day
  const assignmentsByDay = rotation?.assignments.reduce((acc, assignment) => {
    const day = assignment.dayOfWeek;
    if (!acc[day]) acc[day] = [];
    acc[day].push(assignment);
    return acc;
  }, {});

  const daysOrder = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Rotation</h1>
          <p className="mt-1 text-sm text-gray-500">
            Weekly task assignments for the household
          </p>
        </div>
        {session?.user?.role === 'admin' && (
          <div className="flex space-x-2">
            <Button onClick={handleClearRotations} variant="danger" size="sm">
              Clear All
            </Button>
            <Button
              onClick={handleGenerateRotation}
              loading={generating}
              variant="primary"
            >
              <Plus className="mr-2 h-4 w-4" />
              Generate Rotation
            </Button>
          </div>
        )}
      </div>

      {rotation ? (
        <>
          {/* Rotation Info */}
          <Card>
            <CardBody>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Calendar className="h-8 w-8 text-primary-600" />
                  <div>
                    <p className="font-semibold text-gray-900">
                      Week {rotation.weekNumber}, {rotation.year}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(rotation.weekStartDate), 'MMM d')} -{' '}
                      {format(new Date(rotation.weekEndDate), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Completion Rate</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {(
                      (rotation.assignments.filter(
                        a => a.status === 'completed'
                      ).length /
                        rotation.assignments.length) *
                      100
                    ).toFixed(0)}
                    %
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Assignments by Day */}
          {daysOrder.map(day => (
            <Card key={day}>
              <CardHeader>{day}</CardHeader>
              <CardBody>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableHeader>User</TableHeader>
                      <TableHeader>Task</TableHeader>
                      <TableHeader>Category</TableHeader>
                      <TableHeader>Status</TableHeader>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assignmentsByDay[day]?.map(assignment => (
                      <TableRow key={assignment._id}>
                        <TableCell>{assignment.user?.name}</TableCell>
                        <TableCell>{assignment.task?.name}</TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-500">
                            {assignment.task?.category}
                          </span>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={assignment.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardBody>
            </Card>
          ))}
        </>
      ) : (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                No rotation found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Generate a new rotation to get started
              </p>
              {session?.user?.role === 'admin' && (
                <Button
                  onClick={handleGenerateRotation}
                  loading={generating}
                  variant="primary"
                  className="mt-4"
                >
                  Generate Rotation
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
