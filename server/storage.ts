import {
  type User,
  type InsertUser,
  type Property,
  type InsertProperty,
  type AccessLog,
  type InsertAccessLog,
  type UserPropertyStatus,
  type InsertUserPropertyStatus,
  type AdminSettings,
  type InsertAdminSettings,
  type PropertyImage,
  type InsertPropertyImage,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getAllUsers(): Promise<User[]>;

  getProperty(id: string): Promise<Property | undefined>;
  getAllProperties(): Promise<Property[]>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<void>;
  deleteOldProperties(daysOld: number): Promise<number>;

  createAccessLog(log: InsertAccessLog): Promise<AccessLog>;
  getAllAccessLogs(): Promise<AccessLog[]>;
  getAccessLogsByUser(username: string): Promise<AccessLog[]>;
  getAccessLogsByProperty(propertyId: string): Promise<AccessLog[]>;

  getUserPropertyStatus(userId: string, propertyId: string): Promise<UserPropertyStatus | undefined>;
  setPropertyRentedStatus(userId: string, propertyId: string, isRented: boolean): Promise<UserPropertyStatus>;
  getUserRentedProperties(userId: string): Promise<string[]>;

  getAdminSettings(): Promise<AdminSettings | undefined>;
  updateAdminSettings(settings: InsertAdminSettings): Promise<AdminSettings>;

  getPropertyImages(propertyId: string): Promise<PropertyImage[]>;
  createPropertyImage(image: InsertPropertyImage): Promise<PropertyImage>;
  deletePropertyImage(id: string): Promise<void>;
  deletePropertyImages(propertyId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private properties: Map<string, Property>;
  private accessLogs: Map<string, AccessLog>;
  private userPropertyStatuses: Map<string, UserPropertyStatus>;
  private adminSettings: AdminSettings | undefined;
  private propertyImages: Map<string, PropertyImage>;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.accessLogs = new Map();
    this.userPropertyStatuses = new Map();
    this.propertyImages = new Map();
    
    // Initialize default admin settings
    this.adminSettings = {
      id: randomUUID(),
      watermarkUrl: null,
      brightness: 0,
      contrast: 0,
      saturation: 0,
      updatedAt: new Date(),
    };

    const adminId = randomUUID();
    this.users.set(adminId, {
      id: adminId,
      username: "admin",
      password: "$2b$10$jmZXWpX/Qu8u/0tibkUD8eoKuFuZtYDjfj/EkbkRBQxRGHlXNQmRO",
      role: "admin",
    });

    // Add sample properties
    const sampleProperties: InsertProperty[] = [
      {
        type: "Apartment",
        bedrooms: "Studio",
        city: "Valletta",
        price: 600,
        availableFrom: "2024-11-10",
        ownerName: "Emma Zammit",
        ownerPhone: "79234567",
        airConditioning: true,
        balcony: false,
        yard: false,
        pool: false,
        lift: true,
        parking: false,
        petFriendly: false,
      },
      {
        type: "Maisonette",
        bedrooms: "3",
        city: "Rabat",
        price: 1200,
        availableFrom: "2024-11-01",
        ownerName: "John Smith",
        ownerPhone: "79123456",
        airConditioning: true,
        balcony: true,
        yard: true,
        pool: false,
        lift: false,
        parking: true,
        petFriendly: false,
      },
      {
        type: "Apartment",
        bedrooms: "2",
        city: "Sliema",
        price: 950,
        availableFrom: "2024-10-20",
        ownerName: "Maria Borg",
        ownerPhone: "77234567",
        airConditioning: true,
        balcony: true,
        yard: false,
        pool: false,
        lift: true,
        parking: false,
        petFriendly: false,
      },
      {
        type: "Penthouse",
        bedrooms: "4",
        city: "St. Julian's",
        price: 2100,
        availableFrom: "2024-12-01",
        ownerName: "David Camilleri",
        ownerPhone: "99345678",
        airConditioning: true,
        balcony: true,
        roof: true,
        yard: false,
        pool: true,
        lift: true,
        parking: true,
        petFriendly: false,
      },
      {
        type: "Apartment",
        bedrooms: "1",
        city: "Gzira",
        price: 700,
        availableFrom: "2024-11-15",
        ownerName: "Sarah Vella",
        ownerPhone: "77456789",
        airConditioning: true,
        balcony: true,
        yard: false,
        pool: false,
        lift: false,
        parking: false,
        petFriendly: true,
        shortLets: true,
        sharing: false,
        subletting: true,
      },
      {
        type: "Townhouse",
        bedrooms: "3",
        city: "Mellieha",
        price: 1400,
        availableFrom: "2024-10-25",
        ownerName: "Anthony Grech",
        ownerPhone: "99567890",
        airConditioning: true,
        balcony: false,
        roof: true,
        yard: true,
        pool: false,
        lift: false,
        parking: true,
        petFriendly: true,
        shortLets: false,
        sharing: true,
        subletting: false,
      },
    ];

    sampleProperties.forEach((prop) => {
      const id = randomUUID();
      const property: Property = {
        ...prop,
        id,
        hide: "show",
        uploadedAt: new Date(),
        ownerRevealed: 0,
        whatsappClicks: 0,
      };
      this.properties.set(id, property);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getProperty(id: string): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async getAllProperties(): Promise<Property[]> {
    return Array.from(this.properties.values()).sort(
      (a, b) =>
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const id = randomUUID();
    const property: Property = {
      ...insertProperty,
      id,
      hide: "show",
      uploadedAt: new Date(),
      ownerRevealed: 0,
      whatsappClicks: 0,
    };
    this.properties.set(id, property);
    return property;
  }

  async updateProperty(
    id: string,
    updates: Partial<Property>
  ): Promise<Property | undefined> {
    const property = this.properties.get(id);
    if (!property) return undefined;

    const updated = { ...property, ...updates };
    this.properties.set(id, updated);
    return updated;
  }

  async deleteProperty(id: string): Promise<void> {
    this.properties.delete(id);
  }

  async deleteOldProperties(daysOld: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    let deletedCount = 0;
    for (const [id, property] of this.properties.entries()) {
      if (new Date(property.uploadedAt) < cutoffDate) {
        this.properties.delete(id);
        deletedCount++;
      }
    }

    return deletedCount;
  }

  async createAccessLog(insertLog: InsertAccessLog): Promise<AccessLog> {
    const id = randomUUID();
    const log: AccessLog = {
      ...insertLog,
      id,
      timestamp: new Date(),
    };
    this.accessLogs.set(id, log);
    return log;
  }

  async getAllAccessLogs(): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values()).sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  async getAccessLogsByUser(username: string): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values())
      .filter((log) => log.username === username)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }

  async getAccessLogsByProperty(propertyId: string): Promise<AccessLog[]> {
    return Array.from(this.accessLogs.values())
      .filter((log) => log.propertyId === propertyId)
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
  }

  async getUserPropertyStatus(userId: string, propertyId: string): Promise<UserPropertyStatus | undefined> {
    const key = `${userId}-${propertyId}`;
    return this.userPropertyStatuses.get(key);
  }

  async setPropertyRentedStatus(userId: string, propertyId: string, isRented: boolean): Promise<UserPropertyStatus> {
    const key = `${userId}-${propertyId}`;
    const existing = this.userPropertyStatuses.get(key);
    
    if (existing) {
      const updated: UserPropertyStatus = {
        ...existing,
        markedAsRented: isRented,
        markedAt: new Date(),
      };
      this.userPropertyStatuses.set(key, updated);
      return updated;
    }
    
    const id = randomUUID();
    const status: UserPropertyStatus = {
      id,
      userId,
      propertyId,
      markedAsRented: isRented,
      markedAt: new Date(),
    };
    this.userPropertyStatuses.set(key, status);
    return status;
  }

  async getUserRentedProperties(userId: string): Promise<string[]> {
    return Array.from(this.userPropertyStatuses.values())
      .filter((status) => status.userId === userId && status.markedAsRented)
      .map((status) => status.propertyId);
  }

  async getAdminSettings(): Promise<AdminSettings | undefined> {
    return this.adminSettings;
  }

  async updateAdminSettings(settings: InsertAdminSettings): Promise<AdminSettings> {
    this.adminSettings = {
      id: this.adminSettings?.id || randomUUID(),
      ...settings,
      updatedAt: new Date(),
    };
    return this.adminSettings;
  }

  async getPropertyImages(propertyId: string): Promise<PropertyImage[]> {
    return Array.from(this.propertyImages.values())
      .filter((img) => img.propertyId === propertyId)
      .sort((a, b) => {
        if (a.isPrimary && !b.isPrimary) return -1;
        if (!a.isPrimary && b.isPrimary) return 1;
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      });
  }

  async createPropertyImage(image: InsertPropertyImage): Promise<PropertyImage> {
    const id = randomUUID();
    const newImage: PropertyImage = {
      id,
      ...image,
      uploadedAt: new Date(),
    };
    this.propertyImages.set(id, newImage);
    return newImage;
  }

  async deletePropertyImage(id: string): Promise<void> {
    this.propertyImages.delete(id);
  }

  async deletePropertyImages(propertyId: string): Promise<void> {
    const images = await this.getPropertyImages(propertyId);
    for (const image of images) {
      this.propertyImages.delete(image.id);
    }
  }
}

export const storage = new MemStorage();
