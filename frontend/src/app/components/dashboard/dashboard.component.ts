import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Project } from '../../models/project.model';
import { Script } from '../../models/script.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        CardModule,
        ButtonModule,
        TagModule,
        ProgressBarModule
    ],
    template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome to Scripts Manager</p>
      </div>

      <div class="dashboard-stats" *ngIf="stats">
        <div class="stat-card">
          <p-card>
            <div class="stat-content">
              <div class="stat-icon">
                <i class="pi pi-folder" style="font-size: 2rem; color: #007bff;"></i>
              </div>
              <div class="stat-info">
                <h3>{{ stats.totalProjects }}</h3>
                <p>Total Projects</p>
              </div>
            </div>
          </p-card>
        </div>

        <div class="stat-card">
          <p-card>
            <div class="stat-content">
              <div class="stat-icon">
                <i class="pi pi-file" style="font-size: 2rem; color: #28a745;"></i>
              </div>
              <div class="stat-info">
                <h3>{{ stats.totalScripts }}</h3>
                <p>Total Scripts</p>
              </div>
            </div>
          </p-card>
        </div>

        <div class="stat-card">
          <p-card>
            <div class="stat-content">
              <div class="stat-icon">
                <i class="pi pi-clock" style="font-size: 2rem; color: #ffc107;"></i>
              </div>
              <div class="stat-info">
                <h3>{{ stats.scriptsInProgress }}</h3>
                <p>In Progress</p>
              </div>
            </div>
          </p-card>
        </div>

        <div class="stat-card">
          <p-card>
            <div class="stat-content">
              <div class="stat-icon">
                <i class="pi pi-check-circle" style="font-size: 2rem; color: #17a2b8;"></i>
              </div>
              <div class="stat-info">
                <h3>{{ stats.scriptsDeployed }}</h3>
                <p>Deployed</p>
              </div>
            </div>
          </p-card>
        </div>
      </div>

      <div class="dashboard-content">
        <div class="recent-scripts">
          <p-card header="Recent Scripts">
            <div class="script-list" *ngIf="recentScripts.length > 0; else noScripts">
              <div class="script-item" *ngFor="let script of recentScripts">
                <div class="script-header">
                  <h4>{{ script.originalFileName }}</h4>
                  <p-tag 
                    [value]="script.status" 
                    [severity]="getStatusSeverity(script.status)">
                  </p-tag>
                </div>
                <div class="script-meta">
                  <span><i class="pi pi-folder"></i> {{ script.projectName }}</span>
                  <span><i class="pi pi-calendar"></i> {{ script.sprintName }}</span>
                  <span class="environment-{{ script.environment.toLowerCase() }}">
                    {{ script.environment.toUpperCase() }}
                  </span>
                </div>
                <div class="script-info">
                  <small>Uploaded by {{ script.uploadedByName }} on {{ formatDate(script.uploadedAt) }}</small>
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

        <div class="project-overview">
          <p-card header="Project Overview">
            <div class="project-list" *ngIf="projects.length > 0; else noProjects">
              <div class="project-item" *ngFor="let project of projects">
                <div class="project-header">
                  <h4>{{ project.name }}</h4>
                  <span class="script-count">{{ project.scriptCount }} scripts</span>
                </div>
                <p>{{ project.description || 'No description' }}</p>
                <div class="project-meta">
                  <small>Database: {{ project.databaseName }}</small>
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
      </div>
    </div>
  `,
    styles: [`
    .dashboard {
      padding: 2rem;
    }

    .dashboard-header {
      margin-bottom: 2rem;
    }

    .dashboard-header h1 {
      margin: 0 0 0.5rem 0;
      color: #333;
    }

    .dashboard-header p {
      margin: 0;
      color: #666;
    }

    .dashboard-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-icon {
      flex-shrink: 0;
    }

    .stat-info h3 {
      margin: 0;
      font-size: 2rem;
      font-weight: bold;
      color: #333;
    }

    .stat-info p {
      margin: 0;
      color: #666;
      font-size: 0.9em;
    }

    .dashboard-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
    }

    .script-item, .project-item {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
      background: white;
    }

    .script-header, .project-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .script-header h4, .project-header h4 {
      margin: 0;
      color: #333;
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

    .project-meta {
      margin-top: 0.5rem;
      font-size: 0.9em;
      color: #666;
    }

    .script-count {
      background-color: #007bff;
      color: white;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.8em;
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
      .dashboard-content {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
    projects: Project[] = [];
    recentScripts: Script[] = [];
    stats: any = null;

    constructor(
        private apiService: ApiService,
        private authService: AuthService
    ) { }

    ngOnInit() {
        this.loadDashboardData();
    }

    loadDashboardData() {
        // Load projects
        this.apiService.getProjects().subscribe({
            next: (projects) => {
                this.projects = projects;
                this.calculateStats();
            },
            error: (error) => {
                console.error('Error loading projects:', error);
            }
        });

        // Load recent scripts
        this.apiService.getScripts().subscribe({
            next: (scripts) => {
                this.recentScripts = scripts.slice(0, 5); // Show only recent 5
                this.calculateStats();
            },
            error: (error) => {
                console.error('Error loading scripts:', error);
            }
        });
    }

    calculateStats() {
        if (this.projects.length > 0 || this.recentScripts.length > 0) {
            this.stats = {
                totalProjects: this.projects.length,
                totalScripts: this.recentScripts.length,
                scriptsInProgress: this.recentScripts.filter(s => s.status === 'Doing').length,
                scriptsDeployed: this.recentScripts.filter(s => s.status === 'Deployed').length
            };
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
}
