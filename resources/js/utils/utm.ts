/**
 * UTM Tracking utility for all outbound links
 * Automatically appends standard marketing & analytics parameters
 */
export interface UtmParams {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
}

const DEFAULT_UTM: UtmParams = {
    source: 'walletapp',
    medium: 'referral',
    campaign: 'app_outbound',
};

export function withUtm(url: string, customParams?: UtmParams): string {
    if (!url || url.startsWith('/') || url.startsWith('#') || url.startsWith('mailto:')) {
        return url;
    }

    try {
        const parsed = new URL(url, window.location.origin);
        // Only append to external hosts
        if (parsed.origin !== window.location.origin) {
            const params = { ...DEFAULT_UTM, ...customParams };
            if (params.source && !parsed.searchParams.has('utm_source')) {
                parsed.searchParams.set('utm_source', params.source);
            }
            if (params.medium && !parsed.searchParams.has('utm_medium')) {
                parsed.searchParams.set('utm_medium', params.medium);
            }
            if (params.campaign && !parsed.searchParams.has('utm_campaign')) {
                parsed.searchParams.set('utm_campaign', params.campaign);
            }
            if (params.content && !parsed.searchParams.has('utm_content')) {
                parsed.searchParams.set('utm_content', params.content);
            }
            return parsed.toString();
        }
    } catch {
        // Fallback if URL parsing fails
    }

    return url;
}
