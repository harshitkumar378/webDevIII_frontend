const API_ROOT = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const ACCESS_TOKEN_KEY = 'learnsphere-access-token';

let accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);

export function setAccessToken(token) {
  accessToken = token || null;
  if (accessToken) sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  else sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers, credentials: 'include' });
  if (response.status === 204) return null;
  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error('The server returned an unreadable response.');
  }
  if (!response.ok) throw new Error(body?.error?.message || 'The request could not be completed.');
  return body.data;
}

export async function login(email, password) {
  const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  setAccessToken(data.accessToken);
  return data.user;
}

export async function register(name, email, password) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  });
}

export async function registerAdmin(name, email, password, inviteCode) {
  return request('/auth/register-admin', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, inviteCode })
  });
}

export async function logout() {
  try { await request('/auth/logout', { method: 'POST' }); } finally { setAccessToken(null); }
}

export async function getCurrentUser() {
  return request('/auth/me');
}

export async function getCourses() {
  return request('/courses');
}

export async function getCurrentUserProgress() {
  return request('/me/progress');
}

export async function initializeStudentProgress() {
  return getCurrentUserProgress();
}

export async function resetStudentProgress() {
  return request('/me/reset', { method: 'POST' });
}

export async function enrollStudent(userId, courseId) {
  await request(`/courses/${encodeURIComponent(courseId)}/enroll`, { method: 'POST' });
  return getCurrentUserProgress();
}

export async function openLesson(userId, courseId, lessonId) {
  await request(`/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/open`, { method: 'POST' });
  return getCurrentUserProgress();
}

export async function completeLesson(userId, courseId, lessonId) {
  return request(`/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/complete`, { method: 'POST' });
}

export async function updateLessonWatchPosition(userId, courseId, lessonId, position, duration) {
  await request(`/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}/position`, {
    method: 'PATCH',
    body: JSON.stringify({ position, ...(Number.isFinite(duration) ? { duration } : {}) })
  });
  return getCurrentUserProgress();
}

export async function recordStudyStart(userId, courseId, lessonId) {
  await request('/study-sessions', { method: 'POST', body: JSON.stringify({ courseId, lessonId }) });
  return getCurrentUserProgress();
}

export async function recordStudySeconds(userId, courseId, seconds) {
  return getCurrentUserProgress();
}

export async function saveAssignmentSubmission(userId, assignmentId, response) {
  await request(`/assignments/${encodeURIComponent(assignmentId)}/submissions`, { method: 'POST', body: JSON.stringify({ response }) });
  return getCurrentUserProgress();
}

export async function saveQuizAttempt(userId, quizId, answers) {
  await request(`/quizzes/${encodeURIComponent(quizId)}/attempts`, { method: 'POST', body: JSON.stringify({ answers }) });
  return getCurrentUserProgress();
}

export async function markAssignmentReviewed(targetUserId, assignmentId, feedback) {
  const submissions = await request('/admin/submissions');
  const submission = submissions.find(item => item.assignmentId === assignmentId && item.user === targetUserId);
  if (!submission) throw new Error('Submission not found.');
  await request(`/admin/submissions/${submission._id}/review`, { method: 'POST', body: JSON.stringify({ feedback }) });
  return getCurrentUserProgress();
}

export async function getAllAssignmentSubmissions() {
  const submissions = await request('/admin/submissions');
  return submissions.map(submission => ({
    ...submission,
    userId: typeof submission.user === 'object' ? submission.user._id : submission.user,
    studentName: typeof submission.user === 'object' ? submission.user.name : submission.studentName
  }));
}

export async function getAllStudentProgress() {
  const students = await request('/admin/students');
  return students.map(student => ({ userId: student.id, enrolledCourses: [], courses: {} }));
}

export async function getPlannerTasks() {
  return request('/me/planner-tasks');
}

export async function savePlannerTask(task) {
  return request('/me/planner-tasks', { method: 'POST', body: JSON.stringify(task) });
}

export async function updatePlannerTask(id, patch) {
  return request(`/me/planner-tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function deletePlannerTask(id) {
  return request(`/me/planner-tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getLessonNotes() {
  return request('/me/lesson-notes');
}

export async function saveLessonNote(courseId, lessonId, content) {
  return request(`/me/lesson-notes/${encodeURIComponent(courseId)}/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    body: JSON.stringify({ content })
  });
}

export function getDemoUserId(role, rawIdentifier) {
  return rawIdentifier || (role === 'admin' ? 'admin' : 'student');
}

export function getStoredDemoUserId() {
  return 'session';
}
