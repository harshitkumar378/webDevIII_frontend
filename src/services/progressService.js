import { ASSIGNMENTS, COURSE_CATALOG, QUIZZES, STUDENT_PROFILES } from '../data/courses.js';

export const PROGRESS_STORAGE_KEY = 'learnsphere-learning-progress-v1';
export const ACTIVE_DEMO_USER_KEY = 'learnsphere-active-demo-user-v1';
export const DEFAULT_DEMO_USER_ID = 'student:stu-041';
const STORE_VERSION = 1;
const MAX_ACTIVITY_ITEMS = 100;

function createEmptyStore() {
  return { version: STORE_VERSION, users: {} };
}

function createEmptyProgress(userId) {
  return {
    userId,
    enrolledCourses: [],
    courses: {},
    assignmentSubmissions: {},
    quizAttempts: {},
    dailyStudySeconds: {},
    activity: []
  };
}

function isProgressStore(value) {
  return value
    && value.version === STORE_VERSION
    && value.users
    && typeof value.users === 'object'
    && !Array.isArray(value.users);
}

function normalizeUserProgress(userId, value) {
  const empty = createEmptyProgress(userId);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;

  const enrolledCourses = Array.isArray(value.enrolledCourses)
    ? [...new Set(value.enrolledCourses.filter(courseId => COURSE_CATALOG.some(course => course.id === courseId)))]
    : [];
  const courses = {};
  for (const courseId of enrolledCourses) {
    const course = COURSE_CATALOG.find(item => item.id === courseId);
    const storedCourse = value.courses?.[courseId];
    const completedLessonIds = Array.isArray(storedCourse?.completedLessonIds)
      ? [...new Set(storedCourse.completedLessonIds.filter(lessonId => course.lessons.some(lesson => lesson.id === lessonId)))]
      : [];
    const lessonPositions = {};
    for (const [lessonId, position] of Object.entries(storedCourse?.lessonPositions || {})) {
      if (course.lessons.some(lesson => lesson.id === lessonId) && Number.isFinite(position) && position >= 0) {
        lessonPositions[lessonId] = position;
      }
    }
    courses[courseId] = {
      completedLessonIds,
      lessonPositions,
      lastLessonId: course.lessons.some(lesson => lesson.id === storedCourse?.lastLessonId) ? storedCourse.lastLessonId : null,
      enrolledAt: typeof storedCourse?.enrolledAt === 'string' ? storedCourse.enrolledAt : null,
      lastAccessedAt: typeof storedCourse?.lastAccessedAt === 'string' ? storedCourse.lastAccessedAt : null,
      lastActivityAt: typeof storedCourse?.lastActivityAt === 'string' ? storedCourse.lastActivityAt : null,
      totalStudySeconds: Number.isFinite(storedCourse?.totalStudySeconds) && storedCourse.totalStudySeconds > 0
        ? storedCourse.totalStudySeconds
        : 0
    };
  }

  const assignmentSubmissions = {};
  for (const [assignmentId, submission] of Object.entries(value.assignmentSubmissions || {})) {
    if (
      ASSIGNMENTS.some(assignment => assignment.id === assignmentId)
      && submission
      && ['Submitted', 'Reviewed'].includes(submission.status)
      && typeof submission.response === 'string'
    ) {
      assignmentSubmissions[assignmentId] = submission;
    }
  }

  const quizAttempts = {};
  for (const [quizId, attempts] of Object.entries(value.quizAttempts || {})) {
    if (QUIZZES.some(quiz => quiz.id === quizId) && Array.isArray(attempts)) {
      quizAttempts[quizId] = attempts.filter(attempt =>
        attempt && typeof attempt.id === 'string' && Number.isFinite(attempt.score)
      );
    }
  }

  const dailyStudySeconds = {};
  for (const [date, seconds] of Object.entries(value.dailyStudySeconds || {})) {
    if (Number.isFinite(seconds) && seconds > 0) dailyStudySeconds[date] = seconds;
  }

  const activityKeys = new Set();
  const activity = Array.isArray(value.activity)
    ? value.activity.filter(item => {
      if (!item || typeof item.key !== 'string' || typeof item.type !== 'string' || typeof item.title !== 'string') return false;
      if (activityKeys.has(item.key)) return false;
      activityKeys.add(item.key);
      return true;
    }).slice(0, MAX_ACTIVITY_ITEMS)
    : [];

  return {
    userId,
    enrolledCourses,
    courses,
    assignmentSubmissions,
    quizAttempts,
    dailyStudySeconds,
    activity
  };
}

function isProfileAlias(profile, identifier) {
  return profile.aliases.includes(identifier) || profile.name.toLowerCase() === identifier;
}

export function getDemoUserId(role, rawIdentifier) {
  const identifier = String(rawIdentifier || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (role === 'student') {
    const effectiveIdentifier = identifier || STUDENT_PROFILES[0].aliases[0];
    const profile = STUDENT_PROFILES.find(item => isProfileAlias(item, effectiveIdentifier));
    if (profile) return `student:${profile.id.toLowerCase()}`;
    return `student:${effectiveIdentifier}`;
  }
  return `${role}:${identifier || `${role}-default`}`;
}

function readProgressStore() {
  const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
  if (!raw) return createEmptyStore();

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.warn('LearnSphere progress data was invalid and has been reset.', error);
    localStorage.removeItem(PROGRESS_STORAGE_KEY);
    return createEmptyStore();
  }

  if (!isProgressStore(parsed)) {
    console.info('LearnSphere progress data is outdated and has been reset.');
    localStorage.removeItem(PROGRESS_STORAGE_KEY);
    return createEmptyStore();
  }

  return parsed;
}

function writeProgressStore(store) {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    console.error('LearnSphere could not save learning progress to localStorage.', error);
    throw new Error('Unable to save learning progress in this browser.', { cause: error });
  }
}

function updateUserProgress(userId, updater) {
  if (!userId || typeof userId !== 'string') {
    throw new TypeError('A demo user ID is required to update progress.');
  }
  const store = readProgressStore();
  const current = normalizeUserProgress(userId, store.users[userId]);
  const next = updater(current);
  if (next === current) return current;
  writeProgressStore({
    version: STORE_VERSION,
    users: { ...store.users, [userId]: next }
  });
  return next;
}

function addActivity(progress, activity) {
  if (progress.activity.some(item => item.key === activity.key)) return progress.activity;
  return [
    { ...activity, id: activity.key, occurredAt: new Date().toISOString() },
    ...progress.activity
  ].slice(0, MAX_ACTIVITY_ITEMS);
}

function getCourseAndLesson(courseId, lessonId) {
  const course = COURSE_CATALOG.find(item => item.id === courseId);
  if (!course) throw new Error(`Unknown course: ${courseId}`);
  const lesson = lessonId ? course.lessons.find(item => item.id === lessonId) : null;
  if (lessonId && !lesson) throw new Error(`Unknown lesson: ${lessonId}`);
  return { course, lesson };
}

function requireEnrollment(progress, courseId) {
  if (!progress.enrolledCourses.includes(courseId)) {
    throw new Error('Enroll in this course before recording learning progress.');
  }
}

function getDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getStoredDemoUserId() {
  return localStorage.getItem(ACTIVE_DEMO_USER_KEY) || DEFAULT_DEMO_USER_ID;
}

export function storeActiveDemoUserId(userId) {
  if (!userId || typeof userId !== 'string') {
    throw new TypeError('A demo user ID is required.');
  }
  localStorage.setItem(ACTIVE_DEMO_USER_KEY, userId);
}

export function getCurrentUserProgress(userId) {
  if (!userId) throw new TypeError('A demo user ID is required to load progress.');
  const store = readProgressStore();
  const stored = store.users[userId];
  const progress = normalizeUserProgress(userId, stored);
  if (stored && JSON.stringify(stored) !== JSON.stringify(progress)) {
    writeProgressStore({ version: STORE_VERSION, users: { ...store.users, [userId]: progress } });
  }
  return progress;
}

export function initializeStudentProgress(userId) {
  if (!userId) throw new TypeError('A demo user ID is required to initialize progress.');
  const store = readProgressStore();
  if (store.users[userId]) {
    const progress = normalizeUserProgress(userId, store.users[userId]);
    if (JSON.stringify(store.users[userId]) !== JSON.stringify(progress)) {
      writeProgressStore({ version: STORE_VERSION, users: { ...store.users, [userId]: progress } });
    }
    return progress;
  }
  const progress = createEmptyProgress(userId);
  writeProgressStore({ version: STORE_VERSION, users: { ...store.users, [userId]: progress } });
  return progress;
}

export function resetStudentProgress(userId) {
  if (!userId) throw new TypeError('A demo user ID is required to reset progress.');
  const store = readProgressStore();
  const progress = createEmptyProgress(userId);
  writeProgressStore({ version: STORE_VERSION, users: { ...store.users, [userId]: progress } });
  return progress;
}

export function enrollStudent(userId, courseId) {
  const course = COURSE_CATALOG.find(item => item.id === courseId);
  if (!course) throw new Error(`Unknown course: ${courseId}`);
  return updateUserProgress(userId, progress => {
    if (progress.enrolledCourses.includes(courseId)) return progress;
    const enrolledAt = new Date().toISOString();
    const courseState = {
      completedLessonIds: [],
      lessonPositions: {},
      lastLessonId: null,
      enrolledAt,
      lastAccessedAt: null,
      lastActivityAt: enrolledAt,
      totalStudySeconds: 0
    };
    const activity = addActivity(progress, {
      key: `enrolled:${courseId}`,
      type: 'course_started',
      title: `Enrolled in ${course.title}`,
      courseId,
      courseTitle: course.title
    });
    return {
      ...progress,
      enrolledCourses: [...progress.enrolledCourses, courseId],
      courses: { ...progress.courses, [courseId]: courseState },
      activity
    };
  });
}

export function openLesson(userId, courseId, lessonId) {
  const { course, lesson } = getCourseAndLesson(courseId, lessonId);
  requireEnrollment(getCurrentUserProgress(userId), courseId);
  return updateUserProgress(userId, progress => {
    const courseState = progress.courses[courseId];
    const now = new Date().toISOString();
    const activity = addActivity(progress, {
      key: `opened:${courseId}:${lessonId}:${Math.floor(Date.now() / 60000)}`,
      type: 'lesson_opened',
      title: `Opened ${lesson.title}`,
      courseId,
      courseTitle: course.title,
      lessonId,
      lessonTitle: lesson.title
    });
    return {
      ...progress,
      courses: {
        ...progress.courses,
        [courseId]: { ...courseState, lastLessonId: lessonId, lastAccessedAt: now, lastActivityAt: now }
      },
      activity
    };
  });
}

export function completeLesson(userId, courseId, lessonId) {
  const { course, lesson } = getCourseAndLesson(courseId, lessonId);
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, courseId);
    const courseState = progress.courses[courseId];
    if (courseState.completedLessonIds.includes(lessonId)) return progress;
    const now = new Date().toISOString();
    const activity = addActivity(progress, {
      key: `completed:${courseId}:${lessonId}`,
      type: 'lesson_completed',
      title: `Completed ${lesson.title}`,
      courseId,
      courseTitle: course.title,
      lessonId,
      lessonTitle: lesson.title
    });
    return {
      ...progress,
      courses: {
        ...progress.courses,
        [courseId]: {
          ...courseState,
          completedLessonIds: [...courseState.completedLessonIds, lessonId],
          lastLessonId: lessonId,
          lastAccessedAt: now,
          lastActivityAt: now
        }
      },
      activity
    };
  });
}

export function updateLessonWatchPosition(userId, courseId, lessonId, position, duration = Infinity) {
  getCourseAndLesson(courseId, lessonId);
  if (!Number.isFinite(position) || position < 0) {
    throw new TypeError('Lesson position must be a non-negative number of seconds.');
  }
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, courseId);
    const courseState = progress.courses[courseId];
    const maximum = Number.isFinite(duration) && duration > 0 ? duration : position;
    const lessonPosition = Math.min(position, maximum);
    if (courseState.lessonPositions[lessonId] === lessonPosition) return progress;
    return {
      ...progress,
      courses: {
        ...progress.courses,
        [courseId]: {
          ...courseState,
          lessonPositions: { ...courseState.lessonPositions, [lessonId]: lessonPosition },
          lastLessonId: lessonId,
          lastAccessedAt: new Date().toISOString()
        }
      }
    };
  });
}

export function recordStudyStart(userId, courseId, lessonId) {
  const { course, lesson } = getCourseAndLesson(courseId, lessonId);
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, courseId);
    const now = new Date().toISOString();
    const activity = addActivity(progress, {
      key: `study-started:${courseId}:${lessonId}:${Math.floor(Date.now() / 60000)}`,
      type: 'study_started',
      title: `Started studying ${lesson.title}`,
      courseId,
      courseTitle: course.title,
      lessonId,
      lessonTitle: lesson.title
    });
    return {
      ...progress,
      courses: {
        ...progress.courses,
        [courseId]: { ...progress.courses[courseId], lastLessonId: lessonId, lastAccessedAt: now, lastActivityAt: now }
      },
      activity
    };
  });
}

export function recordStudySeconds(userId, courseId, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return getCurrentUserProgress(userId);
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, courseId);
    const courseState = progress.courses[courseId];
    const dateKey = getDateKey(new Date());
    const roundedSeconds = Math.floor(seconds);
    if (roundedSeconds < 1) return progress;
    return {
      ...progress,
      dailyStudySeconds: {
        ...progress.dailyStudySeconds,
        [dateKey]: (progress.dailyStudySeconds[dateKey] || 0) + roundedSeconds
      },
      courses: {
        ...progress.courses,
        [courseId]: {
          ...courseState,
          totalStudySeconds: courseState.totalStudySeconds + roundedSeconds,
          lastActivityAt: new Date().toISOString()
        }
      }
    };
  });
}

export function saveAssignmentSubmission(userId, assignmentId, response, studentName = 'Student') {
  const assignment = ASSIGNMENTS.find(item => item.id === assignmentId);
  if (!assignment) throw new Error(`Unknown assignment: ${assignmentId}`);
  if (typeof response !== 'string' || !response.trim()) {
    throw new Error('Enter a response before submitting this assignment.');
  }
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, assignment.courseId);
    const existing = progress.assignmentSubmissions[assignmentId];
    if (existing?.status === 'Submitted' || existing?.status === 'Reviewed') return progress;
    const submittedAt = new Date().toISOString();
    const submission = {
      assignmentId,
      courseId: assignment.courseId,
      response: response.trim(),
      studentName,
      status: 'Submitted',
      submittedAt,
      feedback: ''
    };
    const activity = addActivity(progress, {
      key: `assignment-submitted:${assignmentId}`,
      type: 'assignment_submitted',
      title: `Submitted ${assignment.title}`,
      courseId: assignment.courseId,
      courseTitle: assignment.course
    });
    return {
      ...progress,
      assignmentSubmissions: { ...progress.assignmentSubmissions, [assignmentId]: submission },
      activity
    };
  });
}

export function saveQuizAttempt(userId, quizId, answers, studentName = 'Student') {
  const quiz = QUIZZES.find(item => item.id === quizId);
  if (!quiz) throw new Error(`Unknown quiz: ${quizId}`);
  if (!answers || quiz.questions.some(question => !answers[question.id])) {
    throw new Error('Answer every question before submitting the quiz.');
  }
  return updateUserProgress(userId, progress => {
    requireEnrollment(progress, quiz.courseId);
    const attempts = progress.quizAttempts[quizId] || [];
    const sameAnswers = attempt => JSON.stringify(attempt.answers) === JSON.stringify(answers);
    const recentDuplicate = attempts.find(attempt => sameAnswers(attempt) && Date.now() - new Date(attempt.submittedAt).getTime() < 5000);
    if (recentDuplicate) return progress;

    const correct = quiz.questions.filter(question => answers[question.id] === question.answer).length;
    const score = Math.round((correct / quiz.questions.length) * 100);
    const attempt = {
      id: `${quizId}:${Date.now()}`,
      quizId,
      courseId: quiz.courseId,
      studentName,
      answers: { ...answers },
      score,
      correct,
      total: quiz.questions.length,
      submittedAt: new Date().toISOString()
    };
    const activity = addActivity(progress, {
      key: `quiz-completed:${quizId}`,
      type: 'quiz_completed',
      title: `Completed ${quiz.title}`,
      courseId: quiz.courseId,
      courseTitle: COURSE_CATALOG.find(course => course.id === quiz.courseId).title,
      score
    });
    return {
      ...progress,
      quizAttempts: { ...progress.quizAttempts, [quizId]: [...attempts, attempt] },
      activity
    };
  });
}

export function markAssignmentReviewed(userId, assignmentId, feedback = 'Reviewed by your instructor.') {
  return updateUserProgress(userId, progress => {
    const submission = progress.assignmentSubmissions[assignmentId];
    if (!submission || submission.status !== 'Submitted') return progress;
    const assignment = ASSIGNMENTS.find(item => item.id === assignmentId);
    const reviewedAt = new Date().toISOString();
    const activity = addActivity(progress, {
      key: `assignment-reviewed:${assignmentId}`,
      type: 'assignment_reviewed',
      title: `Reviewed ${assignment.title}`,
      courseId: assignment.courseId,
      courseTitle: assignment.course
    });
    return {
      ...progress,
      assignmentSubmissions: {
        ...progress.assignmentSubmissions,
        [assignmentId]: { ...submission, status: 'Reviewed', feedback, reviewedAt }
      },
      activity
    };
  });
}

export function getAllAssignmentSubmissions() {
  const store = readProgressStore();
  return Object.entries(store.users).flatMap(([userId, progress]) =>
    Object.values(normalizeUserProgress(userId, progress).assignmentSubmissions).map(submission => ({ ...submission, userId }))
  ).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
}

export function getAllStudentProgress() {
  const store = readProgressStore();
  const knownStudentIds = STUDENT_PROFILES.map(profile => `student:${profile.id.toLowerCase()}`);
  const userIds = new Set([
    ...knownStudentIds,
    ...Object.keys(store.users).filter(userId => userId.startsWith('student:'))
  ]);
  return [...userIds].map(userId => normalizeUserProgress(userId, store.users[userId]));
}
