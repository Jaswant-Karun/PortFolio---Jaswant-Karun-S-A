// ---------------------------------------------------------------------------
// Portfolio data - sourced from Jaswant Karun S A's resume.
// Shared by the professional view, the game HUD, and the landmark buildings.
// ---------------------------------------------------------------------------

// Public URL of the downloadable resume PDF. Drop the file at
// `portfolio-world/public/resume.pdf` (Vite serves `public/` from the site
// root). Referenced by the world HUD, the landmark InfoPanel, and the
// professional portfolio sidebar so there is a single source of truth.
export const resumePath = '/resume.pdf';
export const resumeFileName = 'Jaswant_Karun_S_A_Resume.pdf';

// High-level quest entries used by the world UI.
export const questLog = [
  {
    id: 'about',
    title: 'About Me',
    tag: 'Origin Story',
    summary: 'CSE (Business Systems) undergrad · Full-Stack, Cloud & GenAI.',
    detail:
      'Computer Science and Business Systems undergraduate with hands-on experience in Full-Stack Development, Cloud Computing, DevOps, and Generative AI through internships and academic projects. Strong foundation in DSA with 600+ coding problems solved across LeetCode and CodeChef.',
  },
  {
    id: 'skills',
    title: 'Skills Dock',
    tag: 'Loadout',
    summary: 'Java, Python, React, Node, AWS, Docker, LangChain, RAG.',
    detail:
      'Languages: Java, Python, JavaScript, TypeScript, C, SQL. Frontend: React.js, Next.js, Angular, Tailwind. Backend: Node.js, Express.js, FastAPI, Django, Spring Boot, Supabase. Cloud: AWS (S3, EC2, SageMaker, Lambda, Bedrock), GCP, Azure. DevOps: Docker, Kubernetes, GitHub Actions, Jenkins. GenAI: LangChain, Hugging Face, Ollama, RAG, MCP, Qdrant, ChromaDB.',
  },
  {
    id: 'projects',
    title: 'Project Museum',
    tag: 'Showcase',
    summary: 'Mesh Node · CarbonWise AI · ERP System.',
    detail:
      'Three flagship builds: an ESP32/LoRa offline mesh communication system for disasters, an AI-powered carbon footprint analysis platform, and a full-stack ERP system with JWT auth and PostgreSQL.',
  },
  {
    id: 'experience',
    title: 'Experience Tower',
    tag: 'Timeline',
    summary: 'Two internships at Reccsar Private Limited.',
    detail:
      'MERN Stack Development Intern (Dec 2025 - Jan 2026): built and deployed 2 full-stack MERN applications with RESTful APIs. Machine Learning Intern (Jun - Jul 2026): developed classification/regression models and end-to-end ML pipelines with Python, Scikit-learn, Pandas.',
  },
  {
    id: 'contact',
    title: 'Contact Portal',
    tag: 'Invite',
    summary: 'jksam37@gmail.com · +91 87541 59344 · Coimbatore.',
    detail:
      'Reach out via email, phone, LinkedIn, GitHub, LeetCode, HackerRank, CodeChef, Kaggle, or Medium - all links are listed in this portal.',
  },
];

// Lightweight top-level stats for HUDs and summary cards.
export const stats = [
  { label: 'Projects', value: '3' },
  { label: 'Internships', value: '2' },
  { label: 'DSA Problems', value: '600+' },
  { label: 'CGPA', value: '9.14' },
];

export const districts = [
  { name: 'Launch Bay', questId: 'about', color: '#ff9d2f', x: 18, z: -18 },
  { name: 'Skill Grid', questId: 'skills', color: '#59d2ff', x: -10, z: -10 },
  { name: 'Project Harbor', questId: 'projects', color: '#8bff7a', x: 8, z: 10 },
  { name: 'Contact Core', questId: 'contact', color: '#ff6ea8', x: -18, z: 18 },
];

// Structured resume data used by the tower, resume panels, and InfoPanel.
export const resume = {
  name: 'Jaswant Karun S A',
  title: 'Computer Science & Business Systems · Full-Stack, Cloud & GenAI',
  location: 'Coimbatore, Tamil Nadu, India',
  summary:
    'Computer Science and Business Systems undergraduate with hands-on experience in Full-Stack Development, Cloud Computing, DevOps, and Generative AI through internships and academic projects. Skilled in developing scalable web applications, AI-powered solutions, and cloud-native systems. Strong foundation in Data Structures and Algorithms (DSA), with 600+ coding problems solved across LeetCode and CodeChef.',
  contact: {
    Email: 'jksam37@gmail.com',
    Phone: '+91 87541 59344',
    Location: 'Coimbatore, Tamil Nadu',
    LinkedIn: 'https://www.linkedin.com/in/jaswant-karun-s-a-abb63b376',
    GitHub: 'https://github.com/Jaswant-Karun',
    LeetCode: 'https://leetcode.com/u/JASWANT_KARUN_SA/',
    HackerRank: 'https://www.hackerrank.com/profile/jksam37',
    CodeChef: 'https://www.codechef.com/users/kpr24cb023',
    Kaggle: 'https://www.kaggle.com/jaswantkarunsa',
    Medium: 'https://medium.com/@jksam37',
  },
  sections: [
    {
      id: 'experience',
      title: 'Professional Experience',
      items: [
        {
          company: 'Reccsar Private Limited',
          role: 'MERN Stack Development Intern',
          start: 'Dec 2025',
          end: 'Jan 2026',
          bullets: [
            'Developed and deployed 2 full-stack MERN (MongoDB, Express.js, React.js, Node.js) web applications with responsive, cross-browser-compatible user interfaces.',
            'Designed and integrated RESTful APIs for efficient client-server communication, enabling secure CRUD operations and seamless data management.',
            'Implemented Git/GitHub version control and collaborative development workflows, improving code organization and streamlining deployments.',
            'Optimized application performance and maintainability through modular coding practices, reusable components, and scalable project architecture.',
          ],
        },
        {
          company: 'Reccsar Private Limited',
          role: 'Machine Learning Intern',
          start: 'Jun 2026',
          end: 'Jul 2026',
          bullets: [
            'Developed and evaluated machine learning models using Python for classification and regression tasks, improving prediction accuracy through feature engineering and model tuning.',
            'Performed data preprocessing, exploratory data analysis (EDA), and data visualization to extract meaningful insights from structured datasets.',
            'Built end-to-end ML pipelines for data cleaning, model training, evaluation, and performance comparison using NumPy, Pandas, Scikit-learn, Matplotlib, and Seaborn.',
          ],
        },
      ],
    },
    {
      id: 'education',
      title: 'Education',
      items: [
        {
          school: 'KPR Institute of Engineering and Technology, Coimbatore',
          degree: 'B.Tech Computer Science and Business Systems · CGPA 9.14 / 10',
          year: 'Sep 2024 - Present',
        },
        {
          school: 'Shri Nehru Vidyalaya Matric Higher Secondary School, Coimbatore',
          degree: 'HSC 89.7% · SSLC 96.6%',
          year: 'Jun 2022 - May 2024',
        },
      ],
    },
    {
      id: 'certifications',
      title: 'Certifications',
      items: [
        { name: 'GitHub Foundations', issuer: 'GitHub', date: 'Jul 2026' },
        { name: 'MongoDB Certified Associate Developer', issuer: 'MongoDB', date: 'Jul 2026' },
        { name: 'OCI Certified Generative AI Professional', issuer: 'Oracle', date: 'Oct 2026' },
        { name: 'Oracle Certified AI Foundations Associate', issuer: 'Oracle', date: 'Oct 2025' },
        { name: 'OCI Certified Data Platform Foundations Associate', issuer: 'Oracle', date: 'Oct 2025' },
        { name: 'Oracle NetSuite Certified Financial Associate', issuer: 'Oracle', date: 'Oct 2025' },
        { name: 'Postman API Fundamentals Student Expert', issuer: 'Postman', date: 'Dec 2025' },
      ],
    },
  ],
  highlights: [
    'B.Tech Computer Science and Business Systems at KPR Institute of Engineering and Technology, Coimbatore - CGPA 9.14 / 10.',
    'Two internships at Reccsar Private Limited: MERN full-stack development and machine learning engineering.',
    'Built scalable web applications, AI-powered solutions, and cloud-native systems across React, Node.js, FastAPI, and AWS.',
    'Strong DSA foundation: 600+ coding problems solved across LeetCode and CodeChef.',
    'Generative AI practitioner: LangChain, RAG, MCP, Hugging Face, Ollama, Qdrant, ChromaDB, AWS Bedrock.',
    '7 professional certifications from Oracle, MongoDB, GitHub, and Postman.',
  ],
};

// Projects array used by the project museum.
export const projects = [
  {
    id: 'mesh-node',
    title: 'Mesh Node',
    description:
      'Low-cost IoT offline communication system using ESP32 microcontrollers and LoRa modules - reliable messaging during disasters without internet or cellular connectivity. Fault-tolerant mesh architecture enables multi-node communication over 500+ meters with low power and zero infrastructure.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['ESP32', 'LoRa', 'Arduino', 'Mesh Networking', 'IoT'],
  },
  {
    id: 'carbonwise-ai',
    title: 'CarbonWise AI',
    description:
      'AI-powered carbon footprint analysis platform that estimates emissions from user activities and delivers personalized sustainability insights. Full-stack React + FastAPI + Python application integrating ML models, secure REST APIs, and real-time data processing with an interactive monitoring dashboard.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['Python', 'FastAPI', 'React', 'Machine Learning'],
  },
  {
    id: 'erp-system',
    title: 'ERP System',
    description:
      'Full-stack ERP system centralizing and automating organizational workflows with secure, role-based management of employees, inventory, and business operations. Built with React, Node.js, Express.js, and PostgreSQL featuring JWT authentication, REST APIs, and relational database management.',
    thumbnail: '/assets/textures/default.png',
    repo: 'Add your repository link',
    demo: 'Add your live demo link',
    tags: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'JWT'],
  },
];

// Skills list used by the skills dock (name = category, level = contents).
export const skills = [
  { name: 'Programming Languages', level: 'Java, Python, JavaScript, TypeScript, C, SQL' },
  { name: 'Core CS', level: 'DSA, OOP, DBMS, Operating Systems' },
  { name: 'Front-End', level: 'React.js, Next.js, Angular, Tailwind CSS, HTML, CSS' },
  { name: 'Back-End', level: 'Node.js, Express.js, FastAPI, Django, Spring Boot, REST APIs, Supabase' },
  { name: 'Databases', level: 'MySQL, PostgreSQL, MongoDB, Firebase' },
  { name: 'Cloud Platforms', level: 'AWS (S3, EC2, SageMaker, Lambda, Bedrock), GCP, Azure' },
  { name: 'DevOps & Tools', level: 'Linux, Docker, Kubernetes, GitHub Actions, Jenkins, GCP Vertex AI' },
  { name: 'Generative AI', level: 'LangChain, Hugging Face, Ollama, RAG, MCP, Qdrant, ChromaDB' },
  { name: 'Automation & Testing', level: 'Selenium, Postman, CI/CD, MLflow' },
];

// Contact quick links.
export const contact = {
  email: 'jksam37@gmail.com',
  phone: '+91 87541 59344',
  location: 'Coimbatore, Tamil Nadu',
  links: {
    LinkedIn: 'https://www.linkedin.com/in/jaswant-karun-s-a-abb63b376',
    GitHub: 'https://github.com/Jaswant-Karun',
    LeetCode: 'https://leetcode.com/u/JASWANT_KARUN_SA/',
    HackerRank: 'https://www.hackerrank.com/profile/jksam37',
    CodeChef: 'https://www.codechef.com/users/kpr24cb023',
    Kaggle: 'https://www.kaggle.com/jaswantkarunsa',
    Medium: 'https://medium.com/@jksam37',
  },
};

// Achievements shown by the Achievement Monument landmark.
export const achievements = [
  { title: 'Best First-Year Student - Academic Excellence', detail: 'Apr 2025' },
  { title: 'Second-Year Academic Topper Award', detail: 'Apr 2026' },
  { title: 'Best Innovator - Prompt Engineering Award', detail: 'Aug 2025' },
  { title: '5th place, Code O\u2019Clock National Level Hackathon', detail: 'Coimbatore Institute of Technology · Sep 2025' },
  { title: 'Finalist, Agentic Arena \u201926 National Level Hackathon', detail: 'Techverse Solutions · Jun 2026' },
  { title: '3rd Place, Hack Race 2026', detail: 'KPR Institute of Engineering and Technology · Apr 2026' },
  { title: 'Volunteer Award, VS Code Dev Days', detail: 'KPR College of Arts and Science · Mar 2025' },
  { title: '600+ DSA problems solved', detail: '100+ on LeetCode, 500+ on CodeChef' },
];

// Certifications (also shown inside the Achievement Monument facts).
export const certifications = [
  { title: 'GitHub Foundations', detail: 'GitHub · Jul 2026' },
  { title: 'MongoDB Certified Associate Developer', detail: 'MongoDB · Jul 2026' },
  { title: 'OCI Certified Generative AI Professional', detail: 'Oracle · Oct 2026' },
  { title: 'Oracle Certified AI Foundations Associate', detail: 'Oracle · Oct 2025' },
  { title: 'OCI Certified Data Platform Foundations Associate', detail: 'Oracle · Oct 2025' },
  { title: 'Oracle NetSuite Certified Financial Associate', detail: 'Oracle · Oct 2025' },
  { title: 'Postman API Fundamentals Student Expert', detail: 'Postman · Dec 2025' },
];

// Leadership shown by the Leadership Forum landmark.
export const leadership = [
  { title: 'Campus Captain', detail: 'Led 20+ campus captains and coordinated institution-wide event volunteers, organizing college-level technical events and ensuring seamless execution. · Jul 2026' },
  { title: 'Class Representative', detail: 'Represented 60+ students, improving communication between faculty and students and resolving 10+ academic concerns. · Feb 2025' },
  { title: 'Placement Coordinator', detail: 'Coordinated campus recruitment activities, facilitated student-recruiter communication, and supported successful placement drives and career development initiatives. · Jun 2026' },
  { title: 'Campus Ambassador - SmartAIthon, Techverse Solutions & Reccsar Pvt. Ltd.', detail: 'Represented organizations by promoting 15+ technical events and coordinating campus outreach initiatives. · May 2026' },
  { title: 'Design Team Lead - IEEE Student Branch (Education Society)', detail: 'Coordinated 5+ technical workshops and designed multiple posters, engaging 150+ students and improving participation in technical activities. · Apr 2026' },
  { title: 'NSS Volunteer', detail: 'Participated in community service and outreach activities through NSS. · Mar 2026' },
  { title: 'Technical Advisor - VyabhaTech Association', detail: 'Guiding and supervising the technical activities of the Association. · Sep 2026' },
];

// Hidden-object quest landmarks, in strict discovery order: profile first,
// then education, and so on. `slot` indexes into citySystem landmarkSlots
// so world positions stay in a single source of truth. Landmarks are spread
// across the archipelago - most require a boat ride to another island.
export const landmarks = [
  {
    id: 'profile',
    category: 'profile',
    title: 'Profile Hall',
    slot: 0,
    color: '#ff9d2f',
    hint: 'On Harbor Central (start island), in the north-west district - the warm-lit tower.',
  },
  {
    id: 'education',
    category: 'education',
    title: 'Education Academy',
    slot: 1,
    color: '#59d2ff',
    hint: 'Ride a boat north-west to Northcrest island - the tower stands near its center.',
  },
  {
    id: 'achievements',
    category: 'achievements',
    title: 'Achievement Monument',
    slot: 4,
    color: '#ffd76a',
    hint: 'Sail west to Westdock Isle, past the docks - the monument glows gold at night.',
  },
  {
    id: 'leadership',
    category: 'leadership',
    title: 'Leadership Forum',
    slot: 5,
    color: '#8bff7a',
    hint: 'Take a boat due north to tiny Mistfall Key - the forum is its only tower.',
  },
  {
    id: 'internships',
    category: 'internships',
    title: 'Internship Exchange',
    slot: 6,
    color: '#c792ff',
    hint: 'Sail south to Gullpoint, the smallest island - the exchange hugs its shore.',
  },
  {
    id: 'projects',
    category: 'projects',
    title: 'Project Museum',
    slot: 2,
    color: '#6ec6ff',
    hint: 'Ride a boat north-east to Eastport island - the museum sits mid-town.',
  },
  {
    id: 'skills',
    category: 'skills',
    title: 'Skills Dock',
    slot: 7,
    color: '#7df2a4',
    hint: 'Back on Harbor Central, in the sunny south-east district by the water.',
  },
  {
    id: 'contact',
    category: 'contact',
    title: 'Contact Portal',
    slot: 3,
    color: '#ff6ea8',
    hint: 'Sail south-east to Sunset Bay island - the portal shines pink at its heart.',
  },
];
