import { useState } from "react";
import { Helmet } from "react-helmet";
import { CameraCapture } from "@/components/CameraCapture";
import { InspectionResults } from "@/components/InspectionResults";
import { useInspectionStore } from "@/store/inspectionStore";
import { LocationType, QuickInspection } from "@/types/inspection";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Scan, History, Trash2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const locations: { value: LocationType; label: string }[] = [
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'hall', label: 'Hall' },
  { value: 'living_room', label: 'Living Room' },
  { value: 'balcony', label: 'Balcony' },
  { value: 'garage', label: 'Garage' },
  { value: 'basement', label: 'Basement' },
  { value: 'exterior', label: 'Exterior' },
  { value: 'other', label: 'Other' },
];

const Index = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [location, setLocation] = useState<LocationType>("other");
  const [isNewConstruction, setIsNewConstruction] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const {
    createQuickInspection,
    currentQuickInspection,
    clearCurrentQuickInspection,
    quickInspections,
    deleteQuickInspection
  } = useInspectionStore();

  const handleInspect = async () => {
    if (!capturedImage && !notes.trim()) return;

    setIsAnalyzing(true);
    try {
      await createQuickInspection(capturedImage, notes, location, isNewConstruction);
    } catch (error) {
      console.error('Inspection failed:', error);
      alert("AI system offline. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewInspection = () => {
    clearCurrentQuickInspection();
    setCapturedImage(null);
    setNotes("");
    setLocation("other");
    setIsNewConstruction(false);
  };

  const canInspect = capturedImage || notes.trim();

  // Show results if we have a current inspection
  if (currentQuickInspection) {
    return (
      <>
        <Helmet>
          <title>Inspection Results - InspectAI</title>
          <meta name="description" content="AI-powered building inspection results with risk assessment and repair suggestions." />
        </Helmet>
        <div className="min-h-screen bg-background">
          <header className="bg-header text-header-foreground py-4 px-6 sticky top-0 z-50">
            <div className="max-w-2xl mx-auto flex items-center justify-between">
              <h1 className="text-xl font-display font-bold">InspectAI</h1>
              <Button variant="ghost" size="sm" onClick={handleNewInspection} className="text-header-foreground hover:text-header-foreground/80">
                New Inspection
              </Button>
            </div>
          </header>
          <main className="max-w-2xl mx-auto px-4 py-6">
            <InspectionResults
              inspection={currentQuickInspection}
              onNewInspection={handleNewInspection}
            />
          </main>
        </div>
      </>
    );
  }

  // Show history
  if (showHistory) {
    return (
      <>
        <Helmet>
          <title>Inspection History - InspectAI</title>
        </Helmet>
        <div className="min-h-screen bg-background">
          <header className="bg-header text-header-foreground py-4 px-6 sticky top-0 z-50">
            <div className="max-w-2xl mx-auto flex items-center justify-between">
              <h1 className="text-xl font-display font-bold">InspectAI</h1>
              <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)} className="text-header-foreground hover:text-header-foreground/80">
                Back
              </Button>
            </div>
          </header>
          <main className="max-w-2xl mx-auto px-4 py-6">
            <h2 className="text-2xl font-display font-bold mb-6">Recent Inspections</h2>
            {quickInspections.length === 0 ? (
              <Card><CardContent className="p-8 text-center text-muted-foreground">No inspections yet</CardContent></Card>
            ) : (
              <div className="space-y-3">
                {quickInspections.map((insp) => (
                  <Card key={insp.id} className="overflow-hidden">
                    <CardContent className="p-4 flex items-center gap-4">
                      {insp.imageUrl && (
                        <img src={insp.imageUrl} alt="" className="w-16 h-16 rounded-lg object-cover" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium capitalize">{insp.location.replace('_', ' ')}</p>
                        <p className="text-sm text-muted-foreground truncate">{insp.notes || 'Photo inspection'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(insp.createdAt), 'MMM d, yyyy')}
                          </span>
                          <span className={cn(
                            "text-xs px-2 py-0.5 rounded-full capitalize",
                            insp.riskLevel === 'low' ? "bg-risk-low/10 text-risk-low" :
                              insp.riskLevel === 'medium' ? "bg-risk-medium/10 text-risk-medium" :
                                insp.riskLevel === 'high' ? "bg-risk-high/10 text-risk-high" :
                                  "bg-risk-critical/10 text-risk-critical"
                          )}>
                            {insp.riskLevel}
                          </span>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => deleteQuickInspection(insp.id)}>
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </main>
        </div>
      </>
    );
  }

  // Main inspection input screen
  return (
    <>
      <Helmet>
        <title>InspectAI - AI Building Inspection</title>
        <meta name="description" content="Instantly detect building issues with AI. Take a photo or describe the problem to get risk assessment and repair suggestions." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <header className="bg-header text-header-foreground py-4 px-6 sticky top-0 z-50">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-display font-bold">InspectAI</h1>
            <Button variant="ghost" size="sm" onClick={() => setShowHistory(true)} className="text-header-foreground hover:text-header-foreground/80">
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-display font-bold text-foreground">
              What would you like to inspect?
            </h2>
            <p className="text-muted-foreground">
              Take a photo or describe the issue to get instant AI analysis
            </p>
          </div>

          <CameraCapture
            onCapture={setCapturedImage}
            capturedImage={capturedImage}
            onClear={() => setCapturedImage(null)}
          />

          <Card>
            <CardContent className="p-4 space-y-4">
              <div>
                <Label htmlFor="notes" className="text-base font-medium">
                  Describe the issue (optional but recommended)
                </Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Wall looks damp near sink, Crack visible on ceiling, Wires exposed near switchboard"
                  className="mt-2 min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm">Location</Label>
                  <Select value={location} onValueChange={(v) => setLocation(v as LocationType)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((loc) => (
                        <SelectItem key={loc.value} value={loc.value}>
                          {loc.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <div className="flex items-center gap-2 pb-2">
                    <Switch checked={isNewConstruction} onCheckedChange={setIsNewConstruction} id="new-construction" />
                    <Label htmlFor="new-construction" className="text-sm">New construction</Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground h-14 text-lg"
            disabled={!canInspect || isAnalyzing}
            onClick={handleInspect}
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin mr-2" />
                Analyzing...
              </>
            ) : (
              <>
                <Scan className="w-5 h-5 mr-2" />
                Inspect Now
              </>
            )}
          </Button>
        </main>
      </div>
    </>
  );
};

export default Index;
