import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../models/project.model';
import { Script, CreateScriptRequest, UpdateScriptRequest, ApproveScriptRequest, DeployScriptRequest } from '../models/script.model';
import { User, RegisterRequest } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private readonly API_URL = 'http://localhost:5000/api';

    constructor(private http: HttpClient) { }

    // Auth endpoints
    login(credentials: { email: string; password: string }): Observable<any> {
        return this.http.post(`${this.API_URL}/auth/login`, credentials);
    }

    register(user: RegisterRequest): Observable<User> {
        return this.http.post<User>(`${this.API_URL}/auth/register`, user);
    }

    getCurrentUser(): Observable<User> {
        return this.http.get<User>(`${this.API_URL}/auth/me`);
    }

    // Project endpoints
    getProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(`${this.API_URL}/projects`);
    }

    getProject(id: number): Observable<Project> {
        return this.http.get<Project>(`${this.API_URL}/projects/${id}`);
    }

    createProject(project: CreateProjectRequest): Observable<Project> {
        return this.http.post<Project>(`${this.API_URL}/projects`, project);
    }

    updateProject(id: number, project: UpdateProjectRequest): Observable<Project> {
        return this.http.put<Project>(`${this.API_URL}/projects/${id}`, project);
    }

    deleteProject(id: number): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/projects/${id}`);
    }

    // Script endpoints
    getScripts(params?: {
        projectId?: number;
        sprintId?: number;
        environment?: string;
        status?: string;
    }): Observable<Script[]> {
        let httpParams = new HttpParams();
        if (params) {
            Object.keys(params).forEach(key => {
                const value = params[key as keyof typeof params];
                if (value !== undefined && value !== null) {
                    httpParams = httpParams.set(key, value.toString());
                }
            });
        }
        return this.http.get<Script[]>(`${this.API_URL}/scripts`, { params: httpParams });
    }

    getScript(id: number): Observable<Script> {
        return this.http.get<Script>(`${this.API_URL}/scripts/${id}`);
    }

    uploadScript(formData: FormData): Observable<Script> {
        return this.http.post<Script>(`${this.API_URL}/scripts/upload`, formData);
    }

    updateScriptStatus(id: number, request: UpdateScriptRequest): Observable<any> {
        return this.http.put(`${this.API_URL}/scripts/${id}/status`, request);
    }

    approveScript(id: number, request: ApproveScriptRequest): Observable<any> {
        return this.http.post(`${this.API_URL}/scripts/${id}/approve`, request);
    }

    deployScript(id: number, request: DeployScriptRequest): Observable<any> {
        return this.http.post(`${this.API_URL}/scripts/${id}/deploy`, request);
    }

    deleteScript(id: number): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/scripts/${id}`);
    }
}
