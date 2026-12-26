# Coastwatch — Ocean Hazard Monitoring & Reporting

Coastwatch is a full-stack platform for collecting, visualizing and analyzing coastal hazard reports. It brings citizen reporting, map-based awareness and social media analytics into a single dashboard.

## Live application
- [Backend service](https://coastwatch-umaz.onrender.com/)

## Features
- Citizen reporting of ocean and coastal hazards
- Interactive hazard maps and hotspot visualization
- Social media analytics feed for hazard awareness
- Authentication and role-based access
- Real-time communication and dashboard analytics

## Technology stack
| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Leaflet / MapLibre, Chart.js |
| Backend | Node.js, Express, Socket.IO |
| Data and authentication | MongoDB (Mongoose), Firebase Auth / Admin |
| Additional services | Cloudinary, Gemini API, scheduled tasks |

## Repository structure
- [`backend/`](backend/) — API, data processing, authentication and social media analytics
- [`coastwatch/`](coastwatch/) — web dashboard, maps and reporting interface
- [`README.md.txt`](README.md.txt) — original project overview

## Local development
Install a supported Node.js version compatible with Vite 7 (20.19+ or 22.12+) and npm. Clone this repository.

**Backend** (first terminal):

```bash
cd backend
npm install
npm start
```

Configure the backend environment for MongoDB, Firebase Admin and any external services used in your setup. Refer to the configuration in `backend/src/`; keep credentials private.

**Frontend** (second terminal, from the repository root):

```bash
cd coastwatch
npm install
npm run dev
```

Set the frontend API URL and Firebase configuration for your environment, then open the local URL printed by Vite. For a production build, run `npm run build` from `coastwatch/`.

## Important note
Coastwatch is a project prototype for coastal hazard awareness. It is not a substitute for official emergency warnings or instructions from relevant authorities.
