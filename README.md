# LearnSphere React

LearnSphere is a React 18 single-page learning management system, migrated from the existing interface and interactions and built with Vite.

## Requirements

- Node.js 18 or newer
- npm

## Install and run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`, or serve it locally with `npm run preview`.

The original demo workflows use browser `localStorage`; no backend is required. Tailwind utilities, theme tokens, fonts, and Material Symbols are retained from the source design. Course, hero, and profile images are bundled under `public/assets/images`.

## Learning progress demo

Student profiles start with no course progress. Enroll in a course, open a text lesson, and use **Start Study Timer** to record focused time while the page is visible. Marking a lesson complete updates course and dashboard progress; enrollment by itself does not count as completion.

Assignments require enrollment in their course and save submitted responses locally. The administrator portal can review submissions. Course quizzes calculate and save their own scores without changing lesson completion. Progress, activity, and quiz attempts are stored separately for each student in versioned local storage; use **Reset Demo Data** to clear the default student's demo progress.
