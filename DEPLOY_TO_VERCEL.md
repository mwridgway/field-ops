# Deploy to Vercel + Supabase

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. **New Project** → name it `field-ops`, set a database password, pick a region
3. Wait for provisioning (~1 min)
4. Go to **Settings → Database → Connection string**
5. Copy both connection strings:
   - **Session mode (port 5432)** → this is your `DIRECT_URL`
   - **Transaction mode (port 6543)** → this is your `DATABASE_URL`, append `?pgbouncer=true`

## 2. Push Schema to Supabase

From your local machine (with the Supabase connection strings in `.env`):

```bash
# Set env vars temporarily
export DATABASE_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
export DIRECT_URL="postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# Apply migration
npx prisma migrate deploy

# Seed admin user
npx tsx prisma/seed.ts
```

After seeding, you can log in with: `+27123456789` / PIN: `1234`

## 3. Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import your repo
3. Add **Environment Variables**:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | `postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | `postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres` |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `https://your-app.vercel.app` (update after first deploy) |

4. Click **Deploy**

Vercel auto-detects Next.js and runs `postinstall` → `prisma generate` → `next build`.

## 4. Post-Deploy

1. Copy your actual Vercel URL from the deployment
2. Update `NEXTAUTH_URL` in Vercel env vars to match
3. Redeploy from the Deployments tab

## Troubleshooting

**"Can't reach database server"**
- Verify `DATABASE_URL` has the correct password and project ref
- Check Supabase project is active (not paused)

**"NextAuth CSRF" or redirect errors**
- Ensure `NEXTAUTH_URL` exactly matches your Vercel URL (no trailing slash)
- Ensure `NEXTAUTH_SECRET` is set

**"Prisma Client not generated"**
- Already handled: `postinstall` and `build` scripts both run `prisma generate`

## Cost

Both free tiers are more than enough:
- **Supabase**: 500MB database, 2GB transfer, unlimited API requests
- **Vercel**: 100GB bandwidth, serverless function invocations included
