export interface PagePlate {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  category: 'intro' | 'highlight' | 'transition';
  accentColor: string;
  content: {
    heading: string;
    subheading?: string;
    description: string[];
    metrics?: { label: string; value: string }[];
    tags?: string[];
    links?: { label: string; url: string; primary?: boolean; isExternal?: boolean }[];
    badge?: string;
    features?: string[];
  };
}

export const PORTFOLIO_PLATES: PagePlate[] = [
  {
    id: 'cover',
    title: 'Plate 01: Cover',
    subtitle: 'Software Developer',
    tag: '01 — Cover',
    category: 'intro',
    accentColor: '#2f5f52',
    content: {
      heading: 'Jenil Patil',
      subheading: 'Software Developer · Pune, India',
      description: [
        'Software Developer building responsive web applications with React.js, Vite, Django REST APIs, and PostgreSQL.'
      ],
      metrics: [
        { label: 'Role', value: 'Software Developer' },
        { label: 'Company', value: 'Edso Services' },
        { label: 'Location', value: 'Pune, India' }
      ],
      tags: ['React.js', 'Vite', 'Django', 'Django REST Framework', 'PostgreSQL'],
      links: [
        { label: 'Explore Work Below ↓', url: '#about', primary: true },
        { label: 'Get in Touch', url: '#contact' }
      ]
    }
  },
  {
    id: 'work-highlight',
    title: 'Plate 02: Highlight',
    subtitle: 'Enterprise Software & ERP Systems',
    tag: '02 — Experience',
    category: 'highlight',
    accentColor: '#b5602c',
    content: {
      heading: 'Edso Services Pvt. Ltd.',
      subheading: 'Software Developer · Pune, India',
      description: [
        'Contributing to the frontend development of enterprise applications and PeopleNexusAI, building modular, responsive interfaces backed by Django REST APIs and PostgreSQL.'
      ],
      features: [
        'Employee management & automated payroll processing',
        'Attendance tracking with ESSL biometric device integration',
        'Shift scheduling, timesheet management, and project & goal tracking',
        'Real-time messenger, interactive dashboards, and recruitment workflows',
        'Check-in / check-out attendance system and employee offboarding flow'
      ],
      links: [
        { label: 'Full Work Experience ↓', url: '#work', primary: true }
      ]
    }
  },
  {
    id: 'transition-cta',
    title: 'Plate 03: Overview',
    subtitle: 'Journal & Portfolio Index',
    tag: '03 — Explore',
    category: 'transition',
    accentColor: '#2f5f52',
    content: {
      heading: 'Explore My Work',
      subheading: 'From Enterprise Systems to Full-Stack Applications',
      description: [
        'Flip through the notebook — then explore the complete work experience, projects, skills repertoire, education, and verified certifications below.'
      ],
      features: [
        'Work Experience at Edso Services Pvt. Ltd.',
        'Projects: Staff Management System & VoyageVilla',
        'Skills across Languages, Web Dev, Frameworks, Databases & Tools',
        'Academic Background (B.E. in IT) & Verified Coursera Certifications'
      ],
      links: [
        { label: 'Explore Below ↓', url: '#about', primary: true },
        { label: 'Contact Me', url: '#contact' }
      ]
    }
  }
];

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  features?: string[];
  githubUrl: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'staff-management',
    title: 'Staff Management System (Service Hub)',
    subtitle: 'Booking Platform & Admin Control Hub',
    description: 'Booking platform for local service professionals. Features nearest-professional search, reviews, email notifications, JWT-based authentication, and an admin panel for managing subscriptions and platform data.',
    stack: ['Node.js', 'Express.js', 'MongoDB', 'React.js'],
    githubUrl: 'https://github.com/JenilPatil'
  },
  {
    id: 'voyage-villa',
    title: 'VoyageVilla',
    subtitle: 'Places to Stay Listing Platform',
    description: 'MVC platform for listing places to stay with location, images, description, and pricing. Cloudinary handles image management and Mapbox handles accurate location mapping.',
    stack: ['Node.js', 'Express.js', 'MongoDB'],
    githubUrl: 'https://github.com/JenilPatil'
  }
];

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: 'Core Java' | 'Python & Data' | 'Systems & Security' | 'Web & Programming' | 'Professional Skills';
  date: string;
  verifyCode: string;
  verifyUrl: string;
  isSpecialization?: boolean;
}

export const CERTIFICATES: CertificateItem[] = [
  // 1. Core Java Specialization (LearnQuest)
  {
    id: 'cert-tkk',
    title: 'Introduction to Java',
    issuer: 'LearnQuest',
    category: 'Core Java',
    date: 'Apr 2023',
    verifyCode: 'TKK5S9TCG82K',
    verifyUrl: 'https://coursera.org/verify/TKK5S9TCG82K',
    isSpecialization: true
  },
  {
    id: 'cert-v3s',
    title: 'Introduction to Object-Oriented Programming with Java',
    issuer: 'LearnQuest',
    category: 'Core Java',
    date: 'Apr 2023',
    verifyCode: 'V3SVAJT8KMUC',
    verifyUrl: 'https://coursera.org/verify/V3SVAJT8KMUC',
    isSpecialization: true
  },
  {
    id: 'cert-3vt',
    title: 'Object-Oriented Hierarchies in Java',
    issuer: 'LearnQuest',
    category: 'Core Java',
    date: 'Apr 2023',
    verifyCode: '3VTAYG2N7TZW',
    verifyUrl: 'https://coursera.org/verify/3VTAYG2N7TZW',
    isSpecialization: true
  },
  {
    id: 'cert-9rx',
    title: 'Java Class Library',
    issuer: 'LearnQuest',
    category: 'Core Java',
    date: 'Apr 2023',
    verifyCode: '9RXXR8JPQD96',
    verifyUrl: 'https://coursera.org/verify/9RXXR8JPQD96',
    isSpecialization: true
  },

  // 2. Python & Data (University of Michigan)
  {
    id: 'cert-rxc',
    title: 'Programming for Everybody (Getting Started with Python)',
    issuer: 'University of Michigan',
    category: 'Python & Data',
    date: '2023',
    verifyCode: 'RXCBD8F92E5P',
    verifyUrl: 'https://coursera.org/verify/RXCBD8F92E5P'
  },
  {
    id: 'cert-qcf',
    title: 'Python Data Structures',
    issuer: 'University of Michigan',
    category: 'Python & Data',
    date: '2023',
    verifyCode: 'QCFUDGWV2ERW',
    verifyUrl: 'https://coursera.org/verify/QCFUDGWV2ERW'
  },
  {
    id: 'cert-nkp',
    title: 'Introduction to Structured Query Language (SQL)',
    issuer: 'University of Michigan',
    category: 'Python & Data',
    date: '2022',
    verifyCode: 'NKPQVVS4UP3X',
    verifyUrl: 'https://coursera.org/verify/NKPQVVS4UP3X'
  },
  {
    id: 'cert-jec',
    title: 'Capstone: Retrieving, Processing, and Visualizing Data with Python',
    issuer: 'University of Michigan',
    category: 'Python & Data',
    date: '2023',
    verifyCode: 'JECY9RHUYN5B',
    verifyUrl: 'https://coursera.org/verify/JECY9RHUYN5B'
  },

  // 3. Systems & Security
  {
    id: 'cert-6r4',
    title: 'Hands-on Introduction to Linux Commands and Shell Scripting',
    issuer: 'IBM',
    category: 'Systems & Security',
    date: 'Apr 2023',
    verifyCode: '6R47VLP7BL3P',
    verifyUrl: 'https://coursera.org/verify/6R47VLP7BL3P'
  },
  {
    id: 'cert-dnk',
    title: 'Introduction to TCP/IP',
    issuer: 'Yonsei University',
    category: 'Systems & Security',
    date: 'Apr 2023',
    verifyCode: 'DNKZRPEVE9DC',
    verifyUrl: 'https://coursera.org/verify/DNKZRPEVE9DC'
  },
  {
    id: 'cert-8sf',
    title: 'Mathematical Foundations for Cryptography',
    issuer: 'University of Colorado System',
    category: 'Systems & Security',
    date: 'Sep 2022',
    verifyCode: '8SFD8XQVFJ4D',
    verifyUrl: 'https://coursera.org/verify/8SFD8XQVFJ4D'
  },
  {
    id: 'cert-mqd',
    title: 'Detecting and Mitigating Cyber Threats and Attacks',
    issuer: 'University of Colorado System',
    category: 'Systems & Security',
    date: 'Sep 2023',
    verifyCode: 'MQD39K63BB2Z',
    verifyUrl: 'https://coursera.org/verify/MQD39K63BB2Z'
  },

  // 4. Web & Programming Foundations
  {
    id: 'cert-9gd',
    title: 'Developing Responsive Web Pages Using HTML5 and CSS3',
    issuer: 'NIIT',
    category: 'Web & Programming',
    date: 'Oct 2023',
    verifyCode: '9GD9L5WNT7X9',
    verifyUrl: 'https://coursera.org/verify/9GD9L5WNT7X9'
  },
  {
    id: 'cert-2we',
    title: 'C Programming: Advanced Data Types',
    issuer: 'Dartmouth College · Institut Mines-Télécom',
    category: 'Web & Programming',
    date: 'Oct 2022',
    verifyCode: '2WEH7UW6Y8S3',
    verifyUrl: 'https://coursera.org/verify/2WEH7UW6Y8S3'
  },

  // 5. Professional Skills
  {
    id: 'cert-3jp',
    title: 'Successful Presentation',
    issuer: 'University of Colorado Boulder',
    category: 'Professional Skills',
    date: 'Apr 2023',
    verifyCode: '3JPB8BGF77B6',
    verifyUrl: 'https://coursera.org/verify/3JPB8BGF77B6'
  },
  {
    id: 'cert-s5e',
    title: 'Foundations of Software Testing and Validation',
    issuer: 'University of Leeds',
    category: 'Professional Skills',
    date: 'Oct 2023',
    verifyCode: 'S5EMMD6GSQKX',
    verifyUrl: 'https://coursera.org/verify/S5EMMD6GSQKX'
  }
];

export const WORK_HISTORY = [
  {
    role: 'Software Developer',
    company: 'Edso Services Pvt. Ltd.',
    period: 'January 2025 – Present',
    location: 'Pune, India',
    summary: 'Developed and maintained responsive, scalable web applications using React.js and Vite, integrated with Django REST APIs and PostgreSQL.',
    responsibilities: [
      'Developed and maintained responsive, scalable web applications using React.js and Vite.',
      'Integrated frontend applications with Django REST APIs and PostgreSQL.',
      'Contributed to the frontend of PeopleNexusAI, an enterprise ERP platform.',
      'Worked on employee management, attendance tracking, payroll, shift scheduling, timesheet management, project and goal tracking, and recruitment workflows.',
      'Built interactive UI components and dashboards, real-time messenger, check-in/check-out attendance system, employee offboarding flow, ESSL biometric device integration, and automated payroll management.',
      'Optimized responsive layouts and frontend performance across devices.',
      'Extensively worked on REST API integration, reusable components, state management, and dynamic data rendering.',
      'Collaborated with QA on testing, bug fixing, build optimization, and production deployments.',
      'Implemented responsive UI improvements on the official Edso Services website.'
    ],
    stack: ['Django', 'REST API', 'React.js', 'Vite', 'PostgreSQL', 'Jira', 'Bitbucket', 'Git']
  }
];

export const INTERNSHIPS = [
  {
    badge: '1',
    title: 'Full Stack Developer Intern',
    company: 'TatvaSoft',
    location: 'Ahmedabad',
    date: 'June 2024'
  },
  {
    badge: '2',
    title: 'Software Developer Intern',
    company: 'Edso Services Pvt. Ltd.',
    date: '2025'
  }
];

export const EDUCATION = [
  {
    period: 'May 2021 – June 2025',
    institution: 'A.D. Patel Institute of Technology, Anand',
    degree: 'BE in Information Technology',
    score: 'CGPA: 8.21'
  },
  {
    period: 'May 2020 – May 2021',
    institution: 'A.B. School, Navsari',
    degree: 'HSC, Science',
    score: '80.00%'
  },
  {
    period: 'March 2018 – May 2019',
    institution: 'K.B. Patel School, Vyara',
    degree: 'SSC',
    score: '75.16%'
  }
];

export const TOOLBELT = [
  {
    category: 'Languages',
    skills: ['C', 'C++', 'Java', 'Python']
  },
  {
    category: 'Web Development',
    skills: ['HTML', 'CSS', 'JavaScript', 'React.js']
  },
  {
    category: 'Frameworks',
    skills: ['Django', 'Django REST Framework']
  },
  {
    category: 'Databases',
    skills: ['MySQL', 'PostgreSQL', 'SQL']
  },
  {
    category: 'Tools & Platforms',
    skills: ['Git', 'Bitbucket', 'Jira', 'Linux / Shell Scripting']
  }
];
