# Docker Configuration

This directory contains the Docker configuration for the XAOS project development environment.

## Services

- **PostgreSQL 15**: Database server running on port 5432
- **Redis 7**: Cache and session store running on port 6379

## Quick Start

1. Copy `.env.example` to `.env` in the project root and configure your environment variables
2. Run the development environment:
   - **Windows**: `scripts\dev.cmd`
   - **Git Bash/Linux**: `scripts/dev.sh`

## Manual Docker Operations

### Start services only
```bash
cd docker
docker-compose up -d
```

### Stop services
```bash
cd docker
docker-compose down
```

### View logs
```bash
cd docker
docker-compose logs -f
```

### Rebuild services
```bash
cd docker
docker-compose up -d --build
```

## Data Persistence

- PostgreSQL data is persisted in the `postgres_data` Docker volume
- Redis data is persisted in the `redis_data` Docker volume

## Environment Variables

The following environment variables can be configured in your `.env` file:

- `POSTGRES_USER`: Database username (default: xaos)
- `POSTGRES_PASSWORD`: Database password (default: xaos_dev_password)
- `POSTGRES_DB`: Database name (default: xaos_db)
- `POSTGRES_PORT`: Database port (default: 5432)
- `REDIS_PASSWORD`: Redis password (default: xaos_redis_password)
- `REDIS_PORT`: Redis port (default: 6379)

## Health Checks

Both services include health checks:
- PostgreSQL: Uses `pg_isready` command
- Redis: Uses `redis-cli ping` command

Services will be marked as healthy when they pass their respective health checks.