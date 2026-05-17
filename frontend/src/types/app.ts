export interface User {
  id: string;
  username: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

export interface ServerStatus {
  id: string;
  name: string;
  status: 'NotInstalled' | 'Stopped' | 'Starting' | 'Running' | 'Stopping';
  version: string | null;
  createdAt: string;
}

export interface JobProgress {
  jobId?: string;
  progress: number;
  message: string;
}
