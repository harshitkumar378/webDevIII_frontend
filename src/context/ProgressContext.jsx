import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  completeLesson as completeLessonInService,
  enrollStudent as enrollStudentInService,
  getAllAssignmentSubmissions,
  getAllStudentProgress,
  getCurrentUserProgress,
  getStoredDemoUserId,
  initializeStudentProgress,
  markAssignmentReviewed as markAssignmentReviewedInService,
  openLesson as openLessonInService,
  recordStudySeconds as recordStudySecondsInService,
  recordStudyStart as recordStudyStartInService,
  resetStudentProgress,
  saveAssignmentSubmission as saveAssignmentSubmissionInService,
  saveQuizAttempt as saveQuizAttemptInService,
  getCurrentUser,
  login,
  logout,
  register,
  registerAdmin,
  updateLessonWatchPosition as updateLessonWatchPositionInService
} from '../services/progressService.js';

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [userId, setUserId] = useState(getStoredDemoUserId());
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const nextProgress = await initializeStudentProgress();
      setProgress(nextProgress);
      return nextProgress;
    } catch (refreshError) {
      setError(refreshError.message);
      throw refreshError;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCurrentUser().then(user => {
      setUserId(user.id);
      refresh().catch(() => {});
    }).catch(() => {});
  }, [refresh]);

  const runForUser = useCallback(async (action, ...args) => {
    setError('');
    try {
      const nextProgress = await action(userId, ...args);
      setProgress(nextProgress);
      return nextProgress;
    } catch (actionError) {
      setError(actionError.message);
      throw actionError;
    }
  }, [userId]);

  const value = useMemo(() => ({
    userId,
    progress,
    loading,
    error,
    refresh,
    login: async (email, password) => {
      const user = await login(email, password);
      setUserId(user.id);
      await refresh();
      return user;
    },
    register: (name, email, password) => register(name, email, password),
    registerAdmin: (name, email, password, inviteCode) => registerAdmin(name, email, password, inviteCode),
    logout: async () => {
      await logout();
      setUserId(null);
      setProgress(null);
    },
    switchUser: refresh,
    reset: async () => {
      const nextProgress = await resetStudentProgress();
      setProgress(nextProgress);
      return nextProgress;
    },
    resetUser: async () => {
      const nextProgress = await resetStudentProgress();
      setProgress(nextProgress);
      return nextProgress;
    },
    enroll: courseId => runForUser(enrollStudentInService, courseId),
    openLesson: (courseId, lessonId) => runForUser(openLessonInService, courseId, lessonId),
    completeLesson: (courseId, lessonId) => runForUser(completeLessonInService, courseId, lessonId),
    updateLessonWatchPosition: (courseId, lessonId, position, duration) => runForUser(updateLessonWatchPositionInService, courseId, lessonId, position, duration),
    recordStudyStart: (courseId, lessonId) => runForUser(recordStudyStartInService, courseId, lessonId),
    recordStudySeconds: (courseId, seconds) => runForUser(recordStudySecondsInService, courseId, seconds),
    submitAssignment: (assignmentId, response, studentName) => runForUser(saveAssignmentSubmissionInService, assignmentId, response, studentName),
    submitQuiz: (quizId, answers, studentName) => runForUser(saveQuizAttemptInService, quizId, answers, studentName),
    reviewAssignment: (targetUserId, assignmentId, feedback) => runForUser(markAssignmentReviewedInService, targetUserId, assignmentId, feedback),
    getAllSubmissions: getAllAssignmentSubmissions,
    getAllStudentProgress
  }), [progress, loading, error, refresh, runForUser, userId]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider.');
  return context;
}
