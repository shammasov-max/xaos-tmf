# XAOS Project Documentation

## Overview

XAOS is a dual-component system featuring a TMF-ready node editor and high-performance spreadsheet with SQL-like formulas. Built for 1-10 users handling hundreds of rows with up to 10 columns.

## Architecture

Two independent npm projects:
- `web/` - Next.js frontend application
- `core/` - Node.js backend API

**No monorepo, no shared code between projects.**

## Tech Stack

### Backend (core/)
- Node.js + TypeScript
- Express.js API framework
- PostgreSQL database
- Redis caching layer
- CSV/XLS export libraries

### Frontend (web/)
- Next.js + TypeScript
- React for UI components
- TanStack Query for data fetching
- Tailwind CSS for styling

## Project Requirements

### 1. TMF-Ready Node Editor
- Generic TMF support through configuration
- Configuration-based approach (no visual programming)
- Node types:
  - Data processing nodes
  - API call nodes
  - Conditional logic nodes
- JSON-based node configurations

### 2. High-Performance Spreadsheet
- SQL-like formula support
- Operations: SELECT, WHERE, GROUP BY, ORDER BY, JOIN
- Nested SQL queries support
- Real-time calculation engine
- Auto-save every 10 seconds
- Frontend validation before save

### 3. Scale Requirements
- 1-10 concurrent users
- Hundreds of rows per spreadsheet
- Maximum 10 columns per spreadsheet
- Sub-second response times

### 4. Export Features
- CSV export
- XLS/XLSX export
- Configurable export templates

## Database Schema

### PostgreSQL Tables

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Spreadsheets table
CREATE TABLE spreadsheets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    schema_config JSONB NOT NULL, -- Column definitions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Spreadsheet data table
CREATE TABLE spreadsheet_data (
    id SERIAL PRIMARY KEY,
    spreadsheet_id INTEGER REFERENCES spreadsheets(id) ON DELETE CASCADE,
    row_index INTEGER NOT NULL,
    column_name VARCHAR(100) NOT NULL,
    value TEXT,
    formula TEXT, -- SQL-like formula if applicable
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(spreadsheet_id, row_index, column_name)
);

-- Node editor configurations
CREATE TABLE node_configurations (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    node_type VARCHAR(100) NOT NULL, -- 'data_processing', 'api_call', 'conditional'
    configuration JSONB NOT NULL, -- TMF configuration
    position_x INTEGER DEFAULT 0,
    position_y INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Node connections
CREATE TABLE node_connections (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    source_node_id INTEGER REFERENCES node_configurations(id) ON DELETE CASCADE,
    target_node_id INTEGER REFERENCES node_configurations(id) ON DELETE CASCADE,
    source_port VARCHAR(100),
    target_port VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Auto-save tracking
CREATE TABLE auto_saves (
    id SERIAL PRIMARY KEY,
    spreadsheet_id INTEGER REFERENCES spreadsheets(id) ON DELETE CASCADE,
    save_data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Redis Cache Structure

```
# User sessions
user:session:{session_id} -> user_data (TTL: 24h)

# Spreadsheet cache
spreadsheet:data:{spreadsheet_id} -> spreadsheet_data (TTL: 1h)

# Formula calculation cache
formula:result:{spreadsheet_id}:{cell_id} -> calculated_value (TTL: 30min)

# Node execution cache
node:result:{node_id}:{input_hash} -> execution_result (TTL: 15min)
```

## API Endpoints

### Authentication
```
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/register
GET  /api/auth/me
```

### Projects
```
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
DELETE /api/projects/:id
```

### Spreadsheets
```
GET    /api/projects/:projectId/spreadsheets
POST   /api/projects/:projectId/spreadsheets
GET    /api/spreadsheets/:id
PUT    /api/spreadsheets/:id
DELETE /api/spreadsheets/:id
POST   /api/spreadsheets/:id/auto-save
GET    /api/spreadsheets/:id/export/csv
GET    /api/spreadsheets/:id/export/xlsx
```

### Spreadsheet Data
```
GET    /api/spreadsheets/:id/data
PUT    /api/spreadsheets/:id/data
POST   /api/spreadsheets/:id/data/validate
POST   /api/spreadsheets/:id/data/calculate
```

### Node Editor
```
GET    /api/projects/:projectId/nodes
POST   /api/projects/:projectId/nodes
GET    /api/nodes/:id
PUT    /api/nodes/:id
DELETE /api/nodes/:id
POST   /api/nodes/:id/execute
```

### Node Connections
```
GET    /api/projects/:projectId/connections
POST   /api/projects/:projectId/connections
PUT    /api/connections/:id
DELETE /api/connections/:id
```

## Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Git

### Backend Setup (core/)

```bash
cd core/
npm init -y
npm install express cors helmet morgan compression
npm install @types/node @types/express typescript ts-node nodemon
npm install pg redis bcryptjs jsonwebtoken
npm install @types/pg @types/bcryptjs @types/jsonwebtoken
npm install xlsx csv-parser csv-writer
npm install dotenv joi
npm install --save-dev jest @types/jest supertest @types/supertest

# Create tsconfig.json
npx tsc --init

# Setup environment
cp .env.example .env
# Configure DATABASE_URL, REDIS_URL, JWT_SECRET

# Run migrations
npm run migrate

# Start development server
npm run dev
```

### Frontend Setup (web/)

```bash
cd web/
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
npm install @tanstack/react-query axios
npm install @types/node
npm install lucide-react @radix-ui/react-select
npm install react-hook-form @hookform/resolvers zod

# Start development server
npm run dev
```

### Database Setup

```bash
# PostgreSQL setup
createdb xaos_development
psql xaos_development < migrations/001_initial_schema.sql

# Redis setup (default configuration)
redis-server
```

## Configuration Examples

### Node Type Configurations

#### Data Processing Node
```json
{
  "type": "data_processing",
  "name": "Filter Rows",
  "inputs": {
    "data": {
      "type": "spreadsheet_range",
      "required": true
    },
    "condition": {
      "type": "sql_where_clause",
      "required": true
    }
  },
  "outputs": {
    "filtered_data": {
      "type": "spreadsheet_range"
    }
  },
  "processing": {
    "operation": "filter",
    "sql_template": "SELECT * FROM input_data WHERE {condition}"
  }
}
```

#### API Call Node
```json
{
  "type": "api_call",
  "name": "Fetch External Data",
  "inputs": {
    "endpoint": {
      "type": "string",
      "required": true
    },
    "parameters": {
      "type": "object",
      "required": false
    }
  },
  "outputs": {
    "response_data": {
      "type": "json"
    },
    "status_code": {
      "type": "number"
    }
  },
  "api_config": {
    "method": "GET",
    "headers": {
      "Content-Type": "application/json"
    },
    "timeout": 30000
  }
}
```

#### Conditional Node
```json
{
  "type": "conditional",
  "name": "If-Then-Else",
  "inputs": {
    "condition": {
      "type": "boolean_expression",
      "required": true
    },
    "true_value": {
      "type": "any",
      "required": true
    },
    "false_value": {
      "type": "any",
      "required": true
    }
  },
  "outputs": {
    "result": {
      "type": "any"
    }
  },
  "logic": {
    "evaluation": "javascript",
    "expression_template": "{condition} ? {true_value} : {false_value}"
  }
}
```

### SQL Formula Examples

```sql
-- Basic selection
SELECT name, age FROM users WHERE age > 25

-- Aggregation
SELECT department, COUNT(*) as employee_count
FROM employees
GROUP BY department

-- Nested query
SELECT * FROM products
WHERE price > (SELECT AVG(price) FROM products)

-- Join operation
SELECT u.name, p.title
FROM users u
JOIN posts p ON u.id = p.user_id
WHERE p.created_at > '2024-01-01'
```

## Development Workflow

### 1. Setup Development Environment
```bash
# Clone repository
git clone <repository-url>
cd xaos

# Setup backend
cd core/
cp .env.example .env
npm install
npm run migrate
npm run dev

# Setup frontend (new terminal)
cd ../web/
npm install
npm run dev
```

### 2. Testing Strategy
```bash
# Backend tests
cd core/
npm test
npm run test:watch
npm run test:coverage

# Frontend tests
cd web/
npm test
npm run test:e2e
```

### 3. Auto-save Implementation
- Frontend: Save every 10 seconds using setInterval
- Validation: Client-side validation before API call
- Conflict resolution: Last-write-wins with timestamp comparison
- Error handling: Retry failed saves with exponential backoff

### 4. Performance Considerations
- Redis caching for frequently accessed data
- Database indexing on foreign keys and query columns
- Lazy loading for large datasets
- Debounced formula calculations
- Connection pooling for database connections

## Security Considerations

- JWT-based authentication
- Input validation using Joi schemas
- SQL injection prevention via parameterized queries
- CORS configuration for cross-origin requests
- Rate limiting on API endpoints
- Environment variable management for secrets

## Deployment

### Production Environment Variables
```
# core/.env.production
DATABASE_URL=postgresql://user:pass@host:5432/xaos_production
REDIS_URL=redis://host:6379
JWT_SECRET=your-production-secret
NODE_ENV=production
PORT=3001

# web/.env.production
NEXT_PUBLIC_API_URL=https://api.yoursite.com
```

### Docker Configuration (Optional)
```dockerfile
# core/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]

# web/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Support and Maintenance

### Monitoring
- API response time monitoring
- Database query performance tracking
- Redis cache hit rates
- Auto-save success/failure rates

### Backup Strategy
- Daily PostgreSQL backups
- Redis persistence configuration
- File export backup retention

### Scaling Considerations
- Horizontal scaling via load balancers
- Database read replicas for heavy read workloads
- Redis clustering for cache scaling
- CDN for static asset delivery

---

This documentation serves as the single source of truth for the XAOS project architecture, implementation details, and development workflow.