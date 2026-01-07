import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ProspectsClient from './ProspectsClient';

export default async function DashboardPage() {
    const cookieStore = await cookies();
    const demoUser = cookieStore.get('demo-user');

    if (!demoUser) {
        redirect('/login');
    }

    const mockUser = {
        name: 'Demo User',
        email: 'demo@dayreach.com',
        id: 'demo-user-1',
    };

    async function handleSignOut() {
        'use server';
        const cookieStore = await cookies();
        cookieStore.delete('demo-user');
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Day Reach Platform</h1>
                            <p className="text-sm text-gray-600">LinkedIn Outreach Approval Dashboard</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">{mockUser.name}</p>
                                <p className="text-xs text-gray-500">{mockUser.email}</p>
                            </div>
                            <form action={handleSignOut}>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Sign Out
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ProspectsClient initialUser={mockUser} />
            </main>
        </div>
    );
}
