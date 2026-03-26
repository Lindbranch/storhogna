# Storhogna House Constitution

<!-- Sync Impact Report: Initial Creation (v1.0.0)
  - NEW Constitution v0.0.0 → v1.0.0 (MINOR: initial project establishment)
  - Core Principles (5): Photography-First Aesthetics, Mobile-First Design, Performance Above All, Content-Driven Architecture, Type Safety & Code Quality
  - Section 2: Tech Stack (non-negotiable)
  - Section 3: Architecture & Code Quality Standards
  - Templates to update: plan-template.md, spec-template.md, tasks-template.md, checklist-template.md
-->

## Core Principles

### I. Photography-First Aesthetics

The website must make Storhogna look stunning. Photography is the hero—every page layout prioritizes high-quality imagery. Design aesthetic follows nature-inspired, minimal Scandinavian principles: clean whites, warm wood tones, muted greens. No clutter. Content must feel like an experience, not a transaction.

### II. Mobile-First Design

Many guests will browse on phones. Design and develop mobile interface first, then scale to desktop. All interactive elements must be thumb-friendly and readable at small viewports. Test on real devices before considering a feature "done."

### III. Performance Above All

Speed is non-negotiable. Landing page must load without layout shift or loading spinners. Static pages render at build time wherever possible. Real-time data (availability, prices) loads asynchronously without blocking paint. Monitor and optimize Core Web Vitals continuously.

### IV. Content-Driven Architecture

Sanity.io is the source of truth for all user-facing copy, photography, pricing, and house information. Components never contain hardcoded content. Marketing team can update copy, pricing, and photos without engineering involvement. Admin panel lives at `/studio`.

### V. Type Safety & Code Quality

TypeScript in strict mode everywhere. Zod validates all form inputs and API boundaries. Components are small, focused, and composable. Variable and function names must be meaningful—code should read like prose. Every Stripe webhook must be idempotent.

## Tech Stack (Non-Negotiable)

- **Framework**: Next.js with App Router and React Server Components
- **Styling**: Tailwind CSS + shadcn/ui
- **CMS**: Sanity.io (content, photos, pricing, house info)
- **Database**: Supabase (Postgres) for bookings and availability
- **Auth**: Supabase Auth for admin access
- **Payments**: Stripe (SEK, Swedish cards)
- **Email**: Resend for transactional emails (confirmations, reminders)
- **Hosting**: Vercel

## Architecture & Code Quality Standards

### React Server Components & Static Generation

- Prefer React Server Components by default. Use `use client` only when necessary (interactivity, browser APIs, state).
- Generate static pages at build time wherever possible. Dynamic routes only for booking flow.
- All booking logic lives in Next.js API routes or Server Actions.

### Validation & Type Safety

- Zod schemas for all form validation and API input validation.
- TypeScript strict mode enforced.
- No `any` types without documented justification.

### Code Style

- No inline styles—Tailwind classes only.
- Components must be small, focused, and composable.
- Meaningful variable and function names.
- Single responsibility per function/component.

### Data & Payments

- Supabase Postgres is source of truth for availability and reservations.
- Every Stripe webhook must be idempotent (safe to retry).
- Transactional emails via Resend for confirmations, reminders, receipt.

## Key Features

1. Landing page with full-screen photo hero, house description, amenities
2. Availability calendar with real-time booking
3. Stripe-powered checkout with SEK pricing
4. Booking confirmation emails via Resend
5. Photo gallery managed via Sanity
6. Guest info / FAQ page managed via Sanity
7. Admin panel via Sanity Studio at /studio

## Out of Scope (for now)

- Multi-language support
- Reviews/ratings system
- Multiple properties

## Governance

This Constitution supersedes all other practices and is the canonical source for development standards.

**Amendment Process**: Constitution changes require clear justification, documentation of rationale, and approval from project leadership. All PRs must verify compliance with active principles. Use this document as the reference for code review, architecture decisions, and feature scope.

**Compliance Review**: Quarterly review of adherence to principles. Flag violations during code review—complexity and edge cases must be justified against stated principles.

**Versioning**: Follow semantic versioning—MAJOR for principle removals/redefinitions, MINOR for new/expanded principles, PATCH for clarifications/wording.

**Version**: 1.0.0 | **Ratified**: 2026-03-26 | **Last Amended**: 2026-03-26
