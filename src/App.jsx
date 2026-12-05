import React, { useState, useEffect } from 'react';
import { DEFAULT_STATE, STORAGE_KEY, VIEW_TITLES } from './data/appData.js';
import { COURSE_CATALOG, STUDENT_PROFILES } from './data/courses.js';
import { useProgress } from './hooks/useProgress.js';
import { getContinueLearningTarget, getOverallProgress, getRecentActivity } from './utils/progressCalculations.js';
import {
  AdminDashboardView,
  AdminManagementView,
  AssignmentsView,
  CourseCatalogView,
  CourseLearningView,
  LandingView,
  LoginView,
  PlannerView,
  ResourcesView,
  SafeImage,
  StudentDashboardView,
} from './components/Views.jsx';

function parseDisplayName(rawInput, role) {
      let cleaned = String(rawInput || '').trim();
      if (!cleaned) return role === 'admin' ? 'Administrator' : 'Alex Sharma';
      if (cleaned.includes('@')) cleaned = cleaned.split('@')[0];
      cleaned = cleaned.replace(/[._-]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (!cleaned) return role === 'admin' ? 'Administrator' : 'Alex Sharma';
      return cleaned.split(' ').map(w => w ? w.charAt(0).toUpperCase() + w.slice(1) : '').join(' ');
    }

    function loadAppState() {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;

      let saved;
      try {
        saved = JSON.parse(raw);
      } catch (error) {
        console.warn('LearnSphere app preferences were invalid and have been reset.', error);
        localStorage.removeItem(STORAGE_KEY);
        return DEFAULT_STATE;
      }
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return DEFAULT_STATE;

      const { courses, lessons, assignments, ...appState } = saved;
      return {
        ...DEFAULT_STATE,
        ...appState,
        lessonNotes: appState.lessonNotes && typeof appState.lessonNotes === 'object' && !Array.isArray(appState.lessonNotes)
          ? appState.lessonNotes
          : {}
      };
    }

// ==================== ROOT APP COMPONENT ====================
    function App() {
          const {
            progress: apiProgress,
            userId,
            login,
            register: registerAccount,
            registerAdmin: registerAdminAccount,
            logout,
            switchUser,
            resetUser,
            enroll,
            openLesson: openLessonAction,
            completeLesson: completeLessonAction,
            recordStudyStart,
            recordStudySeconds,
            submitAssignment,
            submitQuiz,
            reviewAssignment,
            getAllSubmissions,
            getAllStudentProgress
          } = useProgress();
          const progress = apiProgress || {
            userId: null,
            enrolledCourses: [],
            courses: {},
            assignmentSubmissions: {},
            quizAttempts: {},
            dailyStudySeconds: {},
            activity: []
          };
          const [state, setState] = useState(loadAppState);
      const [view, setView] = useState('landing');
          const isAdmin = view.startsWith('admin-');
          const [selectedCourseId, setSelectedCourseId] = useState('mern');
      const [isDark, setIsDark] = useState(true);
      const [toastMsg, setToastMsg] = useState('');
      const [notifOpen, setNotifOpen] = useState(false);
      const [notifUnread, setNotifUnread] = useState(true);
      const [mobileNavOpen, setMobileNavOpen] = useState(false);
      const [modalContent, setModalContent] = useState(null);
      const [adminSubmissions, setAdminSubmissions] = useState([]);
      const [adminStudentProgress, setAdminStudentProgress] = useState([]);

      useEffect(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
          console.error('LearnSphere could not save app preferences to localStorage.', error);
        }
      }, [state]);

      useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
      }, [isDark]);

      useEffect(() => {
        if (!isAdmin) return;
        Promise.all([getAllSubmissions(), getAllStudentProgress()])
          .then(([submissions, students]) => {
            setAdminSubmissions(submissions);
            setAdminStudentProgress(students);
          })
          .catch(error => showToast(error.message));
      }, [isAdmin, getAllSubmissions, getAllStudentProgress]);

      function showToast(msg) {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(''), 2400);
      }

      async function handleLogin(role, rawEmail, password) {
        try {
          const user = await login(rawEmail, password);
          const displayName = user.name || parseDisplayName(rawEmail, role);
          setState(prev => ({
            ...prev,
            role: user.role,
            userName: displayName,
            activeStudentId: user.studentId || 'CUSTOM'
          }));
          showToast(`Signed in as ${displayName}`);
          setView(user.role === 'student' ? 'student-dashboard' : 'admin-dashboard');
        } catch (loginError) {
          showToast(loginError.message);
        }
      }

      async function handleSignup(role, name, email, password, inviteCode) {
        try {
          const result = role === 'admin'
            ? await registerAdminAccount(name, email, password, inviteCode)
            : await registerAccount(name, email, password);
          if (result.verificationEmailSent) {
            showToast('Account created. Check your email to verify it before signing in.');
            return;
          }
          await handleLogin(role, email, password);
        } catch (signupError) {
          showToast(signupError.message);
        }
      }

      function handleResetDemo() {
        resetUser().then(() => {
          setState(DEFAULT_STATE);
          setSelectedCourseId('mern');
          setView('student-dashboard');
          showToast('Your server-side learning state was reset.');
        }).catch(resetError => showToast(resetError.message));
      }

      function handleStudentProfileChange(profileId) {
        const profile = STUDENT_PROFILES.find(item => item.id === profileId);
        if (!profile) return;
        setState(prev => ({ ...prev, activeStudentId: profile.id, userName: profile.name }));
      }

      function openCourse(courseId) {
        setSelectedCourseId(courseId);
        setView('course-learning');
      }

      function navigateToView(nextView) {
        if (nextView === 'course-learning' && !progress.enrolledCourses.includes(selectedCourseId)) {
          const target = getContinueLearningTarget(progress, COURSE_CATALOG);
          if (target) setSelectedCourseId(target.courseId);
        }
        setView(nextView);
      }

      function continueLearning(courseId) {
        if (courseId) {
          openCourse(courseId);
          return;
        }
        const target = getContinueLearningTarget(progress, COURSE_CATALOG);
        if (!target) {
          setView('course-catalog');
          return;
        }
        openCourse(target.courseId);
      }

      const activeStudent = STUDENT_PROFILES.find(profile => profile.id === state.activeStudentId);
      const displayName = isAdmin
        ? (state.userName || 'Dr. Meera Krishnan')
        : (state.activeStudentId === 'CUSTOM' ? (state.userName || 'Alex Sharma') : activeStudent?.name || 'Alex Sharma');
      const firstName = displayName.split(' ')[0] || 'Alex';

      const overallProgress = getOverallProgress(progress, COURSE_CATALOG);
      const progressPct = overallProgress.completionPercentage;
      const doneLessons = overallProgress.completedLessons;
      const assignmentSubmissions = isAdmin ? adminSubmissions : [];
      const studentProgress = isAdmin ? adminStudentProgress : [];
      const notificationItems = isAdmin
        ? assignmentSubmissions.slice(0, 3).map(submission => ({
          id: `${submission.userId}:${submission.assignmentId}`,
          title: `${submission.studentName} · ${submission.status}`,
          description: COURSE_CATALOG.find(course => course.id === submission.courseId)?.title || 'Assignment'
        }))
        : getRecentActivity(progress, 3).map(activity => ({
          id: activity.id,
          title: activity.title,
          description: activity.courseTitle || activity.type
        }));

      const studentLinks = [
        { id: 'student-dashboard', icon: 'dashboard', label: 'Overview' },
        { id: 'course-catalog', icon: 'explore', label: 'Explore Courses' },
        { id: 'course-learning', icon: 'play_circle', label: 'Learning Studio' },
        { id: 'student-assignments', icon: 'assignment', label: 'Assignments & Grades' },
        { id: 'student-resources', icon: 'folder', label: 'Resources & Certificates' },
        { id: 'student-planner', icon: 'smart_toy', label: 'Planner & AI' }
      ];
      const adminLinks = [
        { id: 'admin-dashboard', icon: 'dashboard', label: 'Overview' },
        { id: 'admin-management', icon: 'tune', label: 'Management Suite' }
      ];
      const navLinks = isAdmin ? adminLinks : studentLinks;

      return (
        <>
          {toastMsg && (
            <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center gap-2.5 shadow-xl" role="status">
              <span className="material-symbols-outlined text-success text-[20px]">check_circle</span>
              <span className="font-label text-label-lg">{toastMsg}</span>
            </div>
          )}

          {modalContent && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setModalContent(null)}>
              <div id="spa-modal-card" className="w-full max-w-md rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-6 flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-md">{modalContent.title}</h2>
                  <button type="button" onClick={() => setModalContent(null)} className="w-8 h-8 rounded flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>
                {modalContent.body}
              </div>
            </div>
          )}

          {view === 'login' && (
            <LoginView onNavigate={setView} onLogin={handleLogin} onSignup={handleSignup} isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />
          )}

          {view === 'landing' && (
            <LandingView courses={COURSE_CATALOG} onNavigate={setView} isDark={isDark} onToggleTheme={() => setIsDark(!isDark)} />
          )}

          {view !== 'login' && view !== 'landing' && (
            <div className="min-h-screen flex">
              <aside className="hidden lg:flex lg:fixed lg:top-0 lg:left-0 lg:bottom-0 lg:h-screen w-72 z-30 shrink-0 flex-col justify-between border-r border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-4 overflow-y-auto">
                <div className="flex flex-col gap-3.5">
                  <button type="button" onClick={() => setView('landing')} className="flex items-center gap-3 px-2 pb-3 border-b border-light-outline dark:border-dark-outline text-left">
                    <div className="w-9 h-9 rounded-xl bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shadow-sm">
                      <span className="material-symbols-outlined text-[20px]">school</span>
                    </div>
                    <div>
                      <span className="block font-title text-title-lg leading-tight">LearnSphere</span>
                      <span className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">React 18 Portal</span>
                    </div>
                  </button>

                  <div className="flex flex-col gap-1.5">
                    <span className="px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {isAdmin ? 'Administration' : 'Learning Workspace'}
                    </span>
                    <nav className="flex flex-col gap-1">
                      {navLinks.map(link => {
                        const active = view === link.id;
                        return (
                          <button
                            key={link.id}
                            type="button"
                            onClick={() => navigateToView(link.id)}
                            className={`flex items-center gap-3 px-3 py-2 rounded-xl font-title text-title-md text-left transition-colors ${active ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shadow-sm' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'}`}
                          >
                            <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
                            <span>{link.label}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-3">
                  <div className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-high p-3 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Course Progress</span>
                      <span className="font-label text-label-lg text-cyan-accent tabular-nums">{progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-outline dark:bg-dark-outline overflow-hidden">
                      <div className="h-full rounded-full bg-electric-indigo transition-all duration-300" style={{ width: `${progressPct}%` }} />
                    </div>
                    <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{doneLessons} of {overallProgress.totalLessons} lessons completed</p>
                  </div>

                  <div className="flex flex-col gap-1 pt-2 border-t border-light-outline dark:border-dark-outline">
                    <button type="button" onClick={handleResetDemo} className="flex items-center gap-3 px-3 py-2 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-title text-title-md text-left">
                      <span className="material-symbols-outlined text-[20px]">restart_alt</span>
                      <span>Reset Demo Data</span>
                    </button>
                    <button type="button" onClick={async () => { try { await logout(); } finally { setView('login'); } }} className="flex items-center gap-3 px-3 py-2 rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-title text-title-md text-left">
                      <span className="material-symbols-outlined text-[20px]">logout</span>
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </aside>

              <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
                <header className="sticky top-0 z-30 h-16 border-b border-light-outline dark:border-dark-outline bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-md px-gutter-lg flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm">
                    <button type="button" onClick={() => setMobileNavOpen(!mobileNavOpen)} aria-label="Open menu" className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline dark:border-dark-outline">
                      <span className="material-symbols-outlined text-[20px]">menu</span>
                    </button>
                    <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">{VIEW_TITLES[view] || 'Portal'}</span>
                  </div>

                  <div className="flex items-center gap-gutter-sm">
                    <div className="relative">
                      <button type="button" onClick={() => setNotifOpen(!notifOpen)} aria-label="Notifications" className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface hover:border-electric-indigo">
                        <span className="material-symbols-outlined text-[18px]">notifications</span>
                        {notifUnread && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-accent" />}
                      </button>
                      {notifOpen && (
                        <div id="notif-popover" className="absolute right-0 mt-2 w-80 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-4 flex flex-col gap-3 shadow-2xl z-50">
                          <div className="flex items-center justify-between">
                            <span className="font-title text-title-md text-light-on-surface dark:text-white">Notifications</span>
                            <button type="button" onClick={() => { setNotifUnread(false); setNotifOpen(false); showToast('All notifications marked as read.'); }} className="font-label text-label-sm text-light-primary dark:text-cyan-accent hover:underline">Mark all read</button>
                          </div>
                          <div className="flex flex-col gap-2.5 text-body-md">
                            {notificationItems.length ? notificationItems.map(item => (
                              <div key={item.id} className="notif-card rounded-lg bg-light-surface dark:bg-dark-surface p-3 border border-light-outline dark:border-dark-outline flex flex-col gap-0.5">
                                <p className="font-label text-label-lg text-light-on-surface dark:text-white">{item.title}</p>
                                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-slate-300">{item.description}</p>
                              </div>
                            )) : <p className="font-body text-body-sm text-light-on-surface-variant dark:text-slate-300">No recent notifications.</p>}
                          </div>
                        </div>
                      )}
                    </div>

                    <button type="button" onClick={() => setIsDark(!isDark)} className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface" aria-label="Toggle theme">
                      <span className="material-symbols-outlined text-[18px]">{isDark ? 'light_mode' : 'dark_mode'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalContent({
                        title: 'Account Settings',
                        body: (
                          <div className="flex flex-col gap-3">
                            <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3">
                              <p className="font-title text-title-md">{displayName}</p>
                              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Role: {isAdmin ? 'Administrator' : 'Student'} · React 18 Workspace</p>
                            </div>
                            <p className="font-body text-body-md">Theme preference and course progress sync automatically across sessions.</p>
                          </div>
                        )
                      })}
                      className="flex items-center gap-2 pl-2 border-l border-light-outline dark:border-dark-outline hover:opacity-90"
                    >
                      <SafeImage src={isAdmin ? '/assets/images/avatar-admin.jpg' : '/assets/images/avatar-student.jpg'} alt="User avatar" className="w-8 h-8 rounded-full object-cover" />
                      <span className="hidden sm:inline font-label text-label-lg">{displayName}</span>
                    </button>
                  </div>
                </header>

                {mobileNavOpen && (
                  <div className="lg:hidden border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-wrap gap-2">
                    {navLinks.map(l => (
                      <button key={l.id} type="button" onClick={() => { navigateToView(l.id); setMobileNavOpen(false); }} className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline font-label text-label-sm">{l.label}</button>
                    ))}
                  </div>
                )}

                {view === 'student-dashboard' && (
                  <StudentDashboardView
                    state={state}
                    courses={COURSE_CATALOG}
                    progress={progress}
                    overallProgress={overallProgress}
                    onNavigate={navigateToView}
                    onOpenCourse={openCourse}
                    onContinueLearning={continueLearning}
                    onSelectProfile={handleStudentProfileChange}
                    firstName={firstName}
                  />
                )}
                {view === 'course-catalog' && (
                  <CourseCatalogView
                    courses={COURSE_CATALOG}
                    progress={progress}
                    onEnroll={courseId => {
                      const course = COURSE_CATALOG.find(item => item.id === courseId);
                      enroll(courseId);
                      showToast(`Enrolled in ${course?.title || 'course'}`);
                    }}
                    onOpenCourse={openCourse}
                  />
                )}
                {view === 'course-learning' && (
                  <CourseLearningView
                    courseId={selectedCourseId}
                    studentKey={userId}
                    progress={progress}
                    state={state}
                    setState={setState}
                    onOpenLesson={openLessonAction}
                    onCompleteLesson={completeLessonAction}
                    onRecordStudyStart={recordStudyStart}
                    onRecordStudySeconds={recordStudySeconds}
                    onNavigate={setView}
                    toast={showToast}
                  />
                )}
                {view === 'student-assignments' && (
                  <AssignmentsView
                    progress={progress}
                    onNavigate={setView}
                    onSubmitAssignment={(assignmentId, response) => submitAssignment(assignmentId, response, displayName)}
                    onSubmitQuiz={(quizId, answers) => submitQuiz(quizId, answers, displayName)}
                    toast={showToast}
                  />
                )}
                {view === 'student-resources' && <ResourcesView displayName={displayName} toast={showToast} />}
                {view === 'student-planner' && <PlannerView state={state} setState={setState} toast={showToast} />}
                {view === 'admin-dashboard' && (
                  <AdminDashboardView
                    state={state}
                    displayName={displayName}
                    courseCount={COURSE_CATALOG.length}
                    submissions={assignmentSubmissions}
                    studentProgress={studentProgress}
                    onNavigate={setView}
                    onReviewAssignment={(...args) => {
                      reviewAssignment(...args);
                      showToast('Assignment reviewed.');
                    }}
                  />
                )}
                {view === 'admin-management' && <AdminManagementView state={state} setState={setState} toast={showToast} />}
              </div>
            </div>
          )}
        </>
      );
    }

export default App;
