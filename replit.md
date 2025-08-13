# CSM Smart Connect

## Overview

CSM Smart Connect is a comprehensive social media management platform specifically designed for Thai local government organizations (อปท.). The application enables government agencies to create, manage, and publish social media posts across multiple platforms (Facebook and LINE) with AI-powered content suggestions, comprehensive template library, and a robust approval workflow system. Built with a modern full-stack architecture, it features a React frontend with Tailwind CSS and shadcn/ui components, an Express.js backend, in-memory storage for rapid development, and integrations with Google Gemini AI and Ayrshare for social media publishing.

## Recent Changes (January 2025)

✓ **Complete Approval Workflow System** - Implemented comprehensive approval process with multi-channel communication (LINE, phone, meeting, email)
✓ **Government Services Integration** - Added dedicated interface for creating service announcements with predefined templates  
✓ **Role-Based Access Control** - Different UI and permissions for staff, supervisors, and managers
✓ **Approval Dashboard** - Real-time approval management interface for supervisors
✓ **Multi-Channel Approval** - Support for LINE, phone, meeting, and email approval workflows
✓ **Test Panel** - Development testing interface for approval workflows

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client application uses React with TypeScript and follows a component-based architecture. The UI is built with shadcn/ui components on top of Tailwind CSS, providing a consistent design system with a Thai government color scheme. The application uses Wouter for client-side routing and TanStack Query for state management and API communication. The frontend is configured with Vite for development and build processes.

### Backend Architecture
The server is built with Express.js using TypeScript and follows a RESTful API design. The application implements a middleware pattern for request logging and error handling. The backend uses an in-memory storage implementation (MemStorage) that implements an IStorage interface, allowing for future database implementations. Route handlers are organized in a separate routes module that registers all API endpoints.

### Data Storage Solutions
The application uses Drizzle ORM with PostgreSQL as the database solution. The schema defines five main entities: users, posts, templates, AI suggestions, and social accounts. The database configuration supports both development and production environments through environment variables. Migration management is handled through Drizzle Kit.

### Authentication and Authorization
The current implementation includes user management structures in the database schema but does not yet implement full authentication middleware. The system is designed to support role-based access control with user roles defined in the database schema.

### Content Management System
The platform includes a template library system with pre-defined post templates categorized by government service types (water services, tax notices, general announcements, emergency alerts, community events, and public health). Templates include usage tracking and can be dynamically applied to new posts.

### Government Services Integration
A dedicated government services interface provides predefined service announcements for common municipal services including water utility maintenance, tax collection, health services, and emergency alerts. The system automatically generates appropriate content with urgency levels, affected areas, contact information, and relevant hashtags for Thai local government communications.

### Approval Workflow System  
Comprehensive approval process supporting multiple communication channels:
- **LINE Integration** - Direct messaging to supervisors with approval links
- **Phone Approval** - Traditional phone-based approval with reference codes
- **Meeting Approval** - In-person meeting approval tracking
- **Email Approval** - Email-based approval with content preview
- **Role-Based Access** - Different interfaces for staff, supervisors, and managers
- **Real-time Dashboard** - Live approval queue management for supervisors

### AI Integration
The system integrates with Google Gemini AI to provide intelligent content suggestions. The AI service analyzes post content and category context to generate three types of suggestions: content improvements, hashtag recommendations, and structural enhancements. All suggestions are tailored for Thai government communications standards.

### Social Media Publishing
Integration with Ayrshare API enables automated posting to multiple social media platforms. The system supports scheduling posts, tracking publication status, and handling platform-specific formatting. Posts can include media attachments and are tracked through their entire lifecycle from draft to published.

### Mobile-First Design
The frontend implements a responsive design with mobile navigation components and touch-friendly interfaces. The application uses CSS custom properties for consistent theming and supports both Thai and English fonts through Google Fonts integration.

## External Dependencies

### Core Framework Dependencies
- **React 18** with TypeScript for the frontend application
- **Express.js** for the backend REST API server
- **Vite** for frontend build tooling and development server
- **Node.js** runtime environment with ES modules support

### Database and ORM
- **PostgreSQL** as the primary database (configured via DATABASE_URL)
- **Drizzle ORM** for database schema definition and query building
- **@neondatabase/serverless** for database connectivity
- **Drizzle Kit** for database migrations and schema management

### UI and Styling
- **Tailwind CSS** for utility-first styling framework
- **Radix UI** components library for accessible UI primitives
- **shadcn/ui** component system built on Radix UI
- **Lucide React** for icon components
- **Google Fonts** (Sarabun, Inter, DM Sans, Fira Code, Geist Mono) for typography

### State Management and Data Fetching
- **TanStack React Query** for server state management and caching
- **Wouter** for lightweight client-side routing
- **React Hook Form** with Zod resolvers for form management

### AI and External Services
- **Google Generative AI (@google/genai)** for content suggestions and improvements
- **Ayrshare API** for multi-platform social media publishing
- **Environment variables** for API key management (GEMINI_API_KEY, AYRSHARE_API_KEY)

### Development and Build Tools
- **TypeScript** for type safety across the entire application
- **PostCSS** with Autoprefixer for CSS processing
- **ESBuild** for production server bundling
- **Replit integration** tools for development environment

### Utilities and Validation
- **Zod** for schema validation and type inference
- **date-fns** for date manipulation and formatting
- **clsx** and **class-variance-authority** for conditional CSS classes
- **nanoid** for generating unique identifiers