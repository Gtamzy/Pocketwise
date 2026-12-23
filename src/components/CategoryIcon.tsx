import {
  Briefcase,
  Building2,
  Car,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Repeat,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';
import type {TransactionType} from '../types/finance';

interface CategoryIconProps {
  category: string;
  type?: TransactionType;
  size?: number;
  className?: string;
}

export function CategoryIcon({category, size = 18, className = ''}: CategoryIconProps) {
  switch (category) {
    case 'Food':
      return <Utensils size={size} className={className} aria-hidden="true" />;
    case 'Transport':
      return <Car size={size} className={className} aria-hidden="true" />;
    case 'Housing':
      return <Home size={size} className={className} aria-hidden="true" />;
    case 'Utilities':
      return <Zap size={size} className={className} aria-hidden="true" />;
    case 'Education':
      return <GraduationCap size={size} className={className} aria-hidden="true" />;
    case 'Healthcare':
      return <HeartPulse size={size} className={className} aria-hidden="true" />;
    case 'Shopping':
      return <ShoppingBag size={size} className={className} aria-hidden="true" />;
    case 'Entertainment':
      return <Film size={size} className={className} aria-hidden="true" />;
    case 'Subscriptions':
      return <Repeat size={size} className={className} aria-hidden="true" />;
    case 'Personal Care':
      return <Sparkles size={size} className={className} aria-hidden="true" />;
    case 'Salary':
      return <Briefcase size={size} className={className} aria-hidden="true" />;
    case 'Freelance':
      return <Laptop size={size} className={className} aria-hidden="true" />;
    case 'Business':
      return <Building2 size={size} className={className} aria-hidden="true" />;
    case 'Investment':
      return <TrendingUp size={size} className={className} aria-hidden="true" />;
    case 'Gift':
      return <Gift size={size} className={className} aria-hidden="true" />;
    case 'Allowance':
      return <Wallet size={size} className={className} aria-hidden="true" />;
    case 'Refund':
      return <RotateCcw size={size} className={className} aria-hidden="true" />;
    default:
      return <MoreHorizontal size={size} className={className} aria-hidden="true" />;
  }
}
