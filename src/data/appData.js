export const STORAGE_KEY = 'learnsphere-react-state-v1';

export const DEFAULT_STATE = {
  role: 'student',
  userName: '',
  activeStudentId: 'STU-041',
  lessonNotes: {},
  students: [
    { id: 'STU-041', name: 'Alex Sharma', active: true },
    { id: 'STU-042', name: 'Priya Nair', active: true },
    { id: 'STU-043', name: 'Kabir Verma', active: false }
  ],
  tasks: [
    { text: 'Review JWT Auth Middleware notes', done: false },
    { text: 'Complete REST API Validation Lab', done: false }
  ]
};

export const VIEW_TITLES = {
  'student-dashboard': 'Student Dashboard',
  'course-catalog': 'Course Catalog',
  'course-learning': 'Learning Studio',
  'student-assignments': 'Assignments & Grades',
  'student-resources': 'Resources & Certificates',
  'student-planner': 'Planner & AI Assistant',
  'admin-dashboard': 'Admin Dashboard',
  'admin-management': 'Admin Management Suite'
};
