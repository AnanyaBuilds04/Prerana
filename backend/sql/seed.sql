-- PRERANA Seed SQL generated from frontend/src/data/studentProfiles.json and frontend/src/data/opportunities.json
-- Note: ml model/opportunities.csv is intentionally kept separate.

-- Seed Students
INSERT INTO public.students (
    id, name, email, branch, degree, year, cgpa, cgpa_scale, location,
    open_to_remote, skills, interests, career_goal, preferred_types,
    experience_level, is_current, is_demo
) VALUES (
    'demo-ananya', 'Ananya Rao', 'ananya.rao@example.edu', 'AI & Data Science',
    'B.Tech', 2, 7.6, '10',
    'Bengaluru, India', TRUE, '["Python", "Machine Learning", "SQL", "React"]'::jsonb,
    '["AI", "Data Science", "Open Source"]'::jsonb, 'ML Engineer',
    '["Internship", "Hackathon", "Research", "Scholarship"]'::jsonb, 'Beginner',
    TRUE, TRUE
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(public.students.email, EXCLUDED.email),
    branch = EXCLUDED.branch,
    degree = EXCLUDED.degree,
    year = EXCLUDED.year,
    cgpa = EXCLUDED.cgpa,
    cgpa_scale = EXCLUDED.cgpa_scale,
    location = EXCLUDED.location,
    open_to_remote = EXCLUDED.open_to_remote,
    skills = EXCLUDED.skills,
    interests = EXCLUDED.interests,
    career_goal = EXCLUDED.career_goal,
    preferred_types = EXCLUDED.preferred_types,
    experience_level = EXCLUDED.experience_level;

INSERT INTO public.students (
    id, name, email, branch, degree, year, cgpa, cgpa_scale, location,
    open_to_remote, skills, interests, career_goal, preferred_types,
    experience_level, is_current, is_demo
) VALUES (
    'alternate-rohan', 'Rohan Sharma', 'rohan.sharma@example.edu', 'Mechanical Engineering',
    'B.Tech', 3, 8.7, '10',
    'Pune, India', FALSE, '["CAD", "MATLAB", "Python", "Robotics", "Finite Element Analysis"]'::jsonb,
    '["Robotics", "Automotive", "Clean Energy"]'::jsonb, 'Robotics Systems Designer',
    '["Internship", "Research", "Competition"]'::jsonb, 'Intermediate',
    FALSE, TRUE
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(public.students.email, EXCLUDED.email),
    branch = EXCLUDED.branch,
    degree = EXCLUDED.degree,
    year = EXCLUDED.year,
    cgpa = EXCLUDED.cgpa,
    cgpa_scale = EXCLUDED.cgpa_scale,
    location = EXCLUDED.location,
    open_to_remote = EXCLUDED.open_to_remote,
    skills = EXCLUDED.skills,
    interests = EXCLUDED.interests,
    career_goal = EXCLUDED.career_goal,
    preferred_types = EXCLUDED.preferred_types,
    experience_level = EXCLUDED.experience_level;

INSERT INTO public.students (
    id, name, email, branch, degree, year, cgpa, cgpa_scale, location,
    open_to_remote, skills, interests, career_goal, preferred_types,
    experience_level, is_current, is_demo
) VALUES (
    'alternate-priya', 'Priya Sundaram', 'priya.sundaram@example.edu', 'Finance & Analytics',
    'B.Com Honours', 4, 8.2, '10',
    'Mumbai, India', TRUE, '["Financial Modeling", "SQL", "Excel", "Python", "Tableau"]'::jsonb,
    '["Fintech", "Quantitative Research", "Venture Capital"]'::jsonb, 'Financial Analyst',
    '["Internship", "Fellowship", "Scholarship"]'::jsonb, 'Intermediate',
    FALSE, TRUE
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = COALESCE(public.students.email, EXCLUDED.email),
    branch = EXCLUDED.branch,
    degree = EXCLUDED.degree,
    year = EXCLUDED.year,
    cgpa = EXCLUDED.cgpa,
    cgpa_scale = EXCLUDED.cgpa_scale,
    location = EXCLUDED.location,
    open_to_remote = EXCLUDED.open_to_remote,
    skills = EXCLUDED.skills,
    interests = EXCLUDED.interests,
    career_goal = EXCLUDED.career_goal,
    preferred_types = EXCLUDED.preferred_types,
    experience_level = EXCLUDED.experience_level;

-- Seed Opportunities
INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-flagship-aiml', 'AI/ML Summer Internship', 'Nexus Intelligence Labs',
    'Internship', 'Remote', 'Bengaluru / Remote',
    2, '2026-12-28'::date,
    -12, '2026-12-14'::date,
    'Collaborate with senior researchers on multimodal vision-language architectures. Build high-throughput data curation pipelines and evaluate fine-tuned lightweight models for real-time edge deployment.', '["₹45,000 / month stipend", "1-on-1 mentorship from principal AI scientists", "Pre-placement interview offer for top 10%"]'::jsonb,
    '#apply-flagship', '["Python", "Machine Learning"]'::jsonb,
    '["AI", "Data Science", "Computer Vision"]'::jsonb, '{"years": [2, 3], "branches": ["AI & Data Science", "Computer Science", "Information Technology"], "minCgpa": 8.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹45,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-hack-buildai', 'BuildAI National Hackathon 2026', 'Open Innovation Consortium',
    'Hackathon', 'Remote', 'Virtual / Pan-India',
    1, '2026-12-27'::date,
    -18, '2026-12-08'::date,
    'A 48-hour virtual sprint designing generative AI and intelligent agent tools for public service and digital public infrastructure. Win seed grants and cloud credits.', '["₹5,00,000 prize pool", "$2,000 cloud infrastructure credits per finalist team", "Direct VC demo day invites"]'::jsonb,
    '#apply-hack', '["Python", "React", "Machine Learning"]'::jsonb,
    '["AI", "Open Source", "Product Engineering"]'::jsonb, '{"years": [1, 2, 3, 4], "branches": ["AI & Data Science", "Computer Science"], "minCgpa": 7.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹5,00,000 prize pool', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-fellowship-openml', 'Open ML Student Fellowship', 'Frontier AI Foundation',
    'Fellowship', 'Remote', 'Remote (Global)',
    2, '2026-12-28'::date,
    -20, '2026-12-06'::date,
    'A 6-month stipend-backed fellowship dedicated to open-source model optimization, synthetic dataset curation, and reproducible benchmark evaluations.', '["$1,500 monthly research stipend", "Direct commit access to high-impact open source repositories", "Conference travel sponsorship"]'::jsonb,
    '#apply-fellowship', '["Python", "SQL", "Machine Learning"]'::jsonb,
    '["Open Source", "AI", "Data Science"]'::jsonb, '{"years": [2, 3, 4], "branches": ["Computer Science", "AI & Data Science"], "minCgpa": 7.5, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India", "Global"], "experience": "Beginner"}'::jsonb,
    '$1,500 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-research-neuromorphic', 'Undergraduate Research Fellowship in Cognitive Systems', 'Center for Advanced Computing Science',
    'Research', 'Hybrid', 'Bengaluru, India',
    5, '2026-12-31'::date,
    -14, '2026-12-12'::date,
    'Work under professor guidance exploring attention mechanisms in sparse neural architectures. Co-author research submissions to leading computational workshops.', '["₹28,000 / month research fellowship", "Full paper publication sponsorship", "Recommendation letters for global graduate schools"]'::jsonb,
    '#apply-research-cacs', '["Python", "Machine Learning"]'::jsonb,
    '["AI", "Research", "Data Science"]'::jsonb, '{"years": [2, 3], "branches": ["AI & Data Science", "Computer Science"], "minCgpa": 7.5, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹28,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-scholarship-women-tech', 'Ada Lovelace STEM Leadership Scholarship', 'Future of Computing Trust',
    'Scholarship', 'Remote', 'India',
    4, '2026-12-30'::date,
    -25, '2026-12-01'::date,
    'Merit and potential scholarship supporting women pursuing undergraduate degrees in Artificial Intelligence, Computer Science, and Data Engineering.', '["₹1,50,000 tuition grant", "Dedicated executive woman leader mentorship for 1 year", "Fast-track internship interviews"]'::jsonb,
    '#apply-scholarship-ada', '["Python", "Machine Learning", "Research Writing"]'::jsonb,
    '["AI", "Data Science"]'::jsonb, '{"years": [1, 2, 3], "branches": ["AI & Data Science", "Computer Science"], "minCgpa": 7.8, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹1,50,000 grant', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-data-analyst', 'Junior Data Science & Analytics Intern', 'KiteWave Systems',
    'Internship', 'Hybrid', 'Bengaluru, India',
    5, '2026-12-31'::date,
    -7, '2026-12-19'::date,
    'Transform messy streaming event streams into actionable customer engagement metrics. Build automated ETL pipelines, design SQL analytical queries, and build interactive dashboards.', '["₹35,000 / month stipend", "Hybrid working flexibility (2 days office)", "Subsidized meals and tech allowance"]'::jsonb,
    '#apply-kitewave', '["Python", "SQL", "Tableau"]'::jsonb,
    '["Data Science", "Analytics"]'::jsonb, '{"years": [2, 3, 4], "branches": ["AI & Data Science", "Computer Science"], "minCgpa": 7.5, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹35,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-frontend-react', 'Product Engineer Intern (React & Data Viz)', 'PulseMetric Labs',
    'Internship', 'Remote', 'Bengaluru / Remote',
    12, '2027-01-07'::date,
    -3, '2026-12-23'::date,
    'Design sleek, dynamic web dashboards that render complex time-series AI model benchmarks. Collaborate closely with designers and ML engineers.', '["₹40,000 / month stipend", "Modern Apple M-series developer setup provided", "Flexible asynchronous hours"]'::jsonb,
    '#apply-pulsemetric', '["React", "Python", "TypeScript"]'::jsonb,
    '["Open Source", "Product Engineering"]'::jsonb, '{"years": [2, 3, 4], "branches": ["Computer Science", "AI & Data Science"], "minCgpa": 7.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹40,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-competition-kaggle-track', 'Algorithmic Precision Challenge', 'DataScale Initiative',
    'Competition', 'Remote', 'Virtual',
    14, '2027-01-09'::date,
    -4, '2026-12-22'::date,
    'Tackle challenging tabular and multimodal datasets with severe class imbalances. Build robust ensembling methods and defend your model against unseen test splits.', '["₹3,50,000 cash prize", "Direct interview rounds with quantitative trading funds", "Special badge recognition on national portfolio"]'::jsonb,
    '#apply-datascale', '["Python", "Machine Learning", "PyTorch"]'::jsonb,
    '["Data Science", "AI"]'::jsonb, '{"years": [2, 3, 4], "branches": ["AI & Data Science", "Computer Science"], "minCgpa": 7.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India", "Global"], "experience": "Beginner"}'::jsonb,
    '₹3,50,000 prizes', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-scholarship-national-merit', 'National Tech Merit Fellowship', 'Ministry of Electronics & IT Partner Consortium',
    'Scholarship', 'Remote', 'India',
    15, '2027-01-10'::date,
    -8, '2026-12-18'::date,
    'Prestigious government-industry scholarship for high-performing engineering students working on sovereign AI solutions and critical digital infrastructure.', '["₹1,20,000 one-time financial aid", "Access to national supercomputing cluster compute allocations", "Annual summit pass"]'::jsonb,
    '#apply-tech-merit', '["Python", "C++", "Parallel Computing"]'::jsonb,
    '["Systems", "AI"]'::jsonb, '{"years": [3, 4], "branches": ["Computer Science", "Electronics & Communication"], "minCgpa": 8.5, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹1,20,000 grant', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-mlops-engineer', 'MLOps & Cloud Pipeline Intern', 'HyperGraph AI',
    'Internship', 'On-site', 'Bengaluru, India',
    18, '2027-01-13'::date,
    -6, '2026-12-20'::date,
    'Build automated continuous retraining workflows, model registry integrations, and monitor latency regressions in distributed inference clusters.', '["₹50,000 / month stipend", "Full health insurance cover during internship", "High-growth equity grant options for PPO"]'::jsonb,
    '#apply-hypergraph', '["Python", "Docker", "Kubernetes"]'::jsonb,
    '["DevOps", "AI"]'::jsonb, '{"years": [3, 4], "branches": ["Computer Science", "Information Technology"], "minCgpa": 8.0, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": true, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹50,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-hack-sustainable-city', 'Smart Cities & Green Grid Hackathon', 'CleanTech Urban Guild',
    'Hackathon', 'Hybrid', 'Bengaluru, India',
    20, '2027-01-15'::date,
    -10, '2026-12-16'::date,
    'Design IoT-enabled energy optimization models and intelligent routing systems that minimize urban carbon footprints.', '["₹4,00,000 in prototyping grants", "Incubation support at premier urban research park", "Corporate pilot project opportunity"]'::jsonb,
    '#apply-cleantech', '["IoT Protocols", "C++", "Power Electronics"]'::jsonb,
    '["Clean Energy", "Electrical"]'::jsonb, '{"years": [2, 3, 4], "branches": ["Electrical Engineering", "Energy Engineering"], "minCgpa": 6.8, "mandatoryFlags": {"years": false, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹4,00,000 prizes', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-research-nlp-indic', 'Indic NLP & Multilingual AI Research Grant', 'Linguistic Intelligence Institute',
    'Research', 'Remote', 'Hyderabad / Remote',
    22, '2027-01-17'::date,
    -11, '2026-12-15'::date,
    'Participate in tokenization and low-resource language corpus building for 22 scheduled Indian languages using open source transformers.', '["₹30,000 / month stipend", "Co-authorship on benchmark dataset papers", "Hugging Face compute sponsorship"]'::jsonb,
    '#apply-indicnlp', '["Natural Language Processing", "Linguistics", "PyTorch"]'::jsonb,
    '["Linguistics", "Research"]'::jsonb, '{"years": [3, 4], "branches": ["Computational Linguistics", "Computer Science"], "minCgpa": 7.8, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹30,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-fellowship-fintech-foundry', 'NextGen Fintech Engineering Fellowship', 'Equitas Venture Studio',
    'Fellowship', 'Hybrid', 'Mumbai, India',
    25, '2027-01-20'::date,
    -15, '2026-12-11'::date,
    'Intensive program combining financial protocol engineering, ledger security, and quantitative risk score pipelines.', '["₹60,000 / month stipend", "Direct exposure to fintech founders and venture partners", "Option for seed pre-commitment"]'::jsonb,
    '#apply-fintech', '["Financial Modeling", "Solidity", "Rust"]'::jsonb,
    '["Fintech", "Venture Capital"]'::jsonb, '{"years": [4, 5], "branches": ["Finance & Analytics", "Economics"], "minCgpa": 8.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": false, "location": false, "experience": true}, "countries": ["India"], "experience": "Advanced"}'::jsonb,
    '₹60,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-robotics-kinematics', 'Robotics Control & Simulation Intern', 'AeroMotion Dynamics',
    'Internship', 'On-site', 'Pune, India',
    27, '2027-01-22'::date,
    -5, '2026-12-21'::date,
    'Develop kinematic trajectories and inverse dynamics simulations in Gazebo/ROS for autonomous ground rovers.', '["₹38,000 / month stipend", "Hands-on hardware lab testbed access", "Relocation assistance to Pune"]'::jsonb,
    '#apply-aeromotion', '["CAD", "MATLAB", "Robotics", "ROS"]'::jsonb,
    '["Robotics", "Automotive"]'::jsonb, '{"years": [3, 4], "branches": ["Mechanical Engineering", "Mechatronics"], "minCgpa": 8.0, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": true, "location": true, "experience": true}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹38,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-competition-formula-cad', 'National Formula Student Chassis Design Challenge', 'Automotive Engineers Council',
    'Competition', 'Remote', 'Chennai / Virtual',
    28, '2027-01-23'::date,
    -9, '2026-12-17'::date,
    'Design an ultralight tubular space-frame chassis optimizing torsional rigidity and crashworthiness under SAE regulations.', '["₹2,50,000 championship purse", "Free CAD/FEA enterprise licenses", "Industry jury evaluation from top OEM leaders"]'::jsonb,
    '#apply-sae', '["CAD", "Finite Element Analysis", "Ansys"]'::jsonb,
    '["Automotive", "Mechanical"]'::jsonb, '{"years": [2, 3, 4], "branches": ["Mechanical Engineering", "Automobile Engineering"], "minCgpa": 7.0, "mandatoryFlags": {"years": false, "branches": true, "minCgpa": false, "skills": true, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹2,50,000 prizes', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-quant-analyst', 'Quantitative Trading Research Intern', 'Vanguard Alpha Capital',
    'Internship', 'Hybrid', 'Mumbai, India',
    30, '2027-01-25'::date,
    -16, '2026-12-10'::date,
    'Formulate statistical arbitrage strategies, backtest factor models across high-frequency tick records, and analyze execution slippage.', '["₹90,000 / month stipend", "Performance bonus potential", "Executive dining and luxury corporate housing"]'::jsonb,
    '#apply-vanguard', '["Stochastic Calculus", "Financial Modeling", "C++"]'::jsonb,
    '["Quantitative Research", "Fintech"]'::jsonb, '{"years": [3, 4, 5], "branches": ["Finance & Analytics", "Mathematics", "Economics"], "minCgpa": 8.5, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": true, "location": false, "experience": true}, "countries": ["India"], "experience": "Advanced"}'::jsonb,
    '₹90,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-fellowship-eth-zurich', 'ETH Robotics Summer Research Exchange', 'ETH Zurich & Partner Labs',
    'Fellowship', 'On-site', 'Zurich, Switzerland',
    32, '2027-01-27'::date,
    -22, '2026-12-04'::date,
    'Spend 10 weeks in Zurich contributing to cutting-edge quadrotor control algorithms and biological locomotion systems.', '["CHF 4,000 comprehensive stipend", "Full international roundtrip flights", "Dormitory housing provided"]'::jsonb,
    '#apply-eth', '["MATLAB", "Robotics", "ROS 2"]'::jsonb,
    '["Robotics", "Research"]'::jsonb, '{"years": [3, 4], "branches": ["Mechanical Engineering", "Mechatronics"], "minCgpa": 8.5, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": true, "location": true, "experience": true}, "countries": ["Global"], "experience": "Advanced"}'::jsonb,
    'CHF 4,000 stipend', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-scholarship-merit-stem', 'Tata Trust Excellence in Engineering Grant', 'Tata Trust Education Initiative',
    'Scholarship', 'Remote', 'India',
    35, '2027-01-30'::date,
    -28, '2026-11-28'::date,
    'Recognizing meritorious engineering undergraduates showing academic rigor and dedication to solving societal grand challenges.', '["₹2,00,000 financial support", "Scholars annual symposium networking", "Leadership development workshops"]'::jsonb,
    '#apply-tata', '["Social Innovation", "Impact Analysis"]'::jsonb,
    '["Clean Energy", "Rural Tech"]'::jsonb, '{"years": [3, 4], "branches": ["Civil Engineering", "Environmental Engineering"], "minCgpa": 8.8, "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹2,00,000 grant', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-backend-go', 'High-Throughput Backend Intern (Go/Distributed)', 'StreamMesh Cloud',
    'Internship', 'Remote', 'Hyderabad / Remote',
    16, '2027-01-11'::date,
    -2, '2026-12-24'::date,
    'Design ultra-low latency gRPC microservices and Kafka partition consumers serving 100k requests/second.', '["₹42,000 / month stipend", "Comprehensive work-from-home setup reimbursement", "Mentorship from senior platform architects"]'::jsonb,
    '#apply-streammesh', '["Go", "Distributed Systems", "Kafka"]'::jsonb,
    '["Backend", "Cloud"]'::jsonb, '{"years": [3, 4], "branches": ["Computer Science", "Information Technology"], "minCgpa": 7.5, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": true, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹42,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-hack-singapore-fintech', 'Global Fintech Innovation Sprint', 'Singapore Monetary Authority Network',
    'Hackathon', 'Hybrid', 'Singapore / Virtual',
    40, '2027-02-04'::date,
    -19, '2026-12-07'::date,
    'International sprint building decentralized cross-border payment settlements and verifiable credential passports.', '["$30,000 total prize pool", "Singapore trip for top 3 teams", "Regulatory sandbox pilot test"]'::jsonb,
    '#apply-sg-fintech', '["Solidity", "Rust", "Zero Knowledge Proofs"]'::jsonb,
    '["Fintech", "Cryptocurrency"]'::jsonb, '{"years": [3, 4, 5], "branches": ["Finance & Analytics", "Economics"], "minCgpa": 7.5, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": true, "location": false, "experience": false}, "countries": ["Global"], "experience": "Intermediate"}'::jsonb,
    '$30,000 prizes', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-research-cyber-resilience', 'Trustworthy Systems & Zero-Day Defense Fellowship', 'National Cyber Defense Lab',
    'Research', 'On-site', 'Delhi NCR, India',
    42, '2027-02-06'::date,
    -13, '2026-12-13'::date,
    'Perform binary fuzzing, kernel sandboxing, and investigate memory safety vulnerabilities in critical infrastructure.', '["₹35,000 / month research honorarium", "Security clearance certification pathway", "Dedicated high-performance cluster access"]'::jsonb,
    '#apply-cyberlab', '["C++", "Linux Kernel", "Reverse Engineering"]'::jsonb,
    '["Cybersecurity", "Systems"]'::jsonb, '{"years": [3, 4], "branches": ["Information Technology", "Computer Science"], "minCgpa": 8.0, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": true, "skills": true, "location": true, "experience": true}, "countries": ["India"], "experience": "Advanced"}'::jsonb,
    '₹35,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-competition-smart-mobility', 'Urban Transit Optimization Hack Sprint', 'Metro Transit Authority',
    'Competition', 'Remote', 'Bengaluru / Virtual',
    45, '2027-02-09'::date,
    -17, '2026-12-09'::date,
    'Optimize multi-modal bus and metro scheduling based on 10 million simulated commuter transit smartcard taps.', '["₹2,00,000 prize grant", "Implementation trial in Bengaluru commuter operations", "Public recognition certificate"]'::jsonb,
    '#apply-transit', '["Operations Research", "Simulations", "GIS"]'::jsonb,
    '["Transportation", "Civil"]'::jsonb, '{"years": [3, 4], "branches": ["Civil Engineering", "Urban Planning"], "minCgpa": 7.0, "mandatoryFlags": {"years": false, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹2,00,000 prizes', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-scholarship-first-gen', 'Pioneers First-Generation Engineering Award', 'Asha Educational Trust',
    'Scholarship', 'Remote', 'India',
    50, '2027-02-14'::date,
    -30, '2026-11-26'::date,
    'Financial scholarship and lifelong mentor network for students who are the first in their immediate family to attend university.', '["₹80,000 annual fee reimbursement", "Laptop grant for recipient", "English communication & confidence coaching"]'::jsonb,
    '#apply-pioneers', '["Community Engagement"]'::jsonb,
    '["Education", "Social Work"]'::jsonb, '{"years": [1, 2], "branches": ["Humanities", "Social Sciences"], "minCgpa": 6.5, "mandatoryFlags": {"years": false, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Beginner"}'::jsonb,
    '₹80,000 grant', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, approval_status
) VALUES (
    'opp-intern-cloud-sre', 'Site Reliability & Cloud Infrastructure Intern', 'CloudKnot Systems',
    'Internship', 'Remote', 'Remote (India)',
    55, '2027-02-19'::date,
    -1, '2026-12-25'::date,
    'Implement Terraform infrastructure-as-code modules and build automated Prometheus alerts for high-availability database clusters.', '["₹36,000 / month stipend", "AWS Solutions Architect certification sponsor", "Co-working space allowance"]'::jsonb,
    '#apply-cloudknot', '["Terraform", "Prometheus", "AWS Cloud"]'::jsonb,
    '["DevOps", "Cloud Architecture"]'::jsonb, '{"years": [3, 4], "branches": ["Information Technology", "Computer Science"], "minCgpa": 7.0, "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": true, "location": false, "experience": false}, "countries": ["India"], "experience": "Intermediate"}'::jsonb,
    '₹36,000 / month', 'curated_seed', 'approved'
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    organization = EXCLUDED.organization,
    type = EXCLUDED.type,
    mode = EXCLUDED.mode,
    location = EXCLUDED.location,
    deadline_days_offset = EXCLUDED.deadline_days_offset,
    deadline = EXCLUDED.deadline,
    posted_at_days_offset = EXCLUDED.posted_at_days_offset,
    posted_at = EXCLUDED.posted_at,
    description = EXCLUDED.description,
    benefits = EXCLUDED.benefits,
    apply_url = EXCLUDED.apply_url,
    skills_required = EXCLUDED.skills_required,
    interests_tags = EXCLUDED.interests_tags,
    eligibility = EXCLUDED.eligibility,
    stipend_or_prize = EXCLUDED.stipend_or_prize;

-- Seed initial saved item for demo student
INSERT INTO public.saved_items (student_id, opportunity_id)
VALUES ('demo-ananya', 'opp-flagship-aiml')
ON CONFLICT (student_id, opportunity_id) DO NOTHING;
