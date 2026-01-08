'use client';

import React, { useState } from 'react';
import { Expense } from '@/types/expense';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import {
  CLOUD_INTEGRATIONS,
  EXPORT_TEMPLATES,
  MOCK_EXPORT_HISTORY,
  CloudIntegration,
  ExportTemplate,
  ExportHistory,
  ScheduleFrequency,
  generateShareableLink,
  sendEmailExport,
  exportToGoogleSheets,
  exportToCloudService,
  createScheduledExport,
  formatRelativeTime,
  connectCloudService,
  disconnectCloudService,
  ShareableLink,
  CloudService,
} from '@/lib/cloudExport';
import { formatCurrency } from '@/lib/utils';

interface CloudExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type TabType = 'quick' | 'cloud' | 'share' | 'history' | 'automation';

export const CloudExportModal: React.FC<CloudExportModalProps> = ({ isOpen, onClose, expenses }) => {
  const [activeTab, setActiveTab] = useState<TabType>('quick');
  const [integrations, setIntegrations] = useState<CloudIntegration[]>(CLOUD_INTEGRATIONS);
  const [exportHistory] = useState<ExportHistory[]>(MOCK_EXPORT_HISTORY);
  const [shareableLink, setShareableLink] = useState<ShareableLink | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processMessage, setProcessMessage] = useState<string>('');
  const [emailRecipients, setEmailRecipients] = useState<string>('');
  const [scheduleFrequency, setScheduleFrequency] = useState<ScheduleFrequency>('monthly');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('monthly-summary');
  const [selectedService, setSelectedService] = useState<CloudService>('google-drive');

  if (!isOpen) return null;

  const handleConnectService = async (service: CloudService) => {
    setIsProcessing(true);
    setProcessMessage(`Connecting to ${service}...`);

    try {
      await connectCloudService(service);
      setIntegrations(prev =>
        prev.map(integration =>
          integration.service === service
            ? { ...integration, connected: true, status: 'connected' as const }
            : integration
        )
      );
      setProcessMessage(`Successfully connected to ${service}!`);
      setTimeout(() => setProcessMessage(''), 2000);
    } catch (error) {
      setProcessMessage('Connection failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDisconnectService = async (service: CloudService) => {
    setIsProcessing(true);
    try {
      await disconnectCloudService(service);
      setIntegrations(prev =>
        prev.map(integration =>
          integration.service === service
            ? { ...integration, connected: false, status: 'disconnected' as const }
            : integration
        )
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickExport = async (template: ExportTemplate) => {
    setIsProcessing(true);
    setProcessMessage(`Preparing ${template.name}...`);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setProcessMessage(`${template.name} created successfully!`);
      setTimeout(() => {
        setProcessMessage('');
        setActiveTab('history');
      }, 1500);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEmailExport = async () => {
    if (!emailRecipients.trim()) return;

    setIsProcessing(true);
    setProcessMessage('Sending email export...');

    try {
      const recipients = emailRecipients.split(',').map(email => email.trim());
      const template = EXPORT_TEMPLATES.find(t => t.id === selectedTemplate)!;
      await sendEmailExport(expenses, recipients, template);
      setProcessMessage('Email sent successfully!');
      setEmailRecipients('');
      setTimeout(() => setProcessMessage(''), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGoogleSheetsExport = async () => {
    setIsProcessing(true);
    setProcessMessage('Creating Google Sheet...');

    try {
      const result = await exportToGoogleSheets(expenses, 'Expense Data');
      setProcessMessage('Google Sheet created!');
      setTimeout(() => {
        window.open(result.url, '_blank');
        setProcessMessage('');
      }, 1500);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloudExport = async (service: CloudService) => {
    setIsProcessing(true);
    setProcessMessage(`Exporting to ${service}...`);

    try {
      await exportToCloudService(service, expenses, 'expenses-export');
      setProcessMessage('Export completed!');
      setTimeout(() => setProcessMessage(''), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateLink = async () => {
    setIsProcessing(true);
    setProcessMessage('Generating shareable link...');

    try {
      const link = await generateShareableLink(expenses);
      setShareableLink(link);
      setProcessMessage('Link generated successfully!');
      setTimeout(() => setProcessMessage(''), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateSchedule = async () => {
    setIsProcessing(true);
    setProcessMessage('Creating automated export...');

    try {
      const nextRun = new Date();
      nextRun.setDate(nextRun.getDate() + 7);

      await createScheduledExport({
        templateId: selectedTemplate,
        frequency: scheduleFrequency,
        destination: selectedService,
        nextRun: nextRun.toISOString(),
        active: true,
      });

      setProcessMessage('Automation created successfully!');
      setTimeout(() => setProcessMessage(''), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  const tabs = [
    { id: 'quick' as TabType, label: 'Quick Export', icon: '⚡' },
    { id: 'cloud' as TabType, label: 'Cloud Services', icon: '☁️' },
    { id: 'share' as TabType, label: 'Share & Collaborate', icon: '🔗' },
    { id: 'history' as TabType, label: 'History', icon: '📜' },
    { id: 'automation' as TabType, label: 'Automation', icon: '🤖' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold flex items-center gap-3">
                <span>☁️</span>
                <span>Cloud Export Hub</span>
              </h2>
              <p className="text-blue-100 mt-1">
                Export, share, and automate your expense data across platforms
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-600 shadow-lg'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Processing Message */}
          {processMessage && (
            <div className="mb-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded flex items-center gap-3">
              {isProcessing && (
                <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              )}
              <span className="text-blue-900 font-medium">{processMessage}</span>
            </div>
          )}

          {/* Quick Export Tab */}
          {activeTab === 'quick' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Export Templates</h3>
                <p className="text-gray-600 mb-4">
                  Pre-configured export templates optimized for common use cases
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {EXPORT_TEMPLATES.map(template => (
                  <button
                    key={template.id}
                    onClick={() => handleQuickExport(template)}
                    disabled={isProcessing}
                    className="text-left p-5 rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-br from-white to-gray-50"
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-4xl">{template.icon}</span>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg">{template.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        <div className="flex items-center gap-3 mt-3">
                          <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                            {template.format.toUpperCase()}
                          </span>
                          {template.includeSummary && (
                            <span className="text-xs text-gray-500">📊 Summary</span>
                          )}
                          {template.includeCharts && (
                            <span className="text-xs text-gray-500">📈 Charts</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-5 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-2">
                  <span>💡</span>
                  <span>Quick Stats</span>
                </h4>
                <div className="grid grid-cols-3 gap-4 mt-3">
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{expenses.length}</div>
                    <div className="text-sm text-gray-600">Total Expenses</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">
                      {formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0))}
                    </div>
                    <div className="text-sm text-gray-600">Total Amount</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">
                      {new Set(expenses.map(e => e.category)).size}
                    </div>
                    <div className="text-sm text-gray-600">Categories</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cloud Services Tab */}
          {activeTab === 'cloud' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Connected Services</h3>
                <p className="text-gray-600 mb-4">
                  Connect your favorite cloud services for seamless data export
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {integrations.map(integration => (
                  <div
                    key={integration.service}
                    className={`p-5 rounded-xl border-2 transition-all ${
                      integration.connected
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <span className="text-3xl">{integration.icon}</span>
                        <div>
                          <h4 className="font-bold text-gray-900">{integration.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{integration.description}</p>
                          {integration.connected && integration.lastSync && (
                            <p className="text-xs text-green-600 mt-2">
                              Last sync: {formatRelativeTime(integration.lastSync)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div
                        className={`w-3 h-3 rounded-full ${
                          integration.status === 'connected'
                            ? 'bg-green-500'
                            : integration.status === 'syncing'
                            ? 'bg-yellow-500 animate-pulse'
                            : 'bg-gray-300'
                        }`}
                      />
                    </div>

                    <div className="flex gap-2 mt-4">
                      {integration.connected ? (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleCloudExport(integration.service)}
                            disabled={isProcessing}
                          >
                            Export Now
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDisconnectService(integration.service)}
                            disabled={isProcessing}
                          >
                            Disconnect
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleConnectService(integration.service)}
                          disabled={isProcessing}
                        >
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Special Actions */}
              <div className="mt-6 space-y-4">
                <div className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                  <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                    <span>📊</span>
                    <span>Google Sheets Quick Export</span>
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Create a new Google Sheet with your expense data for advanced analysis
                  </p>
                  <Button
                    variant="primary"
                    onClick={handleGoogleSheetsExport}
                    disabled={isProcessing}
                  >
                    Create Sheet
                  </Button>
                </div>

                <div className="p-5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                  <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                    <span>📧</span>
                    <span>Email Export</span>
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Send expense data directly to your email or team members
                  </p>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="email@example.com, team@company.com"
                      value={emailRecipients}
                      onChange={e => setEmailRecipients(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="primary"
                      onClick={handleEmailExport}
                      disabled={isProcessing || !emailRecipients.trim()}
                    >
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Share & Collaborate Tab */}
          {activeTab === 'share' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Share Your Data</h3>
                <p className="text-gray-600 mb-4">
                  Generate secure shareable links with optional password protection
                </p>
              </div>

              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                <h4 className="font-bold text-gray-900 mb-4">Generate Shareable Link</h4>

                {!shareableLink ? (
                  <div className="space-y-4">
                    <p className="text-gray-600">
                      Create a secure link to share your expense data with others. Links expire automatically
                      after 7 days for security.
                    </p>
                    <Button
                      variant="primary"
                      onClick={handleGenerateLink}
                      disabled={isProcessing}
                    >
                      Generate Link
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-white rounded-lg border">
                      <input
                        type="text"
                        value={shareableLink.url}
                        readOnly
                        className="flex-1 bg-transparent border-none outline-none"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(shareableLink.url);
                          setProcessMessage('Link copied!');
                          setTimeout(() => setProcessMessage(''), 2000);
                        }}
                      >
                        Copy
                      </Button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600 mb-2">QR Code</div>
                        <div className="bg-white p-4 rounded-lg border inline-block">
                          <img
                            src={shareableLink.qrCode}
                            alt="QR Code"
                            className="w-48 h-48"
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="text-sm text-gray-600">Expires</div>
                          <div className="font-medium">
                            {new Date(shareableLink.expiresAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600">Access Count</div>
                          <div className="font-medium">{shareableLink.accessCount} views</div>
                        </div>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setShareableLink(null)}
                        >
                          Revoke Link
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-5 bg-white rounded-xl border-2 border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <span>👥</span>
                    <span>Team Collaboration</span>
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Share exports with your team members with role-based access
                  </p>
                  <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                    Coming Soon
                  </span>
                </div>

                <div className="p-5 bg-white rounded-xl border-2 border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <span>🔒</span>
                    <span>Private Sharing</span>
                  </h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Add password protection and custom expiration times
                  </p>
                  <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                    Coming Soon
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Export History</h3>
                <p className="text-gray-600 mb-4">
                  View and access your previous exports
                </p>
              </div>

              <div className="space-y-3">
                {exportHistory.map(item => (
                  <div
                    key={item.id}
                    className="p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-gray-900">{item.template}</h4>
                          <span
                            className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                              item.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'failed'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <div className="text-xs text-gray-500">Destination</div>
                            <div className="font-medium">{item.destination}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Records</div>
                            <div className="font-medium">{item.recordCount}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Size</div>
                            <div className="font-medium">{item.fileSize || 'N/A'}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Time</div>
                            <div className="font-medium">{formatRelativeTime(item.timestamp)}</div>
                          </div>
                        </div>
                      </div>
                      {item.link && item.status === 'completed' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => window.open(item.link, '_blank')}
                        >
                          Open
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Automation Tab */}
          {activeTab === 'automation' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Automated Exports</h3>
                <p className="text-gray-600 mb-4">
                  Set up recurring exports to run automatically on a schedule
                </p>
              </div>

              <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span>🤖</span>
                  <span>Create Automation</span>
                </h4>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Export Template
                    </label>
                    <select
                      value={selectedTemplate}
                      onChange={e => setSelectedTemplate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {EXPORT_TEMPLATES.map(template => (
                        <option key={template.id} value={template.id}>
                          {template.icon} {template.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frequency
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {(['daily', 'weekly', 'monthly', 'quarterly'] as ScheduleFrequency[]).map(
                        freq => (
                          <button
                            key={freq}
                            onClick={() => setScheduleFrequency(freq)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${
                              scheduleFrequency === freq
                                ? 'bg-purple-600 text-white'
                                : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-400'
                            }`}
                          >
                            {freq.charAt(0).toUpperCase() + freq.slice(1)}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Destination
                    </label>
                    <select
                      value={selectedService}
                      onChange={e => setSelectedService(e.target.value as CloudService)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {integrations.map(integration => (
                        <option key={integration.service} value={integration.service}>
                          {integration.icon} {integration.name}
                          {integration.connected ? ' ✓' : ' (Not connected)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button
                    variant="primary"
                    onClick={handleCreateSchedule}
                    disabled={isProcessing}
                    className="w-full"
                  >
                    Create Automation
                  </Button>
                </div>
              </div>

              <div className="p-5 bg-white rounded-xl border-2 border-gray-200">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span>📋</span>
                  <span>Active Automations</span>
                </h4>
                <p className="text-gray-600 text-sm mb-4">
                  No active automations yet. Create one above to get started!
                </p>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span>✓</span>
                    <span>Automatic retry on failures</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>✓</span>
                    <span>Email notifications</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>✓</span>
                    <span>Customizable schedules</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-medium">{expenses.length}</span> expenses ready to export
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
