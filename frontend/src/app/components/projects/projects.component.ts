import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../services/api.service';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../../models/project.model';

@Component({
    selector: 'app-projects',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        InputTextModule,
        TextareaModule,
        DialogModule,
        TableModule,
        TagModule,
        MessageModule
    ],
    template: `
    <div class="projects-container">
      <div class="projects-header">
        <h1>Project Management</h1>
        <p-button 
          label="Create Project" 
          icon="pi pi-plus" 
          (onClick)="showCreateDialog = true">
        </p-button>
      </div>

      <div class="projects-list">
        <p-card header="Projects">
          <div class="project-list" *ngIf="projects.length > 0; else noProjects">
            <div class="project-item" *ngFor="let project of projects">
              <div class="project-header">
                <div class="project-title">
                  <h4>{{ project.name }}</h4>
                  <div class="project-badges">
                    <p-tag 
                      [value]="project.isActive ? 'Active' : 'Inactive'" 
                      [severity]="project.isActive ? 'success' : 'secondary'">
                    </p-tag>
                    <span class="script-count">{{ project.scriptCount }} scripts</span>
                  </div>
                </div>
                <div class="project-actions">
                  <p-button 
                    icon="pi pi-pencil" 
                    size="small" 
                    severity="info"
                    (onClick)="editProject(project)"
                    pTooltip="Edit Project">
                  </p-button>
                  <p-button 
                    icon="pi pi-trash" 
                    size="small" 
                    severity="danger"
                    (onClick)="deleteProject(project)"
                    pTooltip="Delete Project">
                  </p-button>
                </div>
              </div>
              
              <div class="project-content">
                <p class="project-description">{{ project.description || 'No description provided' }}</p>
                <div class="project-meta">
                  <span><i class="pi pi-database"></i> {{ project.databaseName }}</span>
                  <span><i class="pi pi-user"></i> {{ project.createdByName }}</span>
                  <span><i class="pi pi-calendar"></i> {{ formatDate(project.createdAt) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <ng-template #noProjects>
            <div class="no-data">
              <i class="pi pi-folder" style="font-size: 3rem; color: #ccc;"></i>
              <p>No projects found</p>
            </div>
          </ng-template>
        </p-card>
      </div>

      <!-- Create/Edit Project Dialog -->
      <p-dialog 
        [header]="isEditing ? 'Edit Project' : 'Create Project'" 
        [(visible)]="showCreateDialog" 
        [modal]="true" 
        [style]="{width: '500px'}">
        <form [formGroup]="projectForm" (ngSubmit)="saveProject()">
          <div class="form-fields">
            <div class="form-field">
              <label>Project Name *</label>
              <input 
                type="text" 
                pInputText 
                formControlName="name"
                placeholder="Enter project name"
                [class.p-invalid]="projectForm.get('name')?.invalid && projectForm.get('name')?.touched">
              <small 
                class="p-error" 
                *ngIf="projectForm.get('name')?.invalid && projectForm.get('name')?.touched">
                Project name is required
              </small>
            </div>
            
            <div class="form-field">
              <label>Description</label>
              <textarea 
                pInputTextarea 
                formControlName="description"
                placeholder="Enter project description"
                rows="3">
              </textarea>
            </div>
            
            <div class="form-field">
              <label>Database Name *</label>
              <input 
                type="text" 
                pInputText 
                formControlName="databaseName"
                placeholder="Enter database name"
                [class.p-invalid]="projectForm.get('databaseName')?.invalid && projectForm.get('databaseName')?.touched">
              <small 
                class="p-error" 
                *ngIf="projectForm.get('databaseName')?.invalid && projectForm.get('databaseName')?.touched">
                Database name is required
              </small>
            </div>
            
            <div class="form-field" *ngIf="isEditing">
              <label>
                <input 
                  type="checkbox" 
                  formControlName="isActive">
                Active
              </label>
            </div>
          </div>
          
          <div class="dialog-actions">
            <p-button 
              type="button" 
              label="Cancel" 
              severity="secondary"
              (onClick)="cancelEdit()">
            </p-button>
            <p-button 
              type="submit" 
              [label]="isEditing ? 'Update' : 'Create'" 
              icon="pi pi-check"
              [loading]="isSaving"
              [disabled]="projectForm.invalid">
            </p-button>
          </div>
        </form>
      </p-dialog>
    </div>
  `,
    styles: [`
    .projects-container {
      padding: 2rem;
    }

    .projects-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .projects-header h1 {
      margin: 0;
      color: #333;
    }

    .project-item {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1rem;
      background: white;
      transition: all 0.3s ease;
    }

    .project-item:hover {
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .project-title h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
    }

    .project-badges {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .script-count {
      background-color: #007bff;
      color: white;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.8em;
    }

    .project-actions {
      display: flex;
      gap: 0.5rem;
    }

    .project-content {
      margin-top: 1rem;
    }

    .project-description {
      margin: 0 0 1rem 0;
      color: #666;
      line-height: 1.5;
    }

    .project-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.9em;
      color: #666;
    }

    .project-meta span {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .form-field label {
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .form-field input,
    .form-field textarea {
      width: 100%;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1.5rem;
    }

    .no-data {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    .no-data p {
      margin-top: 1rem;
    }

    @media (max-width: 768px) {
      .project-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .project-actions {
        margin-top: 0.5rem;
      }
      
      .project-meta {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class ProjectsComponent implements OnInit {
    projects: Project[] = [];
    selectedProject: Project | null = null;
    showCreateDialog = false;
    isEditing = false;
    isSaving = false;

    projectForm: FormGroup;

    constructor(
        private apiService: ApiService,
        private fb: FormBuilder
    ) {
        this.projectForm = this.fb.group({
            name: ['', [Validators.required]],
            description: [''],
            databaseName: ['', [Validators.required]],
            isActive: [true]
        });
    }

    ngOnInit() {
        this.loadProjects();
    }

    loadProjects() {
        this.apiService.getProjects().subscribe({
            next: (projects) => {
                this.projects = projects;
            },
            error: (error) => {
                console.error('Error loading projects:', error);
            }
        });
    }

    editProject(project: Project) {
        this.selectedProject = project;
        this.isEditing = true;
        this.projectForm.patchValue({
            name: project.name,
            description: project.description,
            databaseName: project.databaseName,
            isActive: project.isActive
        });
        this.showCreateDialog = true;
    }

    deleteProject(project: Project) {
        if (confirm(`Are you sure you want to delete the project "${project.name}"?`)) {
            this.apiService.deleteProject(project.id).subscribe({
                next: () => {
                    this.loadProjects();
                },
                error: (error) => {
                    console.error('Error deleting project:', error);
                }
            });
        }
    }

    saveProject() {
        if (this.projectForm.valid) {
            this.isSaving = true;
            const formValue = this.projectForm.value;

            if (this.isEditing && this.selectedProject) {
                const updateRequest: UpdateProjectRequest = {
                    name: formValue.name,
                    description: formValue.description,
                    databaseName: formValue.databaseName,
                    isActive: formValue.isActive
                };

                this.apiService.updateProject(this.selectedProject.id, updateRequest).subscribe({
                    next: () => {
                        this.isSaving = false;
                        this.cancelEdit();
                        this.loadProjects();
                    },
                    error: (error) => {
                        this.isSaving = false;
                        console.error('Error updating project:', error);
                    }
                });
            } else {
                const createRequest: CreateProjectRequest = {
                    name: formValue.name,
                    description: formValue.description,
                    databaseName: formValue.databaseName
                };

                this.apiService.createProject(createRequest).subscribe({
                    next: () => {
                        this.isSaving = false;
                        this.cancelEdit();
                        this.loadProjects();
                    },
                    error: (error) => {
                        this.isSaving = false;
                        console.error('Error creating project:', error);
                    }
                });
            }
        }
    }

    cancelEdit() {
        this.showCreateDialog = false;
        this.isEditing = false;
        this.selectedProject = null;
        this.projectForm.reset();
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString();
    }
}
