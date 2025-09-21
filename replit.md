# Falcon Alert - Crypto Price Alerts Platform

## Overview

Falcon Alert is a cryptocurrency price alert platform that enables users to set up and manage price notifications for various cryptocurrencies. The application provides a clean, utility-focused interface for tracking crypto prices and receiving alerts when target prices are reached. Built with a modern tech stack including React, TypeScript, and Express, the platform emphasizes speed, clarity, and reliability for crypto traders and enthusiasts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Styling**: Tailwind CSS with a comprehensive design system using shadcn/ui components
- **State Management**: React Query (TanStack Query) for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Animation**: Framer Motion for smooth transitions and micro-interactions
- **Theme System**: Dark/light mode support with CSS custom properties and Tailwind variants

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for end-to-end type safety
- **Development**: tsx for TypeScript execution in development
- **Build System**: esbuild for production builds with ESM module format
- **Session Management**: Prepared for PostgreSQL session storage with connect-pg-simple

### Database Layer
- **ORM**: Drizzle ORM for type-safe database interactions
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Validation**: Zod integration for runtime type validation

### Design System
- **Component Library**: shadcn/ui with Radix UI primitives for accessibility
- **Color Scheme**: Purple-based brand colors (#8C52FF primary) with semantic color tokens
- **Typography**: Inter font family via Google Fonts CDN
- **Layout**: Mobile-first responsive design with Tailwind's utility classes
- **Animation**: Consistent micro-interactions and state transitions

### Development Tools
- **Build Tool**: Vite for fast development and optimized production builds
- **Type Checking**: Strict TypeScript configuration with path mapping
- **Code Quality**: ESLint and Prettier integration (implied by TypeScript setup)
- **Development Experience**: Hot module replacement and error overlays

## External Dependencies

### Core Services
- **CoinGecko API**: Cryptocurrency price data and market information (planned integration)
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **SendGrid**: Email notification service for price alerts

### Authentication
- **Magic Link Authentication**: Planned implementation for passwordless user login
- **Session Storage**: PostgreSQL-backed sessions for persistent authentication

### UI Components
- **Radix UI**: Comprehensive primitive components for accessibility and behavior
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter and additional font families for typography

### Development Infrastructure
- **Replit**: Development environment with integrated tooling and deployment
- **Vite Plugins**: Runtime error handling and development cartographer for Replit integration

### Notification Services
- **Email**: SendGrid integration for reliable email delivery
- **SMS**: Planned integration for multi-channel alert notifications

### Data Validation
- **Zod**: Runtime type validation for API inputs and form handling
- **React Hook Form**: Form state management with validation integration