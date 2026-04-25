# Sunday School App (ESS)

## Overview

A full-featured Sunday School mobile app (iOS & Android) for St. Mark Coptic Orthodox Church. Built with Expo (React Native) and a MongoDB-backed Express API server.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Mobile**: Expo (React Native) — `artifacts/sunday-school/`
- **API Server**: Express 5 + TypeScript — `artifacts/api-server/`
- **Local Storage**: AsyncStorage (for offline-first functionality)
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Validation**: Zod (`zod/v4`), `drizzle-zod`

## App Features

### User Roles
- **Student** (Grade 10-12): View home, scan QR attendance, read Bible, view announcements and trips
- **Servant**: All student features + generate QR codes for attendance
- **Admin**: All servant features + post announcements

### Demo Accounts
- `student@church.com` / password
- `servant@church.com` / password
- `admin@church.com` / password

### Screens
1. **Login** — Email + password auth with role detection
2. **Home** — Greeting, daily NKJV verse, next meeting countdown, quick actions, latest announcements
3. **Attendance** — QR scan (students) / QR generate with countdown timer (servants/admins) + history
4. **Bible** — Full NKJV Bible reader with book/chapter navigation, adjustable font size
5. **Announcements** — Filtered list (All/Important/Reminder/Event) with detail view; servants can post
6. **Trips** — Trip cards with status (Registration Open/Upcoming/Closed), full detail + registration
7. **Profile** — User info, attendance stats, notifications toggle, logout

### Design System
- **Primary**: Deep Navy `#1e3a6e`
- **Secondary / Gold**: `#c9a84c`
- **Background**: Off-white `#f5f4f0`
- **Success**: Soft Green `#4caf7a`
- **Font**: Inter (400/500/600/700)
- Dark mode supported

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Architecture

- All app data stored in AsyncStorage (offline-first)
- Context providers: `AuthContext` (auth/user), `AppDataContext` (announcements, trips, attendance, QR)
- QR session expires after 10 minutes; timer shows live countdown
- Role-based UI: different tabs/actions shown depending on user role
