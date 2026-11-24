export interface WhatsappTenantProfile {
  id: string;
  name: string;
  buttonTitle: string;
  isDefault?: boolean;
  explicitKeywords: string[];
  domainKeywords: string[];
  preFilledFormPatterns?: string[];
  initialGreeting: string;
  systemPrompt: string;
}

export interface WhatsappTenantConfig {
  id: string;
  slug: string;
  name: string;
  phoneNumberId: string;
  displayPhoneNumber: string;
  whatsappAccessToken: string | null;
  aiApiKey: string | null;
  aiModel: string;
  handoffTtlHours: number;
  notificationEmails: string[];
  notificationWhatsapp: string | null;
  welcomeBody: string;
  welcomeFooter: string | null;
  profiles: WhatsappTenantProfile[];
  isActive: boolean;
}
