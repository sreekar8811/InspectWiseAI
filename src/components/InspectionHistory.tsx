import { useInspectionStore } from '@/store/inspectionStore';
import { RiskBadge } from '@/components/RiskIndicators';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Copy, Trash2, History, Building2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface InspectionHistoryProps {
  onViewInspection: (id: string) => void;
}

export function InspectionHistory({ onViewInspection }: InspectionHistoryProps) {
  const { history, properties, setCurrentProperty, duplicateInspection, deleteProperty } = useInspectionStore();

  const handleDuplicate = (historyId: string) => {
    const newId = duplicateInspection(historyId);
    if (newId) {
      toast({
        title: "Inspection duplicated",
        description: "A copy of the inspection has been created",
      });
    }
  };

  const handleView = (propertyId: string) => {
    // Find the property from properties list
    const property = properties.find(p => p.propertyId === propertyId);
    if (property) {
      setCurrentProperty(property.id);
      onViewInspection(property.id);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <History className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                Inspection History
              </h1>
              <p className="text-muted-foreground">
                View and manage previous inspections
              </p>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <Card className="mb-6 border-accent/30 bg-accent/5 animate-slide-up shadow-card">
          <CardContent className="p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium">Enterprise AI Compatibility</p>
              <p className="text-sm text-muted-foreground">
                This system is designed to be compatible with enterprise AI data platforms. 
                Future integration with Snowflake and other data warehouses is planned.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card className="animate-slide-up shadow-card" style={{ animationDelay: '0.1s' }}>
          <CardHeader>
            <CardTitle className="text-lg">Completed Inspections</CardTitle>
            <CardDescription>
              {history.length} inspection{history.length !== 1 ? 's' : ''} on record
            </CardDescription>
          </CardHeader>
          <CardContent>
            {history.length > 0 ? (
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Property</TableHead>
                      <TableHead>Property ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Rooms</TableHead>
                      <TableHead>Defects</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map(entry => (
                      <TableRow key={entry.id}>
                        <TableCell className="font-medium">{entry.propertyName}</TableCell>
                        <TableCell className="font-mono text-sm text-muted-foreground">
                          {entry.propertyId}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(entry.date), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>{entry.roomCount}</TableCell>
                        <TableCell>{entry.defectCount}</TableCell>
                        <TableCell>
                          <RiskBadge level={entry.overallRisk} size="sm" />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(entry.propertyId)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDuplicate(entry.id)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete inspection?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete the inspection record for "{entry.propertyName}". 
                                    This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      const property = properties.find(p => p.propertyId === entry.propertyId);
                                      if (property) {
                                        deleteProperty(property.id);
                                        toast({
                                          title: "Inspection deleted",
                                          description: "The inspection has been removed",
                                        });
                                      }
                                    }}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="py-12 text-center">
                <History className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">No inspection history</h3>
                <p className="text-muted-foreground">
                  Completed inspections will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Inspections */}
        {properties.filter(p => p.status !== 'completed').length > 0 && (
          <Card className="mt-6 animate-slide-up shadow-card" style={{ animationDelay: '0.15s' }}>
            <CardHeader>
              <CardTitle className="text-lg">Active Inspections</CardTitle>
              <CardDescription>
                Inspections currently in progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Property</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rooms</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {properties.filter(p => p.status !== 'completed').map(property => {
                      const analyzedRooms = property.rooms.filter(r => r.analyzed).length;
                      return (
                        <TableRow key={property.id}>
                          <TableCell className="font-medium">{property.name}</TableCell>
                          <TableCell>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent">
                              {property.status === 'draft' ? 'Draft' : 'In Progress'}
                            </span>
                          </TableCell>
                          <TableCell>{property.rooms.length}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-accent rounded-full transition-all"
                                  style={{ 
                                    width: property.rooms.length > 0 
                                      ? `${(analyzedRooms / property.rooms.length) * 100}%` 
                                      : '0%' 
                                  }}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {analyzedRooms}/{property.rooms.length}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setCurrentProperty(property.id);
                                onViewInspection(property.id);
                              }}
                            >
                              Continue
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
