# Supabase Integration Guide

This project has been integrated with Supabase for database and backend services.

## What Changed

1. **Database Connection**: Migrated from Neon Database to Supabase PostgreSQL
2. **Dependencies**: Replaced `@neondatabase/serverless` with `@supabase/supabase-js` and `postgres`
3. **Client Library**: Added Supabase JS client for client-side operations (auth, real-time, storage, etc.)

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in your project details:
   - Name your project
   - Set a database password (save this securely!)
   - Choose a region close to your users
4. Wait for the project to be provisioned (takes ~2 minutes)

### 2. Get Your Supabase Credentials

Once your project is ready, go to **Project Settings > API**:

1. **Project URL**: Copy the "Project URL" (e.g., `https://xxxxx.supabase.co`)
2. **Anon Key**: Copy the "anon public" key (safe for client-side use)
3. **Service Role Key**: Copy the "service_role secret" key (⚠️ **NEVER expose in client-side code!**)

### 3. Get Your Database Connection String

Go to **Project Settings > Database**:

1. Scroll to "Connection string"
2. Select "URI" tab
3. Copy the connection string
4. Replace `[YOUR-PASSWORD]` with your database password

Format: `postgresql://postgres:[YOUR-PASSWORD]@[PROJECT-REF].supabase.co:5432/postgres`

### 4. Configure Environment Variables

Create a `.env` file in the root directory with the following:

```env
# Database connection string (for server-side Drizzle ORM)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@[PROJECT-REF].supabase.co:5432/postgres

# Supabase Project URL (for client-side Supabase JS client)
VITE_SUPABASE_URL=https://[PROJECT-REF].supabase.co

# Supabase Anon/Public Key (for client-side Supabase JS client)
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: Supabase Service Role Key (for admin operations, server-side only)
# WARNING: Never expose this key in client-side code!
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### 5. Install Dependencies

```bash
npm install
```

This will install:
- `@supabase/supabase-js` - Supabase JavaScript client
- `postgres` - PostgreSQL client for Drizzle ORM

### 6. Push Database Schema

Push your database schema to Supabase:

```bash
npm run db:push
```

This will create all the tables defined in `shared/schema.ts` in your Supabase database.

### 7. Generate TypeScript Types (Optional but Recommended)

To get full TypeScript type safety with Supabase:

```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Login to Supabase
npx supabase login

# Generate types from your project
npx supabase gen types typescript --project-id [YOUR-PROJECT-ID] > shared/database.types.ts
```

Or use the Supabase dashboard:
1. Go to Project Settings > API
2. Scroll to "TypeScript types"
3. Copy the generated types
4. Paste into `shared/database.types.ts`

## Usage

### Server-Side (Drizzle ORM)

The existing Drizzle ORM setup continues to work. The database connection in `server/db.ts` now uses Supabase PostgreSQL:

```typescript
import { db } from './server/db';

// Use Drizzle ORM as before
const users = await db.select().from(users);
```

### Client-Side (Supabase JS Client)

For client-side operations like authentication, real-time subscriptions, or storage:

```typescript
import { supabase } from '@shared/supabase';

// Example: Authentication
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password',
});

// Example: Real-time subscriptions
supabase
  .channel('deals')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'deals' }, (payload) => {
    console.log('New deal!', payload.new);
  })
  .subscribe();
```

### Server-Side Admin Client

For server-side operations that require elevated privileges:

```typescript
import { supabaseAdmin } from './server/supabase';

// This client bypasses Row Level Security (RLS)
// Use only for admin operations
```

## Features Available with Supabase

Now that you're using Supabase, you can leverage:

1. **Authentication**: Built-in auth system (email/password, OAuth, magic links, etc.)
2. **Row Level Security (RLS)**: Database-level security policies
3. **Real-time**: Subscribe to database changes in real-time
4. **Storage**: File storage for images, documents, etc.
5. **Edge Functions**: Serverless functions at the edge
6. **Database Backups**: Automatic daily backups
7. **Database Extensions**: PostgreSQL extensions (PostGIS, pgvector, etc.)

## Migration Notes

- The existing `DatabaseStorage` class continues to work unchanged
- All existing API endpoints remain functional
- No changes needed to your frontend code (unless you want to use Supabase features)
- The database schema remains the same

## Troubleshooting

### Connection Issues

If you're having connection issues:

1. **Check your DATABASE_URL**: Make sure the password is correct and URL-encoded if it contains special characters
2. **Check firewall**: Supabase allows connections from anywhere by default, but verify your IP isn't blocked
3. **Check project status**: Ensure your Supabase project is active and not paused

### Type Generation Issues

If TypeScript types aren't working:

1. Make sure you've generated types using the Supabase CLI
2. Check that `shared/database.types.ts` exists and is properly formatted
3. Restart your TypeScript server in your IDE

## Next Steps

Consider implementing:

1. **Supabase Auth**: Replace OTP-based auth with Supabase Auth for better security
2. **Row Level Security**: Add RLS policies for data security
3. **Real-time Features**: Add real-time updates for deals and notifications
4. **Storage**: Use Supabase Storage for user-uploaded images
5. **Edge Functions**: Move some server logic to Supabase Edge Functions

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Drizzle ORM with Supabase](https://orm.drizzle.team/docs/get-started-postgresql#postgresjs)
- [Supabase TypeScript Types](https://supabase.com/docs/guides/api/generating-types)

