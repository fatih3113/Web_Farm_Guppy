#!/bin/sh
# ─────────────────────────────────────────────
# GuppyHub Backend Docker Entrypoint
# Runs: prisma db push → seed (if needed) → start
# ─────────────────────────────────────────────
set -e

echo "⏳ Waiting for Postgres to be ready..."
# Simple retry loop (healthcheck in compose handles this, but belt-and-suspenders)
until node -e "
  const { Client } = require('pg');
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  c.connect().then(() => { console.log('ok'); c.end(); process.exit(0); }).catch(() => process.exit(1));
" 2>/dev/null; do
  echo "   Postgres not ready yet — retrying in 2s..."
  sleep 2
done

echo "✅ Postgres ready."

echo "🔄 Running Prisma DB push (apply schema)..."
npx prisma db push --skip-generate

echo "🌱 Running database seed (admin + initial data)..."
# Use compiled JS seed if ts-node not in production, else skip gracefully
if [ -f "dist/prisma/seed.js" ]; then
  node dist/prisma/seed.js || echo "⚠️  Seed skipped (may already exist)."
else
  echo "   Seed file not compiled — skipping (run manually if needed)."
fi

echo "🚀 Starting GuppyHub Backend..."
exec node dist/src/main.js
