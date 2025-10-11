import AuditLog from '@/models/AuditLog';

export class AuditService {
  static async log({
    user,
    action,
    resource,
    resourceId = null,
    details = {},
    ipAddress = null,
    userAgent = null,
    status = 'success',
    errorMessage = null,
  }) {
    try {
      await AuditLog.create({
        user: user._id || user.id,
        action,
        resource,
        resourceId,
        details,
        ipAddress,
        userAgent,
        status,
        errorMessage,
      });
    } catch (error) {
      console.error('Failed to create audit log:', error);
    }
  }

  static async getLogs(filters = {}, pagination = {}) {
    const { page = 1, limit = 50 } = pagination;
    const skip = (page - 1) * limit;

    const query = {};

    if (filters.user) {
      query.user = filters.user;
    }
    if (filters.action) {
      query.action = filters.action;
    }
    if (filters.resource) {
      query.resource = filters.resource;
    }
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        query.createdAt.$lte = new Date(filters.endDate);
      }
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async getRecentActivity(userId, limit = 10) {
    return await AuditLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }
}

export default AuditService;

