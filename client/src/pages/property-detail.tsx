import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Euro,
  Eye,
  Loader2,
  CheckCircle2,
  Bed,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Property } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const CITY_IMAGES: Record<string, string> = {
  Sliema: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=500&fit=crop",
  "St Julians": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1200&h=500&fit=crop",
  "St. Julians": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=1200&h=500&fit=crop",
  Valletta: "https://images.unsplash.com/photo-1565531982450-f133e3ba8d69?w=1200&h=500&fit=crop",
  Balzan: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&h=500&fit=crop",
  Mellieha: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&h=500&fit=crop",
  Gzira: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&h=500&fit=crop",
  Msida: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&h=500&fit=crop",
  Default: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&h=500&fit=crop",
};

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [ownerVisible, setOwnerVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ["/api/properties", id],
    enabled: !!id,
  });

  // Fetch Google Drive images for this property
  const { data: propertyImages } = useQuery<any[]>({
    queryKey: [`/api/properties/${id}/images`],
    enabled: !!id,
  });

  const checkOwnerMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/properties/${id}/check-owner`, {});
      return await res.json();
    },
    onSuccess: () => {
      setOwnerVisible(true);
      queryClient.invalidateQueries({ queryKey: ["/api/properties", id] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to check owner",
        variant: "destructive",
      });
    },
  });

  const whatsappMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/properties/${id}/whatsapp`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties", id] });
    },
  });

  const handleCheckOwner = () => {
    checkOwnerMutation.mutate();
  };

  const handleWhatsApp = () => {
    if (property) {
      whatsappMutation.mutate();
      window.open(
        `https://api.whatsapp.com/send/?phone=356${property.ownerPhone}`,
        "_blank"
      );
    }
  };

  const handleImageClick = () => {
    // Check if Google Drive images are available
    if (propertyImages && propertyImages.length > 0 && currentImage) {
      window.open(currentImage, "_blank");
    } else if (property?.imageUrl) {
      window.open(property.imageUrl, "_blank");
    } else {
      toast({
        title: "No Pictures Available",
        description: "This property doesn't have pictures",
        variant: "default",
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">Property Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The property you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Properties
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Use Google Drive images if available, otherwise fallback to default
  const images = propertyImages && propertyImages.length > 0 
    ? propertyImages.map(img => img.publicUrl)
    : [property.image || CITY_IMAGES[property.city] || CITY_IMAGES.Default];
  
  const currentImage = images[currentImageIndex];
  const hasMultipleImages = images.length > 1;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const bedroomText = property.bedrooms ? `${property.bedrooms}-br ` : "";
  const title = `${bedroomText}${property.type} in ${property.city}`.trim();

  const features = [
    property.furnishing && { label: "Furnishing", value: property.furnishing },
    property.bathrooms && { label: "Bathrooms", value: property.bathrooms },
    property.balcony && { label: "Balconies", value: property.balcony ? "Yes" : "No" },
    property.airConditioning && { label: "AC", value: "Yes" },
    property.roof && { label: "Roof", value: "Yes" },
    property.yard && { label: "Yard", value: "Yes" },
    property.seafront && { label: "Seafront", value: "Yes" },
    property.seaView && { label: "Seaview", value: "Yes" },
    property.pool && { label: "Pool", value: "Yes" },
    property.jacuzzi && { label: "Jacuzzi", value: "Yes" },
    property.unfurnished && { label: "Unfurnished", value: "Yes" },
    property.lift && { label: "Lift", value: "Yes" },
    property.petFriendly && { label: "Pet Friendly", value: "Yes" },
    property.garage && { label: "Garage", value: "Yes" },
    property.shortLets && { label: "Short Lets", value: "Yes" },
    property.subletting && { label: "Subletting", value: "Yes" },
    property.sharing && { label: "Sharing", value: "Yes" },
  ].filter((f) => f);

  return (
    <div className="min-h-screen bg-background">
      <div className="relative">
        <div className="aspect-[21/9] w-full overflow-hidden relative">
          <img
            src={currentImage}
            alt={`Property in ${property.city}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          
          {/* Carousel Navigation */}
          {hasMultipleImages && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 backdrop-blur rounded-full hover:bg-background transition-colors"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-background/80 backdrop-blur rounded-full hover:bg-background transition-colors"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
              
              {/* Image Counter */}
              <div className="absolute bottom-4 right-4 px-3 py-1 bg-background/80 backdrop-blur rounded-full text-sm">
                {currentImageIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>
        
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
            <Button variant="secondary" size="sm" asChild className="mb-4">
              <Link href="/" data-testid="link-back">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Properties
              </Link>
            </Button>
            <div className="flex items-center gap-4">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground drop-shadow-lg flex-1" data-testid="text-property-title">
                {title}
              </h1>
              <button
                onClick={handleImageClick}
                className="p-2 bg-background/80 backdrop-blur rounded-lg hover:bg-background transition-colors"
                title={propertyImages && propertyImages.length > 0 ? "View property images" : "No images available"}
              >
                <ImageIcon className={`h-6 w-6 ${propertyImages && propertyImages.length > 0 ? 'text-primary' : 'text-muted-foreground'}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Property Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Euro className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm text-muted-foreground">Price</div>
                      <div className="text-xl font-bold text-primary" data-testid="text-detail-price">
                        €{property.price.toLocaleString()} / month
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm text-muted-foreground">Available From</div>
                      <div className="font-semibold">{formatDate(property.availableFrom)}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm text-muted-foreground">Location</div>
                      <div className="font-semibold">{property.city}</div>
                    </div>
                  </div>

                  {property.bedrooms && (
                    <div className="flex items-center gap-3">
                      <Bed className="h-5 w-5 text-primary" />
                      <div>
                        <div className="text-sm text-muted-foreground">Bedrooms</div>
                        <div className="font-semibold">{property.bedrooms}</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {features.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Features & Amenities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-chart-3" />
                        <div>
                          <span className="font-medium">{feature.label}:</span>{" "}
                          <span className="text-muted-foreground">{feature.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {property.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {property.description}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Contact Owner</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {ownerVisible ? (
                  <div className="p-4 bg-muted rounded-md space-y-2" data-testid="div-owner-info">
                    <div className="font-semibold">Owner Information</div>
                    <div className="text-sm">
                      <div className="text-muted-foreground">Name</div>
                      <div className="font-medium">{property.ownerName}</div>
                    </div>
                    <div className="text-sm">
                      <div className="text-muted-foreground">Phone</div>
                      <div className="font-medium">+356 {property.ownerPhone}</div>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="default"
                    className="w-full"
                    onClick={handleCheckOwner}
                    disabled={checkOwnerMutation.isPending}
                    data-testid="button-check-owner-detail"
                  >
                    {checkOwnerMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" />
                        Check Owner
                      </>
                    )}
                  </Button>
                )}

                <Button
                  className="w-full bg-whatsapp hover:bg-whatsapp text-whatsapp-foreground border border-whatsapp-border hover-elevate active-elevate-2"
                  onClick={handleWhatsApp}
                  disabled={whatsappMutation.isPending}
                  data-testid="button-whatsapp-detail"
                >
                  <SiWhatsapp className="h-4 w-4 mr-2" />
                  Contact on WhatsApp
                </Button>

                <div className="pt-4 border-t text-xs text-muted-foreground space-y-1">
                  <div>Views: {property.ownerRevealed || 0}</div>
                  <div>WhatsApp clicks: {property.whatsappClicks || 0}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
