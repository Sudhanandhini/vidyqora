/**
 * Programme curricula and fee structures (session 2026-27), from the institute's published programme pages.
 * Used by the seed (fresh database) and by `npm run curriculum` (adds to an existing database without deleting anything).
 * Semesters are numbers here; the import writes them in the database's own style ("Sem 1" or "1").
 */
export interface Paper { code: string; name: string; description?: string; paper?: string; tag?: string; group?: string; credits?: number; sessional?: boolean }
export interface Programme { program: string; level: string; years: number; dept: 'management' | 'computer'; semesters: { n: number; title: string; papers: Paper[] }[] }

// BBA: [name, description, paper subtitle, tag]; codes are BBA <semester>0<position>. Lab papers are sessional.
const BBA_RAW: [string, string, [string, string, string?, string?][]][] = [
  ['1', 'Foundations of management and economics', [
    ['Principles & Practices of Management', 'How management thinking evolved, and the core functions of planning, organising, staffing, directing and controlling.'],
    ['Micro-Economics', 'Demand and supply, consumer behaviour, production and costs, and pricing under different market structures.'],
    ['Macro-Economics', 'National income, consumption and investment, money and inflation, and the basics of fiscal and monetary policy.'],
    ['Information Technology in Management – 1', 'Computer fundamentals, networks and the internet, and hands-on work with word processing, spreadsheets and presentations.', 'Office / Productivity Suites'],
    ['Marketing Management – 1', 'Marketing concepts, the marketing mix, segmentation, product and pricing decisions, and the basics of selling.', 'Marketing & Sales'],
    ['Communicative English', 'Letters, memos and reports, grammar in use, and preparing a CV and getting ready for interviews and group discussions.'],
    ['Lab 104', 'Practical computer-lab sessions supporting the Information Technology in Management paper.', undefined, 'Lab'],
  ]],
  ['2', 'Accounting, behaviour and quantitative tools', [
    ['Business Organization & Environment', 'Forms of business organisation and the economic, political, legal, social and technological environment of Indian business.'],
    ['Financial Management – 1', 'Double-entry accounting, final accounts, ratio and cash-flow analysis, and an introduction to cost accounting and break-even analysis.', 'Financial Accounting'],
    ['Human Resource Management – 1', 'Personality, perception, motivation, group dynamics, leadership and conflict in the workplace.', 'Organizational Behavior'],
    ['Business Maths & Stats – 1', 'Equations, progressions, calculus and matrices applied to business and economic problems.', 'Mathematical Economics'],
    ['Information Technology in Management – 2', 'How information systems support managers: MIS, decision-support systems, databases and enterprise systems.', 'Management Information System'],
    ['Business English', 'Effective writing, business correspondence, reading comprehension and speaking skills such as presentations.'],
    ['Lab 204', 'Practical computer-lab sessions linked to the semester’s information technology paper.', undefined, 'Lab'],
  ]],
  ['3', 'Core functions: marketing, finance and people', [
    ['Marketing Management – 2', 'How consumers decide: motivation, perception, attitudes, culture and reference groups, and what this means for marketers.', 'Consumer Behavior'],
    ['Financial Management – 2', 'Investment, financing and dividend decisions: capital budgeting, cost of capital, leverage and working-capital management.', 'Managerial Accounting'],
    ['Human Resource Management – 2', 'Recruitment and selection, training, performance appraisal, compensation and employee relations.', 'Human Resource Management'],
    ['Business Maths & Stats – 2', 'Describing business data, correlation and regression, probability, forecasting and theoretical distributions.', 'Mathematical Statistics'],
    ['Corporate Communication', 'Media options, advertising, sales promotion, direct marketing, public relations and personal selling.'],
    ['Business Taxation', 'Income-tax basics, heads of income, computation of taxable income and an overview of indirect taxes.', undefined, 'Elective 1'],
    ['Psychology', 'Sensation, perception, learning, memory, motivation and emotion, and how they shape behaviour at work.', undefined, 'Elective 2'],
  ]],
  ['4', 'Strategy, operations and research', [
    ['Strategic Management', 'Vision and mission, analysing the environment, and building and executing competitive strategy.'],
    ['Production and Operations Management', 'Product design, facility location and layout, capacity and production planning, and quality control.'],
    ['Operations Research and Logistics', 'Linear programming, transportation and assignment models, queuing and PERT-CPM, plus distribution and inventory logistics.'],
    ['Project & Event Management', 'Identifying projects and appraising them on market, technical and financial grounds, including payback, NPV and IRR.'],
    ['Social & Marketing Research', 'Indian society and social issues, research design, data collection, questionnaires and basic data analysis.'],
    ['Entrepreneurship Development Programme', 'The entrepreneurial mindset, spotting and screening opportunities, business planning and support for small enterprises.', undefined, 'Elective 1'],
    ['Business Ethics, Corporate Governance & Social Work', 'Ethical decision-making, corporate governance codes, CSR and the role of social work in business.', undefined, 'Elective 2'],
  ]],
  ['5', 'Markets, money and digital business, plus industry training', [
    ['Retail Management', 'Retail formats and institutions, the retail customer, merchandise and assortment planning, and store management.'],
    ['Indian Financial System', 'Financial markets, institutions and instruments in India, and how they are regulated.'],
    ['Security Analysis & Portfolio Management', 'Risk and return, fundamental and technical analysis, and building and evaluating investment portfolios.'],
    ['E-Commerce', 'E-business models, online payments and security, supply chains on the internet and digital marketing basics.'],
    ['On-the-Job Training (OJT)', 'A four-week internship in an industry, giving first-hand experience of how a business works day to day.', undefined, 'Internship'],
  ]],
  ['6', 'Specialised management and the final thesis', [
    ['Services Marketing', 'Characteristics of services, service design and delivery, pricing and managing service quality.'],
    ['International Finance', 'The international monetary system, foreign exchange markets, currency risk and international project finance.'],
    ['Risk Management', 'Identifying and measuring market, credit and operational risk, including Value-at-Risk.'],
    ['Business Law and Industrial Relations', 'Contract, sale of goods and company law, and industrial relations, trade unions and labour legislation.'],
    ['Management Thesis', 'A thesis based on a two-week internship in the services industry, presented for evaluation.', undefined, 'Internship'],
  ]],
];

// BCA: [code, name, description, tag]. In Semester 1 the Lab papers are separate sessional papers;
// later "Lab" tags mark theory papers with a lab component.
const BCA_RAW: [string, string, [string, string, string, string?][]][] = [
  ['1', 'Programming, computer basics and communication', [
    ['BC101', 'Mathematics Foundations to Computer Science – I', 'Sets, logic, relations, functions and the discrete maths that programming and algorithms rely on.'],
    ['BC102', 'Problem Solving Techniques using C', 'Algorithms and flowcharts, then C: variables, control flow, functions, arrays, pointers and files.'],
    ['BC103', 'Digital Design and Computer Organization', 'Number systems, logic gates and circuits, and how a computer’s processor, memory and input/output fit together.'],
    ['BC104', 'Communicative English', 'Reading, writing, listening and speaking skills for academic and workplace communication.'],
    ['BC105', 'Indian Knowledge System', 'India’s traditions in mathematics, science, language and philosophy, and their link to modern knowledge.'],
    ['BC106', 'Environmental Science and Sustainability', 'Ecosystems, pollution, climate and sustainable development, including the footprint of technology.'],
    ['BC107', 'Problem Solving Techniques using C Lab', 'Writing, compiling and debugging C programs for the problems covered in BC102.', 'Lab'],
    ['BC108', 'Digital Design and Computer Organization Lab', 'Building and testing logic circuits to see the BC103 concepts in hardware.', 'Lab'],
    ['BC109', 'Communicative English Lab', 'Practice sessions for speaking, listening, group discussion and presentation skills.', 'Lab'],
  ]],
  ['2', 'Data structures, Java and the web', [
    ['BCA 2.1', 'Mathematics Foundations to Computer Science – II', 'Linear algebra, graph theory, combinatorics and recurrence relations for computing.'],
    ['BCA 2.2', 'Data Structures', 'Arrays, stacks, queues, linked lists, trees, graphs, searching and sorting.', 'Lab'],
    ['BCA 2.3', 'Operating Systems', 'Processes, scheduling, memory management, file systems and Linux basics.', 'Lab'],
    ['BCA 2.4', 'Object Oriented Programming using Java', 'Classes, objects, inheritance, interfaces, exceptions and collections in Java.', 'Lab'],
    ['BCA 2.5', 'Web Technologies', 'HTML, CSS and JavaScript for building and styling responsive web pages.', 'Lab'],
    ['BCA 2.6', 'Indian Constitution', 'The Constitution, fundamental rights and duties, and how government works.'],
  ]],
  ['3', 'Databases, Python and software engineering', [
    ['BCA 3.1', 'Probability and Statistics', 'Descriptive statistics, probability, distributions and hypothesis testing for data work.'],
    ['BCA 3.2', 'Database Management System', 'Relational design, normalisation and SQL queries on real databases.', 'Lab'],
    ['BCA 3.3', 'Python Programming', 'Python syntax, functions, files and libraries, with small data and automation projects.', 'Lab'],
    ['BCA 3.4', 'Software Engineering', 'Requirements, design, testing and project management across the software life cycle.'],
    ['BCA 3.5', 'Professional Elective I', 'A first specialisation paper, such as web programming or data science foundations.', 'Elective'],
    ['BCA 3.6', 'Yoga / Sports / NCC / NSS', 'A value-added course for fitness, discipline and community service.'],
  ]],
  ['4', 'Networks, algorithms and artificial intelligence', [
    ['BCA 4.1', 'Computer Networks', 'Network models, TCP/IP, routing, addressing and network security basics.', 'Lab'],
    ['BCA 4.2', 'Design and Analysis of Algorithms', 'Efficiency, divide and conquer, greedy methods and dynamic programming.'],
    ['BCA 4.3', 'Artificial Intelligence', 'Search, knowledge representation and an introduction to machine learning.', 'Lab'],
    ['BCA 4.4', 'Entrepreneurship and Startup Ecosystem', 'Turning an idea into a venture: validation, business models and start-up support.'],
    ['BCA 4.5', 'Design Thinking and Innovation', 'Understanding users, prototyping and testing ideas quickly.'],
    ['BCA 4.6', 'Professional Elective II', 'The second paper in your chosen specialisation stream.', 'Elective'],
  ]],
  ['5', 'Specialisation and industry internship', [
    ['BCA 5.1', 'Professional Electives III, IV and V', 'Three papers in a stream such as Data Science (e.g. machine learning) or AI & ML (e.g. NLP).', 'Elective'],
    ['BCA 5.2', 'Quantitative Techniques', 'Aptitude and quantitative reasoning used in placement and competitive tests.'],
    ['BCA 5.3', 'Internship / Capstone Project', 'An eight-week summer internship or capstone after Semester 4, evaluated in Semester 5.', 'Internship'],
  ]],
  ['6', 'Generative AI and the major project', [
    ['BCA 6.1', 'Generative AI', 'How large language models and generative tools work, and how to use them responsibly in software.', 'Lab'],
    ['BCA 6.2', 'Professional Electives VI and VII', 'Advanced papers, for example big data analytics or deep learning.', 'Elective'],
    ['BCA 6.3', 'Soft Skills', 'Teamwork, workplace communication and interview readiness.'],
    ['BCA 6.4', 'Major Project', 'A full software project, started in Semester 5, built, documented and presented for evaluation.', 'Internship'],
  ]],
];

// MCA: [code, name, description, tag, credits]. MC105, MC106 and MC208 were not visible in the source and are left out.
const MCA_RAW: [string, string, [string, string, string, string?, number?][]][] = [
  ['1', 'Programming, data and the web · 24 credits', [
    ['MC101', 'Problem Solving & OOPs with Java', 'Breaking a problem into steps, then solving it in Java with classes, objects, inheritance, interfaces and exception handling.'],
    ['MC102', 'Advanced Database Management System', 'Relational design, normalisation, complex SQL, transactions and how real databases stay fast and consistent.'],
    ['MC103', 'Full Stack Development using MERN', 'MongoDB, Express, React and Node.js: building a complete web application from database to browser.'],
    ['MC104', 'Design & Analysis of Algorithm', 'Sorting, searching, greedy methods, dynamic programming and graphs, and judging how fast a solution really is. This is the paper coding interviews are built around.'],
    ['MC107', 'Problem Solving & OOPs with Java Lab', 'Weekly programming exercises in Java, building up from small programs to complete object-oriented applications.', 'Lab'],
    ['MC108', 'Advanced Database System Lab', 'Writing queries, procedures and triggers on a working database.', 'Lab'],
    ['MC109', 'Full Stack Development using MERN Lab', 'Building and deploying a working MERN application, step by step.', 'Lab'],
  ]],
  ['2', 'Systems, Python and connected devices · 24 credits', [
    ['MC201', 'Modern Operating System', 'Processes, threads, scheduling, memory management, file systems, and what Linux is doing under the hood.'],
    ['MC202', 'Python Programming', 'Python from the basics to libraries, file handling and object-oriented code. You will use it for data, automation and AI work.'],
    ['MC203', 'Internet of Things', 'Sensors, microcontrollers, communication protocols and how connected devices send data to the cloud.'],
    ['MC204', 'Professional Elective – II', 'Cloud Computing Management and Security, Web Technology using ReactJS, Machine Learning, or Essentials of Cyber Security. Comes with a matching lab (MC209).', 'Choose one'],
    ['MC205', 'Professional Elective – III', 'Essentials of Cloud Computing and Security, Advance Web Development, Data Analytics using Power BI, or Essentials of Information Security.', 'Choose one'],
    ['MC206', 'Soft Skill and Interpersonal Communication', 'Speaking, writing, presenting and handling interviews and group discussions.'],
    ['MC207', 'Python Programming Lab', 'Hands-on Python, from scripts to small data and automation projects.', 'Lab'],
    ['MC209', 'Professional Elective – II Lab', 'Practical work for the elective chosen in MC204.', 'Lab'],
  ]],
  ['3', 'Engineering software and going deeper · 24 credits', [
    ['MC301', 'Organizational Behavior', 'How people and teams work inside a company, useful the day you join a project team or start leading one.'],
    ['MC302', 'Software Engineering', 'Requirements, design, testing, Agile methods and project management: how software gets built by teams, not individuals.'],
    ['MC303', 'Professional Elective – IV', 'Cloud APIs and Services, Mobile Application Development, Deep Learning, or End-Point Security.', 'Choose one'],
    ['MC304', 'Professional Elective – V', 'Cloud Migration and Management, MERN Stack Development, Cloud Computing & DevOps Foundation, or Ethical Hacking.', 'Choose one'],
    ['MC305', 'Professional Elective – VI', 'Enterprise Resource Planning (ERP), Ethical Hacking, Vulnerability Assessment & Penetration Testing, or Innovation and Entrepreneurship Development.', 'Choose one'],
    ['MC306', 'Ethics in Business Profession', 'Data privacy, intellectual property and the ethical choices software professionals face.'],
    ['MC307', 'Software Engineering Lab', 'Taking a project through requirements, design, code and testing with standard tools.', 'Lab'],
    ['MC308', 'Training / Internship', 'Evaluation of the four-week summer training done after Semester 2. 2 credits, 100 marks.', 'Internship', 2],
  ]],
  ['4', 'Your dissertation semester · 20 credits', [
    ['MC401', 'Research and Publication Ethics, or a relevant MOOC on SWAYAM', 'Either a paper on research ethics and publishing, or an approved online course from the government’s SWAYAM platform. 3 credits.', undefined, 3],
    ['MC402', 'Dissertation', 'A full-semester project or research work carrying 500 marks. Most students build a real application or system in their elective area and defend it before examiners. It becomes the centrepiece of your CV.', '17 credits', 17],
  ]],
];

// MBA: [code, name, description, tag, credits, group]. MB 101 and the Semester 3 finance electives were not visible in the source.
const ELECT3 = 'Electives: start your specialisation';
const ELECT4 = 'Electives: continue in your specialisation';
const MBA_RAW: [string, string, [string, string, string, string?, number?, string?][]][] = [
  ['1', '', [
    ['MB 102', 'Managerial Economics', 'Demand analysis and forecasting, elasticity, cost and output, and theories of profit, used to explain decisions a firm actually faces.'],
    ['MB 103', 'Statistical Methods for Decision-Making', 'Probability, random variables, binomial and Poisson distributions, sampling and the basic statistics managers rely on.'],
    ['MB 104', 'Accounting and Financial Analysis', 'How financial statements are prepared, and how to read them with ratios and cash-flow analysis to judge a company’s health.'],
    ['MB 105', 'Marketing Management', 'The marketing environment, buyer behaviour, segmentation, targeting and positioning, and decisions on product, price, place and promotion.'],
    ['MB 106', 'Human Resource Management', 'Workforce planning, recruitment and selection, training, performance appraisal and pay.'],
  ]],
  ['2', 'People, research and money · 24 credits', [
    ['MB 201', 'Organisational Behaviour', 'Personality, perception, motivation, teams, leadership and the culture of an organisation.'],
    ['MB 202', 'Business Research Methods', 'Research design, sampling, measurement and scaling, data collection and writing up findings. You will use this in your project study.'],
    ['MB 203', 'Operations Research', 'Linear programming, transportation and assignment models, and other tools for using limited resources well.'],
    ['MB 204', 'Management Accounting and Control', 'Costing, budgets, variance analysis and using accounting numbers for decisions inside the firm.'],
    ['MB 205', 'Financial Management', 'Capital budgeting, cost of capital, capital structure, dividend policy and working capital.'],
    ['MB 206', 'Project Management', 'Finding and screening project ideas, feasibility and appraisal, then scheduling and tracking a project to completion.'],
  ]],
  ['3', 'Strategy, fieldwork and your first electives · 32 credits', [
    ['MB 301', 'Strategic Management', 'Reading the industry and competition, and setting the long-term direction of the whole enterprise.'],
    ['MB 302', 'Legal Aspects of Business', 'Contract law, negotiable instruments, and laws such as the Consumer Protection Act that every manager runs into.'],
    ['MB 303', 'Project Study', 'A supervised research project in finance, marketing, HR or general management, from synopsis to final report.', '8 credits', 8],
    ['MB 304', 'Summer Internship', 'At least four weeks with an industrial, business or service organisation, followed by an internship report submitted within a month.', 'Internship'],
    ['MB HC 01', 'Labour and Employment Laws in India', 'Key Indian labour legislation, including the Employees’ Provident Fund Act, and what it means for employers.', 'HR', undefined, ELECT3],
    ['MB HC 02', 'Industrial Relations', 'Trade unions, collective bargaining, industrial disputes and the ways organisations keep industrial peace.', 'HR', undefined, ELECT3],
    ['MB MC 01', 'Consumer Behaviour', 'Why people buy what they buy, with examples from Indian markets.', 'Marketing', undefined, ELECT3],
    ['MB MC 02', 'Services Marketing', 'Marketing things you cannot touch: banking, healthcare, education, hospitality and telecom.', 'Marketing', undefined, ELECT3],
  ]],
  ['4', 'Ethics, systems and the final viva · 20 credits', [
    ['MB 401', 'Corporate Governance and Business Ethics', 'Boards, shareholders, disclosure and the ethical choices managers make under pressure.'],
    ['MB 402', 'Computer Application and Management Information System', 'How information systems support decisions, and hands-on use of business software.'],
    ['MB 403', 'Comprehensive Viva-Voce', 'An oral examination covering the whole two-year programme.'],
    ['MB 404', 'Business Communication', 'Writing, presenting, meetings and interviews: the communication a manager does every day.'],
    ['MB FC 41', 'Banking and Financial Services', 'The Reserve Bank of India, commercial banking, and financial services such as leasing, mutual funds and insurance.', 'Finance', undefined, ELECT4],
    ['MB FC 44', 'Financial Derivatives', 'Forwards, futures and options, option pricing including Black–Scholes, and market risk management.', 'Finance', undefined, ELECT4],
    ['MB HC 41', 'Management of Change', 'Why organisations change, why people resist it, and how to lead a change programme.', 'HR', undefined, ELECT4],
    ['MB HC 44', 'Group Dynamics', 'How groups form, make decisions, handle conflict and become effective teams.', 'HR', undefined, ELECT4],
    ['MB MC 41', 'Sales and Distribution Management', 'Managing a sales force, territories and targets, and the channels that take a product to the customer.', 'Marketing', undefined, ELECT4],
    ['MB MC 45', 'Strategic Marketing', 'Competitive positioning, growth strategies and long-term marketing planning.', 'Marketing', undefined, ELECT4],
  ]],
];

const sems = <T,>(raw: [string, string, T[]][], map: (p: T, i: number, n: number) => Paper) =>
  raw.map(([n, title, papers]) => ({ n: Number(n), title, papers: papers.map((p, i) => map(p, i, Number(n))) }));

export const CURRICULUM: Programme[] = [
  { program: 'BBA', level: 'UG', years: 3, dept: 'management',
    semesters: sems(BBA_RAW, ([name, description, paper, tag], i, n) => ({ code: `BBA ${n}0${i + 1}`, name, description, paper, tag, sessional: tag === 'Lab' })) },
  { program: 'BCA', level: 'UG', years: 3, dept: 'computer',
    semesters: sems(BCA_RAW, ([code, name, description, tag], _i, n) => ({ code, name, description, tag, sessional: tag === 'Lab' && n === 1 })) },
  { program: 'MCA', level: 'PG', years: 2, dept: 'computer',
    semesters: sems(MCA_RAW, ([code, name, description, tag, credits]) => ({ code, name, description, tag, credits, sessional: tag === 'Lab' })) },
  { program: 'MBA', level: 'PG', years: 2, dept: 'management',
    semesters: sems(MBA_RAW, ([code, name, description, tag, credits, group]) => ({ code, name, description, tag, credits, group })) },
];

/** Fee structure per programme: registration (one-time), tuition and examination each year, hostel optional. */
export const FEES = { session: '2026-27', registration: 20000, hostel: 60000,
  byProgram: { MBA: { tuition: 125900, exam: 12400 }, MCA: { tuition: 70000, exam: 12400 }, BBA: { tuition: 90000, exam: 7400 }, BCA: { tuition: 90000, exam: 7400 } } as Record<string, { tuition: number; exam: number }> };
