export interface Project {
    id: number;
    name: string;
    description?: string;
    databaseName: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    createdBy: number;
    createdByName: string;
    scriptCount: number;
}

export interface CreateProjectRequest {
    name: string;
    description?: string;
    databaseName: string;
}

export interface UpdateProjectRequest {
    name: string;
    description?: string;
    databaseName: string;
    isActive: boolean;
}
