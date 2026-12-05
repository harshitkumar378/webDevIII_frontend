import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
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
  storeActiveDemoUserId,
  updateLessonWatchPosition as updateLessonWatchPositionInService
} from '../services/progressService.js';

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [userId, setUserId] = useState(getStoredDemoUserId);
  const [progress, setProgress] = useState(() => getCurrentUserProgress(userId));

  const switchUser = useCallback(nextUserId => {
    storeActiveDemoUserId(nextUserId);
    const nextProgress = initializeStudentProgress(nextUserId);
    setUserId(nextUserId);
    setProgress(nextProgress);
  }, []);

  const reset = useCallback(() => {
    const nextProgress = resetStudentProgress(userId);
    setProgress(nextProgress);
    return nextProgress;
  }, [userId]);

  const runForUser = useCallback((action, ...args) => {
    const nextProgress = action(userId, ...args);
    setProgress(nextProgress);
    return nextProgress;
  }, [userId]);

  const value = useMemo(() => ({
    userId,
    progress,
    switchUser,
    reset,
    resetUser: targetUserId => {
      const nextProgress = resetStudentProgress(targetUserId);
      if (targetUserId === userId) setProgress(nextProgress);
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
    reviewAssignment: (targetUserId, assignmentId, feedback) => {
      const nextProgress = markAssignmentReviewedInService(targetUserId, assignmentId, feedback);
      setProgress(targetUserId === userId ? nextProgress : getCurrentUserProgress(userId));
      return nextProgress;
    },
    getAllSubmissions: getAllAssignmentSubmissions,
    getAllStudentProgress
  }), [progress, reset, runForUser, switchUser, userId]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider.');
  return context;
}
