import { useState } from "react";
import { Link } from "wouter";
import { Calendar, Euro, Eye, EyeOff, Bed, Image as ImageIcon, Ban } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import type { Property } from "@shared/schema";

const CITY_IMAGES: Record<string, string> = {
  Sliema: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=450&fit=crop",
  "St Julians": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&h=450&fit=crop",
  "St. Julians": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&h=450&fit=crop",
  Valletta: "https://images.unsplash.com/photo-1565531982450-f133e3ba8d69?w=800&h=450&fit=crop",
  Balzan: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=450&fit=crop",
  Mellieha: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=450&fit=crop",
  Gzira: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=450&fit=crop",
  Msida: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=450&fit=crop",
  Default: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&h=450&fit=crop",
};

type PropertyWithRented = Property & { markedAsRented?: boolean };

type PropertyCardProps = {
  property: PropertyWithRented;
  onCheckOwner: (propertyId: string) => void;
  onWhatsAppClick: (propertyId: string, phone: string) => void;
  onMarkRented: (propertyId: string, isRented: boolean) => void;
  currentUser?: { username: string; role: string } | null;
};

export function PropertyCard({
  property,
  onCheckOwner,
  onWhatsAppClick,
  onMarkRented,
  currentUser,
}: PropertyCardProps) {
  const [ownerVisible, setOwnerVisible] = useState(false);
  const { toast } = useToast();

  // Fetch Google Drive images for this property
  const { data: propertyImages } = useQuery<any[]>({
    queryKey: [`/api/properties/${property.id}/images`],
  });

  // Use Google Drive image if available, otherwise fallback to default
  const primaryImage = propertyImages?.find(img => img.isPrimary) || propertyImages?.[0];
  const imageUrl = primaryImage?.publicUrl || property.image || CITY_IMAGES.Default;
  const hasExternalImage = !!property.imageUrl || (propertyImages && propertyImages.length > 0);
  
  const bedroomText = property.bedrooms
    ? (property.bedrooms === "Studio" ? "Studio" : `${property.bedrooms}-br`)
    : "";
  
  const title = `${bedroomText} ${property.type} in ${property.city}`.trim();

  const handleCheckOwner = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOwnerVisible(true);
    onCheckOwner(property.id);
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onWhatsAppClick(property.id, property.ownerPhone);
    window.open(
      `https://api.whatsapp.com/send/?phone=356${property.ownerPhone}`,
      "_blank"
    );
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if Google Drive images are available
    if (propertyImages && propertyImages.length > 0 && primaryImage?.publicUrl) {
      window.open(primaryImage.publicUrl, "_blank");
    } else if (property.imageUrl) {
      window.open(property.imageUrl, "_blank");
    } else {
      toast({
        title: "No Pictures Available",
        description: "This property doesn't have pictures",
        variant: "default",
      });
    }
  };

  const handleMarkRented = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onMarkRented(property.id, !property.markedAsRented);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const features = [
    property.petFriendly && { label: "Pet Friendly", show: property.petFriendly },
    property.shortLets && { label: "Short Lets", show: property.shortLets },
    property.sharing && { label: "Sharing", show: property.sharing },
    property.subletting && { label: "Subletting", show: property.subletting },
  ].filter((f) => f && f.show);

  return (
    <Link href={`/property/${property.id}`}>
      <Card 
        className={`overflow-hidden hover-elevate active-elevate-2 transition-all cursor-pointer h-full flex flex-col ${property.markedAsRented ? 'opacity-70' : ''}`} 
        data-testid={`card-property-${property.id}`}
      >
        <div className="aspect-video w-full overflow-hidden relative">
          <img
            src={imageUrl}
            alt={`Property in ${property.city}`}
            className={`w-full h-full object-cover ${property.markedAsRented ? 'blur-[1.5px]' : ''}`}
            loading="lazy"
          />
          {property.markedAsRented && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-red-600 text-white font-bold text-lg md:text-xl px-6 py-2 rotate-[-15deg] shadow-2xl">
                RENTED
              </div>
            </div>
          )}
          {features.length > 0 && (
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
              {features.map((feature, idx) => (
                <Badge
                  key={idx}
                  className="text-xs bg-purple-600 text-white border-0 hover:bg-purple-700"
                  data-testid={`badge-feature-${property.id}-${idx}`}
                >
                  {feature.label}
                </Badge>
              ))}
            </div>
          )}
        </div>
        <CardContent className="p-5 flex-1 flex flex-col">
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold flex-1" data-testid={`text-title-${property.id}`}>
                {title}
              </h3>
              <div className="flex items-center gap-1">
                {currentUser && (
                  <button
                    onClick={handleMarkRented}
                    className="p-1 rounded hover:bg-muted transition-colors"
                    title={property.markedAsRented ? "Marked as rented" : "Mark as rented"}
                  >
                    <Ban className={`h-5 w-5 ${property.markedAsRented ? 'text-red-600' : 'text-red-400'}`} />
                  </button>
                )}
                <button
                  onClick={handleImageClick}
                  className="p-1 rounded hover:bg-muted transition-colors"
                  title={hasExternalImage ? "View property images" : "No images available"}
                >
                  <ImageIcon className={`h-5 w-5 ${hasExternalImage ? 'text-primary' : 'text-muted-foreground'}`} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-3">
              <Calendar className="h-4 w-4" />
              <span>Available: {formatDate(property.availableFrom)}</span>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Euro className="h-5 w-5 text-primary" />
              <span className="text-xl font-bold text-primary" data-testid={`text-price-${property.id}`}>
                €{property.price.toLocaleString()}
              </span>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t">
            {ownerVisible ? (
                <div className="p-3 bg-muted rounded-md space-y-1" data-testid={`div-owner-revealed-${property.id}`}>
                  <div className="text-sm font-medium">Owner: {property.ownerName}</div>
                  <div className="text-sm text-muted-foreground">
                    Phone: +356 {property.ownerPhone}
                  </div>
                </div>
              ) : (
                <Button
                  variant="default"
                  className="w-full"
                  onClick={handleCheckOwner}
                  data-testid={`button-check-owner-${property.id}`}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Check Owner
                </Button>
              )}

              <Button
                className="w-full bg-whatsapp hover:bg-whatsapp text-whatsapp-foreground border border-whatsapp-border hover-elevate active-elevate-2"
                onClick={handleWhatsApp}
                data-testid={`button-whatsapp-${property.id}`}
              >
                <SiWhatsapp className="h-4 w-4 mr-2" />
                Contact on WhatsApp
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
