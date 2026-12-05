export const COURSE_CATALOG = [
  {
    id: 'mern',
    title: 'Full-Stack MERN Engineering',
    category: 'Web Development',
    instructor: 'Dr. Aarav Mehta',
    imgKey: 'mern',
    lessons: [
      {
        id: 'mern-react-state',
        title: '1. React State & Hooks',
        desc: 'Understand useState, useEffect, and clean component composition.',
        content: [
          'React state is the source of truth for values that change as someone uses an interface. Keep state close to the components that own it and pass data down through props.',
          'Hooks such as useState and useEffect let function components manage state and synchronize with browser APIs. Call hooks consistently at the top level of a component.',
          'As you study, identify one piece of state in a component and describe which UI should update when that state changes.'
        ]
      },
      {
        id: 'mern-express-router',
        title: '2. Express Router & REST',
        desc: 'Structure modular REST APIs with Express routers.',
        content: [
          'Express routers group related endpoints into small modules. A route should represent a resource and use HTTP methods to express the requested operation.',
          'Keep request validation and error handling near the route boundary. This makes invalid input predictable and keeps business logic easier to test.',
          'Sketch routes for a course resource and choose which operation belongs to GET, POST, PATCH, and DELETE.'
        ]
      },
      {
        id: 'mern-mongodb-schema',
        title: '3. MongoDB Schema Design',
        desc: 'Design normalized vs embedded schemas in Mongoose.',
        content: [
          'MongoDB documents are most useful when their shape matches the reads and writes an application needs to perform.',
          'Embedding can make related data available in one read, while references help avoid unbounded documents and support shared records.',
          'Choose a schema for course enrollments and explain how frequently queried fields should be indexed.'
        ]
      },
      {
        id: 'mern-jwt-auth',
        title: '4. JWT Auth Middleware',
        desc: 'Verify JWT tokens in Express middleware and protect role-based routes.',
        content: [
          'A bearer token is supplied in the Authorization header. Middleware should validate the token before attaching an authenticated identity to the request.',
          'Authorization is separate from authentication: after verifying identity, check that the user is allowed to perform the requested action.',
          'Review how middleware passes a verified request to the next handler and how errors stop an unauthorized request.'
        ]
      }
    ]
  },
  {
    id: 'ml',
    title: 'Applied Machine Learning',
    category: 'Artificial Intelligence',
    instructor: 'Prof. Kavya Iyer',
    imgKey: 'ai',
    lessons: [
      {
        id: 'ml-problem-framing',
        title: '1. Frame a Learning Problem',
        desc: 'Translate a real question into a measurable machine-learning task.',
        content: [
          'Start with the decision the model should support. Define the prediction target, the unit of observation, and what a useful result would mean to the people using it.',
          'Separate features available at prediction time from information that would leak the answer. Establish a simple baseline before choosing a complex model.'
        ]
      },
      {
        id: 'ml-data-preparation',
        title: '2. Prepare and Split Data',
        desc: 'Create reliable training, validation, and test datasets.',
        content: [
          'Inspect missing values, duplicates, label balance, and the time range of the data. A split should reflect how the model will encounter future examples.',
          'Fit preprocessing steps only on the training data, then apply those fitted transformations to validation and test data.'
        ]
      },
      {
        id: 'ml-model-training',
        title: '3. Train a Classifier',
        desc: 'Fit a baseline classifier and compare its predictions.',
        content: [
          'A classifier learns a decision boundary from labeled examples. Start with a baseline that is easy to interpret and compare later experiments against it.',
          'Use validation data to select parameters. Keep the final test set untouched until the approach has been chosen.'
        ]
      },
      {
        id: 'ml-evaluation',
        title: '4. Evaluate Model Quality',
        desc: 'Choose metrics that match the cost of different prediction errors.',
        content: [
          'Accuracy can hide poor performance on an uncommon class. Precision, recall, and a confusion matrix show which kinds of mistakes a model makes.',
          'Compare the measured performance with the baseline and explain the remaining limitations before recommending deployment.'
        ]
      }
    ]
  },
  {
    id: 'ds',
    title: 'Python & Data Visualization',
    category: 'Data Science',
    instructor: 'Dr. Rohan Kulkarni',
    imgKey: 'python',
    lessons: [
      {
        id: 'ds-python-data',
        title: '1. Python Data Structures',
        desc: 'Use Python collections to organize and inspect data.',
        content: [
          'Lists preserve order, dictionaries associate keys with values, and sets hold unique items. Choose a structure based on the operations your analysis needs.',
          'Small functions and clear variable names make data transformations easier to validate and reuse.'
        ]
      },
      {
        id: 'ds-pandas-cleaning',
        title: '2. Explore Data with Pandas',
        desc: 'Load tabular data and check its shape, types, and missing values.',
        content: [
          'A DataFrame represents rows and named columns. Begin an analysis by checking dimensions, data types, summary statistics, and missingness.',
          'Make cleaning steps explicit so that decisions about invalid or incomplete values can be reviewed.'
        ]
      },
      {
        id: 'ds-visualization',
        title: '3. Choose a Clear Chart',
        desc: 'Match visual encodings to comparisons, distributions, and trends.',
        content: [
          'Use a line chart for change over ordered time, bars for category comparisons, and a histogram to inspect a distribution.',
          'Label axes with units and avoid decorative effects that obscure the values being compared.'
        ]
      },
      {
        id: 'ds-communicate',
        title: '4. Communicate Findings',
        desc: 'Summarize evidence and limitations for a non-technical audience.',
        content: [
          'A useful data story states the question, the evidence, and the implication without overstating causation.',
          'Include the relevant scale, timeframe, and uncertainty so that readers can interpret the result correctly.'
        ]
      }
    ]
  },
  {
    id: 'cld',
    title: 'Cloud Infrastructure & DevOps',
    category: 'Cloud Computing',
    instructor: 'Neha Deshmukh',
    imgKey: 'cloud',
    lessons: [
      {
        id: 'cld-cloud-foundations',
        title: '1. Cloud Foundations',
        desc: 'Compare compute, storage, and managed cloud services.',
        content: [
          'Cloud services provide configurable resources without requiring an organization to own every physical system.',
          'Select a service by considering workload needs, availability, operational effort, and cost rather than by choosing the newest technology.'
        ]
      },
      {
        id: 'cld-networking',
        title: '2. Network and Identity Basics',
        desc: 'Understand network boundaries and least-privilege access.',
        content: [
          'Subnets and security rules define which resources can communicate. Keep public access limited to services that need to receive internet traffic.',
          'Use identity policies that grant only the actions and resources required for a task.'
        ]
      },
      {
        id: 'cld-deployment',
        title: '3. Repeatable Deployments',
        desc: 'Use versioned configuration to make infrastructure changes reviewable.',
        content: [
          'Infrastructure as code makes configuration changes visible in version control and allows environments to be recreated consistently.',
          'Review a proposed change before applying it, and keep sensitive values out of source files.'
        ]
      },
      {
        id: 'cld-observability',
        title: '4. Monitor and Recover',
        desc: 'Use logs, metrics, and alerts to understand service health.',
        content: [
          'Metrics show trends, logs provide event details, and traces help follow a request across services.',
          'A useful alert is tied to a user-visible symptom and includes enough context to investigate the cause.'
        ]
      }
    ]
  }
];

export const ASSIGNMENTS = [
  { id: 'a1', title: 'REST API Validation Lab', courseId: 'mern', course: 'MERN Stack', prompt: 'Describe the validation rules you would apply to a course enrollment request.' },
  { id: 'a2', title: 'Model Evaluation Report', courseId: 'ml', course: 'Applied ML', prompt: 'Choose a classification metric and explain why it fits an imbalanced dataset.' },
  { id: 'a3', title: 'MongoDB Schema Design', courseId: 'mern', course: 'MERN Stack', prompt: 'Explain when you would embed course data and when you would reference it.' },
  { id: 'a4', title: 'Linear Regression Lab', courseId: 'ml', course: 'Applied ML', prompt: 'Explain how you would split data and measure a regression model.' }
];

export const QUIZZES = [
  {
    id: 'quiz-mern',
    courseId: 'mern',
    title: 'MERN Foundations Check',
    questions: [
      { id: 'q1', prompt: 'Which hook stores component state?', options: [{ id: 'a', text: 'useState' }, { id: 'b', text: 'useMemo' }, { id: 'c', text: 'useContext only' }], answer: 'a' },
      { id: 'q2', prompt: 'What should authorization check after identity is verified?', options: [{ id: 'a', text: 'The browser theme' }, { id: 'b', text: 'Whether the user may perform the action' }, { id: 'c', text: 'The database host name' }], answer: 'b' }
    ]
  },
  {
    id: 'quiz-ml',
    courseId: 'ml',
    title: 'Machine Learning Check',
    questions: [
      { id: 'q1', prompt: 'When should a final test set be used?', options: [{ id: 'a', text: 'To tune every model parameter' }, { id: 'b', text: 'After choosing an approach, for final evaluation' }, { id: 'c', text: 'Before defining the target' }], answer: 'b' },
      { id: 'q2', prompt: 'Which metric can reveal missed positive examples?', options: [{ id: 'a', text: 'Recall' }, { id: 'b', text: 'File size' }, { id: 'c', text: 'Training duration' }], answer: 'a' }
    ]
  },
  {
    id: 'quiz-ds',
    courseId: 'ds',
    title: 'Python & Visualization Check',
    questions: [
      { id: 'q1', prompt: 'Which chart is a natural choice for a trend over time?', options: [{ id: 'a', text: 'Line chart' }, { id: 'b', text: 'Pie chart' }, { id: 'c', text: 'Word cloud' }], answer: 'a' },
      { id: 'q2', prompt: 'What should you inspect before transforming a DataFrame?', options: [{ id: 'a', text: 'Its shape, types, and missing values' }, { id: 'b', text: 'Only its file name' }, { id: 'c', text: 'The browser viewport' }], answer: 'a' }
    ]
  },
  {
    id: 'quiz-cld',
    courseId: 'cld',
    title: 'Cloud & DevOps Check',
    questions: [
      { id: 'q1', prompt: 'What does least privilege mean?', options: [{ id: 'a', text: 'Grant only required permissions' }, { id: 'b', text: 'Make every resource public' }, { id: 'c', text: 'Use one shared administrator account' }], answer: 'a' },
      { id: 'q2', prompt: 'Which signal is useful for tracking service health over time?', options: [{ id: 'a', text: 'Metrics' }, { id: 'b', text: 'File names' }, { id: 'c', text: 'Page headings' }], answer: 'a' }
    ]
  }
];

export const STUDENT_PROFILES = [
  { id: 'STU-041', name: 'Alex Sharma', aliases: ['alex.sharma@learnsphere.edu', 'alex sharma', 'alex.sharma'] },
  { id: 'STU-042', name: 'Priya Nair', aliases: ['priya.nair@learnsphere.edu', 'priya nair', 'priya.nair'] },
  { id: 'STU-043', name: 'Kabir Verma', aliases: ['kabir.verma@learnsphere.edu', 'kabir verma', 'kabir.verma'] }
];
