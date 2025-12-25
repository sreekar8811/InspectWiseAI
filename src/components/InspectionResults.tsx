import { QuickInspection, RiskLevel, DefectType } from '@/types/inspection';
import {
  AlertTriangle, CheckCircle, Wrench, Phone, ChevronDown, ChevronUp,
  Zap, Droplets, Construction, PaintBucket, Bug, Home, HardHat
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useInspectionStore } from '@/store/inspectionStore';

interface InspectionResultsProps {
  inspection: QuickInspection;
  onNewInspection: () => void;
}

const riskConfig: Record<RiskLevel, {
  label: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  description: string;
}> = {
  low: {
    label: 'Low Risk',
    icon: <CheckCircle className="w-6 h-6" />,
    color: 'text-risk-low',
    bgColor: 'bg-risk-low/10',
    description: 'No immediate action required'
  },
  medium: {
    label: 'Medium Risk',
    icon: <AlertTriangle className="w-6 h-6" />,
    color: 'text-risk-medium',
    bgColor: 'bg-risk-medium/10',
    description: 'Address when convenient'
  },
  high: {
    label: 'High Risk',
    icon: <AlertTriangle className="w-6 h-6" />,
    color: 'text-risk-high',
    bgColor: 'bg-risk-high/10',
    description: 'Requires prompt attention'
  },
  critical: {
    label: 'Critical Risk',
    icon: <AlertTriangle className="w-6 h-6" />,
    color: 'text-risk-critical',
    bgColor: 'bg-risk-critical/10',
    description: 'Immediate action required!'
  },
};

const defectIcons: Record<DefectType, React.ReactNode> = {
  crack: <Construction className="w-5 h-5" />,
  damp: <Droplets className="w-5 h-5" />,
  exposed_wiring: <Zap className="w-5 h-5" />,
  poor_finishing: <PaintBucket className="w-5 h-5" />,
  structural_damage: <Home className="w-5 h-5" />,
  water_damage: <Droplets className="w-5 h-5" />,
  mold: <Bug className="w-5 h-5" />,
  ok: <CheckCircle className="w-5 h-5" />,
};

const professionalIcons: Record<string, React.ReactNode> = {
  electrician: <Zap className="w-5 h-5" />,
  plumber: <Droplets className="w-5 h-5" />,
  carpenter: <Construction className="w-5 h-5" />,
  mason: <Construction className="w-5 h-5" />,
  structural_engineer: <HardHat className="w-5 h-5" />,
  general_contractor: <Wrench className="w-5 h-5" />,
};

export const InspectionResults = ({ inspection, onNewInspection }: InspectionResultsProps) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const risk = riskConfig[inspection.riskLevel];
  const hasIssues = inspection.detectedDefects.some(d => d.type !== 'ok');
  const isUrgent = inspection.riskLevel === 'critical' || inspection.riskLevel === 'high';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Risk Level Banner */}
      <Card className={cn("border-2", risk.bgColor, `border-${inspection.riskLevel === 'low' ? 'risk-low' : inspection.riskLevel === 'medium' ? 'risk-medium' : inspection.riskLevel === 'high' ? 'risk-high' : 'risk-critical'}/30`)}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-full", risk.bgColor, risk.color)}>
                {risk.icon}
              </div>
              <div>
                <h2 className={cn("text-2xl font-display font-bold", risk.color)}>
                  {risk.label}
                </h2>
                <p className="text-muted-foreground">{risk.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Confidence:</span>
              <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn("h-full rounded-full", `bg-${inspection.riskLevel === 'low' ? 'risk-low' : inspection.riskLevel === 'medium' ? 'risk-medium' : inspection.riskLevel === 'high' ? 'risk-high' : 'risk-critical'}`)}
                  style={{
                    width: `${Math.round(inspection.detectedDefects[0]?.confidence * 100 || 90)}%`,
                    backgroundColor: `hsl(var(--risk-${inspection.riskLevel}))`
                  }}
                />
              </div>
              <span className="text-sm font-medium">
                {Math.round(inspection.detectedDefects[0]?.confidence * 100 || 90)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detected Issues */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-accent" />
            Detected Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {inspection.detectedDefects.map((defect) => (
              <Badge
                key={defect.id}
                variant="outline"
                className={cn(
                  "px-4 py-2 text-base flex items-center gap-2",
                  defect.type === 'ok'
                    ? "border-risk-low/50 bg-risk-low/10 text-risk-low"
                    : defect.severity === 'critical'
                      ? "border-risk-critical/50 bg-risk-critical/10 text-risk-critical"
                      : defect.severity === 'high'
                        ? "border-risk-high/50 bg-risk-high/10 text-risk-high"
                        : defect.severity === 'medium'
                          ? "border-risk-medium/50 bg-risk-medium/10 text-risk-medium"
                          : "border-risk-low/50 bg-risk-low/10 text-risk-low"
                )}
              >
                {defectIcons[defect.type]}
                <span className="capitalize">{defect.type.replace('_', ' ')}</span>
              </Badge>
            ))}
          </div>
          {inspection.detectedDefects.length > 0 && (
            <p className="mt-4 text-muted-foreground">
              {inspection.detectedDefects[0].description}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Image Preview */}
      {inspection.imageUrl && (
        <Card>
          <CardContent className="p-4">
            <img
              src={inspection.imageUrl}
              alt="Inspection"
              className="w-full max-h-64 object-cover rounded-lg"
            />
          </CardContent>
        </Card>
      )}

      {/* Repair Suggestions */}
      {hasIssues && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-accent" />
              {isUrgent ? 'Urgent Actions Required' : 'Repair Suggestions'}
              {!isUrgent && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  DIY Friendly
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {inspection.repairSuggestions.map((suggestion, index) => (
                <li
                  key={suggestion.id}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg",
                    suggestion.step.includes('⚠️')
                      ? "bg-risk-critical/10 border border-risk-critical/20"
                      : "bg-muted/50"
                  )}
                >
                  <span className={cn(
                    "flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold",
                    suggestion.isDIY
                      ? "bg-accent/20 text-accent"
                      : "bg-risk-high/20 text-risk-high"
                  )}>
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className={cn(
                      "font-medium",
                      suggestion.step.includes('⚠️') && "text-risk-critical"
                    )}>
                      {suggestion.step}
                    </p>
                    {!suggestion.isDIY && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Professional assistance recommended
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Professional Contacts */}
      {inspection.professionalContacts.length > 0 && (
        <Card className={cn(isUrgent && "border-risk-critical/30 bg-risk-critical/5")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-accent" />
              Professional Help
              {isUrgent && (
                <Badge variant="destructive" className="ml-2 animate-pulse-risk">
                  Contact Immediately
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inspection.professionalContacts.map((contact, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-lg border",
                    contact.urgent
                      ? "bg-risk-critical/10 border-risk-critical/30"
                      : "bg-muted/30 border-border"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "p-2 rounded-full",
                      contact.urgent ? "bg-risk-critical/20 text-risk-critical" : "bg-accent/20 text-accent"
                    )}>
                      {professionalIcons[contact.type] || <Wrench className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-semibold">{contact.title}</p>
                      <p className="text-sm text-muted-foreground">{contact.reason}</p>
                    </div>
                  </div>
                  <Button
                    variant={contact.urgent ? "destructive" : "outline"}
                    size="sm"
                  >
                    Find Nearby
                  </Button>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              Contact a licensed professional for safety. Actual booking is not available in demo.
            </p>
          </CardContent>
        </Card>
      )}

      {/* AI Explanation */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => setShowExplanation(!showExplanation)}
        >
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              🤖 Why did the AI flag this issue?
            </span>
            {showExplanation ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </CardTitle>
        </CardHeader>
        {showExplanation && (
          <CardContent>
            <div className="prose prose-sm max-w-none text-muted-foreground">
              {inspection.aiExplanation.split('\n').map((line, i) => (
                <p key={i} className={cn(
                  line.startsWith('**') && "font-semibold text-foreground",
                  line.startsWith('•') && "ml-4",
                  line.startsWith('⚠️') && "text-risk-critical font-medium"
                )}>
                  {line.replace(/\*\*/g, '')}
                </p>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* New Inspection Button */}
      <div className="flex flex-col items-center gap-4 pt-4">
        <Button
          size="lg"
          onClick={onNewInspection}
          className="bg-accent hover:bg-accent/90 text-accent-foreground w-full sm:w-auto"
        >
          Start New Inspection
        </Button>

        {/* Debug Panel */}
        <div className="w-full mt-8 border-t pt-8">
          <details className="group">
            <summary className="flex items-center justify-center gap-2 cursor-pointer text-xs text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest font-bold">
              <span>Developer Debug: Raw Backend JSON</span>
              <ChevronDown className="w-3 h-3 group-open:rotate-180 transition-transform" />
            </summary>
            <div className="mt-4 p-4 bg-slate-950 rounded-lg overflow-x-auto border border-slate-800">
              <pre className="text-[10px] leading-relaxed text-blue-300">
                {JSON.stringify(useInspectionStore.getState().lastRawResponse, null, 2)}
              </pre>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};
