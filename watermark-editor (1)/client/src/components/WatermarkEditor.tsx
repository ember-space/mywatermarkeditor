import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface WatermarkSettings {
  text: string;
  opacity: number;
  fontSize: number;
  angle: number;
  spacing: number;
}

export default function WatermarkEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [settings, setSettings] = useState<WatermarkSettings>({
    text: 'WATERMARK',
    opacity: 0.3,
    fontSize: 60,
    angle: -45,
    spacing: 150,
  });

  // Draw watermark on canvas
  useEffect(() => {
    if (!canvasRef.current || !image) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match image
    canvas.width = image.width;
    canvas.height = image.height;

    // Draw the image
    ctx.drawImage(image, 0, 0);

    // Save context state
    ctx.save();

    // Set watermark style
    ctx.globalAlpha = settings.opacity;
    ctx.fillStyle = 'rgba(128, 128, 128, 1)'; // Gray color
    ctx.font = `bold ${settings.fontSize}px 'Sora', sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Split text into lines
    const lines = settings.text.split('\n');
    const lineHeight = settings.fontSize * 1.3; // Line height with spacing
    
    // Calculate the maximum text width from all lines
    let maxTextWidth = 0;
    lines.forEach(line => {
      const width = ctx.measureText(line).width;
      if (width > maxTextWidth) maxTextWidth = width;
    });
    
    // Calculate how many repetitions we need horizontally and vertically
    const hRepeat = Math.ceil(canvas.width / maxTextWidth) + 2;
    const totalLineHeight = lines.length * lineHeight;
    const vRepeat = Math.ceil(canvas.height / totalLineHeight) + 2;

    // Draw horizontal repeating rows
    for (let row = -1; row < vRepeat; row++) {
      const baseY = row * settings.spacing;
      for (let col = -1; col < hRepeat; col++) {
        const x = col * maxTextWidth;
        // Draw each line of text
        lines.forEach((line, lineIndex) => {
          const y = baseY + lineIndex * lineHeight;
          ctx.fillText(line, x, y);
        });
      }
    }

    // Restore context state
    ctx.restore();
  }, [image, settings]);

  // Handle file input
  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setImage(img);
        toast.success('Image loaded successfully');
      };
      img.onerror = () => {
        toast.error('Failed to load image');
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // Handle paste from clipboard
  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          handleFileSelect(file);
          break;
        }
      }
    }
  };

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // Download watermarked image
  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL('image/png');
    link.download = 'watermarked-image.png';
    link.click();
    toast.success('Image downloaded successfully');
  };

  // Reset to defaults
  const handleReset = () => {
    setSettings({
      text: 'WATERMARK',
      opacity: 0.3,
      fontSize: 60,
      angle: -45,
      spacing: 150,
    });
    toast.success('Settings reset to defaults');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/manus-storage/watermark-logo_3190df3d.png"
              alt="Watermark Editor"
              className="w-8 h-8"
            />
            <h1 className="text-2xl font-bold" style={{ fontFamily: "'Sora', sans-serif" }}>Watermark Editor</h1>
          </div>
          <p className="text-sm text-muted-foreground">Protect your images with custom watermarks</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Canvas Area */}
          <div className="lg:col-span-2">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onPaste={handlePaste}
              tabIndex={0}
              className={`relative rounded-lg overflow-hidden border-2 border-dashed transition-smooth focus:outline-none focus:ring-2 focus:ring-accent ${
                isDragging
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-card'
              }`}
              style={{ aspectRatio: '16 / 9' }}
            >
              {image ? (
                <canvas
                  ref={canvasRef}
                  className="w-full h-full object-contain"
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                  <Upload className="w-12 h-12 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-lg font-display font-semibold mb-1">
                      Drag your image here
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      or click to browse, or paste from clipboard
                    </p>
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      className="border-accent text-accent hover:bg-accent/10"
                    >
                      Select Image
                    </Button>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Control Panel */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-lg border border-border p-6 space-y-6 shadow-sm">
              <div>
                <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: "'Sora', sans-serif" }}>
                  Watermark Settings
                </h2>
              </div>

              {/* Watermark Text */}
              <div className="space-y-2">
                <Label htmlFor="watermark-text" className="text-sm font-medium">
                  Watermark Text
                </Label>
                <textarea
                  id="watermark-text"
                  value={settings.text}
                  onChange={(e) =>
                    setSettings({ ...settings, text: e.target.value })
                  }
                  placeholder="Enter watermark text (supports multiple lines)"
                  rows={4}
                  className="w-full px-3 py-2 bg-secondary border border-border text-foreground placeholder-muted-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
              </div>

              {/* Opacity */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="opacity" className="text-sm font-medium">
                    Opacity
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {Math.round(settings.opacity * 100)}%
                  </span>
                </div>
                <Slider
                  id="opacity"
                  min={0}
                  max={1}
                  step={0.05}
                  value={[settings.opacity]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, opacity: value[0] })
                  }
                  className="w-full"
                />
              </div>

              {/* Font Size */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="font-size" className="text-sm font-medium">
                    Font Size
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {settings.fontSize}px
                  </span>
                </div>
                <Slider
                  id="font-size"
                  min={10}
                  max={200}
                  step={5}
                  value={[settings.fontSize]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, fontSize: value[0] })
                  }
                  className="w-full"
                />
              </div>

              {/* Angle */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="angle" className="text-sm font-medium">
                    Angle
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {settings.angle}°
                  </span>
                </div>
                <Slider
                  id="angle"
                  min={-90}
                  max={90}
                  step={5}
                  value={[settings.angle]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, angle: value[0] })
                  }
                  className="w-full"
                />
              </div>

              {/* Spacing */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="spacing" className="text-sm font-medium">
                    Spacing
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {settings.spacing}px
                  </span>
                </div>
                <Slider
                  id="spacing"
                  min={50}
                  max={300}
                  step={10}
                  value={[settings.spacing]}
                  onValueChange={(value) =>
                    setSettings({ ...settings, spacing: value[0] })
                  }
                  className="w-full"
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-border">
                <Button
                  onClick={handleDownload}
                  disabled={!image}
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90 transition-smooth"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Image
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="w-full border-border text-foreground hover:bg-secondary transition-smooth"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset Settings
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
