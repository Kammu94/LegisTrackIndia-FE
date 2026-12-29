import { LeadStatus } from '../api/apiSlice';

export type BadgeVariant =
  | 'active'
  | 'closed'
  | 'upcoming'
  | 'urgent'
  | 'paid'
  | 'outstanding'
  | 'new'
  | 'contacted'
  | 'scheduled'
  | 'converted'
  | 'lost';

export const caseStatusMeta = (status: number): { variant: BadgeVariant; label: string } =>
  status === 1
    ? { variant: 'closed', label: 'Closed' }
    : { variant: 'active', label: 'Active' };

export const leadStatusMeta = (status: LeadStatus): { variant: BadgeVariant; label: string } => {
  switch (status) {
    case LeadStatus.Contacted:
      return { variant: 'contacted', label: 'Contacted' };
    case LeadStatus.Scheduled:
      return { variant: 'scheduled', label: 'Scheduled' };
    case LeadStatus.Converted:
      return { variant: 'converted', label: 'Converted' };
    case LeadStatus.Lost:
      return { variant: 'lost', label: 'Lost' };
    default:
      return { variant: 'new', label: 'New' };
  }
};
