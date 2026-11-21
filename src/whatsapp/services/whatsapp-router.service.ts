import { Injectable } from '@nestjs/common';
import {
  TenantAiProfile,
  WhatsappTenant,
} from '../../tenants/entities/whatsapp-tenant.entity';
import { WhatsappSessionStatus } from '../entities/whatsapp-session.entity';

export interface ProfileRouteResult {
  profile: TenantAiProfile | null;
  isPreFilledForm: boolean;
  wantsHuman: boolean;
  selectedViaButton: boolean;
  explicitSwitch: boolean;
}

const HUMAN_REQUEST_REGEX =
  /\b(humano|persona\s*real|hablar\s+con\s+(?:alguien|una\s+persona|un\s+asesor|un\s+ingeniero|fede)|asesor\s+humano)\b/i;

@Injectable()
export class WhatsappRouterService {
  routeIncomingMessage(
    tenant: WhatsappTenant,
    currentProfileId: string | null,
    currentStatus: WhatsappSessionStatus,
    text: string,
    buttonId?: string,
  ): ProfileRouteResult {
    const rawText = (text || '').trim();
    const normalizedText = this.normalizeText(rawText);
    const wantsHuman = HUMAN_REQUEST_REGEX.test(normalizedText);
    const profiles = tenant.profiles || [];

    if (profiles.length === 0) {
      return {
        profile: null,
        isPreFilledForm: false,
        wantsHuman,
        selectedViaButton: false,
        explicitSwitch: false,
      };
    }

    if (profiles.length === 1) {
      const single = profiles[0];
      return {
        profile: single,
        isPreFilledForm: this.matchesPreFilledForm(single, normalizedText),
        wantsHuman,
        selectedViaButton: false,
        explicitSwitch: false,
      };
    }

    if (buttonId) {
      const cleanButtonId = buttonId.replace(/^profile:/, '');
      const matched = profiles.find((p) => p.id === cleanButtonId);
      if (matched) {
        return {
          profile: matched,
          isPreFilledForm: false,
          wantsHuman,
          selectedViaButton: true,
          explicitSwitch: true,
        };
      }
    }

    if (currentStatus === WhatsappSessionStatus.AWAITING_PROFILE) {
      const numericMatch = normalizedText.match(/^(\d+)$/);
      if (numericMatch) {
        const index = Number(numericMatch[1]) - 1;
        if (index >= 0 && index < profiles.length) {
          return {
            profile: profiles[index],
            isPreFilledForm: false,
            wantsHuman,
            selectedViaButton: true,
            explicitSwitch: true,
          };
        }
      }

      const byNameOrId = profiles.find(
        (p) =>
          this.normalizeText(p.id) === normalizedText ||
          this.normalizeText(p.name) === normalizedText,
      );
      if (byNameOrId) {
        return {
          profile: byNameOrId,
          isPreFilledForm: false,
          wantsHuman,
          selectedViaButton: true,
          explicitSwitch: true,
        };
      }
    }

    const preFilledMatch = profiles.find((p) =>
      this.matchesPreFilledForm(p, normalizedText),
    );
    if (preFilledMatch) {
      return {
        profile: preFilledMatch,
        isPreFilledForm: true,
        wantsHuman: false,
        selectedViaButton: false,
        explicitSwitch: true,
      };
    }

    const explicitMatches = profiles.filter((p) =>
      this.matchesAnyKeyword(normalizedText, p.explicitKeywords || []),
    );
    if (explicitMatches.length === 1) {
      return {
        profile: explicitMatches[0],
        isPreFilledForm: false,
        wantsHuman,
        selectedViaButton: false,
        explicitSwitch: true,
      };
    }

    const domainMatches = profiles.filter((p) =>
      this.matchesAnyKeyword(normalizedText, p.domainKeywords || []),
    );
    if (domainMatches.length === 1) {
      return {
        profile: domainMatches[0],
        isPreFilledForm: false,
        wantsHuman,
        selectedViaButton: false,
        explicitSwitch: false,
      };
    }

    if (currentProfileId) {
      const existing = profiles.find((p) => p.id === currentProfileId);
      if (existing) {
        return {
          profile: existing,
          isPreFilledForm: false,
          wantsHuman,
          selectedViaButton: false,
          explicitSwitch: false,
        };
      }
    }

    return {
      profile: null,
      isPreFilledForm: false,
      wantsHuman,
      selectedViaButton: false,
      explicitSwitch: false,
    };
  }

  private matchesPreFilledForm(
    profile: TenantAiProfile,
    normalizedText: string,
  ): boolean {
    const patterns = profile.preFilledFormPatterns || [];
    if (patterns.length === 0 || !normalizedText) {
      return false;
    }
    return patterns.every((pattern) =>
      normalizedText.includes(this.normalizeText(pattern)),
    );
  }

  private matchesAnyKeyword(
    normalizedText: string,
    keywords: string[],
  ): boolean {
    return keywords.some((kw) => {
      const normKw = this.normalizeText(kw);
      if (!normKw) return false;
      const escaped = normKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|\\W)${escaped}($|\\W)`, 'i');
      return regex.test(normalizedText);
    });
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
}
