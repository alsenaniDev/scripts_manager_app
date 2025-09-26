import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../services/api.service';
import { Script } from '../../models/script.model';

@Component({
    selector: 'app-approvals',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        InputTextModule,
        TextareaModule,
        DialogModule,
        TagModule,
        MessageModule
    ],
    template: `
    <div class="approvals-container">
      <div class="approvals-header">
        <h1>Script Approvals</h1>
        <p>Review and approve scripts for production deployment</p>
      </div>

      <div class="approvals-content">
        <div class="approval-section">
          <p-card header="Scripts Ready for Approval">
            <div class="script-list" *ngIf="pendingScripts.length > 0; else noPendingScripts">
              <div class="script-item" *ngFor="let script of pendingScripts">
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
                      icon="pi pi-check" 
                      size="small" 
                      severity="success"
                      (onClick)="approveScript(script)"
                      pTooltip="Approve Script">
                    </p-button>
                    <p-button 
                      icon="pi pi-times" 
                      size="small" 
                      severity="danger"
                      (onClick)="rejectScript(script)"
                      pTooltip="Reject Script">
                    </p-button>
                  </div>
                </div>
                
                <div class="script-meta">
                  <span><i class="pi pi-folder"></i> {{ script.projectName }}</span>
                  <span><i class="pi pi-calendar"></i> {{ script.sprintName }}</span>
                  <span><i class="pi pi-user"></i> {{ script.uploadedByName }}</span>
                  <span><i class="pi pi-clock"></i> {{ formatDate(script.uploadedAt) }}</span>
                </div>
              </div>
            </div>
            
            <ng-template #noPendingScripts>
              <div class="no-data">
                <i class="pi pi-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                <p>No scripts pending approval</p>
              </div>
            </ng-template>
          </p-card>
        </div>

        <div class="approval-section">
          <p-card header="Approved Scripts Ready for Deployment">
            <div class="script-list" *ngIf="approvedScripts.length > 0; else noApprovedScripts">
              <div class="script-item" *ngFor="let script of approvedScripts">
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
                      icon="pi pi-play" 
                      size="small" 
                      severity="success"
                      (onClick)="deployScript(script)"
                      pTooltip="Deploy Script">
                    </p-button>
                  </div>
                </div>
                
                <div class="script-meta">
                  <span><i class="pi pi-folder"></i> {{ script.projectName }}</span>
                  <span><i class="pi pi-calendar"></i> {{ script.sprintName }}</span>
                  <span><i class="pi pi-user"></i> {{ script.uploadedByName }}</span>
                  <span><i class="pi pi-clock"></i> {{ formatDate(script.uploadedAt) }}</span>
                </div>
                
                <div class="approval-info" *ngIf="script.approvedByName">
                  <small><strong>Approved by:</strong> {{ script.approvedByName }} on {{ formatDate(script.approvedAt!) }}</small>
                </div>
              </div>
            </div>
            
            <ng-template #noApprovedScripts>
              <div class="no-data">
                <i class="pi pi-clock" style="font-size: 3rem; color: #ccc;"></i>
                <p>No approved scripts ready for deployment</p>
              </div>
            </ng-template>
          </p-card>
        </div>
      </div>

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

      <!-- Approval Dialog -->
      <p-dialog 
        header="Approve Script" 
        [(visible)]="showApprovalDialog" 
        [modal]="true" 
        [style]="{width: '500px'}">
        <form [formGroup]="approvalForm" (ngSubmit)="submitApproval()">
          <div class="form-field">
            <label>Approval Notes</label>
            <textarea 
              pInputTextarea 
              formControlName="notes"
              placeholder="Enter approval notes (optional)"
              rows="4">
            </textarea>
          </div>
          
          <div class="dialog-actions">
            <p-button 
              type="button" 
              label="Cancel" 
              severity="secondary"
              (onClick)="showApprovalDialog = false">
            </p-button>
            <p-button 
              type="submit" 
              label="Approve" 
              icon="pi pi-check"
              severity="success"
              [loading]="isProcessing">
            </p-button>
          </div>
        </form>
      </p-dialog>

      <!-- Deployment Dialog -->
      <p-dialog 
        header="Deploy Script" 
        [(visible)]="showDeploymentDialog" 
        [modal]="true" 
        [style]="{width: '500px'}">
        <form [formGroup]="deploymentForm" (ngSubmit)="submitDeployment()">
          <div class="form-field">
            <label>Deployment Notes</label>
            <textarea 
              pInputTextarea 
              formControlName="deploymentNotes"
              placeholder="Enter deployment notes (optional)"
              rows="4">
            </textarea>
          </div>
          
          <div class="dialog-actions">
            <p-button 
              type="button" 
              label="Cancel" 
              severity="secondary"
              (onClick)="showDeploymentDialog = false">
            </p-button>
            <p-button 
              type="submit" 
              label="Deploy" 
              icon="pi pi-play"
              severity="success"
              [loading]="isProcessing">
            </p-button>
          </div>
        </form>
      </p-dialog>
    </div>
  `,
    styles: [`
    .approvals-container {
      padding: 2rem;
    }

    .approvals-header {
      margin-bottom: 2rem;
    }

    .approvals-header h1 {
      margin: 0 0 0.5rem 0;
      color: #333;
    }

    .approvals-header p {
      margin: 0;
      color: #666;
    }

    .approvals-content {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .approval-section {
      flex: 1;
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

    .approval-info {
      font-size: 0.8em;
      color: #999;
      margin-top: 0.5rem;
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

    .form-field {
      display: flex;
      flex-direction: column;
      margin-bottom: 1rem;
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

    .no-data {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    .no-data p {
      margin-top: 1rem;
    }

    @media (max-width: 768px) {
      .script-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .script-actions {
        margin-top: 0.5rem;
      }
      
      .script-meta {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class ApprovalsComponent implements OnInit {
    pendingScripts: Script[] = [];
    approvedScripts: Script[] = [];
    selectedScript: Script | null = null;
    showDetailsDialog = false;
    showApprovalDialog = false;
    showDeploymentDialog = false;
    isProcessing = false;

    approvalForm: FormGroup;
    deploymentForm: FormGroup;

    constructor(
        private apiService: ApiService,
        private fb: FormBuilder
    ) {
        this.approvalForm = this.fb.group({
            notes: ['']
        });

        this.deploymentForm = this.fb.group({
            deploymentNotes: ['']
        });
    }

    ngOnInit() {
        this.loadScripts();
    }

    loadScripts() {
        // Load scripts with status 'Done' (pending approval)
        this.apiService.getScripts({ status: 'Done' }).subscribe({
            next: (scripts) => {
                this.pendingScripts = scripts;
            },
            error: (error) => {
                console.error('Error loading pending scripts:', error);
            }
        });

        // Load scripts with status 'Approved' (ready for deployment)
        this.apiService.getScripts({ status: 'Approved' }).subscribe({
            next: (scripts) => {
                this.approvedScripts = scripts;
            },
            error: (error) => {
                console.error('Error loading approved scripts:', error);
            }
        });
    }

    viewScript(script: Script) {
        this.selectedScript = script;
        this.showDetailsDialog = true;
    }

    approveScript(script: Script) {
        this.selectedScript = script;
        this.approvalForm.reset();
        this.showApprovalDialog = true;
    }

    rejectScript(script: Script) {
        if (confirm(`Are you sure you want to reject the script "${script.originalFileName}"?`)) {
            // Implementation for rejecting script
            console.log('Reject script:', script.id);
        }
    }

    deployScript(script: Script) {
        this.selectedScript = script;
        this.deploymentForm.reset();
        this.showDeploymentDialog = true;
    }

    submitApproval() {
        if (this.selectedScript) {
            this.isProcessing = true;
            const notes = this.approvalForm.get('notes')?.value;

            this.apiService.approveScript(this.selectedScript.id, { notes }).subscribe({
                next: () => {
                    this.isProcessing = false;
                    this.showApprovalDialog = false;
                    this.loadScripts();
                },
                error: (error) => {
                    this.isProcessing = false;
                    console.error('Error approving script:', error);
                }
            });
        }
    }

    submitDeployment() {
        if (this.selectedScript) {
            this.isProcessing = true;
            const deploymentNotes = this.deploymentForm.get('deploymentNotes')?.value;

            this.apiService.deployScript(this.selectedScript.id, { deploymentNotes }).subscribe({
                next: () => {
                    this.isProcessing = false;
                    this.showDeploymentDialog = false;
                    this.loadScripts();
                },
                error: (error) => {
                    this.isProcessing = false;
                    console.error('Error deploying script:', error);
                }
            });
        }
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
