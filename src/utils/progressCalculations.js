function getCourseState(progress, courseId) {
  return progress?.courses?.[courseId] || null;
}

export function getCourseProgress(progress, course) {
  const saved = getCourseState(progress, course.id);
  const completedLessonIds = new Set(saved?.completedLessonIds || []);
  const totalLessons = course.lessons.length;
  const completedLessons = course.lessons.filter(lesson => completedLessonIds.has(lesson.id)).length;
  const completionPercentage = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const lastAccessedLesson = course.lessons.find(lesson => lesson.id === saved?.lastLessonId) || null;
  const status = totalLessons > 0 && completedLessons === totalLessons
    ? 'Completed'
    : completedLessons > 0 || saved?.lastLessonId
      ? 'In Progress'
      : 'Not Started';

  return {
    courseId: course.id,
    isEnrolled: Boolean(progress?.enrolledCourses?.includes(course.id)),
    totalLessons,
    completedLessons,
    remainingLessons: Math.max(0, totalLessons - completedLessons),
    completionPercentage,
    status,
    lastLessonId: saved?.lastLessonId || null,
    lastAccessedLesson,
    lastAccessedAt: saved?.lastAccessedAt || null,
    lastActivityAt: saved?.lastActivityAt || saved?.enrolledAt || null
  };
}

export function getOverallProgress(progress, courses) {
  const enrolled = courses.filter(course => progress?.enrolledCourses?.includes(course.id));
  const courseStats = enrolled.map(course => getCourseProgress(progress, course));
  const totalLessons = courseStats.reduce((total, course) => total + course.totalLessons, 0);
  const completedLessons = courseStats.reduce((total, course) => total + course.completedLessons, 0);

  return {
    enrolledCourses: enrolled.length,
    completedCourses: courseStats.filter(course => course.status === 'Completed').length,
    totalLessons,
    completedLessons,
    remainingLessons: Math.max(0, totalLessons - completedLessons),
    completionPercentage: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0
  };
}

export function getTotalStudySeconds(progress) {
  return Object.values(progress?.dailyStudySeconds || {}).reduce((total, seconds) => total + seconds, 0);
}

export function formatLearningHours(seconds) {
  return `${(seconds / 3600).toFixed(1)}h`;
}

export function getWeeklyStudyHours(progress, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayOffset = (today.getDay() + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOffset);
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return labels.map((day, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return {
      day,
      date: key,
      hours: (progress?.dailyStudySeconds?.[key] || 0) / 3600
    };
  });
}

export function getWeeklyCompletionTrend(progress, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const mondayOffset = (today.getDay() + 6) % 7;
  const currentMonday = new Date(today);
  currentMonday.setDate(today.getDate() - mondayOffset);
  const completedEvents = (progress?.activity || [])
    .filter(event => event.type === 'lesson_completed')
    .map(event => ({ ...event, date: new Date(event.occurredAt) }))
    .filter(event => !Number.isNaN(event.date.getTime()));

  return Array.from({ length: 6 }, (_, index) => {
    const weekStart = new Date(currentMonday);
    weekStart.setDate(currentMonday.getDate() - (5 - index) * 7);
    const nextWeekStart = new Date(weekStart);
    nextWeekStart.setDate(weekStart.getDate() + 7);
    const currentWeekCompletions = completedEvents.filter(event => event.date >= weekStart && event.date < nextWeekStart).length;
    return {
      label: `W${index + 1}`,
      value: currentWeekCompletions,
      weeklyCompletions: currentWeekCompletions
    };
  });
}

export function getRecentActivity(progress, limit = 5) {
  return [...(progress?.activity || [])]
    .sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
    .slice(0, limit);
}

export function getContinueLearningTarget(progress, courses) {
  const resumable = courses
    .filter(course => progress?.enrolledCourses?.includes(course.id))
    .map(course => ({ course, stats: getCourseProgress(progress, course) }))
    .filter(({ stats }) => stats.status !== 'Completed')
    .sort((a, b) => {
      const aTime = new Date(a.stats.lastActivityAt || 0).getTime();
      const bTime = new Date(b.stats.lastActivityAt || 0).getTime();
      return bTime - aTime;
    });

  const candidate = resumable[0];
  if (!candidate) return null;

  const lastLesson = candidate.course.lessons.find(lesson => lesson.id === candidate.stats.lastLessonId);
  const lesson = lastLesson && !progress.courses[candidate.course.id]?.completedLessonIds.includes(lastLesson.id)
    ? lastLesson
    : candidate.course.lessons.find(item => !progress.courses[candidate.course.id]?.completedLessonIds.includes(item.id));

  return lesson ? { courseId: candidate.course.id, lessonId: lesson.id } : null;
}
