import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useInspectionStore } from '@/store/inspectionStore';
import { Building2, Plus, X, MapPin, Hash, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const ROOM_SUGGESTIONS = [
  'Living Room',
  'Master Bedroom',
  'Bedroom 2',
  'Bedroom 3',
  'Kitchen',
  'Bathroom',
  'Master Bathroom',
  'Dining Room',
  'Garage',
  'Basement',
  'Attic',
  'Laundry Room',
  'Hallway',
  'Balcony',
  'Patio',
];

interface PropertySetupProps {
  onComplete: () => void;
}

export function PropertySetup({ onComplete }: PropertySetupProps) {
  const { createProperty, addRoom, properties, setCurrentProperty } = useInspectionStore();
  
  const [propertyName, setPropertyName] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [address, setAddress] = useState('');
  const [rooms, setRooms] = useState<string[]>([]);
  const [customRoom, setCustomRoom] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddRoom = (roomName: string) => {
    if (roomName && !rooms.includes(roomName)) {
      setRooms([...rooms, roomName]);
    }
    setCustomRoom('');
  };

  const handleRemoveRoom = (roomName: string) => {
    setRooms(rooms.filter(r => r !== roomName));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    if (!propertyName.trim()) newErrors.propertyName = 'Property name is required';
    if (!propertyId.trim()) newErrors.propertyId = 'Property ID is required';
    if (rooms.length === 0) newErrors.rooms = 'Add at least one room';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const id = createProperty(propertyName.trim(), propertyId.trim(), address.trim());
    rooms.forEach(room => addRoom(id, room));
    setCurrentProperty(id);
    onComplete();
  };

  const availableSuggestions = ROOM_SUGGESTIONS.filter(r => !rooms.includes(r));

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container max-w-3xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
            <Building2 className="w-8 h-8 text-accent" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Start New Inspection
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Enter property details and define rooms to begin AI-assisted inspection analysis
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Property Details Card */}
          <Card className="mb-6 animate-slide-up shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-accent" />
                Property Details
              </CardTitle>
              <CardDescription>
                Basic information about the property being inspected
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="propertyName">Property Name *</Label>
                  <Input
                    id="propertyName"
                    placeholder="e.g., Maple Street House"
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    className={errors.propertyName ? 'border-destructive' : ''}
                  />
                  {errors.propertyName && (
                    <p className="text-destructive text-sm">{errors.propertyName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="propertyId" className="flex items-center gap-2">
                    <Hash className="w-3.5 h-3.5" />
                    Property ID *
                  </Label>
                  <Input
                    id="propertyId"
                    placeholder="e.g., PROP-2024-001"
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className={errors.propertyId ? 'border-destructive' : ''}
                  />
                  {errors.propertyId && (
                    <p className="text-destructive text-sm">{errors.propertyId}</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" />
                  Address (Optional)
                </Label>
                <Input
                  id="address"
                  placeholder="e.g., 123 Maple Street, City, State 12345"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Room Management Card */}
          <Card className="mb-6 animate-slide-up shadow-card" style={{ animationDelay: '0.1s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                Room Configuration
              </CardTitle>
              <CardDescription>
                Add rooms that will be inspected. Click suggestions or add custom rooms.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selected Rooms */}
              {rooms.length > 0 && (
                <div className="space-y-2">
                  <Label>Selected Rooms ({rooms.length})</Label>
                  <div className="flex flex-wrap gap-2 p-4 bg-muted/50 rounded-lg border border-border/50">
                    {rooms.map(room => (
                      <Badge
                        key={room}
                        variant="secondary"
                        className="pl-3 pr-1 py-1.5 text-sm flex items-center gap-2"
                      >
                        {room}
                        <button
                          type="button"
                          onClick={() => handleRemoveRoom(room)}
                          className="p-0.5 rounded-full hover:bg-destructive/20 hover:text-destructive transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {errors.rooms && (
                <p className="text-destructive text-sm">{errors.rooms}</p>
              )}

              {/* Room Suggestions */}
              <div className="space-y-2">
                <Label>Quick Add Rooms</Label>
                <div className="flex flex-wrap gap-2">
                  {availableSuggestions.slice(0, 10).map(room => (
                    <Button
                      key={room}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddRoom(room)}
                      className="text-sm"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      {room}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom Room Input */}
              <div className="space-y-2">
                <Label htmlFor="customRoom">Add Custom Room</Label>
                <div className="flex gap-2">
                  <Input
                    id="customRoom"
                    placeholder="Enter room name..."
                    value={customRoom}
                    onChange={(e) => setCustomRoom(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRoom(customRoom);
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleAddRoom(customRoom)}
                    disabled={!customRoom.trim()}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Button
              type="submit"
              size="lg"
              className="px-8 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              Start Inspection
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>

        {/* Recent Inspections Quick Access */}
        {properties.length > 0 && (
          <div className="mt-10 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="text-center text-sm text-muted-foreground mb-4">
              Or continue a recent inspection
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {properties.slice(0, 3).map(property => (
                <Button
                  key={property.id}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrentProperty(property.id);
                    onComplete();
                  }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {property.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
