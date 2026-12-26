// All portfolio content lives here. Only verified information is included;
// anything not yet confirmed is marked explicitly rather than filled in.

export const LINKS = {
  resume: 'https://drive.google.com/file/d/1FuQxOvhS3s_541ecItKBi-oCIzWod96y/view?usp=sharing',
  email: 'aditii.s5379@gmail.com',
  github: 'https://github.com/Adititiix',
  linkedin: 'https://linkedin.com/in/aditi-s-b810ab264',
  leetcode: 'https://leetcode.com/u/aditiiiiiii05',
  publication: 'https://ieeexplore.ieee.org/document/11681752',
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'publications', label: 'Publications' },
  { id: 'contact', label: 'Contact' },
];

// Project media lives in one place per project and feeds both the card and the modal:
//
//   media: {
//     // Cycled on the card every 5 seconds, then shown as the enlargeable gallery in the modal.
//     images: [{ src: '/images/<id>/<file>.png', alt: 'What the screenshot shows', caption: 'Short label' }],
//     // Shown at the top of the modal with native controls (never autoplays). `poster` is also
//     // used as the card image when a project has no screenshots.
//     video: { src: '/videos/<id>/<file>.mp4', poster: '/images/<id>/<file>.jpg', title: 'Demo video' },
//   },
//
// Put images in public/images/<project id>/ and videos in public/videos/<project id>/.
// Entries whose file does not exist yet are skipped at runtime: a card with no loadable image
// shows its labelled illustration and the modal hides the video. Dropping the file in at the
// listed path is all that is needed to make it appear.
// video.src may also be a YouTube, Vimeo, or Loom URL, which is embedded instead.
export const PROJECTS = [
  {
    id: 'causora',
    index: '01',
    title: 'Causora',
    subtitle: 'Evidence-Aware RAG-Based Data Pipeline Incident Assistant',
    visual: 'causora',
    description:
      'An evidence-aware incident investigation system that retrieves relevant logs, runbooks, and schema documentation to help troubleshoot data pipeline failures.',
    tech: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'FastEmbed', 'BGE-small', 'Gemini API', 'Streamlit', 'Docker'],
    focus: ['Retrieval-augmented generation', 'Incident investigation', 'Data pipelines'],
    highlight: { value: '79.5%', label: 'Hit@5' },
    overview:
      'Causora is an evidence-aware incident assistant for data pipeline failures. Rather than leaving engineers to search through scattered material, it retrieves the incident logs, runbooks, and schema documentation most relevant to a failure and grounds its answers in that evidence.',
    problem:
      'When a data pipeline fails, the context needed to diagnose it is spread across logs, operational runbooks, and schema documentation. Locating the right material is a slow first step in any investigation.',
    approach:
      'A FastAPI service backed by PostgreSQL with pgvector. Documents are embedded locally with FastEmbed using the BGE-small model, the most relevant evidence is retrieved for each question, and the Gemini API generates an answer grounded in that evidence. A Streamlit interface sits on top, and the stack runs in Docker. Retrieval was compared across four configurations, including error-linked retrieval.',
    evaluation: {
      caption: 'Retrieval evaluation',
      note: 'Hit@5 is the share of questions for which a relevant document appears among the top five retrieved results.',
      metrics: [
        { value: '50', label: 'Evaluation questions' },
        { value: '4', label: 'Configurations tested' },
        { value: '79.5%', label: 'Hit@5, error-linked retrieval' },
      ],
    },
    media: {
      images: [
        {
          src: '/images/causora/homepage.png',
          alt: 'Causora chat home page with a short introduction, four example questions about pipeline failures, and a box for describing a failure',
          caption: 'Chat home: ask why a task failed or start from an example question',
        },
        {
          src: '/images/causora/ans_retrieval.png',
          alt: 'Causora asking which of two matching shipments_sync failures the user means, with the incident ID and logged error shown for each',
          caption: 'Incident retrieval: matching failures surfaced, with clarification when a question is ambiguous',
        },
        {
          src: '/images/causora/runbooks_KnowledgeBase.png',
          alt: 'Causora knowledge base filtered to 18 troubleshooting guides out of 118 documents, shown as a grid of runbook cards',
          caption: 'Knowledge base: the runbooks, logs, incident reports, and schemas Causora can cite',
        },
      ],
      video: {
        src: '/videos/causora/causora-demo.mp4',
        title: 'Causora demo video',
        aspect: '1768 / 852',
      },
    },
    links: [{ type: 'github', label: 'Source on GitHub', href: 'https://github.com/Adititiix/Causora' }],
  },
  {
    id: 'hirelens',
    index: '02',
    title: 'HireLens AI',
    subtitle: 'AI-Powered Resume Screening Platform',
    visual: 'hirelens',
    description:
      'An AI-powered resume analysis platform that parses resumes, extracts skills, evaluates candidate-job compatibility through semantic matching, and identifies skill gaps with personalized improvement suggestions.',
    tech: ['React', 'Node.js', 'MongoDB', 'Python', 'FastAPI', 'Sentence Transformers', 'NLP', 'OCR'],
    highlight: { value: '0.92s', label: 'Median latency' },
    overview:
      'HireLens AI analyses a resume against a job description. It parses the resume, extracts skills, scores candidate-job compatibility through semantic matching, and identifies skill gaps with personalized suggestions for improving the application.',
    problem:
      'Candidates often cannot tell how well a resume aligns with a specific role, which skills are missing, or how it may be read by applicant tracking systems.',
    approach:
      'A React frontend with a Node.js and MongoDB application layer, backed by a Python and FastAPI analysis service. Resume text is extracted with OCR, processed with natural language processing techniques, and compared to job requirements using Sentence Transformers for semantic matching. The results feed skill-gap analysis, ATS-oriented feedback, and an editor that pairs AI suggestions with a live PDF preview.',
    evaluation: {
      caption: 'Project benchmark',
      note: 'Measured on the project benchmark of 100 resumes. These figures describe that benchmark run, not guaranteed performance in every environment.',
      metrics: [
        { value: '100', label: 'Resumes benchmarked' },
        { value: '100%', label: 'Successful analyses' },
        { value: '0.92s', label: 'Median processing latency' },
        { value: '1.43s', label: 'p95 processing latency' },
      ],
    },
    media: {
      images: [
        {
          src: '/images/hirelens/resume-analysis.png',
          alt: 'HireLens AI results dashboard showing a 61% match score, an 81% ATS score, keyword coverage and section scores, and an ATS analysis of strong areas and major gaps',
          caption: 'Resume analysis: match score, ATS score, keyword coverage, and skill analysis',
        },
        {
          src: '/images/hirelens/skill-gap-analysis.png',
          alt: 'HireLens AI skill gap analysis listing 10 matched, 2 partial, and 6 missing skills, beside an AI improvement suggestion for the skills section',
          caption: 'Skill gap analysis: matched, partial, and missing skills with AI improvement suggestions',
        },
        {
          src: '/images/hirelens/resume-editor.png',
          alt: 'HireLens AI resume editor with a list of AI suggestions on the left and a live PDF preview of the resume on the right',
          caption: 'Resume editor: AI suggestions beside a live PDF preview',
        },
      ],
      video: null,
    },
    links: [{ type: 'github', label: 'Source on GitHub', href: 'https://github.com/Adititiix/HireLens-AI' }],
  },
  {
    id: 'trustvault',
    index: '03',
    title: 'TrustVault',
    subtitle: 'Secure Healthcare Data Sharing and Research',
    visual: 'trustvault',
    description:
      'A secure healthcare data-sharing system designed around encrypted data exchange, session-based key management, and security monitoring.',
    tech: ['Python', 'FastAPI', 'JWT', 'SQLite', 'AES-256-GCM', 'X25519 ECDH'],
    highlight: { value: '1,000x', label: 'Blast-radius reduction' },
    badge: 'IEEE ICISC 2026',
    overview:
      'TrustVault is a secure healthcare data-sharing system built around encrypted data exchange, session-based key management, and security monitoring. The work is published as a research paper at the IEEE 10th International Conference on Inventive Systems and Control (ICISC 2026).',
    problem:
      'Healthcare records are highly sensitive. When a single key or credential protects a large body of data, one compromise can expose all of it.',
    approach:
      'A Python and FastAPI service using JWT for authentication and SQLite for storage. Records are encrypted with AES-256-GCM, and session keys are established through X25519 ECDH key exchange. Session-based key management limits how many records any single key protects, and a monitoring layer detects attacks across multiple categories.',
    evaluation: {
      caption: 'Research evaluation',
      note: 'Results as reported in the TrustVault research evaluation.',
      metrics: [
        { value: '35,349', label: 'Cryptographic throughput, records/s' },
        { value: '19,330', label: 'End-to-end throughput, records/s' },
        { value: '100% to 0.10%', label: 'Blast radius, a 1,000x reduction' },
        { value: '10', label: 'Records exposed per session key' },
        { value: '8', label: 'Attack categories evaluated' },
        { value: '93.5%', label: 'Average detection recall' },
        { value: '< 1.2s', label: 'Alert latency' },
      ],
    },
    publication: {
      venue: 'IEEE 10th International Conference on Inventive Systems and Control (ICISC 2026)',
      href: LINKS.publication,
    },
    // No screenshots yet, so the card keeps its illustration. Add entries to `images` to replace it.
    media: { images: [], video: null },
    links: [
      { type: 'publication', label: 'IEEE Xplore paper', href: LINKS.publication },
      { type: 'github', label: 'Source on GitHub', href: 'https://github.com/vaishn4vi/TrustVault-Secure-Healthcare-System' },
    ],
  },
  {
    id: 'posesense',
    index: '04',
    title: 'PoseSense',
    subtitle: 'Real-Time Landmark-Based Pose Recognition',
    label: 'Independent Computer Vision Project',
    visual: 'posesense',
    description:
      'An interactive computer vision experiment that recognizes poses using MediaPipe landmarks and custom geometric feature matching. Implements normalized joint angles, distance-based features, multi-frame calibration with median aggregation, and temporal smoothing for more stable predictions.',
    tech: ['Python', 'OpenCV', 'MediaPipe', 'Computer Vision', 'Feature Engineering'],
    techNote:
      'PoseSense is a geometry- and rules-based pose-matching system, not a separately trained machine-learning classifier.',
    highlight: { value: '30', label: 'Calibration frames per pose' },
    overview:
      'PoseSense is an independent computer vision experiment that recognizes poses from a live webcam feed. Each pose is calibrated once from the user’s own movements, and live frames are then matched against those references using hand-written geometric features rather than a trained model.',
    problem:
      'Raw landmark coordinates change with where a person stands, how far they are from the camera, and frame-to-frame detection noise, so comparing them directly gives unstable and unreliable matches.',
    approach:
      'MediaPipe Holistic supplies pose, hand, and face landmarks for each frame. These are normalized to the shoulders and converted into angles, distances, finger states, and facial features, which are scored against calibrated reference poses. Confidence thresholds and temporal smoothing keep the reported pose stable and fall back to “unknown” instead of forcing a wrong match.',
    details: [
      'Uses MediaPipe Holistic to obtain pose, hand, and face landmarks.',
      'Normalizes landmark coordinates using the shoulder midpoint and shoulder width.',
      'Extracts joint angles, normalized distances, finger-extension states, and facial features.',
      'Uses reference-based similarity scoring to match live poses against calibrated references.',
      'Captures 30 valid feature frames during calibration and aggregates them using the median.',
      'Uses configurable confidence thresholds to report unknown poses instead of forcing an incorrect match.',
      'Uses temporal smoothing to reduce prediction flickering.',
      'A geometry- and rules-based pose-matching system, not a separately trained machine-learning classifier.',
    ],
    media: {
      // Optional: add screenshots here to cycle them on the card as well.
      images: [],
      // PLACEHOLDER: add the demo video and a poster frame at these paths. The poster is the card image.
      video: {
        src: '/videos/posesense/posesense-demo.mp4',
        poster: '/images/posesense/posesense-poster.jpg',
        title: 'PoseSense demo: recognizing poses in real time',
      },
    },
    links: [{ type: 'github', label: 'Source on GitHub', href: 'https://github.com/Adititiix/Monkey-Pose-Classifier' }],
  },
  {
    id: 'pulsestream',
    index: '05',
    title: 'PulseStream',
    subtitle: 'Responsive Web Application',
    visual: 'pulsestream',
    description:
      'Developed a responsive web application using reusable React components and a mobile-first design approach, with an interactive live comment feed and consistent cross-device experience.',
    tech: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Vercel'],
    highlight: { value: 'Live', label: 'Frontend demo' },
    overview:
      'PulseStream is an independent, responsive web application for browsing and watching live events, built in React.js. It is composed from reusable components and laid out mobile-first, and its event pages include an interactive live comment feed.',
    problem:
      'An event platform has to stay clear and usable across phones, tablets, and desktops, including on interactive pages where video and a live comment feed share the screen.',
    approach:
      'Built with React.js, JavaScript, HTML, and CSS, and deployed on Vercel. The interface is assembled from reusable components and designed mobile-first, scaling from a stacked layout on phones to side-by-side video and comments on desktop. The live comment feed lets visitors post messages and emoji reactions alongside simulated incoming messages. The project is frontend-only and does not include a backend.',
    media: {
      images: [
        // PLACEHOLDER: add the homepage screenshot at this path. Append more entries for extra screenshots.
        { src: '/images/pulsestream/homepage.png', alt: 'PulseStream homepage', caption: 'Homepage' },
      ],
      video: null,
    },
    links: [
      { type: 'demo', label: 'Live demo', href: 'https://pulsestream-6wfa.vercel.app/' },
      { type: 'github', label: 'Source on GitHub', href: 'https://github.com/Adititiix/Pulsestream' },
    ],
  },
];

// Each skill lists where it has actually been used, so a selected tag shows evidence
// instead of a proficiency rating.
const P = {
  causora: 'Causora',
  hirelens: 'HireLens AI',
  trustvault: 'TrustVault',
  posesense: 'PoseSense',
  pulsestream: 'PulseStream',
  briddlee: 'Briddlee internship',
  traan: 'Traan, Ultron 8.0',
  swayam: 'Swayam Foundation',
};

export const SKILL_GROUPS = [
  {
    id: 'languages',
    label: 'Programming Languages',
    skills: [
      // Skills with an empty usedIn list are confirmed skills that no project on this page uses yet;
      // the detail panel says so rather than implying a project association.
      { name: 'Java', logo: null, usedIn: [] },
      { name: 'Python', logo: 'python', usedIn: [P.causora, P.hirelens, P.trustvault, P.posesense, P.briddlee] },
      { name: 'JavaScript', logo: 'javascript', usedIn: [P.pulsestream] },
    ],
  },
  {
    id: 'frontend',
    label: 'Frontend',
    skills: [
      { name: 'React', logo: 'react', usedIn: [P.hirelens, P.pulsestream] },
      { name: 'CSS', logo: 'css', usedIn: [P.pulsestream] },
      { name: 'Responsive design', logo: 'responsive', usedIn: [P.pulsestream] },
    ],
  },
  {
    id: 'backend',
    label: 'Backend',
    skills: [
      { name: 'FastAPI', logo: 'fastapi', usedIn: [P.hirelens, P.trustvault] },
      { name: 'Flask', logo: 'flask', usedIn: [P.briddlee] },
      { name: 'JWT authentication', logo: 'jwt', usedIn: [P.trustvault] },
    ],
  },
  {
    id: 'ai',
    label: 'AI/ML',
    skills: [
      { name: 'Natural Language Processing', logo: 'nlp', usedIn: [P.hirelens] },
      { name: 'Sentence Transformers', logo: 'embeddings', usedIn: [P.hirelens] },
      { name: 'Retrieval and RAG', logo: 'retrieval', usedIn: [P.causora, P.briddlee] },
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    skills: [
      { name: 'SQLite', logo: 'sqlite', usedIn: [P.trustvault] },
      { name: 'Firebase', logo: 'firebase', usedIn: [P.briddlee, P.traan] },
      { name: 'MongoDB', logo: 'mongodb', usedIn: [P.hirelens] },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    skills: [
      { name: 'AES-256-GCM', logo: 'encryption', usedIn: [P.trustvault] },
      { name: 'X25519 ECDH', logo: 'keyexchange', usedIn: [P.trustvault] },
      { name: 'Session key management', logo: 'sessionkeys', usedIn: [P.trustvault] },
      { name: 'Threat detection', logo: 'threat', usedIn: [P.trustvault] },
    ],
  },
  {
    id: 'tools',
    label: 'Tools and Cloud',
    skills: [
      { name: 'Git', logo: 'git', usedIn: [P.hirelens, P.trustvault, P.pulsestream] },
      { name: 'GitHub', logo: 'github', usedIn: [P.hirelens, P.trustvault, P.pulsestream] },
      { name: 'Docker', logo: 'docker', usedIn: [P.causora] },
      { name: 'AWS', logo: 'aws', usedIn: [] },
      { name: 'Vercel', logo: 'vercel', usedIn: [P.pulsestream, P.briddlee] },
      { name: 'Firebase deployment', logo: 'firebase', usedIn: [P.briddlee] },
    ],
  },
  {
    // Fundamentals rather than tools: they share the tile design but have no project list.
    id: 'concepts',
    label: 'Core Concepts',
    concepts: true,
    skills: [
      // A non-breaking space keeps '&' from wrapping onto a line of its own in the tile.
      { name: 'Data Structures\u00a0& Algorithms', logo: 'dsa', usedIn: [] },
      { name: 'Object-Oriented Programming', logo: 'oop', usedIn: [] },
      { name: 'Software Engineering', logo: 'softwareeng', usedIn: [] },
      { name: 'Operating Systems', logo: 'os', usedIn: [] },
      { name: 'AI\u00a0& Machine Learning', logo: 'aiml', usedIn: [] },
    ],
  },
];

export const EXPERIENCE = [
  {
    id: 'briddlee',
    org: 'Briddlee',
    role: 'Full Stack Developer Intern',
    period: 'June 2025 – December 2025',
    kind: 'Internship',
    points: [
      'Learned how retrieval-augmented generation (RAG) pipelines are structured.',
      'Worked on a full-stack hotel and food recommendation system using Python and Flask.',
      'Worked with recommendation logic informed by purchase frequency and behavioural data.',
      'Gained experience with deployment workflows involving Vercel and Firebase.',
    ],
    tags: ['Python', 'Flask', 'RAG', 'Vercel', 'Firebase'],
  },
  {
    id: 'munsoc',
    org: 'SRM MUNSOC',
    // No formal role title or dates are confirmed, so neither is shown.
    role: 'Volunteering, event organisation, and competitions',
    kind: 'Student society',
    points: [
      'Contributed to volunteering activities and the organisation of society events.',
      'Participated in intra-college competitions.',
    ],
    tags: ['Event organisation', 'Volunteering'],
  },
  {
    id: 'swayam',
    org: 'Swayam Foundation',
    role: 'Volunteer Educator',
    kind: 'Volunteering',
    points: [
      'Introduced learners to AI and machine learning concepts through educational AI games and algorithmic problems.',
      'Worked through classic problems such as Missionaries and Cannibals and the Monkey and Banana problem.',
      'Supported learning in Physics, Chemistry, and Computer Science.',
    ],
    tags: ['Teaching', 'AI concepts', 'Technical communication'],
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'ieee',
    kicker: 'Research publication',
    title: 'TrustVault at IEEE ICISC 2026',
    body:
      'Research on secure healthcare data sharing published at the IEEE 10th International Conference on Inventive Systems and Control.',
    link: { label: 'Read on IEEE Xplore', href: LINKS.publication },
    icon: 'publication',
  },
  {
    id: 'ultron',
    kicker: 'Special Mention',
    title: 'Traan, Ultron 8.0 Hackathon 2025',
    body:
      'Contributed to Traan, a women’s safety application built with Flutter and Firebase, working on the frontend, emergency voice alert functionality, and SOS/live-location sharing.',
    tags: ['Flutter', 'Firebase'],
    icon: 'award',
  },
];

export const PUBLICATIONS = [
  {
    id: 'trustvault-paper',
    title: 'TrustVault: Secure Healthcare Data Sharing System',
    venue: 'IEEE 10th International Conference on Inventive Systems and Control (ICISC 2026)',
    publisher: 'IEEE Xplore',
    summary:
      'Presents a healthcare data-sharing system that combines AES-256-GCM encryption with X25519 ECDH session key exchange. Session-scoped keys limit each key to 10 records, reducing the reported blast radius of a key compromise from 100% to 0.10%. A monitoring layer evaluated across eight attack categories achieved 93.5% average detection recall with alert latency under 1.2 seconds.',
    keywords: ['Healthcare security', 'Applied cryptography', 'Key management', 'Threat detection'],
    media: { thumbnail: null, gallery: [], video: null },
    links: [
      { type: 'publication', label: 'IEEE Xplore', href: LINKS.publication },
      { type: 'github', label: 'Repository', href: 'https://github.com/vaishn4vi/TrustVault-Secure-Healthcare-System' },
    ],
  },
];
