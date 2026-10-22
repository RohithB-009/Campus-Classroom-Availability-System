# Campus Classroom Availability System

## Overview

The **Campus Classroom Availability System** is a web-based application that helps students identify potentially vacant classrooms across campus buildings.

The system uses academic timetables, time-slot mappings, and room allocation logic to estimate classroom availability and recommend nearby rooms based on floor proximity and availability duration.

It aims to reduce the time students spend searching for suitable spaces during breaks, free periods, and gaps between classes.

## Problem Statement

Students on large college campuses often struggle to find available classrooms during breaks or while waiting for their next session. Manually searching for vacant rooms can be time-consuming and inconvenient.

This project addresses the problem by providing a centralized interface for discovering potentially available classrooms using timetable-based occupancy estimation.

## Features

### Student Features
- View nearby potentially available classrooms.
- Automatically detect the current time.
- Estimate room availability using academic time slots.
- Receive floor-aware classroom recommendations.
- View estimated availability duration.
- Prioritize rooms on nearby floors.
- Access a responsive, mobile-friendly interface.

### Admin Features
- Add and manage classrooms.
- Configure academic time slots and timetable mappings.
- Block classrooms manually.
- Override estimated room availability.
- Manage building and floor information.
- Configure optional and free-hour slots.
- Help prevent scheduling conflicts.

## Core Functionality

The system uses academic schedules, timetable mappings, and room allocation rules to estimate classroom availability.

The workflow includes:

1. Detecting the current academic time slot.
2. Checking the corresponding timetable and room mappings.
3. Identifying rooms marked as occupied or blocked.
4. Filtering potentially available classrooms.
5. Recommending nearby rooms based on floor proximity and estimated availability duration.

**Note:** Availability is estimated from schedule data and administrative updates; it does not necessarily represent verified real-time room occupancy.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Routing | TanStack Router |
| Data Fetching | TanStack Query |
| Backend and Database | Supabase |
| Development Tools | Visual Studio Code, Lovable AI |

*List only the technologies actually used in your implementation.*

## Classroom Recommendation Logic

Room recommendations are prioritized using the following factors:

- **Same floor:** Prefer rooms on the student's current floor.
- **Adjacent floors:** Consider rooms one floor above or below.
- **Nearby floors:** Expand recommendations to other nearby floors.
- **Availability duration:** Prefer rooms expected to remain available longer.

## Challenges Faced

A key challenge was estimating room availability accurately using timetable data alone.

Actual classroom usage can differ from published schedules because of unused optional periods, room changes, seminars, special events, and faculty scheduling adjustments.

The system addresses these limitations through schedule-based occupancy estimation, manual room blocking, and administrative availability overrides.

## Future Improvements

- Student-submitted occupancy reports.
- Integration with the college timetable portal.
- Automatic timetable synchronization.
- Occupancy and crowd estimation.
- Personalized study-space recommendations.
- Indoor navigation to available classrooms.

## Screenshots

Add screenshots of the actual application here to demonstrate the interface, classroom recommendations, and administrative dashboard.

## Installation and Setup

### Prerequisites
- Node.js and npm.
- A Supabase project, if required by your configuration.

### Steps

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd <your-project-folder>
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure the required environment variables for Supabase, if applicable.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL displayed in your terminal.

## Project Structure

```text
src/
├── components/
├── routes/
├── pages/
├── services/
├── router.tsx
└── main.tsx
```

*The structure above is illustrative. Update it to match the actual repository.*

## Use Cases

- Students with long breaks between classes.
- Day scholars waiting for their next session.
- Students looking for temporary study spaces.
- Students seeking nearby classrooms between academic sessions.

## Resume Description

Developed a classroom availability recommendation system using React.js, TypeScript, and Supabase, featuring timetable-based occupancy estimation, time-slot filtering, floor-aware room recommendations, and administrative scheduling controls.

## License

This project is intended for educational and portfolio purposes. Add a specific open-source license if you intend to distribute the project under one.
