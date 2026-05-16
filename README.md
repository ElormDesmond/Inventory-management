# Inventory Management System Overview

This application is a robust and high performance inventory management tool designed for low latency and high data integrity. It provides a comprehensive administrative interface for tracking stock levels and system activities and business analytics.

## Backend Architecture

The server side of the application is built using several core technologies chosen for their performance characteristics. The Go programming language serves as the foundation using the Fiber framework for ultra fast routing and minimal memory overhead. Database interactions are managed through SQLC which generates type safe Go code from raw SQL queries to ensure maximum throughput and reliability. PostgreSQL is used as the primary data store with optimized schemas and indexing for rapid data retrieval.

## Frontend Development

The user interface is a single page application built with React 19. It utilizes TanStack Query for server state management and asynchronous data fetching. This architecture enables optimistic UI updates which ensure that inventory changes reflect instantly in the interface before the backend confirms the operation. Tailwind CSS 4.0 provides a minimalist and professional slate and emerald aesthetic while Framer Motion handles smooth transitions and interactive elements.

## Stock Keeping Unit Functionality

The Stock Keeping Unit or SKU system is a fundamental component of the inventory logic. Every product is assigned a unique alphanumeric code that identifies it specifically within the database. This system allows for precise tracking of stock levels across different categories and brands. The application features a custom visual barcode generator that maps SKU character codes to unique graphical patterns. This provides a quick visual identifier for administrators and ensures that data entry remains consistent and free of duplication.

## Key Features

The system includes several enterprise grade capabilities. Full record management allows for creating and viewing and updating and deleting inventory items. A secure login portal protects the administrative dashboard from unauthorized access. Real time system logs provide a detailed audit trail of every modification made to the inventory. Visual analytics provide immediate insight into total valuation and stock percentages and critical alerts. Bulk operations support the importing and exporting of large datasets via CSV files to streamline data management tasks.

## How to Run Locally

### Prerequisites

You must have Docker and Go 1.22 and Node.js installed on your machine.

### Step 1: Database Setup

Navigate to the project root and start the PostgreSQL container:

```bash
docker compose up -d
```

### Step 2: Backend Startup

Navigate to the root directory and run the Go server:

```bash
go run main.go
```

The API will be available at http://localhost:9999.

### Step 3: Frontend Startup

Navigate to the client directory and install dependencies and start the development server:

```bash
cd client
npm install
npm run dev -- --port 5173
```

The dashboard will be available at http://localhost:5173. Use the credentials Admin and admin123 to log in.
