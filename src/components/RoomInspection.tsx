import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useInspectionStore } from '@/store/inspectionStore';
import { Room } from '@/types/inspection';
import { DefectTag } from '@/components/DefectTag';
import { RiskBadge, RiskScore } from '@/components/RiskIndicators';
import { 
  FileText, 
  Image as ImageIcon, 
  Loader2, 
  Sparkles, 
  Upload,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface RoomInspectionProps {
  room: Room;
  propertyId: string;
}

export function RoomInspection({ room, propertyId }: RoomInspectionProps) {
  const { updateRoomNotes, addImage, removeImage, analyzeRoomNotes, analyzeRoomImages } = useInspectionStore();
  
  const [notes, setNotes] = useState(room.notes);
  const [isAnalyzingNotes, setIsAnalyzingNotes] = useState(false);
  const [isAnalyzingImages, setIsAnalyzingImages] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleNotesChange = (value: string) => {
    setNotes(value);
    updateRoomNotes(propertyId, room.id, value);
  };

  const handleAnalyzeNotes = async () => {
    setIsAnalyzingNotes(true);
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    analyzeRoomNotes(propertyId, room.id);
    setIsAnalyzingNotes(false);
  };

  const handleAnalyzeImages = async () => {
    setIsAnalyzingImages(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    analyzeRoomImages(propertyId, room.id);
    setIsAnalyzingImages(false);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        addImage(propertyId, room.id, {
          id: uuidv4(),
          url,
          fileName: file.name,
        });
      }
    });
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const noteDefects = room.defects.filter(d => d.source === 'text');
  const imageDefects = room.defects.filter(d => d.source === 'image');

  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{room.name}</CardTitle>
            <CardDescription>
              {room.analyzed ? 'Analysis complete' : 'Awaiting analysis'}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            {room.analyzed && (
              <>
                <RiskBadge level={room.riskLevel} size="sm" />
              </>
            )}
            {room.analyzed ? (
              <CheckCircle2 className="w-5 h-5 text-risk-low" />
            ) : (
              <AlertCircle className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="notes" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="notes" className="gap-2">
              <FileText className="w-4 h-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="images" className="gap-2">
              <ImageIcon className="w-4 h-4" />
              Images ({room.images.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notes" className="space-y-4">
            <Textarea
              placeholder="Enter inspection notes for this room... (e.g., visible cracks on ceiling, dampness near window, exposed wiring by outlet)"
              value={notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              className="min-h-[120px] resize-none"
            />
            
            <div className="flex items-center justify-between">
              <Button
                onClick={handleAnalyzeNotes}
                disabled={!notes.trim() || isAnalyzingNotes}
                className="gap-2"
              >
                {isAnalyzingNotes ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze Notes
                  </>
                )}
              </Button>
            </div>

            {/* Note Analysis Results */}
            {noteDefects.length > 0 && (
              <div className="p-4 bg-muted/50 rounded-lg border border-border/50 space-y-3">
                <div className="text-sm font-medium text-muted-foreground">
                  Detected Issues from Notes:
                </div>
                <div className="flex flex-wrap gap-2">
                  {noteDefects.map(defect => (
                    <DefectTag
                      key={defect.id}
                      type={defect.type}
                      confidence={defect.confidence}
                      showConfidence
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="images" className="space-y-4">
            {/* Drop Zone */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={cn(
                'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
                dragActive 
                  ? 'border-accent bg-accent/5' 
                  : 'border-border hover:border-accent/50'
              )}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileInput}
                className="hidden"
                id={`image-upload-${room.id}`}
              />
              <label
                htmlFor={`image-upload-${room.id}`}
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Drag & drop images or <span className="text-accent">browse</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports JPG, PNG
                </p>
              </label>
            </div>

            {/* Image Grid */}
            {room.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {room.images.map(image => (
                  <div
                    key={image.id}
                    className="relative group rounded-lg overflow-hidden border border-border"
                  >
                    <img
                      src={image.url}
                      alt={image.fileName}
                      className="w-full aspect-square object-cover"
                    />
                    <button
                      onClick={() => removeImage(propertyId, room.id, image.id)}
                      className="absolute top-2 right-2 p-1 bg-background/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {image.analyzed && image.defects.length > 0 && (
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="flex flex-wrap gap-1">
                          {image.defects.slice(0, 2).map(defect => (
                            <DefectTag
                              key={defect.id}
                              type={defect.type}
                              size="sm"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {room.images.length > 0 && (
              <Button
                onClick={handleAnalyzeImages}
                disabled={isAnalyzingImages}
                className="gap-2 w-full"
              >
                {isAnalyzingImages ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Images...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze All Images
                  </>
                )}
              </Button>
            )}

            {/* Image Analysis Results */}
            {imageDefects.length > 0 && (
              <div className="p-4 bg-muted/50 rounded-lg border border-border/50 space-y-3">
                <div className="text-sm font-medium text-muted-foreground">
                  Detected Issues from Images:
                </div>
                <div className="flex flex-wrap gap-2">
                  {imageDefects.map(defect => (
                    <DefectTag
                      key={defect.id}
                      type={defect.type}
                      confidence={defect.confidence}
                      showConfidence
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Room Risk Score */}
        {room.analyzed && room.riskScore > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Room Risk Score</span>
              <RiskScore score={room.riskScore} level={room.riskLevel} size="sm" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
