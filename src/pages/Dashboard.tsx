import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useGetMyLeadsQuery } from '../api/apiSlice';
import { useGetCasesQuery, useGetHearingsQuery } from '../api/caseApi';
import dayjs from 'dayjs';
import AppShell from '../components/AppShell';

const Dashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: leads } = useGetMyLeadsQuery();
  const { data: cases } = useGetCasesQuery();

  const tomorrowStart = dayjs().add(1, 'day').startOf('day').toISOString();
  const tomorrowEnd = dayjs().add(1, 'day').endOf('day').toISOString();
  const { data: tomorrowHearings } = useGetHearingsQuery({
    startDate: tomorrowStart,
    endDate: tomorrowEnd,
  });

  const isFreeTier =
    (user?.subscriptionState?.planType ?? '').toLowerCase() === 'free' &&
    user?.subscriptionState?.premiumOverride !== true;
  const casesUsed = user?.subscriptionState?.totalCasesCreated ?? 0;
  const activeCasesCount = (cases ?? []).filter((item) => item.status === 0).length;
  const hearingsTomorrowCount = tomorrowHearings?.length ?? 0;
  const outstandingBalance = (cases ?? []).reduce(
    (total, item) => total + Math.max(0, item.totalBalance ?? 0),
    0
  );

  return (
    <AppShell
      title="Dashboard"
      subtitle="Practice overview"
      banner={
        isFreeTier ? (
          <div className="bg-brand px-4 py-3 text-white md:px-8">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
              <p className="text-sm font-semibold">
                Free Tier: {Math.min(casesUsed, 5)}/5 cases used. Upgrade for more capacity.
              </p>
              <Link to="/subscription" className="btn min-h-11 bg-white/15 text-white hover:bg-white/25">
                Upgrade
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5 sm:p-6">
          <h2 className="text-sm font-medium text-ink-mute">Active Cases</h2>
          <p className="tnum mt-3 text-3xl font-semibold tracking-tight text-ink">{activeCasesCount}</p>
        </div>
        <div className="card p-5 sm:p-6">
          <h2 className="text-sm font-medium text-ink-mute">Hearings Tomorrow</h2>
          <p className="tnum mt-3 text-3xl font-semibold tracking-tight text-ink">{hearingsTomorrowCount}</p>
        </div>
        <Link to="/leads" className="card block p-5 transition-colors hover:border-edge sm:p-6">
          <h2 className="text-sm font-medium text-ink-mute">Incoming Leads</h2>
          <p className="tnum mt-3 text-3xl font-semibold tracking-tight text-ink">{leads?.length ?? 0}</p>
        </Link>
        <div className="card p-5 sm:p-6">
          <h2 className="text-sm font-medium text-ink-mute">Fees Outstanding</h2>
          <p className="tnum mt-3 text-2xl font-semibold tracking-tight text-ink">
            {new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            }).format(outstandingBalance)}
          </p>
        </div>
      </div>

      <section className="card mt-6 px-6 py-12 text-center sm:px-8 sm:py-16">
        <div className="mx-auto max-w-md">
          <Briefcase className="mx-auto mb-4 h-12 w-12 text-ink-mute/40" />
          <h2 className="text-xl font-semibold tracking-tight text-ink">Welcome to your digital diary</h2>
          <p className="mt-2 text-sm leading-6 text-ink-mute">
            Track matters, hearings, and payments in one professional workspace.
          </p>
          <Link to="/cases" className="btn btn-primary mt-6">
            Add New Case
          </Link>
        </div>
      </section>
    </AppShell>
  );
};

export default Dashboard;
