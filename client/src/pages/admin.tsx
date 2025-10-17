import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Users,
  FileText,
  Trash2,
  Plus,
  Download,
  Copy,
  CheckCircle2,
  Loader2,
  Calendar,
  Bed,
  Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, AccessLog, Property } from "@shared/schema";

export default function Admin() {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "user_general" | "user_only_all">("user_general");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState("");
  const [locationImages, setLocationImages] = useState<Record<string, string>>({});
  const [newLocationCity, setNewLocationCity] = useState("");
  const [newLocationUrl, setNewLocationUrl] = useState("");

  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: logs, isLoading: logsLoading } = useQuery<AccessLog[]>({
    queryKey: ["/api/admin/logs"],
  });

  const { data: properties } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const createUserMutation = useMutation({
    mutationFn: async (user: { username: string; password: string; role: string }) => {
      const res = await apiRequest("POST", "/api/admin/users", user);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setCreateDialogOpen(false);
      setNewUsername("");
      setNewPassword("");
      setNewRole("user_general");
      toast({
        title: "User Created",
        description: "New user has been created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user",
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", `/api/admin/users/${userId}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "User Deleted",
        description: "User has been removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  const deletePropertyMutation = useMutation({
    mutationFn: async (propertyId: string) => {
      const res = await apiRequest("DELETE", `/api/admin/properties/${propertyId}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Property Deleted",
        description: "Property has been removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete property",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/properties/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      toast({
        title: "Property Deleted",
        description: "Property has been successfully deleted",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete property",
        variant: "destructive",
      });
    },
  });

  const addLocationImageMutation = useMutation({
    mutationFn: async (data: { city: string; url: string }) => {
      const res = await apiRequest("POST", "/api/location-images", data);
      return await res.json();
    },
    onSuccess: () => {
      fetch('/api/location-images')
        .then(res => res.json())
        .then(data => setLocationImages(data));
      setNewLocationCity("");
      setNewLocationUrl("");
      toast({
        title: "Location Image Added",
        description: "Location image has been successfully added",
      });
    },
  });

  const deleteLocationImageMutation = useMutation({
    mutationFn: async (city: string) => {
      await apiRequest("DELETE", `/api/location-images/${encodeURIComponent(city)}`, {});
    },
    onSuccess: () => {
      fetch('/api/location-images')
        .then(res => res.json())
        .then(data => setLocationImages(data));
      toast({
        title: "Location Image Deleted",
        description: "Location image has been successfully deleted",
      });
    },
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newPassword) {
      toast({
        title: "Validation Error",
        description: "Please enter both username and password",
        variant: "destructive",
      });
      return;
    }
    createUserMutation.mutate({
      username: newUsername,
      password: newPassword,
      role: newRole,
    });
  };

  const exportToCSV = (data: any[], filename: string) => {
    const headers = Object.keys(data[0] || {});
    const csv = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((header) => JSON.stringify(row[header] || "")).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const copyPropertyDetails = (property: Property) => {
    const bedroomText = property.bedrooms ? `${property.bedrooms}-br ` : "";
    const details = `Property Details
${bedroomText}${property.type} for rent in ${property.city}
Available from: ${property.availableFrom}
Price: €${property.price.toLocaleString()} per month
Check property: ${window.location.origin}/property/${property.id}`;

    navigator.clipboard.writeText(details);
    setCopiedId(property.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied!",
      description: "Property details copied to clipboard",
    });
  };

  const filteredLogs = dateFilter
    ? logs?.filter((log) => {
        const logDate = new Date(log.timestamp).toISOString().split("T")[0];
        return logDate === dateFilter;
      })
    : logs;

  useEffect(() => {
    // Load location images from server
    fetch('/api/location-images')
      .then(res => res.json())
      .then(data => setLocationImages(data))
      .catch(console.error);
  }, []);

  const filteredProperties = dateFilter
    ? properties?.filter((prop) => {
        const propDate = new Date(prop.uploadedAt).toISOString().split("T")[0];
        return propDate === dateFilter;
      })
    : properties;

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
          <p className="text-muted-foreground">
            Manage users, view access logs, and export property data
          </p>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="properties" data-testid="tab-properties">
              <FileText className="h-4 w-4 mr-2" />
              Properties
            </TabsTrigger>
            <TabsTrigger value="logs" data-testid="tab-logs">
              <FileText className="h-4 w-4 mr-2" />
              Access Logs
            </TabsTrigger>
            <TabsTrigger value="export" data-testid="tab-export">
              <Download className="h-4 w-4 mr-2" />
              Export
            </TabsTrigger>
            <TabsTrigger value="locations" data-testid="tab-locations">
              <ImageIcon className="h-4 w-4 mr-2" />
              Location Images
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                      Create and manage user accounts
                    </CardDescription>
                  </div>
                  <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-create-user">
                        <Plus className="h-4 w-4 mr-2" />
                        Create User
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New User</DialogTitle>
                        <DialogDescription>
                          Add a new user with admin or editor role
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleCreateUser}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="new-username">Username</Label>
                            <Input
                              id="new-username"
                              value={newUsername}
                              onChange={(e) => setNewUsername(e.target.value)}
                              placeholder="Enter username"
                              data-testid="input-new-username"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="new-password">Password</Label>
                            <Input
                              id="new-password"
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Enter password"
                              data-testid="input-new-password"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="new-role">Role</Label>
                            <Select
                              value={newRole}
                              onValueChange={(value: "admin" | "user_general" | "user_only_all") =>
                                setNewRole(value)
                              }
                            >
                              <SelectTrigger data-testid="select-new-role">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user_general">User General (View Show Only)</SelectItem>
                                <SelectItem value="user_only_all">User Only All (View Show + Hide)</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            type="submit"
                            disabled={createUserMutation.isPending}
                            data-testid="button-submit-user"
                          >
                            {createUserMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Creating...
                              </>
                            ) : (
                              "Create User"
                            )}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Username</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users?.map((user) => (
                        <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>
                            <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteUserMutation.mutate(user.id)}
                              data-testid={`button-delete-${user.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties">
            <Card>
              <CardHeader>
                <CardTitle>Property Management</CardTitle>
                <CardDescription>
                  View and manage all properties
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!properties || properties.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No properties available
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Bedrooms</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Image Link</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {properties.map((property) => (
                        <TableRow key={property.id} data-testid={`row-property-${property.id}`}>
                          <TableCell className="font-medium">
                            {property.type}
                          </TableCell>
                          <TableCell>{property.city}</TableCell>
                          <TableCell>€{property.price.toLocaleString()}</TableCell>
                          <TableCell>{property.ownerName}</TableCell>
                          <TableCell className="flex items-center">
                            <Bed className="h-4 w-4 mr-1" /> {property.bedrooms}
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {new Date(property.uploadedAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </TableCell>
                          <TableCell>
                            {property.imageUrl ? (
                              <a href={property.imageUrl} target="_blank" rel="noopener noreferrer">
                                <ImageIcon className="h-5 w-5 text-blue-500 cursor-pointer" />
                              </a>
                            ) : (
                              <ImageIcon className="h-5 w-5 text-gray-400 cursor-not-allowed" title="This property doesn't have pictures"/>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deletePropertyMutation.mutate(property.id)}
                              data-testid={`button-delete-property-${property.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <CardTitle>Access Logs</CardTitle>
                    <CardDescription>
                      Track user actions and property interactions
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-auto"
                      data-testid="input-date-filter"
                    />
                    {dateFilter && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDateFilter("")}
                        data-testid="button-clear-filter"
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Username</TableHead>
                          <TableHead>Action</TableHead>
                          <TableHead>Property ID</TableHead>
                          <TableHead>Timestamp</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredLogs?.map((log) => (
                          <TableRow key={log.id} data-testid={`row-log-${log.id}`}>
                            <TableCell className="font-medium">{log.username}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  log.action === "login"
                                    ? "default"
                                    : log.action === "check_owner"
                                    ? "secondary"
                                    : "outline"
                                }
                              >
                                {log.action}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {log.propertyId || "-"}
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {new Date(log.timestamp).toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Export Data</CardTitle>
                  <CardDescription>
                    Download logs and property listings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={() => logs && exportToCSV(logs, "access-logs.csv")}
                    disabled={!logs || logs.length === 0}
                    data-testid="button-export-logs"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Access Logs
                  </Button>
                  <Button
                    onClick={() =>
                      properties && exportToCSV(properties, "properties.csv")
                    }
                    disabled={!properties || properties.length === 0}
                    variant="secondary"
                    data-testid="button-export-properties"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Properties
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <CardTitle>Property Copy Tool</CardTitle>
                      <CardDescription>
                        Quick copy property details for sharing
                      </CardDescription>
                    </div>
                    <Input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-auto"
                      data-testid="input-property-date-filter"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {filteredProperties?.map((property) => (
                      <div
                        key={property.id}
                        className="flex items-center justify-between p-3 border rounded-md hover-elevate"
                        data-testid={`row-export-${property.id}`}
                      >
                        <div className="flex-1">
                          <div className="font-medium">
                            {property.bedrooms && `${property.bedrooms}-br `}
                            {property.type} in {property.city}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            €{property.price.toLocaleString()} / month
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyPropertyDetails(property)}
                          data-testid={`button-copy-${property.id}`}
                        >
                          {copiedId === property.id ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 mr-2 text-chart-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="locations">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Location Standard Pictures</CardTitle>
                    <CardDescription>
                      Manage the standard pictures for different locations
                    </CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-location-image">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Image
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Location Image</DialogTitle>
                        <DialogDescription>
                          Enter the city and the URL for the location image
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={(e) => {
                        e.preventDefault();
                        addLocationImageMutation.mutate({ city: newLocationCity, url: newLocationUrl });
                      }}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="new-location-city">City</Label>
                            <Input
                              id="new-location-city"
                              value={newLocationCity}
                              onChange={(e) => setNewLocationCity(e.target.value)}
                              placeholder="Enter city name"
                              data-testid="input-new-location-city"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="new-location-url">Image URL</Label>
                            <Input
                              id="new-location-url"
                              value={newLocationUrl}
                              onChange={(e) => setNewLocationUrl(e.target.value)}
                              placeholder="Enter image URL"
                              data-testid="input-new-location-url"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            type="submit"
                            disabled={addLocationImageMutation.isPending}
                            data-testid="button-submit-location-image"
                          >
                            {addLocationImageMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Adding...
                              </>
                            ) : (
                              "Add Image"
                            )}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {Object.keys(locationImages).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No location images available
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>City</TableHead>
                        <TableHead>Image URL</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(locationImages).map(([city, url]) => (
                        <TableRow key={city} data-testid={`row-location-${city}`}>
                          <TableCell className="font-medium">{city}</TableCell>
                          <TableCell>
                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                              {url}
                            </a>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteLocationImageMutation.mutate(city)}
                              data-testid={`button-delete-location-${city}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}