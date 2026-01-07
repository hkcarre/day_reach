/**
 * Day.ai API Connector
 * Provides functions to interact with Day.ai CRM
 */

const DAY_AI_BASE_URL = process.env.DAY_AI_BASE_URL || 'https://day.ai';
const DAY_AI_API_KEY = process.env.DAY_AI_API_KEY!;

interface DayAiContact {
    objectId: string;
    firstName: string;
    lastName: string;
    email?: string;
    jobTitle?: string;
    organization?: {
        name: string;
    };
    linkedInUrl?: string;
    updatedAt: string;
}

/**
 * Call Day.ai MCP tool
 */
async function callMcpTool(toolName: string, args: any = {}) {
    const response = await fetch(`${DAY_AI_BASE_URL}/api/mcp`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${DAY_AI_API_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            jsonrpc: '2.0',
            id: Date.now(),
            method: 'tools/call',
            params: {
                name: toolName,
                arguments: args,
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`Day.ai API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(`Day.ai MCP error: ${data.error.message}`);
    }

    return data.result;
}

/**
 * Search for contacts in Day.ai
 */
export async function searchDayAiContacts(limit: number = 50): Promise<DayAiContact[]> {
    try {
        const result = await callMcpTool('search_objects', {
            queries: [{
                objectType: 'Person',
                orderBy: [{ updatedAt: 'desc' }],
            }],
            limit,
        });

        const contentText = result.content?.[0]?.text;
        if (!contentText) {
            return [];
        }

        const data = JSON.parse(contentText);
        return data.Person?.results || [];
    } catch (error) {
        console.error('Error fetching Day.ai contacts:', error);
        throw error;
    }
}

/**
 * Get detailed context for a contact
 */
export async function getContactContext(contactId: string) {
    try {
        const result = await callMcpTool('get_context_for_objects', {
            objects: [{
                objectId: contactId,
                objectType: 'native_contact',
            }],
        });

        const contentText = result.content?.[0]?.text;
        return contentText ? JSON.parse(contentText) : null;
    } catch (error) {
        console.error(`Error getting context for ${contactId}:`, error);
        return null;
    }
}
