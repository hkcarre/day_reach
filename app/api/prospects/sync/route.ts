import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { prospects } from '@/lib/schema';
import { searchDayAiContacts } from '@/lib/day-ai';

function generateMessage(contact: any): string {
    return `Hi ${contact.firstName || 'there'}, I'd love to connect and share insights about ${contact.jobTitle || 'your work'}. Looking forward to connecting!`;
}

// Demo contacts for testing
const demoContacts = [
    { objectId: 'demo-1', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah@acme.com', jobTitle: 'VP of Sales', organization: { name: 'Acme Corp' } },
    { objectId: 'demo-2', firstName: 'Michael', lastName: 'Chen', email: 'michael@techstart.io', jobTitle: 'CEO', organization: { name: 'TechStart' } },
    { objectId: 'demo-3', firstName: 'Emily', lastName: 'Brown', email: 'emily@growth.co', jobTitle: 'Head of Marketing', organization: { name: 'Growth Co' } },
];

export async function POST(request: NextRequest) {
    try {
        // Check demo auth
        const cookieStore = await cookies();
        const demoUser = cookieStore.get('demo-user');
        if (!demoUser) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Try Day.ai first, fall back to demo data
        let contacts: any[] = [];
        let usingDemoData = false;

        try {
            contacts = await searchDayAiContacts(20);
            if (!contacts || contacts.length === 0) {
                contacts = demoContacts;
                usingDemoData = true;
            }
        } catch (error) {
            console.error('Day.ai API error, using demo data:', error);
            contacts = demoContacts;
            usingDemoData = true;
        }

        // Process and store each contact
        const newProspects: any[] = [];
        for (const contact of contacts) {
            try {
                // Check if already exists
                const existing = await db.query.prospects.findFirst({
                    where: (prospects, { eq }) => eq(prospects.dayAiId, contact.objectId),
                });

                if (existing) continue;

                // Generate personalized message
                const message = generateMessage(contact);

                // Insert into database
                const [prospect] = await db.insert(prospects).values({
                    dayAiId: contact.objectId,
                    firstName: contact.firstName || 'Unknown',
                    lastName: contact.lastName || 'Contact',
                    email: contact.email,
                    jobTitle: contact.jobTitle,
                    company: contact.organization?.name,
                    linkedinUrl: contact.linkedInUrl,
                    context: contact as any,
                    generatedMessage: message,
                    status: 'pending',
                }).returning();

                newProspects.push(prospect);
            } catch (dbError) {
                console.error('DB insert error:', dbError);
            }
        }

        const source = usingDemoData ? '(demo data)' : 'from Day.ai';
        return NextResponse.json({
            success: true,
            count: newProspects.length,
            message: `Synced ${newProspects.length} prospects ${source}`,
        });
    } catch (error) {
        console.error('Sync error:', error);
        return NextResponse.json(
            {
                success: false,
                count: 0,
                message: error instanceof Error ? error.message : 'Unknown error'
            },
            { status: 500 }
        );
    }
}
