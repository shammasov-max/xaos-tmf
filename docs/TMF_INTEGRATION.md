# TMF Integration Specification

## Overview
This document outlines the generic TMF (TeleManagement Forum) integration approach for the XAOS node editor.

## Supported TMF Standards (MVP)
The system provides a generic adapter pattern supporting various TMF API standards:
- TMF620-640 series (Product Catalog, Service Catalog, Resource Catalog)
- TMF Open APIs for configuration management
- Extensible architecture for future TMF standards

## Node Configuration Structure

### Base TMF Node Type
```typescript
interface TMFNode {
  id: string;
  type: 'tmf_api' | 'tmf_transform' | 'tmf_validate';
  tmfSpec: {
    standard: string;     // e.g., "TMF620"
    version: string;      // e.g., "4.0.0"
    operation: string;    // e.g., "GET", "POST", "PATCH"
    endpoint?: string;    // Optional API endpoint
  };
  configuration: Record<string, any>;
  inputs: NodeInput[];
  outputs: NodeOutput[];
}
```

### Node Types for MVP

1. **Data Processing Nodes**
   - JSON transformation
   - Field mapping
   - Data validation

2. **API Call Nodes**
   - REST API integration
   - TMF-compliant request/response handling
   - Authentication management

3. **Conditional Nodes**
   - Business rule evaluation
   - Data routing
   - Error handling

## Configuration-Based Approach
Nodes provide configurations rather than executable code:
- YAML/JSON configuration files
- Schema validation using JSON Schema
- Runtime interpretation by the Rust core engine

## Extensibility
- Plugin architecture for custom TMF standards
- Configuration templates for common use cases
- Version management for TMF spec updates