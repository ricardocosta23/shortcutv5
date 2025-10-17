import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload, Save } from "lucide-react";

export default function AdminSettings() {
  const { toast } = useToast();
  const [watermarkFile, setWatermarkFile] = useState<File | null>(null);
  const [settings, setSettings] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    watermarkUrl: null as string | null,
  });

  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ["/api/admin/settings"],
    onSuccess: (data: any) => {
      setSettings({
        brightness: data.brightness || 0,
        contrast: data.contrast || 0,
        saturation: data.saturation || 0,
        watermarkUrl: data.watermarkUrl || null,
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof settings) => {
      const res = await apiRequest("PUT", "/api/admin/settings", newSettings);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({
        title: "Success",
        description: "Settings updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handleWatermarkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    setWatermarkFile(file);
    
    // Convert to base64 for preview and storage
    const reader = new FileReader();
    reader.onloadend = () => {
      setSettings({ ...settings, watermarkUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    updateSettingsMutation.mutate(settings);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Image Processing Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure watermark and image filters that will be applied to all uploaded property images automatically
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Watermark</CardTitle>
            <CardDescription>
              Upload a watermark image that will be applied to all property images
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="watermark">Watermark Image</Label>
              <div className="flex gap-2">
                <Input
                  id="watermark"
                  type="file"
                  accept="image/*"
                  onChange={handleWatermarkUpload}
                  className="flex-1"
                />
              </div>
            </div>
            
            {settings.watermarkUrl && (
              <div className="mt-4">
                <Label>Preview</Label>
                <div className="mt-2 border rounded-md p-4 bg-muted">
                  <img
                    src={settings.watermarkUrl}
                    alt="Watermark preview"
                    className="max-h-32 mx-auto"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Color Adjustments</CardTitle>
            <CardDescription>
              Set global color adjustments for all property images
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Brightness</Label>
                <span className="text-sm text-muted-foreground">{settings.brightness}</span>
              </div>
              <Slider
                value={[settings.brightness]}
                onValueChange={(value) => setSettings({ ...settings, brightness: value[0] })}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Contrast</Label>
                <span className="text-sm text-muted-foreground">{settings.contrast}</span>
              </div>
              <Slider
                value={[settings.contrast]}
                onValueChange={(value) => setSettings({ ...settings, contrast: value[0] })}
                min={-100}
                max={100}
                step={1}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Saturation</Label>
                <span className="text-sm text-muted-foreground">{settings.saturation}</span>
              </div>
              <Slider
                value={[settings.saturation]}
                onValueChange={(value) => setSettings({ ...settings, saturation: value[0] })}
                min={-100}
                max={100}
                step={1}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateSettingsMutation.isPending}
          size="lg"
        >
          {updateSettingsMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. <strong>Upload watermark:</strong> Upload your watermark image once (PNG with transparency recommended)</p>
          <p>2. <strong>Adjust colors:</strong> Set brightness, contrast, and saturation values</p>
          <p>3. <strong>Automatic processing:</strong> All future property uploads will automatically apply these settings</p>
          <p>4. <strong>Google Drive integration:</strong> Images from Google Drive folders will be downloaded, processed, and stored automatically</p>
        </CardContent>
      </Card>
    </div>
  );
}
