# PRERANA — Student Opportunity Discovery Engine

> **"Right Opportunity. Right Student. Right Time."**  
> *Discover internships, scholarships, hackathons, research programs and more, personalized for you.*

PRERANA is a unified student opportunity intelligence platform built for ideathon pitch demonstrations. It solves opportunity fragmentation by aggregating disparate student openings (Internships, Scholarships, Hackathons, Research Fellowships, Competitions) into a single personalized discovery feed. Crucially, PRERANA moves beyond opaque recommendations: it cross-references academic requirements against student credentials deterministically and **explains exactly why you are or aren't eligible**.

---

## 🏆 The 3 WOW Moments (Pitch Demo Ready)

1. **Deterministic Match Scoring + "Why Am I a Match?" Proof**: Live criteria breakdown computed on the fly—not static card text.
2. **Instant Profile Re-Ranking**: Editing CGPA, degree, or skills instantly re-ranks the entire discovery feed and shifts confidence bands.
3. **Deadline Urgency Tracker**: Closing-soon urgency badges (🔴 ≤3 days, 🟠 4–7 days, 🟢 8+ days) integrated with bookmarking, tracking, and notification alerts.

---

## ⚡ 3-Minute Ideathon Pitch Demo Script

| Time | Screen / Action | What to Say / Highlight | Key Visual Anchor |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:30** | **Landing (`/`)** <br/> Click **"Try Demo Profile"** | *"Students miss out on scholarships and internships because opportunities are scattered across 20+ portals and have confusing eligibility requirements. With PRERANA, one click matches a student's exact academic profile."* | Floating live preview card, text logo with warm aesthetic, 6 opportunity types strip. |
| **0:30 - 1:15** | **Dashboard (`/dashboard`)** <br/> View Header & Best Matches | *"Here is Ananya Rao, a 2nd-year AI & Data Science student. Notice the computed headline: **'8 opportunities match your profile'** with strong confidence (≥75%). The cards show live match scores and dynamic deadline badges."* | Best Matches row, format cards (Internship, Scholarship, Hackathon...), and profile strength mini-card. |
| **1:15 - 2:00** | **Opportunity Details (`/opportunities/opp-flagship-aiml`)** <br/> Click **"AI/ML Summer Internship"** | *"Here is our core innovation: **'Why Am I a Match?'**. Instead of guessing, Ananya sees that 5 out of 6 criteria are verified: Year 2, AI & Data Science, Python & ML skills, and Remote mode. But notice the amber warning: Required CGPA is 8.0, and her CGPA is 7.6. Because Nexus Labs marks this requirement as flexible, our engine retains a 92% match with an advisory note, plus live what-if simulation showing that reaching 8.0 yields 98%."* | 5/6 criteria checklist with sage ✓ and amber ⚠, CGPA advisory note, and "Improve your match" live what-if chips. |
| **2:00 - 2:30** | **Profile Edit (`/profile`)** <br/> Click **"Edit Profile"** → Change CGPA to `8.2` → Click **"Save Profile Changes"** | *"Let's prove this isn't hardcoded. Let's update Ananya's CGPA to 8.2. Instantly, a toast fires, the banner alerts that opportunities changed ranking, and the flagship internship now reaches 98% with 6/6 criteria fully satisfied."* | Live rank shift alert banner: *"Your matches were updated: 3 opportunities changed ranking."* |
| **2:30 - 3:00** | **Apply & Deadlines (`/saved`)** <br/> Click **"Apply Now"** → **"I've applied"** → View **"Saved & Deadlines"** | *"Students never miss deadlines. We provide a grouped timeline: Closing This Week, This Month, and Later, with synced notifications. And under the hood, this entire frontend is designed to plug directly into FastAPI."* | Red urgency badge 🔴 *"Closes in 2 days"*, confirmation modal, and deadline grouping. |

---

## 🛠️ Tech Stack & Design System

- **Framework**: React 18 + Vite + TypeScript (Strict typing, zero console errors)
- **Styling**: Tailwind CSS with custom editorial warm palette:
  - Cream Background: `#FAF6EF`
  - White Surface: `#FFFFFF`
  - Beige: `#F1E8DA`
  - Sand Border: `#E6DBC8`
  - Warm Brown Accent: `#8B6B4A`
  - Deep Brown Text: `#2F2519`
  - Muted Brown Text: `#7A6A58`
  - Status Accents: Success Sage `#5E8C6A`, Amber `#C9892B`, Terracotta `#B5523B`
- **Typography**: Fraunces (Headings) & Inter (UI) loaded via Google Fonts
- **State Management**: React Context + `useReducer` with localStorage persistence across page reloads
- **Icons**: `lucide-react`
- **Zero External Image URLs**: Rendered purely using CSS, SVG, and Lucide icons

---

## 🚀 Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. Open in your browser
http://localhost:5173
```

To validate TypeScript compilation and production bundle:
```bash
npm run build
```

---

## 🔌 FastAPI-Readiness & Backend Architecture

The architecture enforces a strict service layer (`src/api/`). Pages and custom hooks **never import JSON files directly**; they invoke promise-based API functions. 

Switching from mock data to a real Python FastAPI backend requires **zero changes** to UI components: simply change `VITE_USE_MOCK=false` in `.env`.

### Environment Configuration (`.env`)
```bash
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK=true
```

### REST API Mapping to FastAPI & Pydantic Models

| Frontend Caller / Hook | Future FastAPI Endpoint | HTTP | Description & Pydantic Schema |
| :--- | :--- | :--- | :--- |
| `src/api/opportunities.ts` (`fetchOpportunities`) | `/api/opportunities` | `GET` | List filtered opportunities (`OpportunityOut` list with query params `q`, `type`, `mode`, `min_match`, `sort`) |
| `src/api/opportunities.ts` (`fetchOpportunityById`) | `/api/opportunities/{id}` | `GET` | Retrieve single opportunity schema (`OpportunityDetailOut`) |
| `src/api/students.ts` (`fetchCurrentStudent`) | `/api/students/me` | `GET` | Current authenticated student record (`StudentProfileOut`) |
| `src/api/students.ts` (`updateStudentProfile`) | `/api/students/me` | `PUT` | Update profile fields (`StudentProfileUpdateIn` → `StudentProfileOut`) |
| `src/api/matches.ts` (`fetchMatchesForStudent`) | `/api/matches?student_id={id}` | `GET` | Batch match evaluation list (`List[MatchResultOut]`) |
| `src/api/matches.ts` (`fetchMatchForOpportunity`) | `/api/matches/{opportunity_id}` | `GET` | Full granular criteria breakdown (`MatchResultOut` with criteria checklist) |
| `src/api/saved.ts` (`saveOpportunityApi`) | `/api/saved/{id}` | `POST` | Add opportunity to student bookmarks |
| `src/api/saved.ts` (`unsaveOpportunityApi`) | `/api/saved/{id}` | `DELETE` | Remove opportunity from student bookmarks |
| `src/api/saved.ts` (`applyOpportunityApi`) | `/api/applications/{id}` | `POST` | Record external application submission |
| `src/api/saved.ts` (`fetchNotificationsApi`) | `/api/notifications` | `GET` | Dynamic alerts for deadlines closing within 5 days |

### Server-Side Migration of `matching.ts`
The file [`src/lib/matching.ts`](file:///c:/Users/Admin/Documents/Prerna/src/lib/matching.ts) has zero React/browser dependencies. In the Python FastAPI backend, its exact logic maps to `backend/app/services/matching_service.py` using NumPy or pure Python Pydantic models.

---

## 📁 Clean Codebase Organization

```
src/
├── api/                   # REST client & FastAPI adapters (zero JSON imports in pages)
│   ├── client.ts          # Base fetch client reading VITE_API_BASE_URL & VITE_USE_MOCK
│   ├── opportunities.ts   # Opportunity listing & detail API
│   ├── students.ts        # Profile retrieval, update, and demo persona loader
│   ├── matches.ts         # Match scoring API
│   ├── saved.ts           # Saved, applied, and notification API
│   └── mock/
│       └── mockAdapter.ts # Simulates 300–700ms latency, localStorage persistence
├── components/            # Reusable, typed UI components
│   ├── Navbar.tsx         # Brand logo, nav links, notifications bell, persona switcher
│   ├── OpportunityCard.tsx# Match ring, deadline badge, skill chips, save toggle
│   ├── MatchScore.tsx     # Animated SVG progress ring & band tags (sm/md/lg)
│   ├── EligibilityCheck.tsx# "Why am I a match?" criteria breakdown & what-ifs
│   ├── DeadlineBadge.tsx  # Multi-sensory dot/icon urgency badges (🔴, 🟠, 🟢)
│   ├── ProfileForm.tsx    # Shared 4-step wizard & modal editor with validation
│   ├── DashboardCard.tsx  # Format metrics cards with deep-linking
│   ├── Chips.tsx          # SkillChip (matched highlight) & TypeChip (with Lucide icons)
│   ├── FilterAndSearch.tsx# Debounced SearchBar & FilterPanel with active chips
│   ├── MatchingPipelineVisualization.tsx # 4-stage interactive algorithmic pipeline
│   └── FeedbackAndModals.tsx # Accessible Modal, ToastContainer, Skeletons, EmptyState
├── context/
│   └── AppContext.tsx     # Reactive state, notifications, and rank shift detection
├── hooks/
│   ├── useOpportunities.ts# Query filtering, sorting, deep-link synchronization
│   ├── useProfile.ts      # Profile completeness and strength nudges
│   ├── useSaved.ts        # Saved/applied lists and categorized deadline timelines
│   └── useMatches.ts      # Dynamic match scoring integration
├── lib/
│   ├── matching.ts        # Pure TypeScript deterministic matching engine
│   ├── dates.ts           # Dynamic offset generator relative to today
│   └── format.ts          # Badge styling and string helpers
├── types/
│   └── index.ts           # TypeScript models matching future FastAPI Pydantic schemas
├── data/
│   ├── opportunities.json # 24 diverse opportunities with calibrated distributions
│   └── studentProfiles.json # Demo persona (Ananya Rao) + 2 pitch alternates
├── pages/
│   ├── LandingPage.tsx    # Hero pitch, floating preview, stats, 4-step flow
│   ├── OnboardingPage.tsx # 4-step profile setup with 1-click demo bypass
│   ├── DashboardPage.tsx  # Welcome stats, format metrics, best matches, closing soon
│   ├── OpportunitiesPage.tsx # Browse, search, filter sidebar, and mobile sheet
│   ├── OpportunityDetailsPage.tsx # Hero "Why am I a match?", apply modal, related items
│   ├── SavedPage.tsx      # Saved, Applied, and Upcoming Deadlines timeline tabs
│   ├── ProfilePage.tsx    # View & edit profile with live re-ranking
│   ├── HowItMatchesPage.tsx # Explanations of scoring weights and capping rules
│   └── NotFoundPage.tsx   # Friendly 404 fallback
├── App.tsx                # App routing with protected route guards
├── index.css              # Custom Tailwind tokens, card-lift transitions, scrollbars
└── main.tsx               # React 18 root mounting
```

---

## ✅ Acceptance Criteria Verification Checklist

- [x] **"Try Demo Profile"** reaches the dashboard in one click and displays *"8 opportunities match your profile"*.
- [x] **AI/ML Summer Internship** details page shows **5/6 criteria matched** with the flexible CGPA warning and mandatory-check advisory note.
- [x] **Editing profile** (CGPA or skills) immediately recomputes scores, re-ranks opportunities, and displays the banner alert.
- [x] **Save and Apply** actions persist across browser refresh in `localStorage` and synchronize with the notification bell.
- [x] **Closing Soon** items show correct 🔴 (≤3d), 🟠 (4–7d), 🟢 (8d+) badges using relative date offsets computed from today.
- [x] **Filters, search, sorting**, and URL parameters seamlessly synchronize.
- [x] **Toggling `VITE_USE_MOCK`** has zero effect on component code.
- [x] **Fully responsive** on mobile, tablet, and desktop with accessible contrast and focus indicators.
