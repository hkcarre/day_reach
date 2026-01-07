import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { prospects } from '@/lib/schema';
import { desc, eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
    try {
        // Check demo auth
        const cookieStore = await cookies();
        const demoUser = cookieStore.get('demo-user');
        if (!demoUser) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || 'pending';

        const allProspects = await db.query.prospects.findMany({
            where: status === 'all' ? undefined : eq(prospects.status, status as any),
            orderBy: [desc(prospects.createdAt)],
            limit: 100,
        });

        return NextResponse.json(allProspects);
    } catch (error) {
        console.error('Get prospects error:', error);
        return NextResponse.json([], { status: 200 });
    }
}
