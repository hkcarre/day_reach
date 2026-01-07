import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function LoginPage() {
    async function loginAsDemoUser() {
        'use server';
        const cookieStore = await cookies();
        cookieStore.set('demo-user', 'true', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24,
        });
        redirect('/dashboard');
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-xl shadow-2xl">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Day Reach Platform
                    </h1>
                    <p className="text-gray-600 mb-8">
                        Manage and approve LinkedIn outreach campaigns
                    </p>
                </div>

                <div className="space-y-4">
                    <form action={loginAsDemoUser}>
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            Demo Login (Click to Start)
                        </button>
                    </form>

                    <div className="text-center text-xs text-gray-500 space-y-1 pt-4">
                        <p className="font-medium text-gray-700">Click Demo Login to test!</p>
                        <p>✓ Day.ai + HeyReach integration ready</p>
                        <p>✓ Full approval workflow functional</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
