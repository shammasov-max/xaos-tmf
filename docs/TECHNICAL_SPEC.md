# XAOS Technical Specification

## Spreadsheet Engine Features

### SQL-like Operations Support
The spreadsheet supports basic SQL syntax for data manipulation:

```sql
-- Example formula in a cell:
=SELECT SUM(A2:A10) WHERE B2:B10 > 100
=SELECT A, B FROM RANGE(A1:C100) WHERE C LIKE '%pattern%'
```

### Supported Operations (MVP)
- **Aggregations**: SUM, AVG, COUNT, MIN, MAX
- **Filtering**: WHERE conditions with comparison operators
- **Grouping**: GROUP BY single column
- **Sorting**: ORDER BY ASC/DESC
- **Joins**: Simple INNER JOIN between ranges

### Formula Engine Architecture (TypeScript)
```typescript
// Core calculation engine structure
export class FormulaEngine {
  private parser: SqlFormulaParser;
  private executor: FormulaExecutor;
  private cache: NodeCache | RedisCache;

  constructor(cacheStrategy: 'memory' | 'redis') {
    this.parser = new SqlFormulaParser();
    this.executor = new FormulaExecutor();
    this.cache = cacheStrategy === 'redis'
      ? new RedisCache()
      : new NodeCache({ stdTTL: 10 });
  }
}
```

### Implementation Libraries
- **alasql** - JavaScript SQL database for formula execution
- **chevrotain** - Parser builder for custom SQL-like syntax (if needed)
- **node-cache** - In-memory caching for single instance
- **ioredis** - Redis client for distributed caching

## Database Schema

### PostgreSQL Tables

```sql
-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    tmf_config JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Node editor configurations
CREATE TABLE node_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    config JSONB NOT NULL,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spreadsheet data
CREATE TABLE spreadsheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    data JSONB NOT NULL, -- Stores cell data as JSON
    formulas JSONB,      -- Stores formula definitions
    metadata JSONB,      -- Column types, validation rules
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-save snapshots
CREATE TABLE snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spreadsheet_id UUID REFERENCES spreadsheets(id) ON DELETE CASCADE,
    snapshot_data JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_spreadsheets_project ON spreadsheets(project_id);
CREATE INDEX idx_snapshots_created ON snapshots(spreadsheet_id, created_at DESC);
```

## API Endpoints

### REST API Structure

#### Node Editor
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id/nodes` - Get node configuration
- `PUT /api/projects/:id/nodes` - Update node configuration
- `POST /api/projects/:id/validate` - Validate TMF configuration

#### Spreadsheet
- `GET /api/spreadsheets/:id` - Get spreadsheet data
- `PUT /api/spreadsheets/:id/cells` - Update cells
- `POST /api/spreadsheets/:id/calculate` - Execute formulas
- `POST /api/spreadsheets/:id/export` - Export to CSV/XLS
- `GET /api/spreadsheets/:id/snapshots` - Get auto-save history

## Performance Specifications

### Target Metrics
- **Response time**: < 100ms for cell updates
- **Formula calculation**: < 500ms for 1000 cells
- **Auto-save**: Non-blocking, < 50ms
- **Export**: < 2s for 10 columns × 500 rows

### Optimization Strategies
1. **Caching**: node-cache or Redis with 10s TTL
2. **Batch Updates**: Group cell updates in 100ms windows
3. **Lazy Evaluation**: Calculate only visible cells first
4. **Connection Pooling**: Prisma connection pool size: 10
5. **Worker Threads**: Use Node.js worker threads for heavy calculations

## Export Functionality

### CSV Export
- Standard CSV format with proper escaping
- UTF-8 encoding with BOM for Excel compatibility

### XLS Export (Legacy Excel)
- Using `exceljs` for .xlsx generation
- Support for formulas, formatting, and multiple sheets
- Maximum 65,536 rows (Excel 97-2003 compatibility)