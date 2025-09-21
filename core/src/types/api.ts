// Common API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  user: {
    id: number;
    email: string;
    name?: string;
  };
  token: string;
}

// Project types
export interface CreateProjectRequest {
  name: string;
  description?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
}

export interface ProjectResponse {
  id: number;
  name: string;
  description?: string;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

// Spreadsheet types
export interface CreateSpreadsheetRequest {
  name: string;
  projectId: number;
  schemaConfig: SpreadsheetSchemaConfig;
}

export interface UpdateSpreadsheetRequest {
  name?: string;
  schemaConfig?: SpreadsheetSchemaConfig;
}

export interface SpreadsheetSchemaConfig {
  columns: Array<{
    name: string;
    type: 'text' | 'number' | 'date' | 'boolean' | 'formula';
    required?: boolean;
    defaultValue?: any;
  }>;
}

export interface SpreadsheetResponse {
  id: number;
  name: string;
  projectId: number;
  schemaConfig: SpreadsheetSchemaConfig;
  createdAt: string;
  updatedAt: string;
}

export interface SpreadsheetDataRequest {
  data: Array<{
    rowIndex: number;
    columnName: string;
    value?: string;
    formula?: string;
  }>;
}

export interface SpreadsheetDataResponse {
  id: number;
  spreadsheetId: number;
  rowIndex: number;
  columnName: string;
  value?: string;
  formula?: string;
  createdAt: string;
  updatedAt: string;
}

// Node types
export interface CreateNodeRequest {
  projectId: number;
  name: string;
  nodeType: 'data_processing' | 'api_call' | 'conditional';
  configuration: NodeConfiguration;
  positionX?: number;
  positionY?: number;
}

export interface UpdateNodeRequest {
  name?: string;
  nodeType?: 'data_processing' | 'api_call' | 'conditional';
  configuration?: NodeConfiguration;
  positionX?: number;
  positionY?: number;
}

export interface NodeConfiguration {
  type: string;
  name: string;
  inputs: Record<string, {
    type: string;
    required: boolean;
  }>;
  outputs: Record<string, {
    type: string;
  }>;
  [key: string]: any; // Allow for type-specific configurations
}

export interface NodeResponse {
  id: number;
  projectId: number;
  name: string;
  nodeType: string;
  configuration: NodeConfiguration;
  positionX: number;
  positionY: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConnectionRequest {
  projectId: number;
  sourceNodeId: number;
  targetNodeId: number;
  sourcePort: string;
  targetPort: string;
}

export interface ConnectionResponse {
  id: number;
  projectId: number;
  sourceNodeId: number;
  targetNodeId: number;
  sourcePort: string;
  targetPort: string;
  createdAt: string;
}

// Error types
export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
  details?: any;
}

// Query parameters
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface ProjectsQueryParams extends PaginationParams {
  search?: string;
}

export interface SpreadsheetsQueryParams extends PaginationParams {
  projectId?: number;
}

export interface NodesQueryParams extends PaginationParams {
  projectId?: number;
  nodeType?: string;
}