# MCP Server Setup for XAOS Project

## Installed MCP Servers

### 1. Prisma MCP Server
**Purpose**: Database development and management
**Features**:
- ● `migrate-status` - Check migration status
- ● `migrate-dev` - Create and execute migrations
- ● `migrate-reset` - Reset database
- ● `Create-Prisma-Postgres-Database` - Create new database

**Command**: `npx -y @prisma/mcp-server`
**Working Directory**: `core/`

### 2. Filesystem MCP Server
**Purpose**: Project file management
**Features**:
- ● `read_file` - Read project files
- ● `write_file` - Write/edit files
- ● `create_directory` - Create directories
- ● `list_directory` - List directory contents

**Command**: `npx -y @modelcontextprotocol/server-filesystem`
**Scope**: Entire XAOS project directory

### 3. Next.js Analyzer MCP Server (Custom)
**Purpose**: Next.js project analysis
**Features**:
- ● `analyze_nextjs_routes` - Analyze app directory structure
- ● `get_component_info` - Component analysis
- ● Route mapping and API endpoint discovery
- ● Component dependency analysis

**File**: `.claude/mcp-nextjs-server.js`
**Working Directory**: `web/`

## Configuration Files Created

### `.claude/mcp-servers.json`
Central MCP server configuration with project metadata

### `.claude/claude_desktop_config.json`
Claude Desktop configuration for local development

### `.claude/mcp-nextjs-server.js`
Custom Next.js analyzer server implementation

## Usage Instructions

### For Claude Desktop
1. Copy `.claude/claude_desktop_config.json` to Claude Desktop's config directory
2. Restart Claude Desktop
3. MCP servers will be available for development assistance

### For Development
- Prisma MCP: Helps with database migrations and schema management
- Filesystem MCP: Provides file access across the project
- Next.js MCP: Analyzes React components and routing structure

## Environment Variables
Configure in `core/.env`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/xaos_development
PRISMA_DATABASE_URL=postgresql://postgres:password@localhost:5432/xaos_development
```

## Status: Ready for Development
☒ **(green)** Prisma MCP Server configured
☒ **(green)** Filesystem MCP Server configured
☒ **(green)** Next.js Analyzer MCP Server created
☒ **(green)** Local configuration saved