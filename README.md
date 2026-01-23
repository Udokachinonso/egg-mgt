# Egg Depot Business Management App

A Next.js application for managing egg depot business operations, including batch tracking, customer management, and profit calculations.

## Features

- User authentication with role-based access (Super Admin, Sales Team)
- Batch management with financial tracking
- Customer management with purchase history
- Automated payment allocation
- Notifications system
- Reports and analytics

## Local Development

### Prerequisites

- Node.js 18+ (recommended: 18 or 20)
- pnpm (or npm)

### Installation

```bash
# Install dependencies
pnpm install
# or
npm install
```

### Running Locally

```bash
# Start development server
pnpm dev
# or
npm run dev
```

The app will be available at `http://localhost:3000`.

### Building for Production

```bash
# Build the application
pnpm build
# or
npm run build
```

## Deployment to DreamHost

DreamHost supports Node.js applications. Follow these steps to deploy:

### 1. Build the Application

```bash
pnpm build
```

This creates a `.next` folder with the production build.

### 2. Prepare Files for Upload

Create a zip file containing:
- `.next/` (entire folder)
- `package.json`
- `public/` (entire folder)
- `next.config.mjs`
- `.env.local` (with your production Supabase keys)

### 3. Upload to DreamHost

1. Log in to your DreamHost panel
2. Go to "Domains" > "Manage Domains"
3. Select your domain and click "Edit"
4. Under "Web Options", select "Passenger (Ruby/Python apps, Node.js)"
5. Upload your zip file to the server via FTP or File Manager
6. Extract the zip file in your domain's root directory

### 4. Configure Environment Variables

In your DreamHost file manager or via SSH, create/update `.env.local` with your production Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_ANON_KEY="your_production_anon_key"
NEXT_PUBLIC_SUPABASE_URL="your_production_supabase_url"
```

### 5. Set Up Passenger

Create a `passenger_wsgi.py` file in your domain root (if required by DreamHost's setup), but for Next.js, ensure the Node.js runtime is selected.

DreamHost may require a `app.js` or specific startup file. If needed, create one:

```javascript
// app.js
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(3000, (err) => {
    if (err) throw err;
    console.log('> Ready on http://localhost:3000');
  });
});
```

### 6. Start the Application

DreamHost should automatically start the app via Passenger. If not, contact DreamHost support for Node.js app configuration.

### 7. Access Your App

Your app should now be live at your domain URL.

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL

## Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: Zustand
- **Database**: Supabase (via client-side integration)
- **Icons**: Lucide React

## Default Login

- **Username**: admin
- **Password**: admin123

*Change the default password after first login for security.*