# Indian Wedding Invitation Website

## Overview

A personalized Indian wedding invitation website for Vaibhav Arekar and Dr. Swapnali Dhanmeher's wedding celebration. The application features an admin portal for the groom and bride to manage invitees and a beautiful, responsive wedding invitation page with RSVP capabilities. Guests receive unique encrypted invitation links that display personalized content based on who invited them (groom or bride side) and can optionally book accommodation for the wedding events.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**Routing**: Wouter for client-side routing with the following key routes:
- `/` and `/admin/login` - Admin authentication
- `/admin/dashboard` - Invitation management dashboard
- `/admin/add-invitee` - Form to create new invitees
- `/invite/:encryptedId` - Personalized wedding invitation page

**UI Component Library**: Shadcn UI (New York style) with Radix UI primitives, providing a comprehensive set of accessible components including forms, dialogs, cards, tables, and toasts

**Styling**: Tailwind CSS with custom Indian wedding-themed color palette (deep reds, golds, and warm neutrals) and custom font families (Playfair Display for serif, Dancing Script for cursive/script styling)

**State Management**: TanStack Query (React Query) for server state management with custom query client configuration

**Form Handling**: React Hook Form with Zod schema validation for type-safe form inputs

**Design Pattern**: Component-based architecture with reusable UI components and custom business components (Carousel, StickyHeader)

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API structure with the following endpoints:
- `/api/auth/*` - Authentication endpoints (login, logout, session check)
- `/api/invitees/*` - Invitee CRUD operations
- `/api/rsvp/*` - RSVP submission and retrieval

**Session Management**: Express-session middleware with cookie-based sessions (24-hour expiration)

**Security Features**: 
- Bcrypt for password hashing
- Crypto module for invitation link encryption/decryption using AES-256-CBC cipher
- Session-based authentication with HTTP-only cookies
- CSRF protection through session secrets

**Development Setup**: Vite middleware integration for HMR during development, with separate production build process using esbuild for server bundling

### Data Storage

**ORM**: Drizzle ORM with PostgreSQL dialect

**Database Connection**: Neon Database serverless PostgreSQL adapter (@neondatabase/serverless)

**Schema Design**:
- `users` table - Admin accounts (groom and bride) with role-based access
- `invitees` table - Guest information with encrypted IDs, invitation preferences (allowStay, allowPlusOne), and relationship tracking
- `rsvps` table - Guest responses including attendance confirmation, guest count, accommodation needs, and stay details (stored as JSONB)

**Migration Strategy**: Drizzle Kit for schema migrations with PostgreSQL-specific configuration

**Storage Implementation**: Dual storage approach with in-memory storage (MemStorage class) for development/testing and database persistence for production. Storage interface (IStorage) abstracts data access layer for flexibility.

### Authentication and Authorization

**Authentication Method**: Session-based authentication using username/password credentials

**Admin Credentials**:
- Groom: username "groom", password "groom123"
- Bride: username "bride", password "bride123"

**User Roles**: Two predefined admin roles (groom and bride) with separate invitation lists

**Password Security**: Bcrypt hashing with salt rounds for secure password storage

**Session Persistence**: Express-session with configurable secret and cookie settings

**Access Control**: Middleware-based authentication checks on protected routes, ensuring users can only access their own invitee lists

### External Dependencies

**UI Component Libraries**:
- Radix UI component primitives (20+ components including dialogs, dropdowns, popovers)
- Shadcn UI configuration for consistent design system
- Class Variance Authority (CVA) for variant-based component styling

**Database & ORM**:
- Neon Database serverless PostgreSQL
- Drizzle ORM with PostgreSQL dialect
- Drizzle Kit for migrations

**Form & Validation**:
- React Hook Form for form state management
- Zod for schema validation
- @hookform/resolvers for integration

**Authentication & Security**:
- Bcrypt for password hashing
- Express-session for session management
- Connect-pg-simple for PostgreSQL session store
- Crypto (Node.js built-in) for encryption

**Development Tools**:
- Vite with React plugin
- Replit-specific plugins (runtime error overlay, cartographer, dev banner)
- TypeScript for type safety
- ESBuild for production bundling

**Utility Libraries**:
- date-fns for date formatting
- clsx and tailwind-merge for className management
- wouter for lightweight routing
- nanoid for unique ID generation

**Asset Management**: Image assets stored in `attached_assets` directory and imported directly in React components using Vite's asset handling