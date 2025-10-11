import connectDB from '@/lib/mongodb';
import Report from '@/models/Report';
import Rotation from '@/models/Rotation';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { reportCreateSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getReports(req, res);
  } else if (req.method === 'POST') {
    return await createReport(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getReports(req, res) {
  try {
    const query = {};

    if (req.query.type) {
      query.type = req.query.type;
    }

    // Members can only see public reports
    if (req.user.role === 'member') {
      query.isPublic = true;
    }

    const reports = await Report.find(query)
      .populate('generatedBy', 'name email')
      .populate('data.userStats.user', 'name')
      .populate('data.taskStats.task', 'name')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'Report',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({ reports });
  } catch (error) {
    throw error;
  }
}

async function createReport(req, res) {
  try {
    const validated = await reportCreateSchema.parseAsync(req.body);
    
    // Generate report data based on type
    const reportData = await generateReportData(
      validated.type,
      validated.period.startDate,
      validated.period.endDate
    );

    const report = await Report.create({
      ...validated,
      data: reportData.data,
      insights: reportData.insights,
      generatedBy: req.user.id,
    });

    await AuditService.log({
      user: req.user,
      action: 'CREATE',
      resource: 'Report',
      resourceId: report._id,
      details: { type: report.type, title: report.title },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ report });
  } catch (error) {
    throw error;
  }
}

async function generateReportData(type, startDate, endDate) {
  const rotations = await Rotation.find({
    weekStartDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
  })
    .populate('assignments.user', 'name')
    .populate('assignments.task', 'name');

  const data = {
    totalTasks: 0,
    completedTasks: 0,
    completionRate: 0,
    userStats: [],
    taskStats: [],
  };

  const insights = [];

  rotations.forEach(rotation => {
    rotation.assignments.forEach(assignment => {
      data.totalTasks++;
      if (assignment.status === 'completed') {
        data.completedTasks++;
      }
    });
  });

  data.completionRate = data.totalTasks > 0 
    ? ((data.completedTasks / data.totalTasks) * 100).toFixed(2)
    : 0;

  if (data.completionRate < 70) {
    insights.push({
      category: 'Completion Rate',
      message: `Overall completion rate is ${data.completionRate}%, which is below the 70% target`,
      severity: 'warning',
    });
  }

  return { data, insights };
}

export default asyncHandler(withAuth(async (req, res) => {
  if (req.method === 'POST') {
    return withAdmin(handler)(req, res);
  }
  return handler(req, res);
}));

