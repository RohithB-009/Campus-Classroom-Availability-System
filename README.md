Campus Classroom Availability System
Overview

Campus Classroom Availability System is a web-based utility application designed to help students quickly find nearby vacant classrooms inside academic buildings.

The system uses timetable slot mappings, academic hour schedules, and room occupancy logic to estimate classroom availability in real time.

This project was inspired by a common issue observed in high-density college campuses where students often struggle to find temporary spaces to sit, study, eat, or wait between classes.

Problem Statement

In large academic campuses with split-batch scheduling systems, classrooms are occupied at different times throughout the day. Students who arrive early, have long breaks, or wait between sessions often spend time searching manually for empty classrooms or sit in crowded areas such as staircases and canteens.

The existing process is:

inefficient
time-consuming
unorganized

This project aims to simplify that experience by helping students identify nearby available classrooms instantly.

Features
Student Features
View nearby available classrooms
Automatic current-time detection
Time-slot based occupancy estimation
Floor-aware room recommendations
Available-till timing display
Nearby room prioritization
Mobile-friendly interface
Admin Features
Add and manage classrooms
Configure academic slot mappings
Block classrooms manually
Override room availability
Prevent double-booking conflicts
Manage building and floor data
Configure optional/free hour slots
Core Functionality

The system works using:

academic hour schedules
timetable slot mappings
room allocation logic

The application:

Detects current academic hour
Checks mapped room occupancy
Filters occupied rooms
Displays nearby likely-available rooms
Technologies Used
Frontend
React.js
TypeScript
Tailwind CSS
Routing & State Management
TanStack Router
TanStack Query (React Query)
Backend / Database
Supabase
Development Tools
Lovable AI
Visual Studio Code
Recommendation Logic

The application prioritizes room suggestions using:

Same floor rooms
+1 floor / -1 floor rooms
Nearby floors
Longer available duration
Challenges Faced

One of the major challenges was handling occupancy uncertainty.

Timetable schedules alone do not always guarantee real-time room availability because:

optional hours may remain unused
classrooms can change dynamically
seminars/events may block rooms
faculty may shift sessions

To address this, the system was designed around:

schedule-based occupancy estimation
admin-controlled overrides
dynamic room blocking
Future Improvements
Real-time student occupancy reporting
Campus portal integration
Live timetable synchronization
Crowd estimation system
Smart study-space recommendations
Indoor navigation support
Screenshots

Add application screenshots here.

Installation
npm install
npm run dev
Project Structure
src/
 ├── components/
 ├── routes/
 ├── pages/
 ├── services/
 ├── router.tsx
 └── main.tsx
Use Case

This system is especially useful for:

day scholars
students with long breaks
students waiting between classes
temporary study space discovery
Resume Description

Developed a classroom availability recommendation system for college campuses using timetable-based occupancy logic, time-slot filtering, and floor-aware room recommendations to help students identify nearby vacant classrooms.

License

This project is intended for educational and portfolio purposes.

should i add everythign above ?

No. Definitely not.

That README I gave is:

full professional version.

Good for:

GitHub repository
project documentation
portfolio page

BUT:

terrible for resume.

Your resume should be SHORT and dense.

Most students ruin resumes by dumping huge project descriptions nobody reads.

What You SHOULD Put In Resume

ONLY this much:

Campus Classroom Availability System
React.js, TypeScript, Tailwind CSS, Supabase

• Developed a web-based classroom availability system to help students identify nearby vacant classrooms using timetable-based occupancy logic.
• Implemented time-slot filtering, floor-aware room recommendations, and admin-controlled room scheduling.
• Designed a responsive dashboard for managing room occupancy and schedule conflicts.

THAT is enough.

What To Put In GitHub README

The long version.

Because GitHub is where:

details matter
architecture matters
features matter

Resume is just:

hook + proof of competence.
Resume Rule You MUST Understand

Interviewers spend:

5–15 seconds per project initially.

They do NOT read:

huge paragraphs
academic essays
feature dumps

They scan for:

practicality
tech stack
engineering thinking
Best Resume Structure
Project Name
Tech Stack
3 bullet points max

That’s it.

Example FINAL Resume Entry
Campus Classroom Availability System
React.js, TypeScript, Tailwind CSS, Supabase

• Built a classroom availability recommendation system to help students locate nearby vacant classrooms between academic sessions.
• Implemented timetable-based occupancy filtering and floor-priority room suggestions.
• Developed admin controls for room blocking, slot mapping, and schedule management.

This is clean and professional.

What You SHOULD NOT Add

Do NOT add:

future features
AI buzzwords
unnecessary architecture
“smart intelligent advanced optimization”
huge explanations

Looks amateurish.

Your GitHub README Can Be Detailed

There:

architecture
challenges
future improvements

are all useful.

But resume ≠ README.

Huge difference.
