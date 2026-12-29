import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { useGetProfileQuery, useGetSubscriptionPlansQuery, type SubscriptionState } from '../api/apiSlice';
import RazorpayCheckoutButton from '../components/RazorpayCheckoutButton';
import AppShell from '../components/AppShell';

type BillingFrequency = 'weekly' | 'monthly' | 'yearly';

type Plan = {
  id: 'weekly-sprint' | 'professional-desk' | 'enterprise-firm';
  name: string;
  highlight?: boolean;
  canonical: { price: number; frequency: BillingFrequency };
  features: string[];
};

const frequencies: Array<{ key: BillingFrequency; label: string; unit: string }> = [
  { key: 'weekly', label: 'Weekly', unit: 'week' },
  { key: 'monthly', label: 'Monthly', unit: 'month' },
  { key: 'yearly', label: 'Yearly', unit: 'year' },
];

const planForFrequency: Record<BillingFrequency, Plan['id']> = {
  weekly: 'weekly-sprint',
  monthly: 'professional-desk',
  yearly: 'enterprise-firm',
};

const frequencyForPlan: Record<Plan['id'], BillingFrequency> = {
  'weekly-sprint': 'weekly',
  'professional-desk': 'monthly',
  'enterprise-firm': 'yearly',
};

const getRequestedPlan = (): Plan['id'] | null => {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const candidate = (params.get('planId') ?? window.localStorage.getItem('selectedSubscriptionPlanId') ?? '').trim();
  return Object.hasOwn(frequencyForPlan, candidate) ? (candidate as Plan['id']) : null;
};

const formatINR = (value: number, decimals: 0 | 2) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value);

const taxRate = 0.18;

const addMonths = (date: Date, months: number) => {
  const copy = new Date(date.getTime());
  copy.setMonth(copy.getMonth() + months);
  return copy;
};

const addYears = (date: Date, years: number) => {
  const copy = new Date(date.getTime());
  copy.setFullYear(copy.getFullYear() + years);
  return copy;
};

const parseUtc = (iso?: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
};

const getPaidPlanFromState = (state?: SubscriptionState | null) => {
  const planTypeLower = (state?.planType ?? 'Free').toLowerCase();

  if (state?.premiumOverride === true) {
    const start = parseUtc(state.premiumOverrideAtUtc) ?? parseUtc(state.createdAtUtc) ?? new Date();
    const end = addYears(start, 1);
    return {
      planName: 'Enterprise Firm',
      frequency: 'yearly' as const,
      start,
      end,
      isOverride: true,
    };
  }

  if (planTypeLower === 'free') return null;

  const start = parseUtc(state?.createdAtUtc) ?? new Date();
  if (planTypeLower.includes('week')) {
    return {
      planName: state?.planType ?? 'Weekly Sprint',
      frequency: 'weekly' as const,
      start,
      end: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
    };
  }
  if (planTypeLower.includes('month') || planTypeLower.includes('professional')) {
    return { planName: state?.planType ?? 'Professional Desk', frequency: 'monthly' as const, start, end: addMonths(start, 1) };
  }
  if (planTypeLower.includes('year') || planTypeLower.includes('enterprise')) {
    return { planName: state?.planType ?? 'Enterprise Firm', frequency: 'yearly' as const, start, end: addYears(start, 1) };
  }

  return { planName: state?.planType ?? 'Subscription', frequency: 'monthly' as const, start, end: addMonths(start, 1) };
};

const PricingPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: profileData } = useGetProfileQuery();
  const { data: subscriptionPlans } = useGetSubscriptionPlansQuery();

  const subscriptionState = profileData?.subscriptionState ?? user?.subscriptionState ?? null;
  const paidPlan = getPaidPlanFromState(subscriptionState);
  const isSubscriptionActive = paidPlan !== null && new Date() < paidPlan.end;
  const isPaidUser = isSubscriptionActive;
  const [requestedPlanId] = useState(getRequestedPlan);

  const [frequency, setFrequency] = useState<BillingFrequency>(() => {
    if (requestedPlanId && !isSubscriptionActive) return frequencyForPlan[requestedPlanId];
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem('billingFrequency') : null;
    if (stored === 'weekly' || stored === 'monthly' || stored === 'yearly') return stored;
    return 'monthly';
  });
  const [selectedPlanId, setSelectedPlanId] = useState<Plan['id'] | null>(null);
  const [requestDismissed, setRequestDismissed] = useState(false);
  const [plansExpanded, setPlansExpanded] = useState(false);
  const showPlans = !isPaidUser || plansExpanded;
  const effectiveSelectedPlanId =
    selectedPlanId ?? (requestedPlanId && !isSubscriptionActive && !requestDismissed ? requestedPlanId : null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('billingFrequency', frequency);
  }, [frequency]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (requestedPlanId) {
      window.localStorage.removeItem('selectedSubscriptionPlanId');
    }
  }, [requestedPlanId]);

  const plans: Plan[] = useMemo(() => {
    const defaults: Plan[] = [
      {
        id: 'weekly-sprint',
        name: 'Weekly Sprint',
        canonical: { price: 99, frequency: 'weekly' },
        features: [
          '100 Cases Registration',
          '100 Transactional Emails & SMS Messages',
          'Daily grouped hearings dashboard',
          'Standard support',
        ],
      },
      {
        id: 'professional-desk',
        name: 'Professional Desk',
        highlight: true,
        canonical: { price: 199, frequency: 'monthly' },
        features: [
          '1,000 Cases Registration/mo',
          '1,000 Automated Emails & Messages/mo',
          'Priority background NJDG (eCourts) syncing',
          'Advanced year/month filters',
          'Priority support',
        ],
      },
      {
        id: 'enterprise-firm',
        name: 'Enterprise Firm',
        canonical: { price: 1999, frequency: 'yearly' },
        features: [
          'Unlimited Case Registrations',
          'Unlimited Transactional Emails & Messages',
          'Top-priority nightly eCourts processing queues',
          'Custom communication API routing',
          '24/7 dedicated account manager',
        ],
      },
    ];

    if (!subscriptionPlans || subscriptionPlans.length === 0) {
      return defaults;
    }

    const byId = new Map(subscriptionPlans.map((p) => [p.id, p]));
    return defaults.map((plan) => {
      const row = byId.get(plan.id);
      if (!row) return plan;
      return {
        ...plan,
        name: row.planType?.trim() || plan.name,
        canonical: { ...plan.canonical, price: row.amountInr },
      };
    });
  }, [subscriptionPlans]);

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === effectiveSelectedPlanId) ?? null,
    [plans, effectiveSelectedPlanId]
  );

  const activeFrequencyMeta = frequencies.find((f) => f.key === frequency) ?? frequencies[1];

  const pricingForPlan = (plan: Plan) => {
    return plan.canonical.price;
  };

  const openModal = (planId: Plan['id']) => {
    setFrequency(frequencyForPlan[planId]);
    setSelectedPlanId(planId);
  };
  const closeModal = () => {
    setSelectedPlanId(null);
    setRequestDismissed(true);
  };

  const subtotal = selectedPlan ? pricingForPlan(selectedPlan) : 0;
  const gst = subtotal * taxRate;
  const total = subtotal + gst;

  return (
    <>
      <AppShell title="Subscription" subtitle="Plans & pricing">
          <div className="mx-auto w-full max-w-6xl">
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-extrabold text-legal-corporate">Plans & Pricing</h2>
              <p className="mt-2 text-sm text-gray-600 max-w-2xl">
                Choose a flexible operational baseline for your independent practice or legal firm.
              </p>
            </div>

            {isPaidUser && paidPlan && (
              <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-600">Current Plan</p>
                    <p className="mt-1 text-xl font-extrabold text-legal-corporate break-words">{paidPlan.planName}</p>
                    <p className="mt-1 text-sm text-gray-600">
                      Billing cycle: {paidPlan.start.toLocaleDateString()} → {paidPlan.end.toLocaleDateString()}
                    </p>
                    {paidPlan.isOverride && (
                      <p className="mt-1 text-xs text-gray-500">Premium override enabled (no payment required).</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-legal-corporate hover:bg-gray-50"
                    onClick={() => setPlansExpanded(true)}
                  >
                    See Plans
                  </button>
                </div>

                <div className="mt-5 rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-100">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-gray-700">Status</p>
                    <p className={`text-sm font-extrabold ${isSubscriptionActive ? 'text-[#004D26]' : 'text-[#990000]'}`}>
                      {isSubscriptionActive ? 'Active' : 'Expired'}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-gray-700">Cycle type</p>
                    <p className="text-sm font-bold text-legal-corporate capitalize">{paidPlan.frequency}</p>
                  </div>
                </div>
              </div>
            )}

            {showPlans && (
              <div className="mt-6">
                <div className="flex flex-col items-center text-center">
                  <div className="mt-2 flex justify-center">
                    <div
                      className="inline-flex rounded-2xl bg-white p-1 shadow-sm ring-1 ring-gray-200"
                      role="tablist"
                      aria-label="Billing frequency"
                    >
                      {frequencies.map((f) => {
                        const active = f.key === frequency;
                        return (
                          <button
                            key={f.key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                              active ? 'bg-[#003366] text-white' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                            onClick={() => {
                              setFrequency(f.key);
                            }}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan) => {
                    const price = pricingForPlan(plan);
                    const unit =
                      frequencies.find((f) => f.key === plan.canonical.frequency)?.unit ?? plan.canonical.frequency;
                    const highlight = plan.highlight === true;
                    const isActive = plan.id === planForFrequency[frequency];
                    return (
                      <div
                        key={plan.id}
                        className={`relative overflow-hidden rounded-3xl bg-white p-6 shadow-sm ring-1 ${
                          highlight || isActive ? 'ring-legal-gold/70 shadow-md' : 'ring-gray-100'
                        }`}
                      >
                        {highlight && (
                          <div className="absolute right-4 top-4 rounded-full bg-legal-gold px-3 py-1 text-xs font-bold text-legal-dark">
                            Most Popular
                          </div>
                        )}

                        <h2 className="text-lg font-bold text-legal-corporate">{plan.name}</h2>
                        <div className="mt-5 flex items-end gap-2">
                          <p className="text-3xl font-extrabold text-legal-corporate">{formatINR(price, 0)}</p>
                          <p className="pb-1 text-sm text-gray-600">/ {unit}</p>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">Excluding GST</p>

                        <ul className="mt-6 space-y-3">
                          {plan.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-3 text-sm text-gray-700">
                              <span className="mt-1 h-2 w-2 rounded-full bg-legal-gold shrink-0" />
                              <span className="min-w-0 break-words">{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          className={`mt-8 w-full rounded-2xl px-5 py-3 text-sm font-bold text-white transition-opacity ${
                            highlight ? 'bg-[#004D26]' : 'bg-[#003366]'
                          } hover:opacity-95`}
                          onClick={() => openModal(plan.id)}
                          disabled={isSubscriptionActive}
                        >
                          {isSubscriptionActive ? 'Plan Active' : 'Select Plan'}
                        </button>

                        <p className="mt-3 text-center text-xs text-gray-500">
                          Secure checkout calculates GST and final totals.
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-10 text-center text-sm text-gray-600">
                  All listed prices are exclusive of GST (18%). Standard statutory taxes will be applied at secure checkout.
                </div>

                {isPaidUser && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      className="text-sm font-semibold text-legal-corporate hover:underline"
                      onClick={() => setPlansExpanded(false)}
                    >
                      Hide Plans
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
      </AppShell>

      {selectedPlan && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/40 p-4 lg:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Secure Plan Validation"
            className="w-full max-w-lg rounded-3xl bg-white shadow-xl ring-1 ring-black/5"
          >
            <div className="flex items-start justify-between gap-4 p-6">
              <div className="min-w-0">
                <p className="text-lg font-extrabold text-legal-corporate">Secure Plan Validation</p>
                <p className="mt-1 text-sm text-gray-600 break-words">
                  Reviewing {selectedPlan.name} with {activeFrequencyMeta.label} billing.
                </p>
              </div>
              <button
                type="button"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                onClick={closeModal}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="px-6">
              <div className="flex justify-center">
                <div
                  className="inline-flex rounded-2xl bg-gray-50 p-1 ring-1 ring-gray-200"
                  role="tablist"
                  aria-label="Modal billing frequency"
                >
                  {frequencies.map((f) => {
                    const active = f.key === frequency;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                          active ? 'bg-[#003366] text-white' : 'text-gray-700 hover:bg-white'
                        }`}
                        onClick={() => {
                          setFrequency(f.key);
                          setSelectedPlanId(planForFrequency[f.key]);
                        }}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-white ring-1 ring-gray-100">
                <div className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-gray-700">Subtotal</p>
                    <p className="text-sm font-bold text-legal-corporate">{formatINR(subtotal, 2)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-gray-700">GST (18%)</p>
                    <p className="text-sm font-bold text-legal-corporate">{formatINR(gst, 2)}</p>
                  </div>
                  <div className="mt-4 h-px bg-gray-100" />
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <p className="text-base font-extrabold text-legal-corporate">Total</p>
                    <p className="text-base font-extrabold text-legal-corporate">{formatINR(total, 2)}</p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-500 text-center">
                All listed prices are exclusive of GST (18%). Standard statutory taxes will be applied at secure checkout.
              </p>
            </div>

            <div className="flex flex-col gap-3 p-6 pt-5">
              <RazorpayCheckoutButton
                subscriptionPlanId={selectedPlan.id}
                planName={selectedPlan.name}
                onAfterOpen={closeModal}
                disabled={isSubscriptionActive}
                disabledText="Your current plan is active. You can purchase a new plan after the cycle completes."
              />
              <button
                type="button"
                className="w-full text-sm font-semibold text-gray-600 hover:underline"
                onClick={closeModal}
              >
                Return to Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PricingPage;
