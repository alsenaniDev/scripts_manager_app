import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { FileUploadModule } from 'primeng/fileupload';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../services/api.service';
import { Script, CreateScriptRequest } from '../../models/script.model';
import { Project } from '../../models/project.model';

@Component({
    selector: 'app-scripts',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        InputTextModule,
        DropdownModule,
        FileUploadModule,
        DialogModule,
        TagModule,
        TableModule,
        ConfirmDialogModule,
        MessageModule
    ],
    template: `
    <div class="scripts-container">
      <div class="scripts-header">
        <h1>Script Management</h1>
        <p-button 
          label="Upload Script" 
          icon="pi pi-upload" 
          (onClick)="showUploadDialog = true">
        </p-button>
      </div>

      <div class="scripts-filters">
        <p-card>
          <form [formGroup]="filterForm" (ngSubmit)="applyFilters()">
            <div class="filter-row">
              <div class="filter-field">
                <label>Project</label>
                <p-dropdown 
                  formControlName="projectId"
                  [options]="projects" 
                  optionLabel="name" 
                  optionValue="id"
                  placeholder="Select Project"
                  [showClear]="true">
                </p-dropdown>
              </div>
              
              <div class="filter-field">
                <label>Environment</label>
                <p-dropdown 
                  formControlName="environment"
                  [options]="environmentOptions" 
                  placeholder="Select Environment"
                  [showClear]="true">
                </p-dropdown>
              </div>
              
              <div class="filter-field">
                <label>Status</label>
                <p-dropdown 
                  formControlName="status"
                  [options]="statusOptions" 
                  placeholder="Select Status"
                  [showClear]="true">
                </p-dropdown>
              </div>
              
              <div class="filter-actions">
                <p-button 
                  type="submit" 
                  label="Filter" 
                  icon="pi pi-filter"
                  severity="secondary">
                </p-button>
                <p-button 
                  type="button" 
                  label="Clear" 
                  icon="pi pi-times"
                  severity="secondary"
                  (onClick)="clearFilters()">
                </p-button>
              </div>
            </div>
          </form>
        </p-card>
      </div>

      <div class="scripts-list">
        <p-card header="Scripts">
          <div class="script-list" *ngIf="scripts.length > 0; else noScripts">
            <div class="script-item" *ngFor="let script of scripts">
              <div class="script-header">
                <div class="script-title">
                  <h4>{{ script.originalFileName }}</h4>
                  <div class="script-badges">
                    <p-tag 
                      [value]="script.status" 
                      [severity]="getStatusSeverity(script.status)">
                    </p-tag>
                    <span class="environment-{{ script.environment.toLowerCase() }}">
                      {{ script.environment.toUpperCase() }}
                    </span>
                  </div>
                </div>
                <div class="script-actions">
                  <p-button 
                    icon="pi pi-eye" 
                    size="small" 
                    severity="info"
                    (onClick)="viewScript(script)"
                    pTooltip="View Details">
                  </p-button>
                  <p-button 
                    *ngIf="script.status === 'Doing'"
                    icon="pi pi-check" 
                    size="small" 
                    severity="success"
                    (onClick)="markAsDone(script)"
                    pTooltip="Mark as Done">
                  </p-button>
                  <p-button 
                    icon="pi pi-download" 
                    size="small" 
                    severity="secondary"
                    (onClick)="downloadScript(script)"
                    pTooltip="Download">
                  </p-button>
                </div>
              </div>
              
              <div class="script-meta">
                <span><i class="pi pi-folder"></i> {{ script.projectName }}</span>
                <span><i class="pi pi-calendar"></i> {{ script.sprintName }}</span>
                <span><i class="pi pi-user"></i> {{ script.uploadedByName }}</span>
                <span><i class="pi pi-clock"></i> {{ formatDate(script.uploadedAt) }}</span>
              </div>
              
              <div class="script-info" *ngIf="script.deploymentNotes">
                <small><strong>Notes:</strong> {{ script.deploymentNotes }}</small>
              </div>
            </div>
          </div>
          
          <ng-template #noScripts>
            <div class="no-data">
              <i class="pi pi-file" style="font-size: 3rem; color: #ccc;"></i>
              <p>No scripts found</p>
            </div>
          </ng-template>
        </p-card>
      </div>

      <!-- Upload Dialog -->
      <p-dialog 
        header="Upload Script" 
        [(visible)]="showUploadDialog" 
        [modal]="true" 
        [style]="{width: '500px'}">
        <form [formGroup]="uploadForm" (ngSubmit)="uploadScript()">
          <div class="upload-form">
            <div class="form-field">
              <label>Project *</label>
              <p-dropdown 
                formControlName="projectId"
                [options]="projects" 
                optionLabel="name" 
                optionValue="id"
                placeholder="Select Project"
                [class.p-invalid]="uploadForm.get('projectId')?.invalid && uploadForm.get('projectId')?.touched">
              </p-dropdown>
            </div>
            
            <div class="form-field">
              <label>Environment *</label>
              <p-dropdown 
                formControlName="environment"
                [options]="environmentOptions" 
                placeholder="Select Environment"
                [class.p-invalid]="uploadForm.get('environment')?.invalid && uploadForm.get('environment')?.touched">
              </p-dropdown>
            </div>
            
            <div class="form-field">
              <label>File *</label>
              <p-fileUpload 
                formControlName="file"
                mode="basic" 
                name="file"
                accept=".sql"
                maxFileSize="10000000"
                [auto]="false"
                chooseLabel="Choose File"
                [class.p-invalid]="uploadForm.get('file')?.invalid && uploadForm.get('file')?.touched">
              </p-fileUpload>
            </div>
          </div>
          
          <div class="dialog-actions">
            <p-button 
              type="button" 
              label="Cancel" 
              severity="secondary"
              (onClick)="showUploadDialog = false">
            </p-button>
            <p-button 
              type="submit" 
              label="Upload" 
              icon="pi pi-upload"
              [loading]="isUploading"
              [disabled]="uploadForm.invalid">
            </p-button>
          </div>
        </form>
      </p-dialog>

      <!-- Script Details Dialog -->
      <p-dialog 
        header="Script Details" 
        [(visible)]="showDetailsDialog" 
        [modal]="true" 
        [style]="{width: '800px'}">
        <div *ngIf="selectedScript" class="script-details">
          <div class="detail-section">
            <h4>File Information</h4>
            <p><strong>File Name:</strong> {{ selectedScript.originalFileName }}</p>
            <p><strong>File Size:</strong> {{ formatFileSize(selectedScript.fileSize) }}</p>
            <p><strong>Uploaded:</strong> {{ formatDate(selectedScript.uploadedAt) }}</p>
            <p><strong>Uploaded By:</strong> {{ selectedScript.uploadedByName }}</p>
          </div>
          
          <div class="detail-section">
            <h4>Project Information</h4>
            <p><strong>Project:</strong> {{ selectedScript.projectName }}</p>
            <p><strong>Sprint:</strong> {{ selectedScript.sprintName }}</p>
            <p><strong>Environment:</strong> {{ selectedScript.environment }}</p>
            <p><strong>Status:</strong> 
              <p-tag [value]="selectedScript.status" [severity]="getStatusSeverity(selectedScript.status)"></p-tag>
            </p>
          </div>
          
          <div class="detail-section" *ngIf="selectedScript.content">
            <h4>SQL Content</h4>
            <pre class="sql-content">{{ selectedScript.content }}</pre>
          </div>
        </div>
      </p-dialog>
    </div>
  `,
    styles: [`
    .scripts-container {
      padding: 2rem;
    }

    .scripts-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .scripts-header h1 {
      margin: 0;
      color: #333;
    }

    .scripts-filters {
      margin-bottom: 2rem;
    }

    .filter-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr auto;
      gap: 1rem;
      align-items: end;
    }

    .filter-field {
      display: flex;
      flex-direction: column;
    }

    .filter-field label {
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .filter-actions {
      display: flex;
      gap: 0.5rem;
    }

    .script-item {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
      background: white;
      transition: all 0.3s ease;
    }

    .script-item:hover {
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .script-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.5rem;
    }

    .script-title h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
    }

    .script-badges {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .script-actions {
      display: flex;
      gap: 0.5rem;
    }

    .script-meta {
      display: flex;
      gap: 1rem;
      margin-bottom: 0.5rem;
      font-size: 0.9em;
      color: #666;
    }

    .script-meta span {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .script-info {
      font-size: 0.8em;
      color: #999;
    }

    .upload-form {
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

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1rem;
    }

    .script-details {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .detail-section h4 {
      margin: 0 0 0.5rem 0;
      color: #333;
      border-bottom: 1px solid #e0e0e0;
      padding-bottom: 0.5rem;
    }

    .detail-section p {
      margin: 0.25rem 0;
      color: #666;
    }

    .sql-content {
      background-color: #f8f9fa;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      padding: 1rem;
      font-family: 'Courier New', monospace;
      font-size: 0.9em;
      max-height: 300px;
      overflow-y: auto;
    }

    .no-data {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    @media (max-width: 768px) {
      .filter-row {
        grid-template-columns: 1fr;
      }
      
      .script-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .script-actions {
        margin-top: 0.5rem;
      }
    }
  `]
})
export class ScriptsComponent implements OnInit {
    scripts: Script[] = [];
    projects: Project[] = [];
    selectedScript: Script | null = null;
    showUploadDialog = false;
    showDetailsDialog = false;
    isUploading = false;

    filterForm: FormGroup;
    uploadForm: FormGroup;

    environmentOptions = [
        { label: 'Development', value: 'dev' },
        { label: 'Quality Control', value: 'qc' },
        { label: 'Production', value: 'prod' }
    ];

    statusOptions = [
        { label: 'Doing', value: 'Doing' },
        { label: 'Done', value: 'Done' },
        { label: 'Approved', value: 'Approved' },
        { label: 'Deployed', value: 'Deployed' }
    ];

    constructor(
        private apiService: ApiService,
        private fb: FormBuilder
    ) {
        this.filterForm = this.fb.group({
            projectId: [''],
            environment: [''],
            status: ['']
        });

        this.uploadForm = this.fb.group({
            projectId: ['', []],
            environment: ['', []],
            file: [null, []]
        });
    }

    ngOnInit() {
        this.loadScripts();
        this.loadProjects();
    }

    loadScripts() {
        this.apiService.getScripts().subscribe({
            next: (scripts) => {
                this.scripts = scripts;
            },
            error: (error) => {
                console.error('Error loading scripts:', error);
            }
        });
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

    applyFilters() {
        const filters = this.filterForm.value;
        this.apiService.getScripts(filters).subscribe({
            next: (scripts) => {
                this.scripts = scripts;
            },
            error: (error) => {
                console.error('Error filtering scripts:', error);
            }
        });
    }

    clearFilters() {
        this.filterForm.reset();
        this.loadScripts();
    }

    uploadScript() {
        if (this.uploadForm.valid) {
            this.isUploading = true;
            const formData = new FormData();
            const formValue = this.uploadForm.value;

            formData.append('projectId', formValue.projectId);
            formData.append('environment', formValue.environment);
            formData.append('file', formValue.file);

            this.apiService.uploadScript(formData).subscribe({
                next: (script) => {
                    this.isUploading = false;
                    this.showUploadDialog = false;
                    this.uploadForm.reset();
                    this.loadScripts();
                },
                error: (error) => {
                    this.isUploading = false;
                    console.error('Error uploading script:', error);
                }
            });
        }
    }

    viewScript(script: Script) {
        this.selectedScript = script;
        this.showDetailsDialog = true;
    }

    markAsDone(script: Script) {
        this.apiService.updateScriptStatus(script.id, { status: 'Done' }).subscribe({
            next: () => {
                this.loadScripts();
            },
            error: (error) => {
                console.error('Error updating script status:', error);
            }
        });
    }

    downloadScript(script: Script) {
        // Implementation for downloading script file
        console.log('Download script:', script.fileName);
    }

    getStatusSeverity(status: string): string {
        switch (status) {
            case 'Doing': return 'warning';
            case 'Done': return 'info';
            case 'Approved': return 'success';
            case 'Deployed': return 'success';
            default: return 'secondary';
        }
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString();
    }

    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}
