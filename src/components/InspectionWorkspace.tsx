import { useState } from 'react';
import { useInspectionStore } from '@/store/inspectionStore';
import { RoomInspection } from '@/components/RoomInspection';
import { RiskBadge, RiskScore } from '@/components/RiskIndicators';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  X, 
  Building2, 
  MapPin, 
  Hash, 
  LayoutDashboard,
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ROOM_SUGGESTIONS = [
  'Living Room',
  'Master Bedroom',
  'Bedroom 2',
  'Kitchen',
  'Bathroom',
  'Garage',
  'Basement',
  'Attic',
];

interface InspectionWorkspaceProps {
  onViewDashboard: () => void;
}

export function InspectionWorkspace({ onViewDashboard }: InspectionWorkspaceProps) {
  const { getCurrentProperty, addRoom, removeRoom, analyzeAllRooms, regenerateSummary } = useInspectionStore();
  const property = getCurrentProperty();
  
  const [newRoomName, setNewRoomName] = useState('');
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false);
  const [expandedRooms, setExpandedRooms] = useState<Set<string>>(new Set());

  if (!property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">No property selected</p>
      </div>
    );
  }

  const handleAddRoom = (name: string) => {
    if (name.trim()) {
      addRoom(property.id, name.trim());
      setNewRoomName('');
      setShowAddRoom(false);
    }
  };

  const handleAnalyzeAll = async () => {
    setIsAnalyzingAll(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    analyzeAllRooms(property.id);
    setIsAnalyzingAll(false);
  };

  const toggleRoom = (roomId: string) => {
    setExpandedRooms(prev => {
      const next = new Set(prev);
      if (next.has(roomId)) {
        next.delete(roomId);
      } else {
        next.add(roomId);
      }
      return next;
    });
  };

  const analyzedRooms = property.rooms.filter(r => r.analyzed).length;
  const totalDefects = property.rooms.flatMap(r => r.defects).filter(d => d.type !== 'ok').length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Property Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    {property.name}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5" />
                      {property.propertyId}
                    </span>
                    {property.address && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {property.address}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={handleAnalyzeAll}
                disabled={isAnalyzingAll || property.rooms.length === 0}
                className="gap-2"
              >
                {isAnalyzingAll ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze All
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={onViewDashboard}
                className="gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                View Dashboard
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="text-2xl font-bold font-display">{property.rooms.length}</div>
                <div className="text-sm text-muted-foreground">Rooms</div>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="text-2xl font-bold font-display">{analyzedRooms}</div>
                <div className="text-sm text-muted-foreground">Analyzed</div>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardContent className="p-4">
                <div className="text-2xl font-bold font-display">{totalDefects}</div>
                <div className="text-sm text-muted-foreground">Issues Found</div>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Overall Risk</div>
                  <RiskBadge level={property.overallRiskLevel} animated={property.overallRiskLevel === 'critical'} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Room List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Inspection Rooms</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddRoom(!showAddRoom)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Room
            </Button>
          </div>

          {/* Add Room Panel */}
          {showAddRoom && (
            <Card className="animate-scale-in shadow-card">
              <CardContent className="p-4">
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Room name..."
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddRoom(newRoomName)}
                  />
                  <Button onClick={() => handleAddRoom(newRoomName)} disabled={!newRoomName.trim()}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ROOM_SUGGESTIONS.filter(r => !property.rooms.some(pr => pr.name === r)).map(room => (
                    <Button
                      key={room}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddRoom(room)}
                      className="text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      {room}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {property.rooms.length === 0 && (
            <Card className="shadow-card">
              <CardContent className="p-8 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">No rooms added yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add rooms to begin your inspection
                </p>
                <Button onClick={() => setShowAddRoom(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add First Room
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Room Cards */}
          <div className="space-y-4">
            {property.rooms.map((room, index) => (
              <div
                key={room.id}
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <button
                    onClick={() => toggleRoom(room.id)}
                    className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {expandedRooms.has(room.id) || property.rooms.length <= 3 ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    {room.name}
                    {room.analyzed && (
                      <RiskBadge level={room.riskLevel} size="sm" />
                    )}
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeRoom(property.id, room.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                {(expandedRooms.has(room.id) || property.rooms.length <= 3) && (
                  <RoomInspection room={room} propertyId={property.id} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
