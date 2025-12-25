import { DefectType } from '@/types/inspection';
import { cn } from '@/lib/utils';
import { 
  AlertTriangle, 
  Droplets, 
  Zap, 
  PaintBucket, 
  Building2, 
  CloudRain,
  Bug,
  CheckCircle2
} from 'lucide-react';

interface DefectTagProps {
  type: DefectType;
  confidence?: number;
  showConfidence?: boolean;
  size?: 'sm' | 'md';
}

const defectLabels: Record<DefectType, string> = {
  crack: 'Crack',
  damp: 'Dampness',
  exposed_wiring: 'Exposed Wiring',
  poor_finishing: 'Poor Finishing',
  structural_damage: 'Structural Damage',
  water_damage: 'Water Damage',
  mold: 'Mold',
  ok: 'OK',
};

const defectIcons: Record<DefectType, React.ElementType> = {
  crack: AlertTriangle,
  damp: Droplets,
  exposed_wiring: Zap,
  poor_finishing: PaintBucket,
  structural_damage: Building2,
  water_damage: CloudRain,
  mold: Bug,
  ok: CheckCircle2,
};

const defectColors: Record<DefectType, string> = {
  crack: 'bg-risk-high/10 text-risk-high border-risk-high/20',
  damp: 'bg-risk-medium/10 text-risk-medium border-risk-medium/20',
  exposed_wiring: 'bg-risk-critical/10 text-risk-critical border-risk-critical/20',
  poor_finishing: 'bg-muted text-muted-foreground border-border',
  structural_damage: 'bg-risk-critical/10 text-risk-critical border-risk-critical/20',
  water_damage: 'bg-risk-medium/10 text-risk-medium border-risk-medium/20',
  mold: 'bg-risk-high/10 text-risk-high border-risk-high/20',
  ok: 'bg-risk-low/10 text-risk-low border-risk-low/20',
};

export function DefectTag({ type, confidence, showConfidence = false, size = 'md' }: DefectTagProps) {
  const Icon = defectIcons[type];
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border font-medium',
        defectColors[type],
        sizeClasses[size]
      )}
    >
      <Icon className={iconSizes[size]} />
      {defectLabels[type]}
      {showConfidence && confidence && (
        <span className="opacity-70 ml-1">
          ({Math.round(confidence * 100)}%)
        </span>
      )}
    </span>
  );
}

interface DefectTagListProps {
  types: DefectType[];
  size?: 'sm' | 'md';
}

export function DefectTagList({ types, size = 'md' }: DefectTagListProps) {
  const uniqueTypes = [...new Set(types)];
  
  return (
    <div className="flex flex-wrap gap-2">
      {uniqueTypes.map(type => (
        <DefectTag key={type} type={type} size={size} />
      ))}
    </div>
  );
}
