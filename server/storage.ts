import { type User, type InsertUser, type Invitee, type InsertInvitee, type Rsvp, type InsertRsvp } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validateUser(username: string, password: string): Promise<User | null>;
  
  createInvitee(invitee: InsertInvitee & { encryptedId: string }): Promise<Invitee>;
  getInvitee(id: string): Promise<Invitee | undefined>;
  getInviteeByEncryptedId(encryptedId: string): Promise<Invitee | undefined>;
  getInviteesByUser(invitedBy: string): Promise<Invitee[]>;
  updateInvitee(id: string, updates: Partial<Invitee>): Promise<Invitee | undefined>;
  deleteInvitee(id: string): Promise<boolean>;
  
  createRsvp(rsvp: InsertRsvp): Promise<Rsvp>;
  getRsvpByInviteeId(inviteeId: string): Promise<Rsvp | undefined>;
  getRsvpsByUser(invitedBy: string): Promise<Array<Rsvp & { invitee: Invitee }>>;
  getStats(invitedBy: string): Promise<{
    totalInvitees: number;
    rsvpConfirmed: number;
    pending: number;
    stayRequests: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private invitees: Map<string, Invitee>;
  private rsvps: Map<string, Rsvp>;

  constructor() {
    this.users = new Map();
    this.invitees = new Map();
    this.rsvps = new Map();
    
    // Initialize default users
    this.initializeDefaultUsers();
  }

  private async initializeDefaultUsers() {
    const groomPassword = await bcrypt.hash("groom123", 10);
    const bridePassword = await bcrypt.hash("bride123", 10);
    
    const groom: User = {
      id: randomUUID(),
      username: "groom",
      password: groomPassword,
      role: "groom",
      name: "Vaibhav Arekar"
    };
    
    const bride: User = {
      id: randomUUID(),
      username: "bride", 
      password: bridePassword,
      role: "bride",
      name: "Dr. Swapnali Dhanmeher"
    };
    
    this.users.set(groom.id, groom);
    this.users.set(bride.id, bride);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = { 
      ...insertUser, 
      id, 
      password: hashedPassword 
    };
    this.users.set(id, user);
    return user;
  }

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  async createInvitee(inviteeData: InsertInvitee & { encryptedId: string }): Promise<Invitee> {
    const id = randomUUID();
    const invitee: Invitee = {
      ...inviteeData,
      id,
      email: inviteeData.email ?? null,
      phone: inviteeData.phone ?? null,
      relationship: inviteeData.relationship ?? null,
      notes: inviteeData.notes ?? null,
      allowStay: inviteeData.allowStay ?? null,
      allowPlusOne: inviteeData.allowPlusOne ?? null,
      maxGuestCount: inviteeData.maxGuestCount ?? null,
      createdAt: new Date(),
    };
    this.invitees.set(id, invitee);
    return invitee;
  }

  async getInvitee(id: string): Promise<Invitee | undefined> {
    return this.invitees.get(id);
  }

  async getInviteeByEncryptedId(encryptedId: string): Promise<Invitee | undefined> {
    return Array.from(this.invitees.values()).find(
      (invitee) => invitee.encryptedId === encryptedId
    );
  }

  async getInviteesByUser(invitedBy: string): Promise<Invitee[]> {
    return Array.from(this.invitees.values()).filter(
      (invitee) => invitee.invitedBy === invitedBy
    );
  }

  async updateInvitee(id: string, updates: Partial<Invitee>): Promise<Invitee | undefined> {
    const invitee = this.invitees.get(id);
    if (!invitee) return undefined;
    
    const updated = { ...invitee, ...updates };
    this.invitees.set(id, updated);
    return updated;
  }

  async deleteInvitee(id: string): Promise<boolean> {
    return this.invitees.delete(id);
  }

  async createRsvp(rsvpData: InsertRsvp): Promise<Rsvp> {
    const id = randomUUID();
    const rsvp: Rsvp = {
      ...rsvpData,
      id,
      email: rsvpData.email ?? null,
      phone: rsvpData.phone ?? null,
      message: rsvpData.message ?? null,
      guestCount: rsvpData.guestCount ?? null,
      needsStay: rsvpData.needsStay ?? null,
      stayDetails: rsvpData.stayDetails ?? null,
      submittedAt: new Date(),
    };
    this.rsvps.set(id, rsvp);
    return rsvp;
  }

  async getRsvpByInviteeId(inviteeId: string): Promise<Rsvp | undefined> {
    return Array.from(this.rsvps.values()).find(
      (rsvp) => rsvp.inviteeId === inviteeId
    );
  }

  async getRsvpsByUser(invitedBy: string): Promise<Array<Rsvp & { invitee: Invitee }>> {
    const userInvitees = await this.getInviteesByUser(invitedBy);
    const inviteeIds = new Set(userInvitees.map(i => i.id));
    
    return Array.from(this.rsvps.values())
      .filter(rsvp => inviteeIds.has(rsvp.inviteeId))
      .map(rsvp => ({
        ...rsvp,
        invitee: userInvitees.find(i => i.id === rsvp.inviteeId)!
      }));
  }

  async getStats(invitedBy: string): Promise<{
    totalInvitees: number;
    rsvpConfirmed: number;
    pending: number;
    stayRequests: number;
  }> {
    const invitees = await this.getInviteesByUser(invitedBy);
    const rsvps = await this.getRsvpsByUser(invitedBy);
    
    const totalInvitees = invitees.length;
    const rsvpConfirmed = rsvps.filter(r => r.attending).length;
    const pending = totalInvitees - rsvps.length;
    const stayRequests = rsvps.filter(r => r.needsStay).length;
    
    return {
      totalInvitees,
      rsvpConfirmed,
      pending,
      stayRequests
    };
  }
}

// Use Firebase storage in production, MemStorage for development
import { FirebaseStorage } from "./firebase-storage";

const useFirebase = process.env.USE_FIREBASE === 'true' || process.env.NODE_ENV === 'production';

export const storage = useFirebase ? new FirebaseStorage() : new MemStorage();

// Initialize default users if using Firebase
if (useFirebase) {
  (storage as FirebaseStorage).initializeDefaultUsers().catch(console.error);
}
