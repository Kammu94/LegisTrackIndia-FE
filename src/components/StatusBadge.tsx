import type { ReactNode } from 'react';
import type { BadgeVariant } from './statusMeta';

type StatusBadgeProps = {
  variant: BadgeVariant;
  children: ReactNode;
  icon?: ReactNode;
};

const StatusBadge = ({ variant, children, icon }: StatusBadgeProps) => (
  <span className={`badge badge-${variant}`}>
    {icon}
    {children}
  </span>
);

export default StatusBadge;
