# Shortcut - Malta Real Estate Platform

## Overview

Shortcut is a modern real estate platform focused on long-term rental properties in Malta. The application enables daily property uploads via Excel/CSV files, tracks user interactions with properties (owner contact reveals, WhatsApp clicks), and provides a comprehensive admin panel for user management and analytics. Built with React, Express, and PostgreSQL, it features a clean card-based UI with dark/light theme support and mobile-first responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for lightweight client-side routing with paths for home (`/`), property details (`/property/:id`), upload (`/upload`), admin panel (`/admin`), and login (`/login`).

**State Management**: TanStack Query (React Query) for server state management with optimistic updates and cache invalidation. Local state managed with React hooks.

**UI Components**: Shadcn UI component library built on Radix UI primitives with Tailwind CSS for styling. Custom theme system supporting dark/light modes with localStorage persistence.

**Styling Approach**: Tailwind CSS with custom design tokens following a Mediterranean blue color scheme. Mobile-first responsive design using Tailwind's responsive modifiers.

**Form Handling**: React Hook Form with Zod validation for type-safe form schemas.

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API with the following key endpoints:
- `/api/properties` - CRUD operations for properties
- `/api/properties/:id/check-owner` - Reveals owner contact and logs access
- `/api/properties/:id/whatsapp` - Tracks WhatsApp clicks
- `/api/properties/upload` - Batch upload of properties (max 20 per day)
- `/api/auth/login` - Basic authentication
- `/api/users` - Admin-only user management
- `/api/access-logs` - Access tracking and analytics

**Authentication**: Basic HTTP authentication with bcrypt password hashing. Middleware-based auth checking for protected routes with role-based access (admin/editor).

**Rate Limiting**: Express-rate-limit middleware protecting sensitive endpoints (50 check owner requests, 100 WhatsApp clicks per 15 minutes per IP).

**File Processing**: Server-side Excel/CSV parsing using XLSX library, limiting uploads to 20 properties per file.

**Session Management**: Express sessions with in-memory storage (production would use PostgreSQL session store via connect-pg-simple).

### Data Storage

**Database**: PostgreSQL via Neon serverless driver (`@neondatabase/serverless`).

**ORM**: Drizzle ORM for type-safe database queries and schema management.

**Schema Design**:
- `users` table: id, username, password (hashed), role (admin/editor)
- `properties` table: Core property data (type, bedrooms, city, price, availability), owner contact info, features (boolean flags for amenities), upload timestamp, interaction counters (ownerRevealed, whatsappClicks)
- `accessLogs` table: Tracks all user actions (login, check_owner, whatsapp_click) with username, timestamp, action type, and property_id

**Fallback Storage**: In-memory storage implementation (`MemStorage` class) for development/testing without database connection.

**Auto-deletion**: Environment variable `AUTO_DELETE_DAYS` (default 30) controls automatic cleanup of old properties.

### Key Design Patterns

**Separation of Concerns**: Clear separation between client (React), server (Express), and shared code (schemas, types).

**Type Safety**: Full TypeScript coverage with shared types between frontend and backend via `@shared` module.

**Schema Validation**: Zod schemas for runtime validation of API requests and form inputs, generated from Drizzle schemas.

**Error Handling**: Centralized error middleware on Express server with standardized error responses.

**Optimistic UI Updates**: TanStack Query handles optimistic updates and cache invalidation for better UX.

**Middleware Composition**: Layered Express middleware for logging, authentication, authorization, and rate limiting.

## External Dependencies

### Core Infrastructure
- **Neon Database**: PostgreSQL serverless database hosting
- **Replit**: Deployment platform and hosting environment

### Third-Party Libraries
- **Radix UI**: Headless UI component primitives (dialogs, dropdowns, tooltips, etc.)
- **Shadcn UI**: Pre-built component library built on Radix UI
- **TanStack Query**: Server state management and caching
- **Drizzle ORM**: Database ORM and migration management
- **XLSX**: Excel/CSV file parsing for property uploads
- **bcrypt**: Password hashing and authentication
- **Wouter**: Lightweight client-side routing

### API Integrations
- **WhatsApp API**: Deep linking to WhatsApp with pre-filled phone number (`https://api.whatsapp.com/send/?phone=356{ownerPhone}`)

### Asset Services
- **Unsplash**: Default city images via CDN URLs for properties without uploaded images

### Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across entire codebase
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with Autoprefixer

### UI Libraries
- **Lucide React**: Icon library for UI elements
- **React Icons**: Additional icons (WhatsApp logo)
- **Inter Font (Google Fonts)**: Primary typography
- **date-fns**: Date formatting and manipulation

## Replit Environment Setup

### Development Workflow
The project uses a single unified server that handles both the API and frontend:
- **Port**: 5000 (both API and frontend served from this port)
- **Host**: 0.0.0.0 (configured in server/index.ts)
- **Dev Command**: `npm run dev` - Starts Express server with Vite middleware in development mode
- **Vite Configuration**: `allowedHosts: true` is set in server/vite.ts to support Replit's proxy

### Deployment Configuration
- **Deployment Type**: Autoscale (stateless web application)
- **Build Command**: `npm run build` (compiles both Vite frontend and esbuild backend)
- **Run Command**: `npm start` (runs production server from dist/)
- **Output**: Frontend builds to `dist/public/`, backend builds to `dist/index.js`

### Database Setup
The project supports two storage modes:
1. **In-Memory Storage** (default): Uses `MemStorage` class for development without external dependencies
2. **PostgreSQL** (production): Requires `DATABASE_URL` environment variable, uses Drizzle ORM with Neon serverless driver

To switch to PostgreSQL:
1. Create a PostgreSQL database (Replit built-in or Neon)
2. Add `DATABASE_URL` to Replit Secrets (Tools > Secrets in sidebar)
3. Run `npm run db:push` to create tables from schema

### Environment Variables
Configure these in Replit Secrets (recommended) or .env file:
- **DATABASE_URL**: PostgreSQL connection string (required for PostgreSQL mode)
- **AUTO_DELETE_DAYS**: Number of days before auto-deleting old properties (default: 30)
- **PORT**: Server port (default: 5000, automatically set by Replit)

### Default Admin Credentials
- **Username**: admin
- **Password**: admin123
- **Important**: Change password immediately after first login for security!

### Recent Changes
- **2025-10-17**: Initial Replit environment setup
  - Added .gitignore for Node.js project
  - Configured development workflow on port 5000
  - Set up autoscale deployment configuration
  - Verified application runs correctly with in-memory storage
  - Added collapsible filter sections for Location, Bedrooms, and Property Type with expand/collapse arrows
  - Filters show selected count in parentheses (e.g., "Location (2)")
  - Added "Select All" checkbox for Location, Bedrooms, and Property Type filters with border separator
  - Replaced mark-as-rented X icon with Ban (forbidden) icon, aligned vertically with image icon at top right
  - Removed bedrooms display from card body (already shown in title)
  - Added "Studio" option for bedrooms (supports studio apartments from Excel files)
  - Changed bedrooms field from integer to text to support both numbers and "Studio"
  - Studio properties display as "Studio Apartment in [City]" in card titles
  - Studio appears first in bedroom filter list, followed by numbered bedrooms
  - Converted Property Type from search input to collapsible multi-select dropdown
  - Available property types: Apartment, Maisonette, Penthouse, Townhouse
  - Moved feature badges (Pet Friendly, Short Lets, Sharing, Subletting) inside property images
  - Changed feature badge color from gray to purple (bg-purple-600) with white text
  - Feature badges are positioned at bottom-left corner of property images
  - Added sample properties to in-memory storage for testing and demonstration
  - Fixed property card JSX structure for proper layout
  - Updated role system: renamed "editor" to "user_general", added "user_only_all" role with proper visibility filtering
  - Implemented Google Drive image integration:
    - Property cards now display Google Drive processed images (with watermarks/filters applied)
    - Property detail page shows image carousel with navigation buttons and image counter
    - API endpoint `/api/properties/:id/images` serves processed images as base64 data URLs
    - Image click handlers updated to open Google Drive images in new tab
    - Fallback to default city images when no Google Drive images available
    - Legacy "editor" role now mapped to "user_general" permissions for backwards compatibility