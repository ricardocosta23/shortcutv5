import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Upload, FileSpreadsheet, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";

type ParsedProperty = {
  type: string;
  bedrooms?: number;
  city: string;
  price: number;
  availableFrom: string;
  ownerName: string;
  ownerPhone: string;
  image?: string; // This might be redundant if imageUrl is used
  imageUrl?: string; // Added for the pictures link column
  furnishing?: string;
  bathrooms?: number;
  airConditioning?: boolean;
  parking?: boolean;
  balcony?: boolean;
  roof?: boolean;
  yard?: boolean;
  seafront?: boolean;
  seaView?: boolean;
  pool?: boolean;
  jacuzzi?: boolean;
  unfurnished?: boolean;
  lift?: boolean;
  petFriendly?: boolean;
  garage?: boolean;
  shortLets?: boolean;
  subletting?: boolean;
  sharing?: boolean;
  description?: string;
};

// Helper function to convert Excel serial date to DD/MM/YYYY format
const excelDateToFormattedDate = (excelDate: number): string => {
  if (!excelDate) return "";
  // Excel dates are based on a 1900 epoch.
  // Subtract 25569 to get days since 1970-01-01
  const date = new Date((excelDate - 25569) * 24 * 60 * 60 * 1000);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const year = date.getUTCFullYear();
  return `${day}/${month}/${year}`;
};


export default function UploadProperties() {
  const { toast } = useToast();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: async (properties: ParsedProperty[]) => {
      const res = await apiRequest("POST", "/api/properties/upload", { properties });
      return await res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      setUploadStatus("success");
      setFile(null);
      toast({
        title: "Upload Successful",
        description: `${data.count || 0} properties uploaded successfully`,
      });
    },
    onError: (error: any) => {
      setUploadStatus("error");
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload properties",
        variant: "destructive",
      });
    },
  });

  const parseFile = async (file: File): Promise<ParsedProperty[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(sheet);

          const headers = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 0 })[0]; // Get headers

          const properties: ParsedProperty[] = jsonData.slice(0, 20).map((row: any) => {
            const parseBoolean = (value: any): boolean => {
              if (typeof value === "boolean") return value;
              if (typeof value === "string") {
                const normalized = value.toLowerCase().trim();
                return normalized === "yes" || normalized === "true" || normalized === "y";
              }
              return false;
            };

            const parseNumber = (value: any): number | undefined => {
              if (typeof value === "number") return value;
              if (typeof value === "string") {
                const cleaned = value.replace(/[^0-9]/g, "");
                const parsed = parseInt(cleaned, 10);
                return isNaN(parsed) ? undefined : parsed;
              }
              return undefined;
            };

            // Get type and extract bedrooms if present
            const typeValue = row.type || row.Type || row.PROPERTY || row.Property || row.property || "";
            const bedroomsValue = row.bedrooms || row.Bedrooms || row.BEDROOMS || row.Bedroom || row.bedroom;
            const bathroomsValue = row.bathrooms || row.Bathrooms || row.BATHROOMS || row.Bathroom || row.bathroom;
            const picturesLinkValue = row["Pictures link"] || row["pictures link"] || row.Image || row.Image || row.IMAGE || row.picture || row.Picture || row.PICTURE || row.imageUrl || row.ImageUrl || "";


            // Handle owner name with proper column matching
            const ownerNameValue = row["Owner's N"] || row["Owner's Name"] || row.ownerName || row.OwnerName || row.owner_name || row.OWNER || row.Owner || row.owner || row.NAME || row.Name || "";

            // Parse furnishing status
            let furnishingStatus = undefined;
            if (parseBoolean(row.Unfurnished || row.unfurnished)) {
              furnishingStatus = "Unfurnished";
            } else if (parseBoolean(row.Furnished || row.furnished)) {
              furnishingStatus = "Furnished";
            } else if (row.furnishing || row.Furnishing) {
              furnishingStatus = row.furnishing || row.Furnishing;
            }

            // Handle date parsing for 'availableFrom'
            let availableFromValue = row["Av Date"] || row.availableFrom || row.AvailableFrom || row.available_from || row.AVAILABLE || row.Available || row.available || row.DATE || row.Date;
            if (typeof availableFromValue === 'number') {
              availableFromValue = excelDateToFormattedDate(availableFromValue);
            } else {
              availableFromValue = new Date(availableFromValue).toISOString().split("T")[0];
            }

            return {
              type: typeValue.toString().trim() || "Apartment",
              bedrooms: parseNumber(bedroomsValue),
              city: (row.city || row.City || row.CITY || row.LOCATION || row.Location || row.location || "").toString().trim() || "Malta",
              price: parseNumber(row.price || row.Price || row.PRICE || row.rent || row.Rent) || 0,
              availableFrom: availableFromValue || new Date().toISOString().split("T")[0],
              ownerName: ownerNameValue.toString().trim() || "Owner",
              ownerPhone: (row.ownerPhone || row.OwnerPhone || row.owner_phone || row.PHONE || row.Phone || row.phone || row.CONTACT || row.Contact || row.contact || "").toString().trim(),
              image: row.image || row.Image || row.IMAGE || undefined, // Keep original image field if needed elsewhere
              imageUrl: picturesLinkValue.toString().trim() || undefined, // Use the parsed link
              furnishing: furnishingStatus,
              bathrooms: parseNumber(bathroomsValue),
              airConditioning: parseBoolean(row.AC || row.ac || row.airConditioning || row.AirConditioning || row.air_conditioning || row["Air Conditioning"]),
              parking: parseBoolean(row.parking || row.Parking || row.PARKING),
              balcony: parseBoolean(row.Balconies || row.balconies || row.balcony || row.Balcony || row.BALCONY),
              roof: parseBoolean(row.Roof || row.roof || row.ROOF),
              yard: parseBoolean(row.Yard || row.yard || row.YARD),
              seafront: parseBoolean(row.Seafront || row.seafront || row.SEAFRONT),
              seaView: parseBoolean(row.Seaview || row.seaview || row.seaView || row.SeaView || row.sea_view || row["Sea View"] || row["sea view"]),
              pool: parseBoolean(row.Pool || row.pool || row.POOL),
              jacuzzi: parseBoolean(row.Jacuzzi || row.jacuzzi || row.JACUZZI),
              unfurnished: parseBoolean(row.Unfurnished || row.unfurnished || row.UNFURNISHED),
              lift: parseBoolean(row.Lift || row.lift || row.LIFT),
              petFriendly: parseBoolean(row["Pet Friendly"] || row.petFriendly || row.PetFriendly || row.pet_friendly || row.Pets || row.pets),
              garage: parseBoolean(row.Garage || row.garage || row.GARAGE),
              shortLets: parseBoolean(row["Short lets"] || row.shortLets || row.ShortLets || row.short_lets || row["Short Lets"]),
              subletting: parseBoolean(row.Subletting || row.subletting || row.SUBLETTING),
              sharing: parseBoolean(row.Sharing || row.sharing || row.SHARING),
              description: row.description || row.Description || row.DESCRIPTION || row.Details || row.details || undefined,
            };
          });

          resolve(properties);
        } catch (error) {
          reject(new Error("Failed to parse file"));
        }
      };

      reader.onerror = () => reject(new Error("Failed to read file"));

      if (file.name.endsWith(".csv")) {
        reader.readAsText(file);
      } else {
        reader.readAsBinaryString(file);
      }
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    const validTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
    ];

    if (!validTypes.includes(file.type) && !file.name.endsWith(".csv") && !file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an Excel (.xlsx, .xls) or CSV file",
        variant: "destructive",
      });
      return;
    }

    setFile(file);
    setUploadStatus("idle");

    try {
      const properties = await parseFile(file);
      uploadMutation.mutate(properties);
    } catch (error: any) {
      toast({
        title: "Parse Error",
        description: error.message || "Failed to parse file",
        variant: "destructive",
      });
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Upload Properties</h1>
          <p className="text-muted-foreground">
            Upload an Excel or CSV file with property details. Maximum 20 properties per upload.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Property File Upload</CardTitle>
            <CardDescription>
              Upload a file containing property listings. First 20 rows will be processed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              data-testid="div-upload-zone"
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".xlsx,.xls,.csv"
                onChange={handleChange}
                data-testid="input-file"
              />

              {uploadMutation.isPending ? (
                <div className="py-8">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-lg font-medium">Uploading properties...</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Please wait while we process your file
                  </p>
                </div>
              ) : uploadStatus === "success" ? (
                <div className="py-8">
                  <CheckCircle2 className="h-12 w-12 text-chart-3 mx-auto mb-4" />
                  <p className="text-lg font-medium text-chart-3">Upload Successful!</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Your properties have been added
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setUploadStatus("idle");
                      setFile(null);
                    }}
                    className="mt-4"
                    data-testid="button-upload-another"
                  >
                    Upload Another File
                  </Button>
                </div>
              ) : uploadStatus === "error" ? (
                <div className="py-8">
                  <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                  <p className="text-lg font-medium text-destructive">Upload Failed</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Please try again or check your file format
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setUploadStatus("idle");
                      setFile(null);
                    }}
                    className="mt-4"
                    data-testid="button-try-again"
                  >
                    Try Again
                  </Button>
                </div>
              ) : (
                <div className="py-8">
                  <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium mb-2">
                    Drop your file here or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Supports Excel (.xlsx, .xls) and CSV files
                  </p>
                  <Button onClick={handleButtonClick} data-testid="button-browse-file">
                    <Upload className="h-4 w-4 mr-2" />
                    Browse Files
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold mb-2">File Format Requirements:</h3>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li><strong>Required columns:</strong> type/Property, city/Location, price/Price, Av Date/Available, Owner's N/Owner's Name, ownerPhone/Phone</li>
                <li><strong>Optional columns:</strong> bedrooms/Bedroom, bathrooms, Unfurnished/Furnished, AC, Garage/Parking, Balconies, Seaview/Seafront, Pet Friendly, Short lets, Subletting, Sharing, Roof, Yard, Pool, Jacuzzi, Lift</li>
                <li>Column names are case-insensitive and flexible</li>
                <li>Boolean fields (AC, Garage, etc.) should contain "yes", "y", "true", or "no"</li>
                <li>Prices can include currency symbols (€, $) - they will be stripped automatically</li>
                <li>Date fields (Av Date/Available) should be in Excel serial number format or a standard date format</li>
                <li>Pictures link: Provide a URL to the property image</li>
                <li>Maximum 20 properties per upload</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}