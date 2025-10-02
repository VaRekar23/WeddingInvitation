import { type User, type InsertUser, type Invitee, type InsertInvitee, type Rsvp, type InsertRsvp } from "@shared/schema";
import { getFirestoreDb } from "./firebase-admin";
import bcrypt from "bcrypt";
import type { IStorage } from "./storage";

export class FirebaseStorage implements IStorage {
  private db = getFirestoreDb();

  async initializeDefaultUsers() {
    const groomPassword = await bcrypt.hash("groom123", 10);
    const bridePassword = await bcrypt.hash("bride123", 10);
    
    const groomRef = this.db.collection('users').doc('groom');
    const brideRef = this.db.collection('users').doc('bride');
    
    const groomDoc = await groomRef.get();
    if (!groomDoc.exists) {
      await groomRef.set({
        id: 'groom',
        username: "groom",
        password: groomPassword,
        role: "groom",
        name: "Vaibhav Arekar"
      });
    }
    
    const brideDoc = await brideRef.get();
    if (!brideDoc.exists) {
      await brideRef.set({
        id: 'bride',
        username: "bride", 
        password: bridePassword,
        role: "bride",
        name: "Dr. Swapnali Dhanmeher"
      });
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const doc = await this.db.collection('users').doc(id).get();
    return doc.exists ? doc.data() as User : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const snapshot = await this.db.collection('users')
      .where('username', '==', username)
      .limit(1)
      .get();
    
    if (snapshot.empty) return undefined;
    return snapshot.docs[0].data() as User;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const userRef = this.db.collection('users').doc();
    const user: User = { 
      ...insertUser, 
      id: userRef.id, 
      password: hashedPassword 
    };
    await userRef.set(user);
    return user;
  }

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  async createInvitee(inviteeData: InsertInvitee & { encryptedId: string }): Promise<Invitee> {
    const inviteeRef = this.db.collection('invitees').doc();
    const invitee: Invitee = {
      ...inviteeData,
      id: inviteeRef.id,
      email: inviteeData.email ?? null,
      phone: inviteeData.phone ?? null,
      relationship: inviteeData.relationship ?? null,
      notes: inviteeData.notes ?? null,
      allowStay: inviteeData.allowStay ?? null,
      allowPlusOne: inviteeData.allowPlusOne ?? null,
      maxGuestCount: inviteeData.maxGuestCount ?? null,
      createdAt: new Date(),
    };
    await inviteeRef.set(invitee);
    return invitee;
  }

  async getInvitee(id: string): Promise<Invitee | undefined> {
    const doc = await this.db.collection('invitees').doc(id).get();
    return doc.exists ? doc.data() as Invitee : undefined;
  }

  async getInviteeByEncryptedId(encryptedId: string): Promise<Invitee | undefined> {
    const snapshot = await this.db.collection('invitees')
      .where('encryptedId', '==', encryptedId)
      .limit(1)
      .get();
    
    if (snapshot.empty) return undefined;
    return snapshot.docs[0].data() as Invitee;
  }

  async getInviteesByUser(invitedBy: string): Promise<Invitee[]> {
    const snapshot = await this.db.collection('invitees')
      .where('invitedBy', '==', invitedBy)
      .get();
    
    return snapshot.docs.map(doc => doc.data() as Invitee);
  }

  async updateInvitee(id: string, updates: Partial<Invitee>): Promise<Invitee | undefined> {
    const inviteeRef = this.db.collection('invitees').doc(id);
    const doc = await inviteeRef.get();
    
    if (!doc.exists) return undefined;
    
    await inviteeRef.update(updates);
    const updatedDoc = await inviteeRef.get();
    return updatedDoc.data() as Invitee;
  }

  async deleteInvitee(id: string): Promise<boolean> {
    const inviteeRef = this.db.collection('invitees').doc(id);
    const doc = await inviteeRef.get();
    
    if (!doc.exists) return false;
    
    await inviteeRef.delete();
    return true;
  }

  async createRsvp(rsvp: InsertRsvp): Promise<Rsvp> {
    const rsvpRef = this.db.collection('rsvps').doc();
    const newRsvp: Rsvp = {
      ...rsvp,
      id: rsvpRef.id,
      phone: rsvp.phone ?? null,
      email: rsvp.email ?? null,
      message: rsvp.message ?? null,
      guestCount: rsvp.guestCount ?? null,
      needsStay: rsvp.needsStay ?? null,
      stayDetails: rsvp.stayDetails ?? null,
      submittedAt: new Date(),
    };
    await rsvpRef.set(newRsvp);
    return newRsvp;
  }

  async getRsvpByInviteeId(inviteeId: string): Promise<Rsvp | undefined> {
    const snapshot = await this.db.collection('rsvps')
      .where('inviteeId', '==', inviteeId)
      .limit(1)
      .get();
    
    if (snapshot.empty) return undefined;
    return snapshot.docs[0].data() as Rsvp;
  }

  async getRsvpsByUser(invitedBy: string): Promise<Array<Rsvp & { invitee: Invitee }>> {
    const invitees = await this.getInviteesByUser(invitedBy);
    const inviteeIds = invitees.map(inv => inv.id);
    
    if (inviteeIds.length === 0) return [];
    
    const rsvpsWithInvitees: Array<Rsvp & { invitee: Invitee }> = [];
    
    for (const inviteeId of inviteeIds) {
      const rsvp = await this.getRsvpByInviteeId(inviteeId);
      if (rsvp) {
        const invitee = invitees.find(inv => inv.id === inviteeId);
        if (invitee) {
          rsvpsWithInvitees.push({ ...rsvp, invitee });
        }
      }
    }
    
    return rsvpsWithInvitees;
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
