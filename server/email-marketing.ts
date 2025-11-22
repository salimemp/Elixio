/**
 * Email Marketing Integration System
 * Enables creators to build and manage email lists with automated campaigns
 */

export interface EmailContact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  tags: string[];
  subscribedAt: Date;
  unsubscribedAt?: Date;
  isActive: boolean;
  metadata?: Record<string, unknown>;
}

export interface EmailList {
  id: string;
  creatorId: string;
  name: string;
  description?: string;
  subscriberCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailCampaign {
  id: string;
  listId: string;
  creatorId: string;
  subject: string;
  content: string;
  htmlContent?: string;
  status: 'draft' | 'scheduled' | 'sent' | 'paused';
  scheduledAt?: Date;
  sentAt?: Date;
  openRate?: number;
  clickRate?: number;
  unsubscribeRate?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailAutomation {
  id: string;
  listId: string;
  creatorId: string;
  name: string;
  trigger: 'signup' | 'purchase' | 'abandoned_cart' | 'custom';
  triggerData?: Record<string, unknown>;
  emails: Array<{
    delayMinutes: number;
    subject: string;
    content: string;
  }>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailTemplate {
  id: string;
  creatorId: string;
  name: string;
  subject: string;
  content: string;
  htmlContent?: string;
  variables: string[]; // e.g., ["firstName", "productName", "discount"]
  createdAt: Date;
}

class EmailMarketingManager {
  private contacts: Map<string, EmailContact> = new Map();
  private lists: Map<string, EmailList> = new Map();
  private campaigns: Map<string, EmailCampaign> = new Map();
  private automations: Map<string, EmailAutomation> = new Map();
  private templates: Map<string, EmailTemplate> = new Map();

  /**
   * Create an email list
   */
  createList(creatorId: string, name: string, description?: string): EmailList {
    const listId = `list_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const list: EmailList = {
      id: listId,
      creatorId,
      name,
      description,
      subscriberCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.lists.set(listId, list);
    return list;
  }

  /**
   * Get creator's email lists
   */
  getCreatorLists(creatorId: string): EmailList[] {
    return Array.from(this.lists.values()).filter(l => l.creatorId === creatorId);
  }

  /**
   * Add contact to list
   */
  addContact(
    listId: string,
    email: string,
    firstName?: string,
    lastName?: string,
    tags: string[] = []
  ): EmailContact {
    const contactId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const contact: EmailContact = {
      id: contactId,
      email,
      firstName,
      lastName,
      tags,
      subscribedAt: new Date(),
      isActive: true,
    };

    this.contacts.set(contactId, contact);

    // Update list subscriber count
    const list = this.lists.get(listId);
    if (list) {
      list.subscriberCount += 1;
      list.updatedAt = new Date();
      this.lists.set(listId, list);
    }

    return contact;
  }

  /**
   * Remove contact from list (unsubscribe)
   */
  unsubscribeContact(contactId: string): boolean {
    const contact = this.contacts.get(contactId);
    if (!contact) return false;

    contact.isActive = false;
    contact.unsubscribedAt = new Date();
    this.contacts.set(contactId, contact);

    return true;
  }

  /**
   * Get list contacts
   */
  getListContacts(listId: string): EmailContact[] {
    // In a real implementation, contacts would have a listId field
    return Array.from(this.contacts.values()).filter(c => c.isActive);
  }

  /**
   * Create email campaign
   */
  createCampaign(
    listId: string,
    creatorId: string,
    subject: string,
    content: string,
    htmlContent?: string
  ): EmailCampaign {
    const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const campaign: EmailCampaign = {
      id: campaignId,
      listId,
      creatorId,
      subject,
      content,
      htmlContent,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.campaigns.set(campaignId, campaign);
    return campaign;
  }

  /**
   * Schedule campaign
   */
  scheduleCampaign(campaignId: string, scheduledAt: Date): boolean {
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) return false;

    campaign.status = 'scheduled';
    campaign.scheduledAt = scheduledAt;
    campaign.updatedAt = new Date();
    this.campaigns.set(campaignId, campaign);

    return true;
  }

  /**
   * Send campaign
   */
  sendCampaign(campaignId: string): boolean {
    const campaign = this.campaigns.get(campaignId);
    if (!campaign) return false;

    campaign.status = 'sent';
    campaign.sentAt = new Date();
    campaign.openRate = 0;
    campaign.clickRate = 0;
    campaign.unsubscribeRate = 0;
    campaign.updatedAt = new Date();
    this.campaigns.set(campaignId, campaign);

    // In a real implementation, this would send emails via an email service provider
    return true;
  }

  /**
   * Get creator's campaigns
   */
  getCreatorCampaigns(creatorId: string): EmailCampaign[] {
    return Array.from(this.campaigns.values()).filter(c => c.creatorId === creatorId);
  }

  /**
   * Create email automation
   */
  createAutomation(
    listId: string,
    creatorId: string,
    name: string,
    trigger: 'signup' | 'purchase' | 'abandoned_cart' | 'custom',
    emails: Array<{ delayMinutes: number; subject: string; content: string }>
  ): EmailAutomation {
    const automationId = `automation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const automation: EmailAutomation = {
      id: automationId,
      listId,
      creatorId,
      name,
      trigger,
      emails,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.automations.set(automationId, automation);
    return automation;
  }

  /**
   * Get creator's automations
   */
  getCreatorAutomations(creatorId: string): EmailAutomation[] {
    return Array.from(this.automations.values()).filter(a => a.creatorId === creatorId);
  }

  /**
   * Toggle automation
   */
  toggleAutomation(automationId: string): boolean {
    const automation = this.automations.get(automationId);
    if (!automation) return false;

    automation.isActive = !automation.isActive;
    automation.updatedAt = new Date();
    this.automations.set(automationId, automation);

    return true;
  }

  /**
   * Create email template
   */
  createTemplate(
    creatorId: string,
    name: string,
    subject: string,
    content: string,
    variables: string[] = [],
    htmlContent?: string
  ): EmailTemplate {
    const templateId = `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const template: EmailTemplate = {
      id: templateId,
      creatorId,
      name,
      subject,
      content,
      htmlContent,
      variables,
      createdAt: new Date(),
    };

    this.templates.set(templateId, template);
    return template;
  }

  /**
   * Get creator's templates
   */
  getCreatorTemplates(creatorId: string): EmailTemplate[] {
    return Array.from(this.templates.values()).filter(t => t.creatorId === creatorId);
  }

  /**
   * Render template with variables
   */
  renderTemplate(
    templateId: string,
    variables: Record<string, string>
  ): { subject: string; content: string } | null {
    const template = this.templates.get(templateId);
    if (!template) return null;

    let subject = template.subject;
    let content = template.content;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      content = content.replace(regex, value);
    }

    return { subject, content };
  }

  /**
   * Get campaign statistics
   */
  getCampaignStats(campaignId: string): {
    sent: number;
    opened: number;
    clicked: number;
    unsubscribed: number;
  } | null {
    const campaign = this.campaigns.get(campaignId);
    if (!campaign || !campaign.sentAt) return null;

    const list = this.lists.get(campaign.listId);
    const totalSent = list?.subscriberCount || 0;

    return {
      sent: totalSent,
      opened: Math.round(totalSent * (campaign.openRate || 0) / 100),
      clicked: Math.round(totalSent * (campaign.clickRate || 0) / 100),
      unsubscribed: Math.round(totalSent * (campaign.unsubscribeRate || 0) / 100),
    };
  }

  /**
   * Segment contacts by tags
   */
  segmentByTags(listId: string, tags: string[]): EmailContact[] {
    return this.getListContacts(listId).filter(c =>
      tags.some(tag => c.tags.includes(tag))
    );
  }

  /**
   * Export contacts as CSV
   */
  exportContactsAsCSV(listId: string): string {
    const contacts = this.getListContacts(listId);

    const headers = ['Email', 'First Name', 'Last Name', 'Tags', 'Subscribed At'];
    const rows = contacts.map(c => [
      c.email,
      c.firstName || '',
      c.lastName || '',
      c.tags.join(';'),
      c.subscribedAt.toISOString(),
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    return csv;
  }
}

export const emailMarketingManager = new EmailMarketingManager();

export default emailMarketingManager;
