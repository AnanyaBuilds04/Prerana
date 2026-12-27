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
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-aicte-pragati-2026', 'AICTE - Pragati Scholarship Scheme For Girl Students (Technical Degree)', 'All India Council for Technical Education (AICTE) / NSP',
    'Scholarship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-06-01'::date,
    'Merit-based AICTE scholarship on the National Scholarship Portal (NSP) for girl students admitted to first year (or second year via lateral entry) of UG technical degree courses in AICTE-approved institutions. Family income must be less than ₹8 Lakh per annum; up to two girls per family.', '["₹50,000 per annum lump sum towards college fee, computer, books, equipment, and software", "Maximum 4 years for first-year admitted degree students (3 years for lateral entry)"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Engineering", "Technical Education"]'::jsonb,
    '["Engineering", "STEM", "Higher Education"]'::jsonb, '{"years": [1, 2], "yearsText": "1st Year Degree (or 2nd Year Lateral Entry)", "branches": ["Any Engineering", "Computer Science", "AI & Data Science", "Information Technology", "Mechanical Engineering", "Electronics & Communication", "Civil Engineering"], "branchesText": "UG Technical Degree in AICTE-approved institutions", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Female students (up to 2 girls per family), family income < ₹8 Lakh/year, admitted to 1st year Degree or 2nd year Lateral Entry in an AICTE-approved institution; not receiving other Central/State/AICTE scholarships.", "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    '₹50,000 / annum', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-aicte-saksham-2026', 'AICTE - Saksham Scholarship Scheme For Specially Abled Student (Technical Degree)', 'All India Council for Technical Education (AICTE) / NSP',
    'Scholarship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-06-01'::date,
    'Welfare-based AICTE scheme hosted on the National Scholarship Portal (NSP) supporting specially-abled students pursuing technical degree courses in AICTE-approved institutions.', '["Listed under AICTE Student Development Schemes on National Scholarship Portal", "Student applications open until 31-12-2026; Institute verification open until 15-01-2027"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Engineering", "Technical Education"]'::jsonb,
    '["Engineering", "Accessibility", "Higher Education"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": ["Any Engineering", "Computer Science", "AI & Data Science", "Information Technology", "Mechanical Engineering", "Electronics & Communication"], "branchesText": "Technical Degree in AICTE-approved institutions", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Specially-abled students enrolled in AICTE-approved technical degree programs (complete NSP One Time Registration before applying).", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-aicte-swanath-2026', 'AICTE - Swanath Scholarship Scheme (Technical Degree)', 'All India Council for Technical Education (AICTE) / NSP',
    'Scholarship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-06-01'::date,
    'Welfare-based AICTE scholarship scheme hosted on the National Scholarship Portal (NSP) for eligible students pursuing technical degree courses in India.', '["Hosted on the National Scholarship Portal (Academic Year 2026-27)", "Student applications open until 31-12-2026; Institute verification open until 15-01-2027"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Engineering", "Technical Education"]'::jsonb,
    '["Engineering", "Higher Education", "Social Welfare"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": ["Any Engineering", "Computer Science", "AI & Data Science", "Information Technology"], "branchesText": "Technical Degree in AICTE-approved institutions", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Eligible students pursuing Technical Degree courses under AICTE Swanath guidelines on the National Scholarship Portal.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-nsp-pmusp-csss-2026', 'PM-USP Central Sector Scheme of Scholarship for College & University Students (CSSS)', 'Department of Higher Education, Govt. of India / NSP',
    'Scholarship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-06-02'::date,
    'Merit-based Central Sector Scholarship scheme by the Department of Higher Education for college and university students across India via the National Scholarship Portal (Academic Year 2026-27).', '["Central Government merit scholarship via Direct Benefit Transfer (DBT)", "Student applications open until 31-12-2026; Institute verification open until 15-01-2027"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Academic Merit", "Higher Education"]'::jsonb,
    '["Higher Education", "Merit Scholarship"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "College and university students meeting PM-USP Central Sector Scheme specifications on scholarships.gov.in.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-ugc-pg-scholarship-2026', 'National Scholarship for Post Graduate Studies (UGC)', 'University Grants Commission (UGC) / NSP',
    'Scholarship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-09-16'::date,
    'Merit-based scholarship scheme administered by the University Grants Commission (UGC) on the National Scholarship Portal for postgraduate students in India for Academic Year 2026-27.', '["Central UGC merit scholarship on the National Scholarship Portal", "Student applications open until 31-12-2026; Institute verification open until 15-01-2027"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Research", "Postgraduate Studies"]'::jsonb,
    '["Postgraduate", "Research", "Higher Education"]'::jsonb, '{"years": [5], "yearsText": "Postgraduate students", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Postgraduate students meeting UGC National Scholarship specifications on the National Scholarship Portal.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-mnre-renewable-fellowship-2026', 'National Renewable Energy Fellowship Scheme', 'Ministry of New and Renewable Energy (MNRE) / NSP',
    'Fellowship', 'On-site', 'India',
    0, '2026-12-31'::date,
    0, '2026-06-01'::date,
    'Merit-based national fellowship scheme by the Ministry of New and Renewable Energy (MNRE) listed on the National Scholarship Portal for Academic Year 2026-27.', '["Central Ministry fellowship via National Scholarship Portal", "Student applications open until 31-12-2026; Institute verification open until 15-01-2027"]'::jsonb,
    'https://scholarships.gov.in/All-Scholarships', '["Renewable Energy", "Clean Energy", "Research"]'::jsonb,
    '["Clean Energy", "Sustainability", "Research"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Students meeting Ministry of New and Renewable Energy fellowship specifications on scholarships.gov.in.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://scholarships.gov.in/All-Scholarships', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-jncasr-srfp-2027', 'Summer Research Fellowship Programme (SRFP) 2027', 'Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR)',
    'Research', 'On-site', 'Bengaluru, India',
    0, '2027-01-15'::date,
    0, '2026-12-02'::date,
    'Two months of summer research training (April–July) under JNCASR scientists across Life Sciences, Chemical Sciences, Chemical Biology, Physical Sciences, Materials Sciences, and Engineering Sciences (including AI in physics and AI/ML for materials).', '["₹12,500 per month fellowship for stay and boarding", "Third AC (3A) Express train fare from nearest station to Bengaluru and back"]'::jsonb,
    'https://www.jncasr.ac.in/academic/fandeprogrammes/srfp', '["Python", "Machine Learning", "Research"]'::jsonb,
    '["Research", "AI", "Science & Engineering"]'::jsonb, '{"years": [1, 2, 3, 4], "yearsText": "1st–3rd Yr B.S./B.E./B.Tech, 1st–2nd Yr B.Sc., 1st Yr M.Sc./M.E./M.Tech, 1st–4th Yr Integrated", "branches": ["Computer Science", "AI & Data Science", "Mechanical Engineering", "Electronics & Communication", "Mathematics & Computing", "Any Engineering"], "branchesText": "Science, Engineering, Pharmacy, Technology, Medicine, Agriculture, or Veterinary Sciences", "minCgpa": 6.0, "minCgpaText": "Min 60% in qualifying degree semesters (65% in Class X & XII)", "eligibilitySummary": "At least 65% in aggregate & core subjects in Class X & XII and at least 60% in previous degree semesters; Mathematics in Class X & XII required for Chemical Sciences / Chemical Biology.", "mandatoryFlags": {"years": true, "branches": false, "minCgpa": true, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    '₹12,500 / month + 3rd AC train fare', 'official_verified',
    'https://www.jncasr.ac.in/academic/fandeprogrammes/srfp', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-jncasr-nesrf-2027', 'North-East Summer Research Fellowship (NE-SRF) 2027', 'Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR)',
    'Research', 'On-site', 'North-East India',
    0, '2027-01-15'::date,
    0, '2026-11-28'::date,
    'Two-month summer research fellowship for students domiciled in the seven sister states of Northeast India to work with faculty mentors from the Network of Faculty Mentors from the NE states in natural sciences or engineering.', '["Two-month mentored research project with FMNE faculty in natural sciences or engineering"]'::jsonb,
    'https://www.jncasr.ac.in/fandeprogrammes', '["Research", "Science", "Engineering"]'::jsonb,
    '["Research", "Natural Sciences", "Engineering"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": ["Any Engineering", "Computer Science", "AI & Data Science", "Mechanical Engineering", "Electronics & Communication"], "branchesText": "B.Sc., B.Tech., M.Sc., MBBS, or similar degree programs", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Students domiciled in the seven sister states of Northeast India currently enrolled in B.Sc., B.Tech., M.Sc., MBBS, or similar degree programs.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://www.jncasr.ac.in/fandeprogrammes', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-hacktu-8-2027', 'HackTU 8.0 (MLH Associated Hackathon)', 'Creative Computing Society, Thapar Institute (TIET Patiala)',
    'Hackathon', 'On-site', 'Patiala, Punjab, India',
    0, '2027-01-18'::date,
    0, '2026-12-09'::date,
    'Flagship MLH-partnered national hackathon organized by the Creative Computing Society at Thapar Institute of Engineering and Technology (6–7 February 2027). Teams build prototypes across AI, Machine Learning, Cybersecurity, Web3, Sustainability, and Smart Cities.', '["₹1,65,000 INR organizer cash prizes (Winner ₹70k, 1st Runner Up ₹45k, 2nd Runner Up ₹30k, Best All Girls ₹10k, Best First Years ₹10k)", "₹15,000 Howa Co. Ltd. sponsor track + $630 USD CodeCrafters VIP memberships"]'::jsonb,
    'https://hacktu-8.devfolio.co/', '["Python", "React", "Machine Learning", "Cybersecurity"]'::jsonb,
    '["AI", "Web3", "Cybersecurity", "Product Engineering"]'::jsonb, '{"years": [1, 2, 3, 4], "yearsText": "Open to students (teams of 4–5 members)", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Student teams of 4–5 members; applications close Jan 18, 2027 on Devfolio.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    '₹1,80,000 INR + $630 sponsor perks', 'official_verified',
    'https://hacktu-8.devfolio.co/', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-hack2027-simats', 'HACK2027 (National 24-Hour Hybrid Hackathon)', 'SIMATS Engineering (Saveetha School of Engineering)',
    'Hackathon', 'Hybrid', 'Chennai, Tamil Nadu, India',
    0, '2027-01-19'::date,
    0, '2026-11-22'::date,
    'National-level hybrid hackathon hosted by SIMATS Engineering, Chennai. Round 1 consists of online idea and PPT screening to shortlist the top 75 teams nationwide for the 24-hour offline finale on February 18–19, 2027.', '["Top 75 shortlisted teams invited to 24-hour on-campus finale at SIMATS Engineering, Chennai", "Industry and academic mentorship checkpoints"]'::jsonb,
    'https://hack2027.devfolio.co/', '["Python", "React", "AI", "Software Engineering"]'::jsonb,
    '["AI", "Hardware", "Product Engineering"]'::jsonb, '{"years": [1, 2, 3, 4], "yearsText": "Open to students (teams of 2–4 members)", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Student teams of 2–4 members across India; Round 1 online PPT screening followed by offline finale.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://hack2027.devfolio.co/', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-cern-summer-2027', 'CERN Summer Student Programme 2027 (Member and Non-Member State)', 'CERN (European Organization for Nuclear Research)',
    'Fellowship', 'On-site', 'Geneva, Switzerland',
    0, '2027-01-21'::date,
    0, '2026-12-01'::date,
    'Join a research or engineering team at CERN in Geneva for 8 to 13 weeks (ideal start date June 14, 2027) contributing to experimental, engineering, IT, or computing projects alongside CERN lectures and workshops.', '["94 CHF per calendar day net subsistence allowance", "CERN comprehensive health insurance scheme coverage and travel expenses (per circumstances)", "Extensive physics & CERN Openlab IT lecture series and accommodation assistance"]'::jsonb,
    'https://careers.cern/jobs/cern-summer-student-programme-2026-member-and-non-member-state/', '["Computer Science", "Physics", "Engineering", "Mathematics"]'::jsonb,
    '["Research", "Physics", "Computing", "Systems"]'::jsonb, '{"years": [3, 4, 5], "yearsText": "6+ semesters completed (Bachelor''s or Master''s, not PhD)", "branches": ["Computer Science", "Physics", "Mathematics & Computing", "Any Engineering", "Electronics & Communication", "Mechanical Engineering"], "branchesText": "Physics, Engineering, Computer Science, or Mathematics", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Bachelor''s or Master''s student (not PhD) with at least 6 semesters (3 years) completed by summer 2027; enrolled full-time during summer; good English; all nationals welcome.", "mandatoryFlags": {"years": true, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["Global", "India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    '94 CHF / calendar day + travel & health insurance', 'official_verified',
    'https://careers.cern/jobs/cern-summer-student-programme-2026-member-and-non-member-state/', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-uqiitd-phd-2027', 'UQ–IIT Delhi Joint PhD Program (16th Cohort, July 2027)', 'IIT Delhi & The University of Queensland',
    'Research', 'On-site', 'New Delhi, India & Brisbane, Australia',
    0, '2027-01-29'::date,
    0, '2026-12-21'::date,
    'Joint Doctor of Philosophy (PhD) program (up to 4 years full-time) jointly supervised by faculty at IIT Delhi and The University of Queensland across science, technology, engineering, management, design, humanities, and social sciences.', '["Scholarship offered to selected candidates for up to 4 years of candidature", "Joint PhD degree from IIT Delhi and The University of Queensland; at least 1 year spent at UQ"]'::jsonb,
    'https://home.iitd.ac.in/show.php?id=1000&in_sections=News', '["Research", "STEM", "Data Science"]'::jsonb,
    '["Research", "AI", "Science & Engineering"]'::jsonb, '{"years": [4, 5], "yearsText": "Prospective PhD applicants (check uqiitd.org/study/)", "branches": [], "branchesText": "Science, Technology, Engineering, Management, Design, Humanities & Social Sciences", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Submit online Expression of Interest by Jan 29, 2027 (7:00 PM IST); full eligibility criteria listed at uqiitd.org/study/.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India", "Global"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Scholarship up to 4 years (exact amount Not specified)', 'official_verified',
    'https://home.iitd.ac.in/show.php?id=1000&in_sections=News', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-iiith-amgen-2027', 'Amgen Scholars Program at IIIT Hyderabad 2027', 'International Institute of Information Technology (IIIT) Hyderabad',
    'Research', 'On-site', 'Hyderabad, Telangana, India',
    0, '2027-02-01'::date,
    0, '2026-11-01'::date,
    'Intensive 8-week undergraduate summer research program (June 7 – August 5, 2027) for 10 scholars in Asia emphasizing AI and Machine Learning applications in healthcare, drug design & discovery, cheminformatics, genomics, and fundamental sciences, culminating in the Amgen Scholars Asia Symposium in Kyoto.', '["₹1,72,000 total stipend (half in first week of July, remainder at program end)", "Economy flight tickets (home city → Hyderabad → Kyoto → home city)", "On-campus accommodation and meals for most days"]'::jsonb,
    'https://amgenscholars.iiit.ac.in/index.html', '["Python", "Machine Learning", "AI", "Research"]'::jsonb,
    '["AI", "Machine Learning", "Bioinformatics", "Research"]'::jsonb, '{"years": [2, 3], "yearsText": "UG with 2+ years completed by Jun 6, 2027 & 1+ semester remaining", "branches": [], "branchesText": "Any undergraduate discipline with Mathematics as a subject", "minCgpa": null, "minCgpaText": "Not specified (explicitly no minimum CGPA cutoff)", "eligibilitySummary": "Undergraduate students in Asia completing 2+ years by June 6, 2027 with at least 1 semester remaining afterward; maths coursework required; prior coding desirable; English proficiency; two referee letters due Feb 6, 2027.", "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India", "Asia"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    '₹1,72,000 total + stay, meals & flights', 'official_verified',
    'https://amgenscholars.iiit.ac.in/index.html', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-isro-vssc-project-2027', 'VSSC Academic Project Work (B.E./B.Tech/B.Sc/Diploma) — Apr–Jun 2027', 'Vikram Sarabhai Space Centre (VSSC), ISRO',
    'Research', 'On-site', 'Thiruvananthapuram, Kerala, India',
    0, '2027-02-15'::date,
    0, '2026-12-01'::date,
    'Academic project work slot (April 1, 2027 – June 30, 2027) at Vikram Sarabhai Space Centre (ISRO) for B.E./B.Tech/B.Sc/Diploma students. Applicants download the approved form, get institutional approval, and email before the due date.', '["Academic project mentorship at ISRO''s Vikram Sarabhai Space Centre"]'::jsonb,
    'https://vsscinternship.vssc.gov.in/HRDD_LOGIN/', '["Engineering", "Aerospace", "Research"]'::jsonb,
    '["Space Tech", "Aerospace", "Engineering"]'::jsonb, '{"years": [3, 4], "yearsText": "B.E./B.Tech/B.Sc/Diploma students", "branches": ["Any Engineering", "Mechanical Engineering", "Electronics & Communication", "Computer Science"], "branchesText": "B.E./B.Tech/B.Sc/Diploma", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "B.E./B.Tech/B.Sc/Diploma students; duly filled and approved form to be sent before 15 Feb 2027.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://vsscinternship.vssc.gov.in/HRDD_LOGIN/', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-lfx-cncf-2027-t1', 'LFX Mentorship Term 01 - 2027 (March–May, CNCF / Linux Foundation)', 'Cloud Native Computing Foundation (CNCF) / Linux Foundation',
    'Fellowship', 'Remote', 'Remote (Global)',
    0, '2027-02-16'::date,
    0, '2026-12-27'::date,
    'Three-month full-time remote open-source mentorship program pairing contributors with CNCF project maintainers. Project proposals open Jan 6–27, 2027, and mentee applications run Feb 3–16, 2027 (23:59 UTC).', '["1-on-1 mentorship from CNCF open-source project maintainers", "Fully remote 3-month full-time program"]'::jsonb,
    'https://github.com/cncf/mentoring/blob/main/programs/lfx-mentorship/2027/01-Mar-May/README.md', '["Go", "Kubernetes", "Docker", "Linux", "Open Source"]'::jsonb,
    '["Open Source", "Cloud", "Systems"]'::jsonb, '{"years": [], "yearsText": "Not specified", "branches": [], "branchesText": "Not specified", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Open to mentee candidates worldwide during the Feb 3 – Feb 16, 2027 application window.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["Global", "India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://github.com/cncf/mentoring/blob/main/programs/lfx-mentorship/2027/01-Mar-May/README.md', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-aicte-pg-2026', 'AICTE Post Graduate (PG) Scholarship Scheme (GATE/CEED) 2026–27', 'All India Council for Technical Education (AICTE)',
    'Scholarship', 'On-site', 'India',
    0, '2027-03-15'::date,
    0, '2026-10-01'::date,
    'AICTE Post Graduate Scholarship via DBT (PFMS/ABPS) for 1st-year students admitted in A/Y 2026–27 within approved intake of AICTE-approved M.E./M.Tech./M.Des. programs having qualifying marks with a valid GATE/CEED score card. Institutes create student IDs by Feb 28, 2027.', '["Direct Benefit Transfer (DBT) disbursement for up to 24 months or course completion"]'::jsonb,
    'https://pgscholarship.aicte.gov.in/', '["GATE", "CEED", "Engineering", "Design"]'::jsonb,
    '["Postgraduate", "Engineering", "Research"]'::jsonb, '{"years": [5], "yearsText": "1st Year M.E./M.Tech./M.Des. (A/Y 2026–27)", "branches": ["Any Engineering", "Computer Science", "Mechanical Engineering", "Electronics & Communication", "Civil Engineering"], "branchesText": "AICTE-approved M.E./M.Tech./M.Des. (valid GATE/CEED score)", "minCgpa": null, "minCgpaText": "Not specified (valid GATE/CEED score card required)", "eligibilitySummary": "1st year full-time students admitted in 2026–27 to AICTE-approved M.E./M.Tech./M.Des. with valid GATE/CEED score card and Aadhaar-linked general savings bank account.", "mandatoryFlags": {"years": true, "branches": false, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://pgscholarship.aicte.gov.in/', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-isro-lpsc-2027', 'LPSC Student Internship (Slot-1: May–July 2027)', 'Liquid Propulsion Systems Centre (LPSC), ISRO',
    'Internship', 'On-site', 'Valiamala & Bengaluru, India',
    0, '2027-03-15'::date,
    0, '2026-12-01'::date,
    '21-to-45 day technical internship at LPSC/ISRO (Batch 1: May 1 – June 15; Batch 2: June 16 – July 31). Completed applications endorsed by Principal/HOD are accepted Feb 16 – Mar 15, 2027.', '["Hands-on technical exposure to ISRO liquid propulsion systems (unpaid)"]'::jsonb,
    'https://www.lpsc.gov.in/Internship.html', '["Mechanical Engineering", "Aerospace", "Electronics", "Computer Science"]'::jsonb,
    '["Space Tech", "Aerospace", "Engineering"]'::jsonb, '{"years": [3, 4, 5], "yearsText": "BE/B.Tech (completed 4th semester) or ME/M.Tech (completed 1st year)", "branches": ["Mechanical Engineering", "Aerospace Engineering", "Electronics & Communication", "Computer Science", "Civil Engineering", "Chemical Engineering"], "branchesText": "Mechanical, Aerospace, Electronics, Computer Science, Civil, Chemical Engineering & related", "minCgpa": 6.32, "minCgpaText": "6.32 / 10 CGPA (or 60% minimum aggregate)", "eligibilitySummary": "Indian citizens in regular on-campus BE/B.Tech (4th sem completed) or ME/M.Tech (1st year completed) with min 60% or 6.32 CGPA.", "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Unpaid (No stipend/remuneration/financial assistance)', 'official_verified',
    'https://www.lpsc.gov.in/Internship.html', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-isro-nrsc-2027', 'NRSC Student Projects & Internships', 'National Remote Sensing Centre (NRSC), ISRO',
    'Internship', 'On-site', 'Hyderabad, Telangana, India',
    0, NULL,
    0, '2026-11-23'::date,
    'Offline student academic projects (3–12 months) and internships (~45 days) at NRSC/ISRO. Applications with HOD/Principal request letter, CV, and marksheets should be emailed to student@nrsc.gov.in at least 30 days in advance.', '["Technical training and project mentorship in remote sensing and geo-informatics at NRSC, ISRO"]'::jsonb,
    'https://www.nrsc.gov.in/nrscnew/Training_Student_Eligibility.php', '["GIS", "Remote Sensing", "Python", "Data Analysis"]'::jsonb,
    '["Space Tech", "GIS", "Research"]'::jsonb, '{"years": [3, 4, 5], "yearsText": "BE/BTech (6th sem done for project; pursuing or within 6 mo for internship), MCA/ME/MTech/MSc (1st sem done), Final Yr BSc/Diploma, PhD", "branches": ["Computer Science", "Electronics & Communication", "Civil Engineering", "AI & Data Science", "Any Engineering"], "branchesText": "BE/BTech, MCA, ME/MTech, MSc, BSc, Diploma, PhD", "minCgpa": 6.32, "minCgpaText": "6.32 / 10 CGPA (or 60% minimum aggregate)", "eligibilitySummary": "Regular UG/PG/PhD students with minimum 60% or 6.32 CGPA on a 10-point scale; apply via email at least 30 days in advance.", "mandatoryFlags": {"years": false, "branches": false, "minCgpa": true, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://www.nrsc.gov.in/nrscnew/Training_Student_Eligibility.php', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-amazon-sde-intern-2027', 'SDE I Intern, Amazon University Talent Acquisition', 'Amazon India',
    'Internship', 'On-site', 'Bengaluru / Hyderabad / Chennai / Pune / New Delhi, India',
    0, NULL,
    0, '2026-12-14'::date,
    'In-person Software Development Engineer internship at Amazon India collaborating with experienced SDEs on distributed systems, data mining, automation, optimization, scalability, and AWS-backed services.', '["Matched with an Amazon manager and mentor on real-world software engineering projects"]'::jsonb,
    'https://www.amazon.jobs/en/jobs/10627794/sde-i-intern-amazon-university-talent-acquisition', '["Python", "Java", "C++", "Data Structures", "Algorithms"]'::jsonb,
    '["Software Engineering", "Distributed Systems", "Cloud"]'::jsonb, '{"years": [3, 4], "yearsText": "Bachelor''s or Master''s enrolled (Graduation Year 2028)", "branches": ["Computer Science", "AI & Data Science", "Information Technology"], "branchesText": "Computer Science, Computer Engineering, or related field", "minCgpa": null, "minCgpaText": "Not specified", "eligibilitySummary": "Currently enrolled in Bachelor''s or Master''s in CS, Computer Engineering, or related field (Year of Graduation 2028); knowledge of C/C++, Python, Java or Perl, OOP, OS, DSA.", "mandatoryFlags": {"years": false, "branches": true, "minCgpa": false, "skills": false, "location": false, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://www.amazon.jobs/en/jobs/10627794/sde-i-intern-amazon-university-talent-acquisition', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO public.opportunities (
    id, title, organization, type, mode, location,
    deadline_days_offset, deadline, posted_at_days_offset, posted_at,
    description, benefits, apply_url, skills_required, interests_tags,
    eligibility, stipend_or_prize, source_name, source_url, approval_status
) VALUES (
    'opp-aws-dcsec-intern-2027', 'Data Center Security Intern, Data Center Security', 'Amazon Web Services (AWS) India',
    'Internship', 'On-site', 'Mumbai, Maharashtra, India',
    0, NULL,
    0, '2026-12-14'::date,
    'Data Center Operational Security Specialist Intern in AWS Data Center Engineering Operations (DCEO), working on access control and video surveillance software, facility security audits, incident response, and compliance reporting.', '["Operational security experience inside AWS Infrastructure Operations (DCEO)"]'::jsonb,
    'https://www.amazon.jobs/en/jobs/10627610/data-center-security-intern-data-center-security', '["Security Operations", "Access Control", "Incident Response"]'::jsonb,
    '["Cybersecurity", "Cloud", "Infrastructure"]'::jsonb, '{"years": [4], "yearsText": "Graduation Year 2027", "branches": ["Computer Science", "Information Technology", "Electronics & Communication", "Electrical Engineering"], "branchesText": "B.Tech/B.E. in CS, IT, and Circuital (Electrical/Electronics/Instrumentation) only", "minCgpa": 6.5, "minCgpaText": "6.5 CGPA and above (no active backlogs/arrears)", "eligibilitySummary": "Enrolled in an Indian university in B.Tech/B.E. (CS, IT, or Circuital), Graduation Year 2027, 6.5+ CGPA, no active backlogs/arrears.", "mandatoryFlags": {"years": true, "branches": true, "minCgpa": true, "skills": false, "location": true, "experience": false}, "countries": ["India"], "experience": "Not specified", "dateChecked": "2026-12-27"}'::jsonb,
    'Not specified', 'official_verified',
    'https://www.amazon.jobs/en/jobs/10627610/data-center-security-intern-data-center-security', 'approved'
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
    stipend_or_prize = EXCLUDED.stipend_or_prize,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

-- Demo profiles stay inactive until explicitly selected by a visitor.