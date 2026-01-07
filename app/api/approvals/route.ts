import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { prospects, approvals } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const demoUser = cookieStore.get('demo-user');
        if (!demoUser) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { prospectId, action, notes, message } = body;

        if (!prospectId || !action) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Update prospect status
        const newStatus = action === 'approved' ? 'approved' : 'rejected';
        await db.update(prospects)
            .set({
                status: newStatus,
                approvedBy: 'demo-user-1',
                approvedAt: new Date(),
                generatedMessage: message || undefined,
                updatedAt: new Date(),
            })
            .where(eq(prospects.id, prospectId));

        // Log the approval
        await db.insert(approvals).values({
            prospectId,
            userId: 'demo-user-1',
            action,
            notes,
        });

        return NextResponse.json({ success: true, action, prospectId });
    } catch (error) {
        console.error('Approval error:', error);
        return NextResponse.json({ error: 'Failed to process approval' }, { status: 500 });
    }
}
