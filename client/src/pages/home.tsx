import { useQuery, useMutation } from "@tanstack/react-query";
import { PropertyCard } from "@/components/property-card";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Property } from "@shared/schema";
import { Loader2, Search, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";

type PropertyWithRented = Property & { markedAsRented?: boolean };

type HomeProps = {
  currentUser?: { username: string; role: string } | null;
};

export default function Home({ currentUser }: HomeProps) {
  const { toast } = useToast();
  
  const [searchFilters, setSearchFilters] = useState({
    cities: [] as string[],
    bedrooms: [] as string[],
    propertyTypes: [] as string[],
    minPrice: "",
    maxPrice: "",
    showRented: true,
  });

  const [locationsOpen, setLocationsOpen] = useState(false);
  const [bedroomsOpen, setBedroomsOpen] = useState(false);
  const [propertyTypesOpen, setPropertyTypesOpen] = useState(false);
  
  const { data: properties, isLoading } = useQuery<PropertyWithRented[]>({
    queryKey: ["/api/properties"],
  });

  const checkOwnerMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const res = await apiRequest("POST", `/api/properties/${propertyId}/check-owner`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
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
    mutationFn: async (propertyId: string) => {
      const res = await apiRequest("POST", `/api/properties/${propertyId}/whatsapp`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
  });

  const markRentedMutation = useMutation({
    mutationFn: async ({ propertyId, isRented }: { propertyId: string; isRented: boolean }) => {
      const res = await apiRequest("POST", `/api/properties/${propertyId}/mark-rented`, { isRented });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark property",
        variant: "destructive",
      });
    },
  });

  const handleCheckOwner = (propertyId: string) => {
    checkOwnerMutation.mutate(propertyId);
  };

  const handleWhatsAppClick = (propertyId: string, phone: string) => {
    whatsappMutation.mutate(propertyId);
  };

  const handleMarkRented = (propertyId: string, isRented: boolean) => {
    markRentedMutation.mutate({ propertyId, isRented });
  };

  const toggleCity = (city: string) => {
    setSearchFilters(prev => ({
      ...prev,
      cities: prev.cities.includes(city)
        ? prev.cities.filter(c => c !== city)
        : [...prev.cities, city]
    }));
  };

  const toggleAllCities = () => {
    setSearchFilters(prev => ({
      ...prev,
      cities: prev.cities.length === uniqueCities.length ? [] : [...uniqueCities]
    }));
  };

  const toggleBedroom = (bedroom: string) => {
    setSearchFilters(prev => ({
      ...prev,
      bedrooms: prev.bedrooms.includes(bedroom)
        ? prev.bedrooms.filter(b => b !== bedroom)
        : [...prev.bedrooms, bedroom]
    }));
  };

  const toggleAllBedrooms = () => {
    setSearchFilters(prev => ({
      ...prev,
      bedrooms: prev.bedrooms.length === uniqueBedrooms.length ? [] : [...uniqueBedrooms]
    }));
  };

  const togglePropertyType = (type: string) => {
    setSearchFilters(prev => ({
      ...prev,
      propertyTypes: prev.propertyTypes.includes(type)
        ? prev.propertyTypes.filter(t => t !== type)
        : [...prev.propertyTypes, type]
    }));
  };

  const toggleAllPropertyTypes = () => {
    setSearchFilters(prev => ({
      ...prev,
      propertyTypes: prev.propertyTypes.length === uniquePropertyTypes.length ? [] : [...uniquePropertyTypes]
    }));
  };

  const filteredProperties = useMemo(() => {
    if (!properties) return [];
    
    return properties.filter((property) => {
      if (searchFilters.cities.length > 0 && !searchFilters.cities.includes(property.city)) {
        return false;
      }
      
      if (searchFilters.bedrooms.length > 0 && !searchFilters.bedrooms.includes(property.bedrooms || "")) {
        return false;
      }
      
      if (searchFilters.propertyTypes.length > 0 && !searchFilters.propertyTypes.includes(property.type)) {
        return false;
      }
      
      if (searchFilters.minPrice && property.price < parseInt(searchFilters.minPrice)) {
        return false;
      }
      
      if (searchFilters.maxPrice && property.price > parseInt(searchFilters.maxPrice)) {
        return false;
      }
      
      if (!searchFilters.showRented && property.markedAsRented) {
        return false;
      }
      
      return true;
    });
  }, [properties, searchFilters]);

  const uniqueCities = useMemo(() => {
    if (!properties) return [];
    const cities = properties.map((p) => p.city).filter((city, index, self) => self.indexOf(city) === index);
    return cities.sort();
  }, [properties]);

  const uniqueBedrooms = useMemo(() => {
    if (!properties) return [];
    const bedrooms = properties
      .map((p) => p.bedrooms?.toString())
      .filter((bedroom): bedroom is string => bedroom !== null && bedroom !== undefined)
      .filter((bedroom, index, self) => self.indexOf(bedroom) === index);
    return bedrooms.sort((a, b) => {
      if (a === "Studio") return -1;
      if (b === "Studio") return 1;
      return parseInt(a) - parseInt(b);
    });
  }, [properties]);

  const uniquePropertyTypes = useMemo(() => {
    if (!properties) return [];
    const types = properties.map((p) => p.type).filter((type, index, self) => self.indexOf(type) === index);
    return types.sort();
  }, [properties]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    );
  }

  if (!properties || properties.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">No Properties Available</h2>
          <p className="text-muted-foreground">
            Check back soon for new listings or upload properties to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative bg-gradient-to-r from-primary/10 via-primary/5 to-background py-16 md:py-24 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-hero-title">
              Find Your Perfect Home in Malta
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Discover premium long-let properties across Malta's most sought-after locations
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="lg:w-64 flex-shrink-0">
            <div className="sticky top-4 bg-card border rounded-lg p-6 space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Search className="h-5 w-5 text-muted-foreground" />
                <h3 className="font-semibold text-lg">Search Filters</h3>
              </div>

              <div className="space-y-4">
                <Collapsible open={locationsOpen} onOpenChange={setLocationsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between p-2 h-auto font-semibold">
                      <span>Location {searchFilters.cities.length > 0 && `(${searchFilters.cities.length})`}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${locationsOpen ? 'transform rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-2">
                    <div className="flex items-center space-x-2 pb-2 border-b">
                      <Checkbox
                        id="select-all-cities"
                        checked={searchFilters.cities.length === uniqueCities.length && uniqueCities.length > 0}
                        onCheckedChange={toggleAllCities}
                      />
                      <Label htmlFor="select-all-cities" className="cursor-pointer text-sm font-semibold">
                        Select All
                      </Label>
                    </div>
                    {uniqueCities.map((city) => (
                      <div key={city} className="flex items-center space-x-2">
                        <Checkbox
                          id={`city-${city}`}
                          checked={searchFilters.cities.includes(city)}
                          onCheckedChange={() => toggleCity(city)}
                        />
                        <Label htmlFor={`city-${city}`} className="cursor-pointer text-sm font-normal">
                          {city}
                        </Label>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                <Collapsible open={bedroomsOpen} onOpenChange={setBedroomsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between p-2 h-auto font-semibold">
                      <span>Bedrooms {searchFilters.bedrooms.length > 0 && `(${searchFilters.bedrooms.length})`}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${bedroomsOpen ? 'transform rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-2">
                    <div className="flex items-center space-x-2 pb-2 border-b">
                      <Checkbox
                        id="select-all-bedrooms"
                        checked={searchFilters.bedrooms.length === uniqueBedrooms.length && uniqueBedrooms.length > 0}
                        onCheckedChange={toggleAllBedrooms}
                      />
                      <Label htmlFor="select-all-bedrooms" className="cursor-pointer text-sm font-semibold">
                        Select All
                      </Label>
                    </div>
                    {uniqueBedrooms.map((bedroom) => (
                      <div key={bedroom} className="flex items-center space-x-2">
                        <Checkbox
                          id={`bedroom-${bedroom}`}
                          checked={searchFilters.bedrooms.includes(bedroom)}
                          onCheckedChange={() => toggleBedroom(bedroom)}
                        />
                        <Label htmlFor={`bedroom-${bedroom}`} className="cursor-pointer text-sm font-normal">
                          {bedroom === "Studio" ? "Studio" : `${bedroom} Bedroom${parseInt(bedroom) > 1 ? 's' : ''}`}
                        </Label>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                <Collapsible open={propertyTypesOpen} onOpenChange={setPropertyTypesOpen}>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between p-2 h-auto font-semibold">
                      <span>Property Type {searchFilters.propertyTypes.length > 0 && `(${searchFilters.propertyTypes.length})`}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${propertyTypesOpen ? 'transform rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-2 pt-2">
                    <div className="flex items-center space-x-2 pb-2 border-b">
                      <Checkbox
                        id="select-all-types"
                        checked={searchFilters.propertyTypes.length === uniquePropertyTypes.length && uniquePropertyTypes.length > 0}
                        onCheckedChange={toggleAllPropertyTypes}
                      />
                      <Label htmlFor="select-all-types" className="cursor-pointer text-sm font-semibold">
                        Select All
                      </Label>
                    </div>
                    {uniquePropertyTypes.map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={`type-${type}`}
                          checked={searchFilters.propertyTypes.includes(type)}
                          onCheckedChange={() => togglePropertyType(type)}
                        />
                        <Label htmlFor={`type-${type}`} className="cursor-pointer text-sm font-normal">
                          {type}
                        </Label>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                <div className="space-y-2">
                  <Label htmlFor="minPrice">Min Price (€)</Label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="Min"
                    value={searchFilters.minPrice}
                    onChange={(e) => setSearchFilters({ ...searchFilters, minPrice: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxPrice">Max Price (€)</Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="Max"
                    value={searchFilters.maxPrice}
                    onChange={(e) => setSearchFilters({ ...searchFilters, maxPrice: e.target.value })}
                  />
                </div>

                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="showRented"
                    checked={searchFilters.showRented}
                    onCheckedChange={(checked) => setSearchFilters({ ...searchFilters, showRented: checked as boolean })}
                  />
                  <Label htmlFor="showRented" className="cursor-pointer">
                    Show rented properties
                  </Label>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-2">Available Properties</h2>
              <p className="text-muted-foreground">
                {filteredProperties.length} {filteredProperties.length === 1 ? "property" : "properties"} available
              </p>
            </div>

            {filteredProperties.length === 0 ? (
              <div className="text-center py-12 bg-card border rounded-lg">
                <p className="text-muted-foreground">No properties match your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="div-properties-grid">
                {filteredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onCheckOwner={handleCheckOwner}
                    onWhatsAppClick={handleWhatsAppClick}
                    onMarkRented={handleMarkRented}
                    currentUser={currentUser}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
