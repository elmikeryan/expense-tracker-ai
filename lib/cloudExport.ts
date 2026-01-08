import { Expense, Category } from '@/types/expense';

export type CloudService =
  | 'email'
  | 'google-sheets'
  | 'dropbox'
  | 'onedrive'
  | 'google-drive'
  | 'notion'
  | 'airtable';

export type ExportTemplateType =
  | 'tax-report'
  | 'monthly-summary'
  | 'category-analysis'
  | 'yearly-report'
  | 'custom';

export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export interface CloudIntegration {
  service: CloudService;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'error';
  color: string;
  description: string;
}

export interface ExportTemplate {
  id: string;
  type: ExportTemplateType;
  name: string;
  description: string;
  icon: string;
  format: 'csv' | 'xlsx' | 'pdf' | 'json';
  filters: {
    categories?: Category[];
    dateRange?: 'last-month' | 'last-quarter' | 'last-year' | 'custom';
  };
  includeSummary: boolean;
  includeCharts: boolean;
}

export interface ExportHistory {
  id: string;
  timestamp: string;
  template: string;
  destination: string;
  status: 'completed' | 'failed' | 'processing';
  recordCount: number;
  fileSize?: string;
  link?: string;
}

export interface ScheduledExport {
  id: string;
  templateId: string;
  frequency: ScheduleFrequency;
  destination: CloudService | 'email';
  nextRun: string;
  active: boolean;
  recipients?: string[];
}

export interface ShareableLink {
  id: string;
  url: string;
  expiresAt: string;
  accessCount: number;
  password?: string;
  qrCode?: string;
}

/**
 * Mock cloud integrations data
 */
export const CLOUD_INTEGRATIONS: CloudIntegration[] = [
  {
    service: 'google-sheets',
    name: 'Google Sheets',
    icon: '📊',
    connected: false,
    status: 'disconnected',
    color: 'bg-green-500',
    description: 'Export directly to a Google Sheet with automatic updates',
  },
  {
    service: 'email',
    name: 'Email',
    icon: '📧',
    connected: true,
    status: 'connected',
    lastSync: '2026-01-08T14:30:00Z',
    color: 'bg-blue-500',
    description: 'Send exports directly to your email or team members',
  },
  {
    service: 'dropbox',
    name: 'Dropbox',
    icon: '📦',
    connected: false,
    status: 'disconnected',
    color: 'bg-blue-600',
    description: 'Automatically save exports to your Dropbox folder',
  },
  {
    service: 'google-drive',
    name: 'Google Drive',
    icon: '💾',
    connected: true,
    status: 'connected',
    lastSync: '2026-01-08T12:15:00Z',
    color: 'bg-yellow-500',
    description: 'Store exports in your Google Drive with organization',
  },
  {
    service: 'notion',
    name: 'Notion',
    icon: '📝',
    connected: false,
    status: 'disconnected',
    color: 'bg-gray-800',
    description: 'Create Notion pages with your expense data',
  },
  {
    service: 'airtable',
    name: 'Airtable',
    icon: '🗂️',
    connected: false,
    status: 'disconnected',
    color: 'bg-orange-500',
    description: 'Sync expenses to Airtable bases for advanced analytics',
  },
];

/**
 * Pre-configured export templates
 */
export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    type: 'tax-report',
    name: 'Tax Report',
    description: 'Comprehensive report formatted for tax filing with all deductible expenses',
    icon: '📋',
    format: 'pdf',
    filters: {
      dateRange: 'last-year',
    },
    includeSummary: true,
    includeCharts: false,
  },
  {
    id: 'monthly-summary',
    type: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Quick overview of last month\'s spending with category breakdown',
    icon: '📅',
    format: 'pdf',
    filters: {
      dateRange: 'last-month',
    },
    includeSummary: true,
    includeCharts: true,
  },
  {
    id: 'category-analysis',
    type: 'category-analysis',
    name: 'Category Analysis',
    description: 'Detailed breakdown of spending by category with trends and insights',
    icon: '📊',
    format: 'xlsx',
    filters: {
      dateRange: 'last-quarter',
    },
    includeSummary: true,
    includeCharts: true,
  },
  {
    id: 'yearly-report',
    type: 'yearly-report',
    name: 'Annual Report',
    description: 'Complete yearly financial overview with graphs and comparisons',
    icon: '📈',
    format: 'pdf',
    filters: {
      dateRange: 'last-year',
    },
    includeSummary: true,
    includeCharts: true,
  },
];

/**
 * Mock export history
 */
export const MOCK_EXPORT_HISTORY: ExportHistory[] = [
  {
    id: '1',
    timestamp: '2026-01-08T14:30:00Z',
    template: 'Monthly Summary',
    destination: 'Email',
    status: 'completed',
    recordCount: 47,
    fileSize: '234 KB',
    link: 'https://expenses.app/exports/abc123',
  },
  {
    id: '2',
    timestamp: '2026-01-07T09:15:00Z',
    template: 'Tax Report',
    destination: 'Google Drive',
    status: 'completed',
    recordCount: 523,
    fileSize: '1.2 MB',
    link: 'https://drive.google.com/file/abc123',
  },
  {
    id: '3',
    timestamp: '2026-01-06T16:45:00Z',
    template: 'Category Analysis',
    destination: 'Dropbox',
    status: 'completed',
    recordCount: 156,
    fileSize: '456 KB',
  },
  {
    id: '4',
    timestamp: '2026-01-05T11:20:00Z',
    template: 'Custom Export',
    destination: 'Email',
    status: 'failed',
    recordCount: 0,
  },
  {
    id: '5',
    timestamp: '2026-01-04T08:30:00Z',
    template: 'Monthly Summary',
    destination: 'Google Sheets',
    status: 'completed',
    recordCount: 89,
    link: 'https://docs.google.com/spreadsheets/abc123',
  },
];

/**
 * Generate a shareable link (mock)
 */
export const generateShareableLink = async (
  expenses: Expense[],
  expiresInDays: number = 7
): Promise<ShareableLink> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));

  const id = Math.random().toString(36).substring(7);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  return {
    id,
    url: `https://expenses.app/share/${id}`,
    expiresAt: expiresAt.toISOString(),
    accessCount: 0,
    qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://expenses.app/share/${id}`,
  };
};

/**
 * Send export via email (mock)
 */
export const sendEmailExport = async (
  expenses: Expense[],
  recipients: string[],
  template: ExportTemplate
): Promise<{ success: boolean; messageId: string }> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2000));

  return {
    success: true,
    messageId: `msg_${Date.now()}`,
  };
};

/**
 * Export to Google Sheets (mock)
 */
export const exportToGoogleSheets = async (
  expenses: Expense[],
  spreadsheetName: string
): Promise<{ success: boolean; url: string }> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 2500));

  const spreadsheetId = Math.random().toString(36).substring(7);

  return {
    success: true,
    url: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
  };
};

/**
 * Export to cloud service (mock)
 */
export const exportToCloudService = async (
  service: CloudService,
  expenses: Expense[],
  filename: string
): Promise<{ success: boolean; url?: string }> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500));

  const urls: Record<CloudService, string | undefined> = {
    'google-sheets': `https://docs.google.com/spreadsheets/${filename}`,
    'dropbox': `https://www.dropbox.com/s/${filename}`,
    'onedrive': `https://onedrive.live.com/${filename}`,
    'google-drive': `https://drive.google.com/file/${filename}`,
    'notion': `https://notion.so/${filename}`,
    'airtable': `https://airtable.com/${filename}`,
    'email': undefined,
  };

  return {
    success: true,
    url: urls[service],
  };
};

/**
 * Create scheduled export (mock)
 */
export const createScheduledExport = async (
  schedule: Omit<ScheduledExport, 'id'>
): Promise<ScheduledExport> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 800));

  return {
    id: Math.random().toString(36).substring(7),
    ...schedule,
  };
};

/**
 * Format relative time
 */
export const formatRelativeTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
};

/**
 * Connect to cloud service (mock)
 */
export const connectCloudService = async (
  service: CloudService
): Promise<{ success: boolean; accessToken?: string }> => {
  // Simulate OAuth flow
  await new Promise(resolve => setTimeout(resolve, 1500));

  // In real implementation, this would open OAuth popup
  return {
    success: true,
    accessToken: `token_${Math.random().toString(36).substring(7)}`,
  };
};

/**
 * Disconnect cloud service (mock)
 */
export const disconnectCloudService = async (
  service: CloudService
): Promise<{ success: boolean }> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));

  return {
    success: true,
  };
};
