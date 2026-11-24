import { normalizeText } from '../../../common/utils/text.util';
import { WhatsappSessionStatus } from '../models/whatsapp-session.model';
import {
  WhatsappTenantConfig,
  WhatsappTenantProfile,
} from '../models/whatsapp-tenant-config.model';

export interface ProfileRouteResult {
  profile: WhatsappTenantProfile | null;
  isPreFilledForm: boolean;
  wantsHuman: boolean;
  selectedViaButton: boolean;
  explicitSwitch: boolean;
}

const HUMAN_REQUEST_REGEX =
  /\b(humano|persona\s*real|hablar\s+con\s+(?:alguien|una\s+persona|un\s+asesor|un\s+ingeniero|fede)|asesor\s+humano)\b/i;

export class WhatsappRouterDomain {
  routeIncomingMessage(
    tenant: WhatsappTenantConfig,
    currentProfileId: string | null,
    currentStatus: WhatsappSessionStatus,
    text: string,
    buttonId?: string,
    allowNumericSelection = false,
  ): ProfileRouteResult {
    const rawText = (text || '').trim();
    const normalizedText = normalizeText(rawText);
    const wantsHuman = HUMAN_REQUEST_REGEX.test(normalizedText);
    const profiles = tenant.profiles || [];

    if (profiles.length === 0) {
      return this.buildResult(null, wantsHuman);
    }

    if (profiles.length === 1) {
      const single = profiles[0];
      return this.buildResult(single, wantsHuman, {
        isPreFilledForm: this.matchesPreFilledForm(single, rawText),
      });
    }

    const preFilledMatch = profiles.find((profile) =>
      this.matchesPreFilledForm(profile, rawText),
    );
    if (preFilledMatch) {
      return this.buildResult(preFilledMatch, wantsHuman, {
        isPreFilledForm: true,
        explicitSwitch: true,
      });
    }

    if (buttonId) {
      const matched = profiles.find(
        (profile) => buttonId === `profile:${profile.id}`,
      );
      if (matched) {
        return this.buildResult(matched, wantsHuman, {
          selectedViaButton: true,
          explicitSwitch: true,
        });
      }
    }

    if (currentStatus === WhatsappSessionStatus.AWAITING_PROFILE) {
      const awaitingMatch = this.matchWhileAwaitingProfile(
        profiles,
        normalizedText,
        allowNumericSelection,
      );
      if (awaitingMatch) {
        return this.buildResult(awaitingMatch, wantsHuman, {
          selectedViaButton: true,
          explicitSwitch: true,
        });
      }
    }

    const prefixMatches = profiles.filter((profile) =>
      [profile.id, ...(profile.explicitKeywords || [])].some((word) => {
        const keyword = normalizeText(word);
        if (!keyword) return false;
        const prefix = normalizedText.replace(
          /^(?:hola|buenas(?: tardes| noches)?|buen dia)[\s,]+/,
          '',
        );
        return (
          prefix === keyword ||
          prefix.startsWith(`${keyword},`) ||
          prefix.startsWith(`${keyword}:`) ||
          prefix.startsWith(`${keyword} `)
        );
      }),
    );
    if (prefixMatches.length === 1) {
      return this.buildResult(prefixMatches[0], wantsHuman, {
        explicitSwitch: true,
      });
    }

    const explicitMatches = profiles.filter((p) =>
      this.matchesAnyKeyword(normalizedText, p.explicitKeywords || []),
    );
    if (explicitMatches.length === 1) {
      return this.buildResult(explicitMatches[0], wantsHuman, {
        explicitSwitch: true,
      });
    }

    const existing = profiles.find((p) => p.id === currentProfileId);
    if (existing) {
      return this.buildResult(existing, wantsHuman);
    }

    const domainMatches = profiles.filter((p) =>
      this.matchesAnyKeyword(normalizedText, p.domainKeywords || []),
    );
    if (domainMatches.length === 1) {
      return this.buildResult(domainMatches[0], wantsHuman);
    }

    return this.buildResult(null, wantsHuman);
  }

  private buildResult(
    profile: WhatsappTenantProfile | null,
    wantsHuman: boolean,
    flags: Partial<
      Pick<
        ProfileRouteResult,
        'isPreFilledForm' | 'selectedViaButton' | 'explicitSwitch'
      >
    > = {},
  ): ProfileRouteResult {
    return {
      profile,
      isPreFilledForm: flags.isPreFilledForm ?? false,
      wantsHuman,
      selectedViaButton: flags.selectedViaButton ?? false,
      explicitSwitch: flags.explicitSwitch ?? false,
    };
  }

  private matchWhileAwaitingProfile(
    profiles: WhatsappTenantProfile[],
    normalizedText: string,
    allowNumericSelection: boolean,
  ): WhatsappTenantProfile | undefined {
    const numericMatch =
      allowNumericSelection && normalizedText.match(/^([1-9]\d*)$/);
    if (numericMatch) {
      const index = Number(numericMatch[1]) - 1;
      if (index >= 0 && index < profiles.length) {
        return profiles[index];
      }
    }

    return profiles.find(
      (p) =>
        normalizeText(p.id) === normalizedText ||
        normalizeText(p.name) === normalizedText,
    );
  }

  private matchesPreFilledForm(
    profile: WhatsappTenantProfile,
    rawText: string,
  ): boolean {
    const patterns = profile.preFilledFormPatterns || [];
    const normalizedText = normalizeText(rawText);
    if (
      patterns.length === 0 ||
      !normalizedText.startsWith(normalizeText(patterns[0]))
    ) {
      return false;
    }
    if (
      !patterns.every((pattern) =>
        normalizedText.includes(normalizeText(pattern)),
      )
    ) {
      return false;
    }
    const name = rawText.match(/^\s*nombre:[ \t]*(\S[^\r\n]*)/im)?.[1]?.trim();
    const email = rawText.match(/^\s*correo:[ \t]*(\S+)[ \t]*$/im)?.[1];
    return Boolean(
      name &&
      name.match(/\p{L}/u) &&
      !normalizeText(name).startsWith('correo:') &&
      email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    );
  }

  private matchesAnyKeyword(
    normalizedText: string,
    keywords: string[],
  ): boolean {
    return keywords.some((kw) => {
      const normKw = normalizeText(kw);
      if (!normKw) return false;
      const escaped = normKw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(^|\\W)${escaped}($|\\W)`, 'i');
      return regex.test(normalizedText);
    });
  }
}
