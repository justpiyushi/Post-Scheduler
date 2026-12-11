# Post Scheduler

Post Scheduler is a web app for drafting, scheduling, and tracking social media posts across X (Twitter), LinkedIn, Facebook, and Instagram. Write a post manually or draft a caption and optional image with Gemini, then choose the destinations and publication time.

## Features

- Connect and disconnect social accounts through Zernio.
- Schedule posts with optional image or video attachments hosted on Cloudinary.
- Generate captions and images in AI Composer and schedule drafts from generation history.
- Track scheduled and published posts, connected accounts, and recent activity on the dashboard. The seven-day chart shows scheduled posts in your browser’s local time.
- Use the workspace on desktop or mobile and switch between light and dark themes.

## Local setup

You’ll need Node.js 22.13 or newer in the 22.x series, npm, and a MongoDB instance. To exercise the external integrations, have a Zernio API key for account connection and publishing, a Gemini API key for AI generation, and Cloudinary credentials for media uploads.

### 1. Install dependencies

From the repository root, install the backend dependencies in one terminal.

```sh
cd Backend
npm ci
npm install --no-save --package-lock=false cloudinary@2.10.0 multer@2.2.0 node-cron@4.6.0 @types/multer@2.2.0
```

The second command supplies four packages imported by the backend or needed to type-check it. The current backend manifest omits them. Run the command again after each backend `npm ci`.

In a second terminal at the repository root, install the frontend dependencies.

```sh
cd Frontend
npm ci
```

### 2. Configure environment variables

Create `Backend/.env` with your local configuration. Use a private random value for `JWT_SECRET` and keep the service credentials in the backend file.

```dotenv
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=post_scheduler
JWT_SECRET=replace_with_a_random_secret
ZERNIO_API_KEY=your_zernio_api_key
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET=your_cloudinary_api_secret
```

The backend appends `/${DB_NAME}` to `MONGODB_URI`. Use a base MongoDB URI without a database path, trailing slash, or query string.

The frontend defaults to `http://localhost:4000`. To set a different API address, create `Frontend/.env` and restart Vite.

```dotenv
VITE_BACKEND_URL=http://localhost:4000
```

### 3. Start the app

With MongoDB running, start the backend from `Backend/`.

```sh
npm run dev
```

Start the frontend in the other terminal from `Frontend/`.

```sh
npm run dev -- --strictPort
```

Open `http://localhost:5173` to create an account. Request `GET http://localhost:4000/` to check that the API is responding. The backend allows the exact frontend origin `http://localhost:5173` for credentialed requests. If you change the frontend host or port, update the CORS origin in [Backend/src/app.ts](Backend/src/app.ts) and use that origin for the OAuth return to `/accounts`.

## How publishing works

1. Open **Accounts** and connect a social profile. After OAuth returns to the app, Scheduler syncs the connected accounts from Zernio.
2. Open **Scheduler** to compose a post, or create a draft in **AI Composer**. Select the platforms and set a date and time. The manual scheduler requires an image or video for Instagram.
3. The API saves the post in MongoDB. The backend checks for due posts once a minute and sends them to the matching connected accounts through Zernio.
4. The dashboard shows the stored post status and publication activity. A post with zero eligible accounts stays queued. A publishing exception marks the post as failed.

Keep the backend running for scheduled publishing. Each backend process starts its own scheduler, so use a single process for local development.

## Project structure

| Path | Purpose |
| --- | --- |
| [Frontend/](Frontend/) | React, Vite, Tailwind CSS, and the Axios API client |
| [Backend/src/routes/](Backend/src/routes/) | Versioned Express routes and authentication middleware wiring |
| [Backend/src/controllers/](Backend/src/controllers/) | Auth, account sync, media handling, AI generation, and post creation |
| [Backend/src/models/](Backend/src/models/) | MongoDB schemas managed with Mongoose |
| [Backend/src/services/scheduler.service.ts](Backend/src/services/scheduler.service.ts) | Due-post polling and Zernio publishing |

### API reference

All paths in this table start with `/api/v1`. Except for registration and login, the routes require a JWT, accepted as a `token` cookie or an `Authorization: Bearer <token>` header.

| Method | Path | Action |
| --- | --- | --- |
| POST | `/auth/register` | Create a user and return a session token |
| POST | `/auth/login` | Sign in and return a session token |
| GET | `/oauth/:platform/url` | Get the Zernio connection URL for a platform |
| GET | `/oauth/sync` | Sync connected accounts from Zernio |
| GET, POST | `/accounts` | List or create local account records |
| DELETE | `/accounts/:id` | Disconnect an account |
| GET, POST | `/posts` | List or schedule posts |
| POST | `/posts/generate` | Generate and save a draft |
| GET | `/posts/generations` | List saved generations |
| GET | `/activity` | Read the ten most recent activity records |

## Build and lint

Run `npm run build` from either app directory to build that app. The backend emits JavaScript to `Backend/dist/` and the frontend writes its production bundle to `Frontend/dist/`. Run `npm run lint` from `Frontend/` to check the frontend with ESLint.
