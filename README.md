```markdown
# ZenVora Global Ventures

The web application for ZenVora Global Ventures, built with React and Vite. The frontend source, app routes, and project-specific setup details are in [`frontend/`](./frontend/).

## Getting started

Requirements: Node.js `^20.19.0`, `^22.12.0`, or newer, and npm.

From the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

## Available commands

Run these from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build in `frontend/dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |

See the [frontend README](./frontend/README.md) for the app’s pages and deployment details.

## Backend image uploads

Blog cover and service images are uploaded by the backend to Cloudinary under `zen-vora-global/blogs` and `zen-vora-global/services`. Cloudinary creates these folders when the first upload succeeds. Install backend dependencies from `backend/`, then add these values to `backend/.env` and to the backend hosting environment:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Keep the API secret private and never add real credentials to Git. Admin image uploads accept JPEG, PNG, and WebP files up to 5 MB.

## Admin access

Public signup creates `user` accounts only. To create an administrator or reset an existing administrator’s password, run this from `backend/` with the MongoDB connection available in `MONGO_URI`:

```powershell
$env:ADMIN_NAME = "Your Name"
$env:ADMIN_EMAIL = "example@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-password-of-at-least-6-characters"
npm run create-admin
```

The command updates the account matching `ADMIN_EMAIL` to have the supplied name, password, and admin role, or creates it if it does not exist. Keep these credentials private.
```
