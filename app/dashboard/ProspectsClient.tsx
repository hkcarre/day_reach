'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Prospect {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    jobTitle?: string;
    company?: string;
    linkedinUrl?: string;
    generatedMessage?: string;
    status: string;
}

interface Campaign {
    id: string;
    name: string;
    status: string;
    leadsCount: number;
}

export default function ProspectsClient({ initialUser }: { initialUser: any }) {
    const [prospects, setProspects] = useState<Prospect[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(false);
    const [syncing, setSyncing] = useState(false);
    const [sending, setSending] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState('');
    const [selectedProspects, setSelectedProspects] = useState<Set<string>>(new Set());
    const [editingMessage, setEditingMessage] = useState<string | null>(null);
    const [editedMessageText, setEditedMessageText] = useState('');
    const router = useRouter();

    useEffect(() => {
        loadProspects();
        loadCampaigns();
    }, []);

    async function loadProspects() {
        setLoading(true);
        try {
            const res = await fetch('/api/prospects?status=pending');
            const data = await res.json();
            setProspects(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to load prospects:', error);
            setProspects([]);
        } finally {
            setLoading(false);
        }
    }

    async function loadCampaigns() {
        try {
            const res = await fetch('/api/campaigns');
            const data = await res.json();
            const campaignList = Array.isArray(data) ? data : [];
            setCampaigns(campaignList);
            if (campaignList.length > 0) setSelectedCampaign(campaignList[0].id || campaignList[0]._id);
        } catch (error) {
            console.error('Failed to load campaigns:', error);
            setCampaigns([]);
        }
    }

    async function syncFromDayAi() {
        setSyncing(true);
        try {
            const res = await fetch('/api/prospects/sync', { method: 'POST' });
            const data = await res.json();
            alert(data.message || `Synced ${data.count || 0} prospects`);
            await loadProspects();
        } catch (error) {
            alert('Failed to sync from Day.ai');
        } finally {
            setSyncing(false);
        }
    }

    async function approveProspect(id: string, action: 'approved' | 'rejected', message?: string) {
        try {
            await fetch('/api/approvals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prospectId: id, action, message }),
            });
            await loadProspects();
            setEditingMessage(null);
        } catch (error) {
            alert('Failed to process approval');
        }
    }

    async function sendToHeyReach() {
        if (!selectedCampaign) {
            alert('Please select a campaign');
            return;
        }

        const approved = prospects.filter(p => p.status === 'approved');
        if (approved.length === 0) {
            alert('No approved prospects to send');
            return;
        }

        setSending(true);
        try {
            const res = await fetch('/api/campaigns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    campaignId: selectedCampaign,
                    prospectIds: approved.map(p => p.id),
                }),
            });
            const data = await res.json();
            alert(data.message || 'Sent to HeyReach!');
            await loadProspects();
        } catch (error) {
            alert('Failed to send to HeyReach');
        } finally {
            setSending(false);
        }
    }

    const pendingCount = prospects.filter(p => p.status === 'pending').length;
    const approvedCount = prospects.filter(p => p.status === 'approved').length;

    return (
        <div className="space-y-6">
            {/* Action Bar */}
            <div className="bg-white p-6 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Quick Actions</h2>
                        <p className="text-sm text-gray-600 mt-1">
                            {pendingCount} pending · {approvedCount} approved
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={syncFromDayAi}
                            disabled={syncing}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            {syncing ? 'Syncing...' : 'Sync from Day.ai'}
                        </button>
                        {approvedCount > 0 && (
                            <div className="flex gap-2">
                                <select
                                    value={selectedCampaign}
                                    onChange={(e) => setSelectedCampaign(e.target.value)}
                                    className="px-3 py-2 border rounded-lg"
                                >
                                    {campaigns.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={sendToHeyReach}
                                    disabled={sending}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                                >
                                    {sending ? 'Sending...' : `Send ${approvedCount} to HeyReach`}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Prospects List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12">Loading...</div>
                ) : prospects.length === 0 ? (
                    <div className="bg-white p-12 rounded-lg shadow-sm border text-center">
                        <p className="text-gray-600">No prospects found. Click "Sync from Day.ai" to get started.</p>
                    </div>
                ) : (
                    prospects.map(prospect => (
                        <div key={prospect.id} className="bg-white p-6 rounded-lg shadow-sm border">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-semibold">
                                            {prospect.firstName} {prospect.lastName}
                                        </h3>
                                        <span className={`px-2 py-1 text-xs rounded-full ${prospect.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            prospect.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {prospect.status}
                                        </span>
                                    </div>
                                    <div className="text-sm text-gray-600 space-y-1 mb-4">
                                        <p>{prospect.jobTitle} at {prospect.company}</p>
                                        {prospect.email && <p>{prospect.email}</p>}
                                    </div>

                                    {/* Message */}
                                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Generated Message:</p>
                                        {editingMessage === prospect.id ? (
                                            <textarea
                                                value={editedMessageText}
                                                onChange={(e) => setEditedMessageText(e.target.value)}
                                                className="w-full p-2 border rounded text-sm"
                                                rows={3}
                                            />
                                        ) : (
                                            <p className="text-sm text-gray-900">{prospect.generatedMessage}</p>
                                        )}
                                        {prospect.status === 'pending' && (
                                            <button
                                                onClick={() => {
                                                    if (editingMessage === prospect.id) {
                                                        approveProspect(prospect.id, 'approved', editedMessageText);
                                                    } else {
                                                        setEditingMessage(prospect.id);
                                                        setEditedMessageText(prospect.generatedMessage || '');
                                                    }
                                                }}
                                                className="text-blue-600 text-sm mt-2 hover:underline"
                                            >
                                                {editingMessage === prospect.id ? 'Save & Approve' : 'Edit Message'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                {prospect.status === 'pending' && (
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => approveProspect(prospect.id, 'approved')}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => approveProspect(prospect.id, 'rejected')}
                                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
