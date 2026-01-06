# ANIVIBE - Procedural Anime Music Visualizer

## Overview

ANIVIBE is a procedural anime music visualizer web application that creates cinematic, beat-synchronized visual experiences. Users select from preset audio tracks, and the app generates animated visual sequences featuring anime-style aesthetics, particle effects, and post-processing filters synchronized to the music.

The application follows a full-stack TypeScript architecture with React frontend and Express backend, using PostgreSQL for session tracking and Drizzle ORM for database operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with custom cyberpunk/neon theme variables
- **Animation**: Framer Motion for complex cinematic animations
- **UI Components**: shadcn/ui component library (Radix primitives)
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend is organized as:
- `client/src/pages/` - Route components (Home, Experience)
- `client/src/components/` - Reusable components including UI primitives and visual elements
- `client/src/hooks/` - Custom React hooks for sessions and utilities
- `client/src/lib/` - Query client configuration and utilities

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **API Design**: REST endpoints with Zod validation schemas
- **Session Tracking**: Logs playback sessions with track info and settings

The backend is organized as:
- `server/index.ts` - Express app setup and middleware
- `server/routes.ts` - API route handlers
- `server/storage.ts` - Database access layer
- `server/db.ts` - Database connection pool

### Shared Code
- `shared/schema.ts` - Drizzle table definitions and Zod schemas
- `shared/routes.ts` - API route definitions with input/output types
- `shared/tracks.ts` - Audio track metadata

### Visual System
The experience page uses a sequencer-driven approach:
- **SequencerEngine**: Controls playback phases (intro, buildup, drop, outro) and audio analysis
- **Environment**: Canvas-based particle system (rain effects) that reacts to music intensity
- **AnimeCharacter**: Animated character display with phase-based effects
- **PostProcessing**: Visual overlays (vignette, scanlines, grain, chromatic aberration)

### Build System
- Development: `tsx` for running TypeScript directly
- Production: Vite builds frontend to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Database migrations: Drizzle Kit with `db:push` command

## External Dependencies

### Database
- **PostgreSQL**: Primary data store accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with schema defined in `shared/schema.ts`
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Frontend Libraries
- **@tanstack/react-query**: Async state management for API calls
- **framer-motion**: Animation library for visual effects
- **Radix UI primitives**: Accessible component foundations
- **Tailwind CSS**: Utility-first styling with custom theme

### Audio
- Placeholder audio from SoundHelix (external MP3 URLs in `shared/tracks.ts`)
- Web Audio API for real-time audio analysis in the sequencer

### Assets
- Unsplash images for character and background textures
- Google Fonts: Outfit, Space Grotesk, Architects Daughter, Fira Code, Geist Mono