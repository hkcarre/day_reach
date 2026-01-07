/**
 * HeyReach API Connector
 * Provides functions to interact with HeyReach LinkedIn automation
 */

const HEYREACH_BASE_URL = process.env.HEYREACH_BASE_URL || 'https://api.heyreach.io/api/public';
const HEYREACH_API_KEY = process.env.HEYREACH_API_KEY!;

interface HeyReachLead {
    linkedinUrl: string;
    firstName: string;
    lastName: string;
    companyName?: string;
    jobTitle?: string;
    email?: string;
    customMessage?: string;
    customFields?: Record<string, string>;
}

/**
 * Get all HeyReach campaigns
 */
export async function getHeyReachCampaigns() {
    try {
        const response = await fetch(`${HEYREACH_BASE_URL}/campaign/GetAll`, {
            method: 'POST',
            headers: {
                'X-API-KEY': HEYREACH_API_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({}),
        });

        if (!response.ok) {
            throw new Error(`HeyReach API error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching HeyReach campaigns:', error);
        throw error;
    }
}

/**
 * Add leads to a HeyReach campaign
 */
export async function addLeadsToHeyReach(campaignId: string, leads: HeyReachLead[]) {
    try {
        const response = await fetch(`${HEYREACH_BASE_URL}/campaign/AddLeadsToCampaignV2`, {
            method: 'POST',
            headers: {
                'X-API-KEY': HEYREACH_API_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                campaignId,
                leads,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to add leads: ${response.status} - ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error adding leads to HeyReach:', error);
        throw error;
    }
}

/**
 * Format a contact for HeyReach
 */
export function formatContactForHeyReach(contact: any, customMessage?: string): HeyReachLead {
    const linkedinUrl = contact.linkedinUrl ||
        `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
            `${contact.firstName} ${contact.lastName} ${contact.company || ''}`
        )}`;

    return {
        linkedinUrl,
        firstName: contact.firstName || '',
        lastName: contact.lastName || '',
        companyName: contact.company || '',
        jobTitle: contact.jobTitle || '',
        email: contact.email || '',
        customMessage,
        customFields: {
            day_ai_id: contact.dayAiId || contact.id,
            day_ai_email: contact.email || '',
        },
    };
}
