import Rotation from '@/models/Rotation';
import User from '@/models/User';
import Task from '@/models/Task';
import Dish from '@/models/Dish';
import { startOfWeek, addDays, getWeek, getYear } from 'date-fns';

// Pre-register models to avoid "Schema hasn't been registered" errors
const models = { User, Task, Dish };

export class RotationService {
  /**
   * Generate a fair weekly rotation
   * Algorithm: Round-robin with fairness constraints
   * Each user gets each task exactly once per week
   */
  static async generateWeeklyRotation(
    weekStartDate,
    userIds,
    taskIds,
    generatedBy
  ) {
    const startDate = startOfWeek(new Date(weekStartDate), { weekStartsOn: 1 }); // Monday
    const weekNumber = getWeek(startDate, { weekStartsOn: 1 });
    const year = getYear(startDate);

    // Check if rotation already exists for this week
    const existingRotation = await Rotation.findOne({
      weekStartDate: startDate,
      isActive: true,
    });

    if (existingRotation) {
      throw new Error('Rotation already exists for this week');
    }

    if (userIds.length !== 6 || taskIds.length !== 6) {
      throw new Error('Exactly 6 users and 6 tasks are required');
    }

    // Generate assignments using Latin Square for fairness
    const assignments = this.generateLatinSquare(userIds, taskIds, startDate);

    const rotation = await Rotation.create({
      weekStartDate: startDate,
      weekEndDate: addDays(startDate, 5), // Saturday
      weekNumber,
      year,
      assignments,
      isActive: true,
      generatedBy,
      generationAlgorithm: 'latin-square',
      metadata: {
        fairnessScore: this.calculateFairnessScore(assignments),
        totalSwaps: 0,
        conflicts: [],
      },
    });

    return rotation;
  }

  /**
   * Latin Square algorithm ensures each user gets each task exactly once
   */
  static generateLatinSquare(userIds, taskIds, startDate) {
    const days = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    const assignments = [];

    // Shuffle arrays to add randomness
    const shuffledUsers = [...userIds].sort(() => Math.random() - 0.5);
    const shuffledTasks = [...taskIds].sort(() => Math.random() - 0.5);

    // Create Latin Square
    for (let dayIndex = 0; dayIndex < 6; dayIndex++) {
      for (let userIndex = 0; userIndex < 6; userIndex++) {
        const taskIndex = (dayIndex + userIndex) % 6;

        assignments.push({
          user: shuffledUsers[userIndex],
          task: shuffledTasks[taskIndex],
          dayOfWeek: days[dayIndex],
          date: addDays(startDate, dayIndex),
          status: 'pending',
        });
      }
    }

    return assignments;
  }

  /**
   * Calculate fairness score (0-100, higher is better)
   */
  static calculateFairnessScore(assignments) {
    const userTaskCount = {};
    const taskUserCount = {};

    assignments.forEach(assignment => {
      const userId = assignment.user.toString();
      const taskId = assignment.task.toString();

      userTaskCount[userId] = userTaskCount[userId] || {};
      userTaskCount[userId][taskId] = (userTaskCount[userId][taskId] || 0) + 1;

      taskUserCount[taskId] = taskUserCount[taskId] || {};
      taskUserCount[taskId][userId] = (taskUserCount[taskId][userId] || 0) + 1;
    });

    // Check if each user has each task exactly once
    let perfectDistribution = true;
    Object.values(userTaskCount).forEach(tasks => {
      Object.values(tasks).forEach(count => {
        if (count !== 1) perfectDistribution = false;
      });
    });

    return perfectDistribution ? 100 : 75;
  }

  /**
   * Get current week's rotation
   */
  static async getCurrentRotation() {
    try {
      const today = new Date();
      const weekStart = startOfWeek(today, { weekStartsOn: 1 });

      const rotation = await Rotation.findOne({
        weekStartDate: weekStart,
        isActive: true,
      })
        .populate({
          path: 'assignments.user',
          model: User,
          select: 'name email',
        })
        .populate({
          path: 'assignments.task',
          model: Task,
          select: 'name category description',
        })
        .populate({
          path: 'generatedBy',
          model: User,
          select: 'name email',
        })
        .lean();

      return rotation;
    } catch (error) {
      console.error('Error fetching current rotation:', error);
      throw error;
    }
  }

  /**
   * Delete rotation by ID
   */
  static async deleteRotation(rotationId) {
    const rotation = await Rotation.findByIdAndDelete(rotationId);
    if (!rotation) {
      throw new Error('Rotation not found');
    }
    return rotation;
  }

  /**
   * Delete all rotations (admin only - for testing/reset)
   */
  static async deleteAllRotations() {
    const result = await Rotation.deleteMany({});
    return result;
  }

  /**
   * Get today's assignments
   */
  static async getTodayAssignments() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const rotation = await Rotation.findOne({
      'assignments.date': {
        $gte: today,
        $lt: addDays(today, 1),
      },
      isActive: true,
    })
      .populate({
        path: 'assignments.user',
        model: User,
        select: 'name email phoneNumber',
      })
      .populate({
        path: 'assignments.task',
        model: Task,
        select: 'name description category',
      })
      .populate({
        path: 'assignments.dish',
        model: Dish,
      })
      .lean();

    if (!rotation) {
      return [];
    }

    return rotation.assignments.filter(assignment => {
      const assignmentDate = new Date(assignment.date);
      assignmentDate.setHours(0, 0, 0, 0);
      return assignmentDate.getTime() === today.getTime();
    });
  }

  /**
   * Update assignment status
   */
  static async updateAssignment(rotationId, assignmentId, updates) {
    const rotation = await Rotation.findById(rotationId);

    if (!rotation) {
      throw new Error('Rotation not found');
    }

    const assignment = rotation.assignments.id(assignmentId);

    if (!assignment) {
      throw new Error('Assignment not found');
    }

    Object.assign(assignment, updates);

    if (updates.status === 'completed') {
      assignment.completedAt = new Date();
    }

    await rotation.save();
    return rotation;
  }

  /**
   * Get rotation statistics
   */
  static async getRotationStats(rotationId) {
    const rotation = await Rotation.findById(rotationId)
      .populate({
        path: 'assignments.user',
        model: User,
        select: 'name',
      })
      .populate({
        path: 'assignments.task',
        model: Task,
        select: 'name',
      });

    if (!rotation) {
      throw new Error('Rotation not found');
    }

    const stats = {
      total: rotation.assignments.length,
      completed: rotation.assignments.filter(a => a.status === 'completed')
        .length,
      pending: rotation.assignments.filter(a => a.status === 'pending').length,
      inProgress: rotation.assignments.filter(a => a.status === 'in-progress')
        .length,
      skipped: rotation.assignments.filter(a => a.status === 'skipped').length,
      completionRate: 0,
      userStats: {},
      taskStats: {},
    };

    stats.completionRate =
      stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(2) : 0;

    // User statistics
    rotation.assignments.forEach(assignment => {
      const userId = assignment.user._id.toString();
      if (!stats.userStats[userId]) {
        stats.userStats[userId] = {
          name: assignment.user.name,
          total: 0,
          completed: 0,
          pending: 0,
        };
      }
      stats.userStats[userId].total++;
      if (assignment.status === 'completed') {
        stats.userStats[userId].completed++;
      } else if (assignment.status === 'pending') {
        stats.userStats[userId].pending++;
      }
    });

    return stats;
  }
}

export default RotationService;
