import { RotationService } from '@/services/rotationService';

describe('RotationService', () => {
  describe('generateLatinSquare', () => {
    it('generates valid task assignments', () => {
      const userIds = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
      const taskIds = ['t1', 't2', 't3', 't4', 't5', 't6'];
      const startDate = new Date('2024-01-01');

      const assignments = RotationService.generateLatinSquare(
        userIds,
        taskIds,
        startDate
      );

      expect(assignments).toHaveLength(36); // 6 days * 6 users
    });

    it('ensures each user gets each task exactly once per week', () => {
      const userIds = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
      const taskIds = ['t1', 't2', 't3', 't4', 't5', 't6'];
      const startDate = new Date('2024-01-01');

      const assignments = RotationService.generateLatinSquare(
        userIds,
        taskIds,
        startDate
      );

      // Check each user has exactly one of each task
      userIds.forEach(userId => {
        const userAssignments = assignments.filter(a => a.user === userId);
        expect(userAssignments).toHaveLength(6);

        const userTasks = userAssignments.map(a => a.task);
        const uniqueTasks = new Set(userTasks);
        expect(uniqueTasks.size).toBe(6);
      });
    });
  });

  describe('calculateFairnessScore', () => {
    it('returns 100 for perfect distribution', () => {
      const assignments = [
        { user: 'u1', task: 't1' },
        { user: 'u1', task: 't2' },
        { user: 'u2', task: 't1' },
        { user: 'u2', task: 't2' },
      ];

      const score = RotationService.calculateFairnessScore(assignments);
      expect(score).toBe(100);
    });
  });
});

