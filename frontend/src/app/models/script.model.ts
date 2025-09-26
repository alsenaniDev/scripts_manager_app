export interface Script {
    id: number;
    fileName: string;
    originalFileName: string;
    filePath: string;
    fileSize: number;
    content?: string;
    projectId: number;
    projectName: string;
    sprintId: number;
    sprintName: string;
    environment: string;
    status: string;
    uploadedBy: number;
    uploadedByName: string;
    uploadedAt: Date;
    approvedBy?: number;
    approvedByName?: string;
    approvedAt?: Date;
    deployedBy?: number;
    deployedByName?: string;
    deployedAt?: Date;
    deploymentNotes?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateScriptRequest {
    projectId: number;
    sprintId: number;
    environment: string;
    file: File;
}

export interface UpdateScriptRequest {
    status: string;
    deploymentNotes?: string;
}

export interface ApproveScriptRequest {
    notes?: string;
}

export interface DeployScriptRequest {
    deploymentNotes?: string;
}
