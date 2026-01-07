import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { prospects, campaigns } from '@/lib/schema';
import { getHeyReachCampaigns, addLeadsToHeyReach, formatContactForHeyReach } from '@/lib/heyreach';
import { eq, inArray } from 'drizzle-orm';

export async function GET() {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const heyReachCampaigns = await getHeyReachCampaigns();

        // Sync to local database
        for (const campaign of heyReachCampaigns) {
            await db.insert(campaigns).values({
                heyReachId: campaign.id || campaign._id,
                name: campaign.name,
                status: campaign.status,
                leadsCount: campaign.leadsCount || 0,
            }).onConflictDoUpdate({
                target: campaigns.heyReachId,
                set: {
                    name: campaign.name,
                    status: campaign.status,
                    leadsCount: campaign.leadsCount || 0,
                },
            });
        }

        return NextResponse.json(heyReachCampaigns);
    } catch (error) {
        console.error('Get campaigns error:', error);
        return NextResponse.json({ error: 'Failed to fetch campaigns' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { campaignId, prospectIds } = body;

        if (!campaignId || !prospectIds || prospectIds.length === 0) {
            return NextResponse.json({ error: 'Missing campaign ID or prospect IDs' }, { status: 400 });
        }

        // Get approved prospects
        const approvedProspects = await db.query.prospects.findMany({
            where: inArray(prospects.id, prospectIds),
        });

        // Format for HeyReach
        const leads = approvedProspects.map(p =>
            formatContactForHeyReach(p, p.generatedMessage || undefined)
        );

        // Send to HeyReach
        await addLeadsToHeyReach(campaignId, leads);

        // Update database
        await db.update(prospects)
            .set({
                status: 'sent',
                sentToHeyReach: true,
                heyReachCampaignId: campaignId,
                updatedAt: new Date(),
            })
            .where(inArray(prospects.id, prospectIds));

        return NextResponse.json({
            success: true,
            count: leads.length,
            message: `Sent ${leads.length} prospects to HeyReach`,
        });
    } catch (error) {
        console.error('Send to HeyReach error:', error);
        return NextResponse.json(
            { error: 'Failed to send to HeyReach', details: error instanceof Error ? error.message : 'Unknown' },
            { status: 500 }
        );
    }
}
