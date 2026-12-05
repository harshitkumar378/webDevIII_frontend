import React, { useEffect, useRef, useState } from 'react';
import { ASSIGNMENTS, COURSE_CATALOG, QUIZZES, STUDENT_PROFILES } from '../data/courses.js';
import {
  formatLearningHours,
  getCourseProgress,
  getContinueLearningTarget,
  getOverallProgress,
  getRecentActivity,
  getTotalStudySeconds,
  getWeeklyCompletionTrend,
  getWeeklyStudyHours
} from '../utils/progressCalculations.js';

function resolveCourseKey(c) {
      if (c.imgKey) return c.imgKey;
      if (c.id === 'ml') return 'ai';
      if (c.id === 'ds') return 'python';
      if (c.id === 'cld') return 'cloud';
      return 'mern';
    }

    const COURSE_IMAGE_SOURCES = {
      mern: '/assets/images/course-mern.jpg',
      ai: '/assets/images/course-machine-learning.jpg',
      python: '/assets/images/course-python-data.jpg',
      cloud: '/assets/images/course-cloud-devops.jpg',
      mongodb: '/assets/images/course-mern.jpg',
      security: '/assets/images/course-machine-learning.jpg'
    };
    const IMAGE_FALLBACK = '/assets/images/image-fallback.svg';

    function getCourseImgSrc(key) {
      return COURSE_IMAGE_SOURCES[key] || IMAGE_FALLBACK;
    }

    function SafeImage({ src, alt, fallbackSrc = IMAGE_FALLBACK, loading = 'lazy', ...props }) {
      const [hasFailed, setHasFailed] = useState(false);
      useEffect(() => { setHasFailed(false); }, [src]);
      return (
        <img
          src={hasFailed ? fallbackSrc : src}
          alt={alt}
          loading={loading}
          onError={() => { if (!hasFailed) setHasFailed(true); }}
          {...props}
        />
      );
    }

// ==================== COMPONENT: AURORA CANVAS ====================
    function AuroraCanvas({ active }) {
      const canvasRef = useRef(null);

      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let w = 0, h = 0, pointerX = 0.5, rafId = 0, tick = 0;

        function resize() {
          w = canvas.width = window.innerWidth;
          h = canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener('resize', resize);
        const onMove = (e) => { if (w > 0) pointerX = e.clientX / w; };
        window.addEventListener('mousemove', onMove, { passive: true });

        const stars = Array.from({ length: 75 }, () => ({
          x: Math.random() * 2000,
          y: Math.random() * 1200,
          r: 0.6 + Math.random() * 1.4,
          twinkle: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025
        }));

        const ribbons = [
          { baseY: 0.28, amp: 52, freq: 0.0028, speed: 0.010, phase: 0.0, height: 220, c1: 'rgba(52, 211, 153, 0.34)', c2: 'rgba(34, 211, 238, 0.24)', c3: 'rgba(52, 211, 153, 0)' },
          { baseY: 0.42, amp: 64, freq: 0.0022, speed: 0.007, phase: 1.8, height: 250, c1: 'rgba(34, 211, 238, 0.30)', c2: 'rgba(99, 102, 241, 0.28)', c3: 'rgba(99, 102, 241, 0)' },
          { baseY: 0.56, amp: 48, freq: 0.0032, speed: 0.012, phase: 3.5, height: 260, c1: 'rgba(139, 92, 246, 0.30)', c2: 'rgba(52, 211, 153, 0.22)', c3: 'rgba(139, 92, 246, 0)' }
        ];

        function frame() {
          tick++;
          if (active) {
            if (w <= 0 || h <= 0) resize();
            ctx.clearRect(0, 0, w, h);

            for (let s = 0; s < stars.length; s++) {
              const st = stars[s];
              const sa = 0.2 + 0.55 * Math.abs(Math.sin(tick * st.speed + st.twinkle));
              ctx.fillStyle = `rgba(226, 232, 240, ${sa.toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(st.x % w, st.y % (h * 0.72), st.r, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.filter = 'blur(26px)';
            for (let r = 0; r < ribbons.length; r++) {
              const rb = ribbons[r];
              const shift = (pointerX - 0.5) * 55 * (r % 2 === 0 ? 1 : -1);
              const t = tick * rb.speed + rb.phase;
              const yCenter = h * rb.baseY;
              const grad = ctx.createLinearGradient(0, yCenter - rb.height * 0.65, 0, yCenter + rb.height * 0.65);
              grad.addColorStop(0, rb.c3);
              grad.addColorStop(0.32, rb.c1);
              grad.addColorStop(0.68, rb.c2);
              grad.addColorStop(1, rb.c3);
              ctx.fillStyle = grad;
              ctx.beginPath();
              const step = 36;
              for (let x = -60; x <= w + 60; x += step) {
                const waveTop = Math.sin((x + shift) * rb.freq + t) * rb.amp + Math.cos((x - shift) * rb.freq * 1.6 - t * 0.8) * (rb.amp * 0.45);
                const yT = yCenter + waveTop - rb.height * 0.45;
                if (x === -60) ctx.moveTo(x, yT);
                else ctx.lineTo(x, yT);
              }
              for (let x2 = w + 60; x2 >= -60; x2 -= step) {
                const waveBot = Math.sin((x2 + shift) * rb.freq + t + 0.7) * (rb.amp * 0.85) + Math.cos((x2 - shift) * rb.freq * 1.4 - t * 0.6) * (rb.amp * 0.4);
                ctx.lineTo(x2, yCenter + waveBot + rb.height * 0.45);
              }
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
          if (!reduceMotion) rafId = requestAnimationFrame(frame);
        }
        frame();
        return () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('resize', resize);
          window.removeEventListener('mousemove', onMove);
        };
      }, [active]);

      return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 w-full h-full z-[1]" aria-hidden="true" />;
    }

    // ==================== COMPONENT: LOGIN VIEW ====================
    function LoginView({ onNavigate, onLogin, onSignup, isDark, onToggleTheme }) {
      const [role, setRole] = useState('student');
      const [isSignUp, setIsSignUp] = useState(false);
      const [name, setName] = useState('');
      const [email, setEmail] = useState('');
      const [password, setPassword] = useState('');
      const [inviteCode, setInviteCode] = useState('');
      const [showPwd, setShowPwd] = useState(false);

      function handleRoleSwitch(nextRole) {
        setRole(nextRole);
        setEmail('');
      }

      function handleSubmit(e) {
        e.preventDefault();
        if (isSignUp) onSignup(role, name, email, password, inviteCode);
        else onLogin(role, email, password);
      }

      return (
        <div id="view-login" className="h-[100dvh] max-h-[100dvh] relative overflow-hidden flex flex-col justify-between">
          <div className="pointer-events-none fixed inset-0 hero-grid opacity-70 z-0" aria-hidden="true" />
          <div className="pointer-events-none fixed -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-electric-indigo/25 blur-3xl anim-orb z-0" aria-hidden="true" />
          <div className="pointer-events-none fixed -bottom-32 -right-24 w-[520px] h-[520px] rounded-full bg-cyan-accent/20 blur-3xl anim-orb z-0" aria-hidden="true" />
          <AuroraCanvas active={true} />

          <header className="relative z-10 max-w-7xl w-full mx-auto px-gutter-lg pt-2.5 pb-1 flex items-center justify-between shrink-0">
            <button type="button" onClick={() => onNavigate('landing')} style={{ background: 'rgba(11, 16, 32, 0.75)' }} className="flex items-center gap-gutter-sm px-3 py-1.5 rounded-xl border border-light-outline dark:border-dark-outline backdrop-blur-md">
              <div className="w-8 h-8 rounded-lg bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shadow-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">school</span>
              </div>
              <span className="font-title text-title-md">LearnSphere</span>
            </button>
            <button type="button" onClick={onToggleTheme} className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container/80 dark:bg-dark-surface-container/80" aria-label="Toggle theme">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{isDark ? 'light_mode' : 'dark_mode'}</span>
            </button>
          </header>

          <main className="relative z-10 flex-1 flex flex-col items-center justify-evenly gap-2 px-gutter-lg py-2 min-h-0">
            <div style={{ background: 'rgba(11, 16, 32, 0.68)' }} className="w-full max-w-2xl mx-auto text-center flex flex-col gap-0.5 px-5 py-2 rounded-2xl border border-light-outline dark:border-dark-outline backdrop-blur-md shrink-0">
              <h1 className="font-display text-headline-sm lg:text-headline-md text-balance leading-tight">Step Into Your Learning Universe.</h1>
              <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{isSignUp ? `Create your ${role === 'admin' ? 'administrator' : 'student'} account and start with LearnSphere.` : 'Sign in to continue to your LearnSphere learning workspace.'}</p>
            </div>

            <div className="w-full max-w-xl mx-auto flex flex-col items-center shrink-0">
              <div style={{ boxShadow: '0 0 36px -8px rgba(99, 102, 241, 0.45)' }} className="relative w-full text-left rounded-2xl border border-electric-indigo/60 bg-light-surface-container/90 dark:bg-dark-surface-container/90 backdrop-blur-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col gap-2.5 relative z-10">
                  <h2 className="font-headline text-title-lg lg:text-headline-md text-center">{isSignUp ? 'Create Account' : 'Login'}</h2>

                  {isSignUp ? (
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface/60 dark:bg-dark-surface/60">
                      <button type="button" onClick={() => { setRole('student'); setInviteCode(''); }} className={`py-1 rounded-full font-label text-label-sm ${role === 'student' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                        Student
                      </button>
                      <button type="button" onClick={() => setRole('admin')} className={`py-1 rounded-full font-label text-label-sm ${role === 'admin' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                        Administrator
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface/60 dark:bg-dark-surface/60">
                      <button type="button" onClick={() => handleRoleSwitch('student')} className={`py-1 rounded-full font-label text-label-sm ${role === 'student' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                        Student
                      </button>
                      <button type="button" onClick={() => handleRoleSwitch('admin')} className={`py-1 rounded-full font-label text-label-sm ${role === 'admin' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                        Administrator
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                    {isSignUp && (
                      <label className="flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Full Name</span>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your name"
                          autoComplete="name"
                          minLength={2}
                          maxLength={100}
                          required
                          style={{ background: 'transparent', border: 0, borderBottom: '2px solid rgba(255,255,255,0.45)', borderRadius: 0, boxShadow: 'none' }}
                          className="w-full py-1 text-body-md focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                        />
                      </label>
                    )}
                    <label className="flex flex-col gap-0.5">
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Email Address</span>
                      <div className="relative flex items-center">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                          style={{ background: 'transparent', border: 0, borderBottom: '2px solid rgba(255,255,255,0.45)', borderRadius: 0, boxShadow: 'none' }}
                          className="w-full py-1 pr-8 text-body-md focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                        />
                        <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute right-1 pointer-events-none" aria-hidden="true">person</span>
                      </div>
                    </label>

                    <label className="flex flex-col gap-0.5">
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Password</span>
                      <div className="relative flex items-center">
                        <input
                          type={showPwd ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={isSignUp ? 'At least 12 characters' : 'Enter your password'}
                          autoComplete={isSignUp ? 'new-password' : 'current-password'}
                          minLength={isSignUp ? 12 : undefined}
                          maxLength={128}
                          required
                          style={{ background: 'transparent', border: 0, borderBottom: '2px solid rgba(255,255,255,0.45)', borderRadius: 0, boxShadow: 'none' }}
                          className="w-full py-1 pr-8 text-body-md focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                        />
                        <button type="button" onClick={() => setShowPwd(!showPwd)} aria-label="Show password" className="absolute right-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{showPwd ? 'visibility_off' : 'lock'}</span>
                        </button>
                      </div>
                    </label>

                    {isSignUp && role === 'admin' && (
                      <label className="flex flex-col gap-0.5">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Administrator Invite Code</span>
                        <input
                          type="password"
                          value={inviteCode}
                          onChange={(e) => setInviteCode(e.target.value)}
                          placeholder="Enter your authorized invite code"
                          autoComplete="off"
                          minLength={32}
                          maxLength={256}
                          required
                          style={{ background: 'transparent', border: 0, borderBottom: '2px solid rgba(255,255,255,0.45)', borderRadius: 0, boxShadow: 'none' }}
                          className="w-full py-1 text-body-md focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none"
                        />
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ask your LearnSphere system owner for an invite code.</span>
                      </label>
                    )}

                    <button type="submit" className="mt-1 w-full py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">
                      {isSignUp ? `Create ${role === 'admin' ? 'Administrator' : 'Student'} Account` : role === 'student' ? 'Launch Student Portal' : 'Launch Admin Portal'}
                    </button>
                  </form>
                  <p className="text-center font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {isSignUp ? 'Already have an account?' : 'New to LearnSphere?'}
                    {' '}
                    <button type="button" onClick={() => { setIsSignUp(value => !value); setRole('student'); setPassword(''); }} className="text-light-primary dark:text-cyan-accent hover:underline font-semibold">
                      {isSignUp ? 'Sign in' : 'Create account'}
                    </button>
                  </p>
                </div>

                <div style={{ background: 'linear-gradient(135deg, #5550eb 0%, #3730a3 100%)', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 26% 100%)' }} className="hidden sm:flex sm:col-span-5 p-5 flex-col justify-center items-end text-right text-white relative">
                  <div className="max-w-[165px] flex flex-col gap-2">
                    <p className="font-display text-headline-md leading-tight tracking-tight uppercase">{isSignUp ? (role === 'admin' ? 'Lead Learning!' : 'Start Learning!') : 'Welcome Back!'}</p>
                    <p className="font-body text-body-md text-white/85">{isSignUp ? (role === 'admin' ? 'Authorized administrators can manage courses, students, and reviews.' : 'Create your account to explore courses and track your learning progress.') : 'Access your courses, live analytics, and smart study planner.'}</p>
                  </div>
                </div>
              </div>
            </div>
          </main>

          <footer className="relative z-10 max-w-7xl w-full mx-auto px-gutter-lg pb-2.5 pt-1 flex items-center justify-between text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
            <span className="font-label text-label-sm">React 18 Interactive Learning Studio</span>
            <span className="font-label text-label-sm text-cyan-accent">Smart LMS 2026</span>
          </footer>
        </div>
      );
    }

    // ==================== COMPONENT: LANDING VIEW ====================
    function LandingView({ courses, onNavigate, isDark, onToggleTheme }) {
      return (
        <div className="landing-page min-h-screen flex flex-col relative overflow-x-hidden">
          <div className="pointer-events-none fixed inset-0 hero-grid opacity-60 z-0" aria-hidden="true" />
          <header className="sticky top-0 z-40 border-b border-light-outline/60 dark:border-dark-outline/60 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-9 h-9 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">school</span>
                </div>
                <span className="font-title text-title-lg">LearnSphere</span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button type="button" onClick={onToggleTheme} className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container" aria-label="Toggle theme">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{isDark ? 'light_mode' : 'dark_mode'}</span>
                </button>
                <button type="button" onClick={() => onNavigate('login')} className="px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">
                  Sign In
                </button>
              </div>
            </div>
          </header>

          <main className="landing-main relative z-10 flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-cyan-accent">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span> React 18 Smart LMS
                </span>
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-balance">Learn Smarter with Live Analytics &amp; AI Planning.</h1>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Interactive courses, real-time mastery charts, automated grading, and an AI study assistant in one unified portal.</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => onNavigate('login')} className="px-gutter-lg py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">
                    Launch Portal
                  </button>
                </div>
              </div>
              <div className="lg:col-span-6">
                <SafeImage src="/assets/images/hero-learning.jpg" alt="LearnSphere LMS Hero" className="landing-hero-image w-full h-80 object-cover rounded-2xl border border-light-outline dark:border-dark-outline shadow-2xl" loading="eager" />
              </div>
            </section>

            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md">Featured Courses</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                {courses.slice(0, 3).map(c => {
                  const key = resolveCourseKey(c);
                  return (
                    <article key={c.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container overflow-hidden flex flex-col">
                      <SafeImage src={getCourseImgSrc(key)} alt={c.title} className="landing-course-image w-full h-40 object-cover" />
                      <div className="p-gutter-md flex flex-col gap-2">
                        <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">{c.category}</span>
                        <h3 className="font-title text-title-md">{c.title}</h3>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{c.instructor}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </main>
        </div>
      );
    }

    // ==================== COMPONENT: STUDENT DASHBOARD ====================
    function StudentDashboardView({ state, onNavigate, onSelectProfile, firstName, progress, overallProgress, onContinueLearning }) {
      const enrolledCourses = COURSE_CATALOG.filter(course => progress.enrolledCourses.includes(course.id));
      const doneLessons = overallProgress.completedLessons;
      const totalLessons = overallProgress.totalLessons;
      const weeklyHours = getWeeklyStudyHours(progress);
      const weeklyTotal = weeklyHours.reduce((sum, day) => sum + day.hours, 0);
      const trend = getWeeklyCompletionTrend(progress);
      const activityItems = getRecentActivity(progress, 4);
      const submittedAssignments = progress.assignmentSubmissions || {};
      const pendingItems = ASSIGNMENTS.filter(item =>
        progress.enrolledCourses.includes(item.courseId)
        && !['Submitted', 'Reviewed'].includes(submittedAssignments[item.id]?.status)
      );
      const totalHours = formatLearningHours(getTotalStudySeconds(progress));
      const maxHours = Math.max(...weeklyHours.map(day => day.hours), 0.1);
      const maxTrend = Math.max(...trend.map(item => item.value), 1);
      const width = 320, height = 150, padX = 18, padY = 18;
      const points = trend.map((item, index) => ({
        x: padX + (index * (width - padX * 2)) / Math.max(1, trend.length - 1),
        y: height - padY - (item.value / maxTrend) * (height - padY * 2),
        value: item.value
      }));
      const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
      const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`;
      const mastery = overallProgress.completionPercentage;
      const radius = 42, circumference = 2 * Math.PI * radius, dash = (mastery / 100) * circumference;
      const badge = enrolledCourses.length === 0 ? 'Not Started' : mastery === 100 ? 'Complete' : mastery > 0 ? 'In Progress' : 'Ready to Start';

      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Good morning, {firstName}!</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Here's your live learning overview and progress analytics.</p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 h-11 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-3 shrink-0">
                <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true">person</span>
                <select
                  aria-label="Select student profile"
                  value={state.activeStudentId}
                  onChange={(event) => onSelectProfile(event.target.value)}
                  className="bg-transparent border-0 py-0 pl-0 pr-6 rounded font-label text-label-lg text-light-on-surface dark:text-dark-on-surface focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus:outline-none cursor-pointer"
                >
                  {state.userName && state.activeStudentId === 'CUSTOM' && <option value="CUSTOM" className="bg-dark-surface text-dark-on-surface">{state.userName} · Signed In</option>}
                  {STUDENT_PROFILES.map(profile => <option key={profile.id} value={profile.id} className="bg-dark-surface text-dark-on-surface">{profile.name} · {profile.id}</option>)}
                </select>
              </label>
              <button type="button" onClick={() => onNavigate('course-catalog')} className="inline-flex items-center justify-center h-11 px-gutter-md rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap shrink-0">
                Explore Courses
              </button>
            </div>
          </div>

          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            {[
              ['Enrolled Courses', enrolledCourses.length, ''],
              ['Completed Lessons', `${doneLessons} / ${totalLessons}`, ''],
              ['Overall Progress', `${mastery}%`, 'text-cyan-accent'],
              ['Learning Hours', totalHours, '']
            ].map(([label, value, color]) => (
              <article key={label} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-2">
                <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</span>
                <p className={`font-headline text-headline-lg tabular-nums ${color}`}>{value}</p>
              </article>
            ))}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div><h2 className="font-headline text-headline-md">Weekly Study Hours</h2><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Last 7 days active focus</p></div>
                <span className="font-headline text-title-lg text-cyan-accent tabular-nums">{weeklyTotal.toFixed(1)}h</span>
              </div>
              <div className="flex items-end justify-between gap-2 h-36 pt-2">
                {weeklyHours.map(day => (
                  <div key={day.date} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{day.hours.toFixed(1)}h</span>
                    <div className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 ${day.hours === maxHours && day.hours > 0 ? 'bg-cyan-accent' : 'bg-electric-indigo/80'}`} style={{ height: `${day.hours ? Math.max(5, (day.hours / maxHours) * 100) : 0}%` }} />
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{day.day}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div><h2 className="font-headline text-headline-md">Learning Activity</h2><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Lessons completed over 6 weeks</p></div>
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm tabular-nums">{trend[trend.length - 1]?.weeklyCompletions || 0} this week</span>
              </div>
              <div className="w-full h-36">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible text-light-on-surface dark:text-dark-on-surface">
                  <defs><linearGradient id="reactTrendGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22D3EE" stopOpacity="0.38" /><stop offset="100%" stopColor="#22D3EE" stopOpacity="0.02" /></linearGradient></defs>
                  <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="currentColor" strokeOpacity="0.14" />
                  <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 3" />
                  <path d={areaPath} fill="url(#reactTrendGrad)" />
                  <path d={linePath} fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {points.map((point, index) => <g key={trend[index].label}><circle cx={point.x.toFixed(1)} cy={point.y.toFixed(1)} r="4" fill="#22D3EE" stroke="#0F172A" strokeWidth="1.5" /><text x={point.x.toFixed(1)} y={(point.y - 8).toFixed(1)} textAnchor="middle" fill="currentColor" fontSize="10" className="opacity-80">{point.value}</text><text x={point.x.toFixed(1)} y={height - 2} textAnchor="middle" fill="currentColor" fontSize="10" className="opacity-60">W{index + 1}</text></g>)}
                </svg>
              </div>
            </article>

            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div><h2 className="font-headline text-headline-md">Course Mastery</h2><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Curriculum completion &amp; subjects</p></div>
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm">{badge}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-28 h-28 shrink-0"><svg viewBox="0 0 110 110" className="w-full h-full"><circle cx="55" cy="55" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="10" /><circle cx="55" cy="55" r={radius} fill="none" stroke="#22D3EE" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${dash.toFixed(1)} ${circumference.toFixed(1)}`} transform="rotate(-90 55 55)" /><text x="55" y="53" textAnchor="middle" fill="currentColor" fontSize="20" fontWeight="700">{mastery}%</text><text x="55" y="69" textAnchor="middle" fill="currentColor" fontSize="9" opacity="0.65">Mastery</text></svg></div>
                <div className="flex-1 flex flex-col gap-2.5 min-w-0">
                  {enrolledCourses.length ? enrolledCourses.map(course => {
                    const courseProgress = getCourseProgress(progress, course);
                    return <div key={course.id} className="flex flex-col gap-1"><div className="flex items-center justify-between gap-2"><span className="font-label text-label-sm truncate">{course.title}</span><span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">{courseProgress.completionPercentage}%</span></div><div className="w-full h-1.5 rounded-full bg-light-outline dark:bg-dark-outline overflow-hidden"><div className="h-full rounded-full bg-electric-indigo" style={{ width: `${courseProgress.completionPercentage}%` }} /></div></div>;
                  }) : <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No courses enrolled yet.</p>}
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{overallProgress.completedCourses} courses completed</p>
                </div>
              </div>
            </article>
          </section>

          <section className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between"><h2 className="font-headline text-headline-md">Enrolled Courses</h2><button type="button" onClick={() => enrolledCourses.length ? onContinueLearning() : onNavigate('course-catalog')} className="font-label text-label-lg text-light-primary dark:text-dark-primary">Continue Learning</button></div>
            {enrolledCourses.length ? <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">{enrolledCourses.map(course => {
              const courseProgress = getCourseProgress(progress, course);
              return <div key={course.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-high p-3 flex items-center gap-3">
                <SafeImage src={getCourseImgSrc(resolveCourseKey(course))} alt={course.title} className="w-20 h-14 object-cover rounded" />
                <div className="flex-1 min-w-0"><h3 className="font-title text-title-md">{course.title}</h3><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{courseProgress.completedLessons} of {course.lessons.length} lessons · {courseProgress.completionPercentage}%</p><div className="mt-1 h-1 rounded-full bg-light-outline dark:bg-dark-outline overflow-hidden"><div className="h-full bg-cyan-accent" style={{ width: `${courseProgress.completionPercentage}%` }} /></div></div>
                <button type="button" onClick={() => onContinueLearning(course.id)} className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm">Resume</button>
              </div>;
            })}</div> : <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">You haven't enrolled in a course yet. Explore the catalog to get started.</p>}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-3">
              <div className="flex items-center justify-between"><h2 className="font-headline text-headline-md">Upcoming Deadlines</h2><button type="button" onClick={() => onNavigate('student-assignments')} className="font-label text-label-sm text-light-primary dark:text-dark-primary">View all</button></div>
              <div className="flex flex-col gap-2.5">{pendingItems.length ? pendingItems.slice(0, 3).map(item => <div key={item.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-high p-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-title text-title-md truncate">{item.title}</p><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.course} · Not submitted</p></div><button type="button" onClick={() => onNavigate('student-assignments')} className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline hover:border-electric-indigo font-label text-label-sm shrink-0">Submit</button></div>) : <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{enrolledCourses.length ? 'All assignments submitted. Great work!' : 'Enroll in a course to see its assignments here.'}</p>}</div>
            </article>
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-3">
              <div className="flex items-center justify-between"><h2 className="font-headline text-headline-md">Recent Activity</h2><span className="font-label text-label-sm text-cyan-accent">Synced</span></div>
              <div className="flex flex-col gap-2.5">{activityItems.length ? activityItems.map(item => <div key={item.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-high p-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="font-title text-title-md truncate">{item.title}</p><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{item.courseTitle || item.description}</p></div><span className="px-2 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm">{item.type}</span></div>) : <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Your learning activity will appear here as you study.</p>}</div>
            </article>
          </section>
        </main>
      );
    }

    // ==================== COMPONENT: COURSE CATALOG ====================
    function CourseCatalogView({ courses, progress, onEnroll, onOpenCourse }) {
      const [query, setQuery] = useState('');
      const [cat, setCat] = useState('all');
      const categories = ['all', 'Web Development', 'Artificial Intelligence', 'Data Science', 'Cloud Computing'];

      const filtered = courses.filter(c => {
        const matchesQ = c.title.toLowerCase().includes(query.toLowerCase()) || c.category.toLowerCase().includes(query.toLowerCase());
        const matchesC = cat === 'all' || c.category === cat;
        return matchesQ && matchesC;
      });

      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Course Catalog</h1>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter courses..." aria-label="Filter courses" className="w-full sm:w-72 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-3 py-2 text-body-md" />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <button key={c} type="button" onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-full font-label text-label-sm border border-light-outline dark:border-dark-outline ${cat === c ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'bg-light-surface-container dark:bg-dark-surface-container'}`}>
                {c === 'all' ? 'All' : c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {filtered.map(c => {
              const isEnrolled = progress.enrolledCourses.includes(c.id);
              const courseProgress = getCourseProgress(progress, c);
              return (
                <article key={c.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container overflow-hidden flex flex-col">
                  <SafeImage src={getCourseImgSrc(resolveCourseKey(c))} alt={c.title} className="w-full h-40 object-cover" />
                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm">{c.category}</span>
                      <h2 className="font-title text-title-lg mt-2">{c.title}</h2>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">{c.instructor}</p>
                      <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">{c.lessons.length} lessons{isEnrolled ? ` · ${courseProgress.completedLessons} complete · ${courseProgress.completionPercentage}%` : ''}</p>
                    </div>
                    <button type="button" onClick={() => isEnrolled ? onOpenCourse(c.id) : onEnroll(c.id)} className={`w-full py-2 rounded font-label text-label-lg ${isEnrolled ? 'border border-light-outline dark:border-dark-outline' : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'}`}>
                      {isEnrolled ? 'Enrolled · Open Studio' : 'Enroll Now'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      );
    }

    // ==================== COMPONENT: LEARNING STUDIO ====================
    function CourseLearningView({
      courseId, studentKey, progress, state, setState, onOpenLesson, onCompleteLesson,
      onRecordStudyStart, onRecordStudySeconds, onNavigate, toast
    }) {
      const course = COURSE_CATALOG.find(item => item.id === courseId);
      const isEnrolled = Boolean(course && progress.enrolledCourses.includes(course.id));
      const initialTarget = course && getContinueLearningTarget(progress, [course]);
      const [activeLessonId, setActiveLessonId] = useState(initialTarget?.lessonId || course?.lessons[0]?.id);
      const [studyStarted, setStudyStarted] = useState(false);
      const [sessionSeconds, setSessionSeconds] = useState(0);
      const pendingSeconds = useRef(0);
      const lastTick = useRef(null);
      const openedLessonKey = useRef('');
      const actions = useRef({});
      actions.current = { onOpenLesson, onRecordStudySeconds };

      const lesson = course?.lessons.find(item => item.id === activeLessonId) || course?.lessons[0];
      const activeIndex = course?.lessons.findIndex(item => item.id === lesson?.id) ?? -1;
      const completedLessonIds = progress.courses?.[courseId]?.completedLessonIds || [];
      const isCompleted = Boolean(lesson && completedLessonIds.includes(lesson.id));
      const lessonKey = `${studentKey}:${courseId}:${lesson?.id}`;

      useEffect(() => {
        if (!isEnrolled || !lesson) return;
        if (openedLessonKey.current === lessonKey) return;
        openedLessonKey.current = lessonKey;
        actions.current.onOpenLesson(courseId, lesson.id);
      }, [courseId, isEnrolled, lessonKey, lesson]);

      useEffect(() => {
        if (!studyStarted) return undefined;
        function trackVisibleStudy() {
          if (document.visibilityState !== 'visible') {
            lastTick.current = null;
            return;
          }
          const now = Date.now();
          if (lastTick.current === null) {
            lastTick.current = now;
            return;
          }
          const elapsed = Math.floor((now - lastTick.current) / 1000);
          if (elapsed < 1) return;
          lastTick.current += elapsed * 1000;
          pendingSeconds.current += elapsed;
          setSessionSeconds(value => value + elapsed);
          if (pendingSeconds.current >= 15) {
            const seconds = pendingSeconds.current;
            pendingSeconds.current = 0;
            actions.current.onRecordStudySeconds(courseId, seconds);
          }
        }
        lastTick.current = Date.now();
        const timer = window.setInterval(trackVisibleStudy, 1000);
        document.addEventListener('visibilitychange', trackVisibleStudy);
        return () => {
          window.clearInterval(timer);
          document.removeEventListener('visibilitychange', trackVisibleStudy);
          if (pendingSeconds.current > 0) {
            actions.current.onRecordStudySeconds(courseId, pendingSeconds.current);
            pendingSeconds.current = 0;
          }
          lastTick.current = null;
        };
      }, [courseId, studyStarted]);

      function selectLesson(nextLesson) {
        setActiveLessonId(nextLesson.id);
        setStudyStarted(false);
        setSessionSeconds(0);
      }

      function completeCurrentLesson() {
        if (!lesson || isCompleted) return;
        onCompleteLesson(courseId, lesson.id);
        toast('Lesson completed!');
      }

      function startOrPauseStudy() {
        if (studyStarted) {
          setStudyStarted(false);
          return;
        }
        onRecordStudyStart(courseId, lesson.id);
        setStudyStarted(true);
      }

      function formatClock(seconds) {
        return `${String(Math.floor(seconds / 3600)).padStart(2, '0')}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      }

      if (!course) return <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto"><p>Course not found.</p></main>;
      if (!isEnrolled) {
        return <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-4"><h1 className="font-display text-display-lg-mobile lg:text-display-lg">Learning Studio</h1><p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Enroll in {course.title} to access its lessons and track your progress.</p><button type="button" onClick={() => onNavigate('course-catalog')} className="self-start px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Browse Courses</button></main>;
      }

      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-4 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-3 self-start">
            <div><h2 className="font-headline text-headline-md">{course.title}</h2><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">{getCourseProgress(progress, course).completedLessons} of {course.lessons.length} lessons complete</p></div>
            <div className="flex flex-col gap-2">
              {course.lessons.map((item, index) => {
                const done = completedLessonIds.includes(item.id);
                return <button key={item.id} type="button" onClick={() => selectLesson(item)} className={`w-full text-left px-3 py-2 rounded flex items-center justify-between gap-2 font-label text-label-lg ${item.id === lesson.id ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container' : 'hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'}`}><span>{item.title}</span><span className={`material-symbols-outlined text-[18px] ${done ? 'text-success' : ''}`} aria-label={done ? 'Completed' : 'Not completed'}>{done ? 'check_circle' : 'radio_button_unchecked'}</span></button>;
              })}
            </div>
          </section>

          <section className="lg:col-span-8 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
            <div className="relative rounded-lg overflow-hidden bg-dark-surface min-h-56">
              <SafeImage src={getCourseImgSrc(resolveCourseKey(course))} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-35" />
              <div className="relative min-h-56 p-6 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent text-white">
                <span className="font-label text-label-sm uppercase tracking-wider text-cyan-accent">Text lesson · self-paced study</span>
                <h1 className="font-headline text-headline-lg mt-2">{lesson.title}</h1>
                <p className="font-body text-body-md text-white/80 mt-1">{lesson.desc}</p>
              </div>
            </div>

            <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-gutter-md flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Focused study session</p><p className="font-headline text-headline-md tabular-nums" aria-live="polite">{formatClock(sessionSeconds)}</p></div>
              <button type="button" onClick={startOrPauseStudy} className="px-gutter-md py-2 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg">{studyStarted ? 'Pause Study' : 'Start Study Timer'}</button>
            </div>

            <div className="flex flex-col gap-4">
              {(lesson.content || []).map((paragraph, index) => <p key={index} className="font-body text-body-md leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">{paragraph}</p>)}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" disabled={activeIndex <= 0} onClick={() => selectLesson(course.lessons[activeIndex - 1])} className="px-gutter-md py-2 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg disabled:opacity-40">Previous Lesson</button>
              <button type="button" disabled={isCompleted} onClick={completeCurrentLesson} className={`px-gutter-md py-2 rounded font-label text-label-lg ${isCompleted ? 'bg-success text-white' : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'}`}>{isCompleted ? 'Completed ✓' : 'Mark Completed'}</button>
              <button type="button" disabled={activeIndex >= course.lessons.length - 1} onClick={() => selectLesson(course.lessons[activeIndex + 1])} className="px-gutter-md py-2 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg disabled:opacity-40">Next Lesson</button>
            </div>

            <textarea rows="3" placeholder="Personal study notes (auto-saved)..." value={state.lessonNotes?.[lessonKey] || ''} onChange={event => setState(previous => ({ ...previous, lessonNotes: { ...previous.lessonNotes, [lessonKey]: event.target.value } }))} className="w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 text-body-md" />
          </section>
        </main>
      );
    }

    // ==================== COMPONENT: ASSIGNMENTS ====================
    function AssignmentsView({ progress, onNavigate, onSubmitAssignment, onSubmitQuiz, toast }) {
      const [responses, setResponses] = useState({});
      const [quizAnswers, setQuizAnswers] = useState({});
      const [error, setError] = useState('');
      const enrolledCourses = progress.enrolledCourses || [];

      function handleAssignmentSubmit(assignment) {
        const response = responses[assignment.id] || '';
        if (!response.trim()) {
          setError('Write a response before submitting.');
          return;
        }
        try {
          onSubmitAssignment(assignment.id, response);
          setError('');
          toast('Assignment submitted for review.');
        } catch (submitError) {
          setError(submitError.message);
        }
      }

      function handleQuizSubmit(quiz) {
        try {
          onSubmitQuiz(quiz.id, quizAnswers[quiz.id] || {});
          setError('');
          toast('Quiz submitted.');
        } catch (submitError) {
          setError(submitError.message);
        }
      }

      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Assignments &amp; Grades</h1>
          {error && <p className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-warning" role="alert">{error}</p>}
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-md">Assignments</h2>
            {ASSIGNMENTS.map(assignment => {
              const submission = progress.assignmentSubmissions?.[assignment.id];
              const isEnrolled = enrolledCourses.includes(assignment.courseId);
              return <article key={assignment.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><span className="font-label text-label-sm text-cyan-accent">{assignment.course}</span><h2 className="font-title text-title-lg">{assignment.title}</h2><p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">{assignment.prompt}</p></div><span className={`px-3 py-1 rounded-full font-label text-label-sm ${submission?.status === 'Reviewed' ? 'bg-success/15 text-success' : submission ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container' : 'bg-warning/15 text-warning'}`}>{submission?.status || 'Pending'}</span></div>
                {submission ? <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3"><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Your submission</p><p className="font-body text-body-md whitespace-pre-wrap mt-1">{submission.response}</p>{submission.feedback && <p className="font-body text-body-md mt-2">Feedback: {submission.feedback}</p>}</div> : isEnrolled ? <div className="flex flex-col gap-2"><textarea rows="3" value={responses[assignment.id] || ''} onChange={event => setResponses(previous => ({ ...previous, [assignment.id]: event.target.value }))} placeholder="Write your response..." className="w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 text-body-md" /><button type="button" onClick={() => handleAssignmentSubmit(assignment)} className="self-start px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Submit Work</button></div> : <button type="button" onClick={() => onNavigate('course-catalog')} className="self-start px-gutter-md py-2 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg">Enroll in Course to Unlock</button>}
              </article>;
            })}
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-headline-md">Knowledge Checks</h2>
            {QUIZZES.map(quiz => {
              const enrolled = enrolledCourses.includes(quiz.courseId);
              const attempts = progress.quizAttempts?.[quiz.id] || [];
              const latestAttempt = attempts[attempts.length - 1];
              return <article key={quiz.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3"><h3 className="font-title text-title-lg">{quiz.title}</h3>{latestAttempt && <span className="px-3 py-1 rounded-full bg-success/15 text-success font-label text-label-sm">Latest score: {latestAttempt.score}%</span>}</div>
                {enrolled ? quiz.questions.map((question, index) => <fieldset key={question.id} className="flex flex-col gap-2"><legend className="font-label text-label-lg">{index + 1}. {question.prompt}</legend>{question.options.map(option => <label key={option.id} className="flex items-center gap-2 font-body text-body-md"><input type="radio" name={`${quiz.id}-${question.id}`} value={option.id} checked={quizAnswers[quiz.id]?.[question.id] === option.id} onChange={() => setQuizAnswers(previous => ({ ...previous, [quiz.id]: { ...previous[quiz.id], [question.id]: option.id } }))} />{option.text}</label>)}</fieldset>) : <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Enroll in the course to unlock this quiz.</p>}
                {enrolled && <button type="button" onClick={() => handleQuizSubmit(quiz)} className="self-start px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Submit Quiz</button>}
                {latestAttempt && <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{latestAttempt.correct} of {latestAttempt.total} correct · {attempts.length} attempt{attempts.length === 1 ? '' : 's'}</p>}
              </article>;
            })}
          </section>
        </main>
      );
    }

    // ==================== COMPONENT: RESOURCES ====================
    function ResourcesView({ displayName, toast }) {
      const guides = [
        { title: 'MERN Stack Architecture Cheat Sheet', size: 'PDF · 2.4 MB' },
        { title: 'JWT & OAuth2 Security Checklist', size: 'PDF · 1.1 MB' },
        { title: 'Machine Learning Evaluation Metrics', size: 'PDF · 3.0 MB' }
      ];
      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Resources &amp; Certificates</h1>
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {guides.map(g => (
              <article key={g.title} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col justify-between gap-4">
                <div>
                  <span className="material-symbols-outlined text-cyan-accent text-[28px]">description</span>
                  <h2 className="font-title text-title-md mt-2">{g.title}</h2>
                  <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">{g.size}</p>
                </div>
                <button type="button" onClick={() => toast(`Opened ${g.title}`)} className="w-full py-2 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg">Open Guide</button>
              </article>
            ))}
          </section>
          <section className="rounded-xl border border-electric-indigo/50 bg-light-surface-container dark:bg-dark-surface-container p-gutter-xl text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-cyan-accent text-[36px]">workspace_premium</span>
            <h2 className="font-headline text-headline-md">Certificate of Completion</h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Awarded to <strong className="text-light-on-surface dark:text-white">{displayName}</strong> for Full-Stack MERN Engineering.</p>
          </section>
        </main>
      );
    }

    // ==================== COMPONENT: PLANNER & AI ====================
    function PlannerView({ state, setState, toast }) {
      const [taskText, setTaskText] = useState('');
      const [prompt, setPrompt] = useState('');
      const [messages, setMessages] = useState([
        { from: 'ai', text: 'Hi! Ask me for a study plan, MERN revision tip, or assignment checklist.' }
      ]);

      function addTask(e) {
        e.preventDefault();
        if (!taskText.trim()) return;
        setState(prev => ({ ...prev, tasks: [...prev.tasks, { text: taskText.trim(), done: false }] }));
        setTaskText('');
        toast('Study task added');
      }

      function askAI(e) {
        e.preventDefault();
        if (!prompt.trim()) return;
        const q = prompt.trim();
        setPrompt('');
        setMessages(prev => [
          ...prev,
          { from: 'user', text: q },
          { from: 'ai', text: `Focus 35 mins on "${q}", then complete 1 hands-on lab to lock in the concept.` }
        ]);
      }

      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <section className="lg:col-span-6 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
            <h1 className="font-display text-display-lg-mobile lg:text-headline-lg">Study Planner</h1>
            <form onSubmit={addTask} className="flex gap-2">
              <input type="text" value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="Add study task..." className="flex-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md" />
              <button type="submit" className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Add</button>
            </form>
            <div className="flex flex-col gap-2">
              {state.tasks.map((t, i) => (
                <div key={i} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                    <input type="checkbox" checked={t.done} onChange={() => setState(prev => ({ ...prev, tasks: prev.tasks.map((x, idx) => idx === i ? { ...x, done: !x.done } : x) }))} className="rounded text-electric-indigo" />
                    <span className={t.done ? 'line-through opacity-60' : ''}>{t.text}</span>
                  </label>
                  <button type="button" onClick={() => setState(prev => ({ ...prev, tasks: prev.tasks.filter((_, idx) => idx !== i) }))} className="text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-label="Delete task">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-6 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
            <h2 className="font-headline text-headline-md">AI Study Buddy</h2>
            <div className="flex-1 min-h-[220px] max-h-72 overflow-y-auto flex flex-col gap-2.5 pr-1">
              {messages.map((m, i) => (
                <div key={i} className={`p-3 rounded-lg text-body-md max-w-[85%] ${m.from === 'user' ? 'self-end bg-light-primary dark:bg-dark-primary text-white' : 'self-start bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline'}`}>
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={askAI} className="flex gap-2">
              <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask AI Study Buddy..." className="flex-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-md" />
              <button type="submit" className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Send</button>
            </form>
          </section>
        </main>
      );
    }

    // ==================== COMPONENT: ADMIN VIEWS ====================
    function AdminDashboardView({ state, displayName, courseCount, submissions, studentProgress, onNavigate, onReviewAssignment }) {
      const pendingSubmissions = submissions.filter(submission => submission.status === 'Submitted');
      const completionRate = studentProgress.length
        ? Math.round(studentProgress.reduce((sum, student) => sum + getOverallProgress(student, COURSE_CATALOG).completionPercentage, 0) / studentProgress.length)
        : 0;
      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Welcome back, {displayName || 'Administrator'}.</h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Live platform summary across students, courses, and grading.</p>
            </div>
            <button type="button" onClick={() => onNavigate('admin-management')} className="px-gutter-md py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Open Management Suite</button>
          </div>
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg"><span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Total Students</span><p className="font-headline text-headline-lg tabular-nums mt-1">{state.students.length}</p></article>
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg"><span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Published Courses</span><p className="font-headline text-headline-lg tabular-nums mt-1">{courseCount}</p></article>
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg"><span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Pending Grading</span><p className="font-headline text-headline-lg text-warning tabular-nums mt-1">{pendingSubmissions.length}</p></article>
            <article className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg"><span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">Completion Rate</span><p className="font-headline text-headline-lg text-success tabular-nums mt-1">{completionRate}%</p></article>
          </section>
          <section className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3"><h2 className="font-headline text-headline-md">Assignment Review Queue</h2><button type="button" onClick={() => onNavigate('admin-management')} className="font-label text-label-sm text-light-primary dark:text-dark-primary">Manage students</button></div>
            {submissions.length ? submissions.map(submission => {
              const assignment = ASSIGNMENTS.find(item => item.id === submission.assignmentId);
              return <article key={`${submission.userId}:${submission.assignmentId}`} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container-high p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0"><p className="font-title text-title-md">{assignment?.title || 'Assignment'}</p><p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{submission.studentName} · {submission.status}</p><p className="font-body text-body-md whitespace-pre-wrap mt-2">{submission.response}</p>{submission.feedback && <p className="font-body text-body-sm mt-2">Feedback: {submission.feedback}</p>}</div>
                {submission.status === 'Submitted' && <button type="button" onClick={() => onReviewAssignment(submission.userId, submission.assignmentId, 'Reviewed by your instructor.')} className="px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Mark Reviewed</button>}
              </article>;
            }) : <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">No assignments have been submitted for review.</p>}
          </section>
        </main>
      );
    }

    function AdminManagementView({ state, setState, toast }) {
      const [newStudent, setNewStudent] = useState('');
      function addStudent(e) {
        e.preventDefault();
        if (!newStudent.trim()) return;
        const id = `STU-0${41 + state.students.length}`;
        setState(prev => ({ ...prev, students: [...prev.students, { id, name: newStudent.trim(), active: true }] }));
        setNewStudent('');
        toast('Student added');
      }
      return (
        <main className="flex-1 p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg">Admin Management Suite</h1>
          <section className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline text-headline-md">Student Roster</h2>
              <form onSubmit={addStudent} className="flex gap-2">
                <input type="text" value={newStudent} onChange={(e) => setNewStudent(e.target.value)} placeholder="New student name..." className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 text-body-md" />
                <button type="submit" className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg">Add Student</button>
              </form>
            </div>
            <div className="flex flex-col gap-2">
              {state.students.map(s => (
                <div key={s.id} className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md">{s.name}</p>
                    <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.id}</p>
                  </div>
                  <button type="button" onClick={() => setState(prev => ({ ...prev, students: prev.students.map(x => x.id === s.id ? { ...x, active: !x.active } : x) }))} className={`px-3 py-1 rounded-full font-label text-label-sm ${s.active ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
                    {s.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      );
    }

export { AuroraCanvas, LoginView, LandingView, StudentDashboardView, CourseCatalogView, CourseLearningView, AssignmentsView, ResourcesView, PlannerView, AdminDashboardView, AdminManagementView, SafeImage };
