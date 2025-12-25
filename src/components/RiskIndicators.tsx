import { RiskLevel } from '@/types/inspection';
import { cn } from '@/lib/utils';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
}

const riskLabels: Record<RiskLevel, string> = {
  low: 'Low Risk',
  medium: 'Medium Risk',
  high: 'High Risk',
  critical: 'Critical',
};

const riskColors: Record<RiskLevel, string> = {
  low: 'bg-risk-low/10 text-risk-low border-risk-low/30',
  medium: 'bg-risk-medium/10 text-risk-medium border-risk-medium/30',
  high: 'bg-risk-high/10 text-risk-high border-risk-high/30',
  critical: 'bg-risk-critical/10 text-risk-critical border-risk-critical/30',
};

const riskDots: Record<RiskLevel, string> = {
  low: 'bg-risk-low',
  medium: 'bg-risk-medium',
  high: 'bg-risk-high',
  critical: 'bg-risk-critical',
};

export function RiskBadge({ level, size = 'md', showLabel = true, animated = false }: RiskBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        riskColors[level],
        sizeClasses[size],
        animated && level === 'critical' && 'animate-pulse-risk'
      )}
    >
      <span className={cn('rounded-full', riskDots[level], dotSizes[size])} />
      {showLabel && riskLabels[level]}
    </span>
  );
}

interface RiskScoreProps {
  score: number;
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskScore({ score, level, size = 'md' }: RiskScoreProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const progressHeight = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const progressColors: Record<RiskLevel, string> = {
    low: 'bg-risk-low',
    medium: 'bg-risk-medium',
    high: 'bg-risk-high',
    critical: 'bg-risk-critical',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline gap-2">
        <span className={cn('font-display font-bold', sizeClasses[size])}>
          {score}
        </span>
        <span className="text-muted-foreground text-sm">/100</span>
      </div>
      <div className={cn('w-full bg-muted rounded-full overflow-hidden', progressHeight[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', progressColors[level])}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
    </div>
  );
}
