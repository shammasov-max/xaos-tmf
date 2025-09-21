# XAOS Project Structure

```
xaos/
├── web/                        # Next.js frontend application
│   ├── app/
│   │   ├── api/               # BFF API routes
│   │   ├── editor/            # Node editor pages
│   │   └── spreadsheet/       # Spreadsheet pages
│   ├── components/
│   │   ├── node-editor/
│   │   └── spreadsheet/
│   ├── lib/
│   │   ├── api-client/        # Client for core API
│   │   ├── tmf/               # TMF utilities
│   │   └── validation/
│   ├── package.json
│   └── tsconfig.json
│
├── core/                       # Node.js backend service
│   ├── src/
│   │   ├── api/               # Express/Fastify REST API
│   │   ├── formula-engine/    # SQL-like formula parser & executor
│   │   ├── spreadsheet/       # Spreadsheet operations
│   │   ├── tmf-adapter/       # TMF integration logic
│   │   ├── export/            # CSV/XLS export utilities
│   │   ├── database/          # Database layer
│   │   │   ├── prisma/        # Prisma client
│   │   │   └── repositories/
│   │   └── cache/             # Redis/memory cache
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                     # Shared types between web and core
│   ├── src/
│   │   ├── types/             # Common TypeScript types
│   │   └── tmf/               # TMF type definitions
│   ├── package.json
│   └── tsconfig.json
│
├── docker/
│   ├── docker-compose.yml     # PostgreSQL, Redis
│   ├── Dockerfile.web
│   └── Dockerfile.core
│
├── scripts/                    # Dev and build scripts
│   ├── dev.sh                 # Start both projects
│   └── build.sh
│
└── docs/
    ├── TMF_INTEGRATION.md
    └── API.md
```

## Technology Stack (Updated for MVP)

### Full Node.js/TypeScript Stack
- **Next.js 14+** - Full-stack framework with App Router
- **TypeScript** - Type safety across the entire codebase
- **Prisma** - Type-safe ORM for PostgreSQL
- **Bull/BullMQ** - Job queues for background tasks (if needed)

### Frontend Libraries
- **React Flow** - Node editor visualization
- **TanStack Table** - Spreadsheet interface
- **Tailwind CSS + shadcn/ui** - UI components
- **Zod** - Runtime validation

### Backend Core (Node.js)
- **Formula Engine**: Custom TypeScript implementation
- **alasql** or **arquero** - For SQL-like operations on data
- **ExcelJS** - Excel file generation
- **csv-parse/csv-stringify** - CSV operations
- **node-cache** or **ioredis** - Caching layer

### Database: PostgreSQL + Redis
- **PostgreSQL**: Main data storage with JSONB support
- **Redis**: Caching and session management
- **Prisma**: ORM for type-safe database operations

### Why Node.js for MVP
- Single language across entire stack
- Faster development with team's existing Node.js expertise
- Easier debugging and maintenance
- Good enough performance for 1-10 concurrent users
- Can migrate critical paths to Rust later if needed

### TMF Integration
- Generic adapter pattern for various TMF standards
- Configuration-based node definitions
- Extensible for future TMF API support