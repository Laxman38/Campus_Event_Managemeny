# Campus Event Management System - Design Document

## Executive Summary

This document presents design for a Campus Event Management Platform built using Node.js, Express.js, and MySQL. The system addresses the core challenge of managing events across multiple educational institutions while providing robust reporting and analytics capabilities.

The platform supports 50+ colleges, each managing 500+ students and 20+ events per semester, with a focus on scalability, data integrity, and user experience.

## System Architecture

### Technology Stack
- Backend: Node.js with Express.js
- Database: MySQL
- Security: Helmet.js, CORS, Express Rate Limiter, Express Validator
- Logging: Winston with structured logging and file rotation
- Development: Nodemon, Jest for testing

### Architectural Pattern
The system follows a Model-View-Controller (MVC) pattern with clear separation of concerns:
- Models: Handle database operations and business logic
- Controllers: Manage HTTP requests and responses
- Routes: Define API endpoints and validation rules
- Middleware: Handle cross-cutting concerns (authentication, logging, error handling)

## Database Design

### Entity Relationship Model

The system uses a normalized relational database design optimized for performance and data integrity with 6 main tables: colleges, students, events, registrations, attendance, and feedback.

Key design decisions:
- Global unique IDs to prevent cross-college conflicts
- Enum constraints for event types and statuses
- Comprehensive indexing for performance
- Database views for complex analytics
- Cascading deletes for data integrity

## API Design

### RESTful Architecture
The API follows REST principles with consistent response formats and comprehensive validation.

Core endpoints include:
- Event management with flexible filtering
- Student operations with participation analytics  
- Attendance tracking with bulk operations
- Feedback collection and analysis
- Advanced reporting with BONUS filtering capabilities

## BONUS Features Implementation

### 1. Top 3 Most Active Students
Multi-factor scoring algorithm considering attendance rates, event participation, and feedback contribution.

### 2. Flexible Event Filtering  
Advanced filtering by event type, college, participation thresholds, date ranges with custom sorting.

### 3. UI Wireframes
Professional mockups for student mobile app and admin web portal ready for development.
