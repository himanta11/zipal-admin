'use client';

import React, { useState, useEffect } from 'react';
import { History, Shield, Clock, Search, Filter } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ActivityLog } from '@/lib/supabase/types';

export default function AdminActivityPage() {
  const supabase = createClient();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (data) setLogs(data as ActivityLog[]);
    } catch (err) {
      console.error('Error fetching activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.action.toLowerCase().includes(q) ||
      (l.user_email && l.user_email.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#E2E8F0]">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
          Security & Audit Activity Logs
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Immutable audit record of stock adjustments, order updates, product publications, and administrative access.
        </p>
      </div>

      {/* Search */}
      <div className="bg-white border border-[#E2E8F0] p-4 rounded-xl shadow-xs flex items-center justify-between">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search action or operator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8F9FA] border border-[#E2E8F0] rounded-lg py-2 pl-9 pr-3 text-xs text-[#0F172A]"
          />
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
        </div>
        <span className="text-xs text-[#64748B]">{filtered.length} audit entries</span>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#64748B]">Loading audit logs...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#64748B]">
            <History className="w-8 h-8 mx-auto text-[#CBD5E1] mb-2" />
            <p className="font-medium text-[#0F172A]">No activity recorded yet</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] border-b border-[#E2E8F0] text-[#64748B] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">Timestamp</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Operator</th>
                <th className="p-3.5 pr-5">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8F9FA]/80 transition-colors">
                  <td className="p-3.5 pl-5 font-mono text-[11px] text-[#64748B]">
                    {new Date(log.created_at).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className="p-3.5">
                    <span className="font-bold text-[#10382D] font-mono text-[11px] px-2 py-0.5 bg-[#FAF8F3] border border-[#E8E5DD] rounded">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-medium text-[#0F172A]">
                    {log.user_email || 'System Operation'}
                  </td>
                  <td className="p-3.5 pr-5 font-mono text-[11px] text-[#475569] max-w-md truncate">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
