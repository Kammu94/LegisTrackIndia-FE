import { Link } from 'react-router-dom';
import { ArrowRight, Inbox, Lock } from 'lucide-react';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { LeadStatus, useGetMyLeadsQuery, type Lead } from '../api/apiSlice';
import type { RootState } from '../store/store';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import { leadStatusMeta } from '../components/statusMeta';

const sortLeads = (items: Lead[]) =>
  [...items].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status - right.status;
    }

    return dayjs(right.updatedAt || right.submittedAtUtc).valueOf() - dayjs(left.updatedAt || left.submittedAtUtc).valueOf();
  });

const LeadsPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: leads, isLoading, error } = useGetMyLeadsQuery();
  const isPaidUser =
    (user?.subscriptionState?.planType ?? 'Free').toLowerCase() !== 'free' ||
    user?.subscriptionState?.premiumOverride === true;
  const isPlanExpiredError = (() => {
    const candidate = error as
      | { status?: number; data?: unknown }
      | undefined;
    const status = candidate?.status;
    const data = candidate?.data as { code?: string } | undefined;
    return status === 403 && typeof data?.code === 'string' && data.code === 'PLAN_EXPIRED';
  })();
  const showSubscriptionGate = !isPaidUser || isPlanExpiredError;

  const sortedLeads = sortLeads(leads ?? []);
  const totalLeads = sortedLeads.length;
  const newLeadsCount = sortedLeads.filter((lead) => lead.status === LeadStatus.New).length;
  const latestLeadAt = sortedLeads[0]?.submittedAtUtc;

  if (isLoading) return null;

  return (
    <AppShell title="Incoming Leads" subtitle="Consultation requests">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card p-5 sm:p-6">
              <h3 className="text-gray-500 text-sm font-medium">Total Leads</h3>
              <p className="tnum mt-3 text-3xl font-semibold text-ink">{totalLeads}</p>
            </div>
            <div className="card p-5 sm:p-6">
              <h3 className="text-gray-500 text-sm font-medium">New Leads</h3>
              <p className="tnum mt-3 text-3xl font-semibold text-ink">{newLeadsCount}</p>
            </div>
            <div className="card p-5 sm:p-6">
              <h3 className="text-gray-500 text-sm font-medium">Latest Submission</h3>
              <p className="text-sm font-semibold text-gray-900 mt-3">
                {latestLeadAt ? dayjs(latestLeadAt).format('DD MMM YYYY, hh:mm A') : 'No leads yet'}
              </p>
            </div>
          </div>

          {error && !isPlanExpiredError && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Failed to load leads. Please try again.
            </div>
          )}

          {!error && (
            <div className="relative mt-8">
              <div className={showSubscriptionGate ? 'pointer-events-none select-none blur-sm' : ''}>
                {totalLeads === 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 text-center py-12 sm:py-20">
                    <div className="max-w-md mx-auto">
                      <Inbox className="h-16 w-16 text-gray-200 mx-auto mb-4" />
                      <h2 className="text-xl sm:text-2xl font-bold text-legal-corporate">No leads yet</h2>
                      <p className="text-gray-500 mt-2">
                        New consultation requests from your public profile will appear here automatically.
                      </p>
                    </div>
                  </div>
                )}

                {totalLeads > 0 && (
                  <>
                    <div className="space-y-4 md:hidden">
                      {sortedLeads.map((lead) => {
                        const statusMeta = leadStatusMeta(lead.status);

                        return (
                          <Link
                            key={lead.id}
                            to={`/leads/${lead.id}`}
                            className="block rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-colors hover:border-legal-gold/40"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-base font-bold text-legal-corporate break-words">{lead.fullName}</p>
                                <p className="mt-1 text-xs text-gray-500">
                                  {dayjs(lead.submittedAtUtc).format('DD MMM YYYY, hh:mm A')}
                                </p>
                              </div>
                              <StatusBadge variant={statusMeta.variant}>
                                {statusMeta.label}
                              </StatusBadge>
                            </div>
                            <p className="mt-3 text-sm text-gray-700 break-words">{lead.message}</p>
                            <div className="mt-4 flex items-center justify-between gap-3">
                              <span className="rounded-full bg-legal-gold/10 px-3 py-1 text-[11px] font-semibold text-legal-corporate">
                                {lead.matterType}
                              </span>
                              <span className="inline-flex items-center gap-1 text-sm font-semibold text-legal-corporate">
                                View Lead
                                <ArrowRight className="h-4 w-4" />
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Prospective Client
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Matter Type
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Submitted
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {sortedLeads.map((lead) => {
                            const statusMeta = leadStatusMeta(lead.status);

                            return (
                              <tr key={lead.id} className="hover:bg-gray-50 transition-colors align-top">
                                <td className="px-6 py-4">
                                  <div className="text-sm font-semibold text-legal-corporate">{lead.fullName}</div>
                                  <div className="mt-1 text-sm text-gray-500">{lead.email}</div>
                                  <div className="mt-2 text-sm text-gray-700 max-w-md break-words">{lead.message}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-900">{lead.matterType}</td>
                                <td className="px-6 py-4">
                                  <StatusBadge variant={statusMeta.variant}>
                                    {statusMeta.label}
                                  </StatusBadge>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                  {dayjs(lead.submittedAtUtc).format('DD MMM YYYY, hh:mm A')}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <Link
                                    to={`/leads/${lead.id}`}
                                    className="inline-flex items-center gap-2 rounded-xl border border-legal-gold/30 px-4 py-2 text-sm font-semibold text-legal-corporate hover:bg-amber-50"
                                  >
                                    View Lead
                                    <ArrowRight className="h-4 w-4" />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {showSubscriptionGate && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="mx-auto w-full max-w-md rounded-xl border border-hairline bg-surface p-6 text-center shadow-md">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-700">
                      <Lock className="h-6 w-6" />
                    </div>
                    <p className="mt-4 text-base font-bold text-legal-corporate">
                      {isPlanExpiredError ? 'Subscription required' : 'Leads are available on paid plans'}
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      {isPlanExpiredError
                        ? 'Your plan has expired. Renew to regain access to your incoming leads list.'
                        : 'Upgrade to unlock your incoming leads list while keeping your existing data safe.'}
                    </p>
                    <Link
                      to="/subscription"
                      className="btn btn-primary mt-5"
                    >
                      {isPlanExpiredError ? 'Renew' : 'Subscribe'}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
    </AppShell>
  );
};

export default LeadsPage;
