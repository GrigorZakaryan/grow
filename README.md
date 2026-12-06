This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Web Push task reminders

Push reminders use the task's `day` and `startTime` in the time zone saved in Settings. Tasks need both values to receive a reminder. The default is at the start time; Settings can move it up to 60 minutes earlier. Repeating daily, weekly, and monthly tasks are scheduled using their frequency and, for weekly/monthly tasks, their `day` as the recurrence anchor.

### Configure the server

Generate a VAPID key pair and keep the private key on the server:

```bash
npx web-push generate-vapid-keys
```

Set these environment variables in `.env.local` and in the deployment environment. Do not commit the private key or cron secret:

```text
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<generated public key>
VAPID_PRIVATE_KEY=<generated private key>
VAPID_SUBJECT=mailto:you@example.com
CRON_SECRET=<long random secret>
```

For example, generate a cron secret with `openssl rand -hex 32`. Use HTTPS in production; browsers only allow service workers and push subscriptions on secure origins (localhost is allowed for development).

Apply the Prisma schema and generate its client:

```bash
npx prisma db push
npx prisma generate
```

This repository currently uses Prisma schema synchronization and has no existing migration history.

### Schedule reminder delivery

The app exposes `GET` and `POST /api/cron/push-reminders`. Configure your hosting provider or another scheduler to call it once per minute with this header:

```text
Authorization: Bearer <CRON_SECRET>
```

The endpoint only sends reminders in a five-minute window after their configured reminder time, skips completed or dismissed tasks, and records each task occurrence per device to avoid duplicate sends. Stale browser subscriptions are removed automatically.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
