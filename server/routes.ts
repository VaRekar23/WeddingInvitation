import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertInviteeSchema, insertRsvpSchema } from "@shared/schema";
import session from "express-session";
import crypto from "crypto";

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "wedding-secret-key-32-characters";
const IV_LENGTH = 16;

function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipher('aes-256-cbc', ENCRYPTION_KEY);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decrypt(encryptedText: string): string {
  try {
    const textParts = encryptedText.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encrypted = textParts.join(':');
    const decipher = crypto.createDecipher('aes-256-cbc', ENCRYPTION_KEY);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    throw new Error('Invalid encrypted data');
  }
}

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    userRole?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || 'wedding-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    next();
  };

  // Login endpoint
  app.post('/api/auth/login', async (req, res) => {
    try {
      const credentials = loginSchema.parse(req.body);
      const user = await storage.validateUser(credentials.username, credentials.password);
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          role: user.role, 
          name: user.name 
        } 
      });
    } catch (error) {
      res.status(400).json({ error: 'Invalid request data' });
    }
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ success: true });
    });
  });

  // Get current user
  app.get('/api/auth/me', requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          role: user.role, 
          name: user.name 
        } 
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user data' });
    }
  });

  // Create invitee
  app.post('/api/invitees', requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const inviteeData = insertInviteeSchema.parse({
        ...req.body,
        invitedBy: user.role
      });

      // Create encrypted ID containing invitee data
      const encryptedData = {
        name: inviteeData.name,
        allowStay: inviteeData.allowStay,
        invitedBy: user.role
      };
      const encryptedId = encrypt(JSON.stringify(encryptedData));

      const invitee = await storage.createInvitee({
        ...inviteeData,
        encryptedId
      });

      res.json(invitee);
    } catch (error) {
      console.error('Create invitee error:', error);
      res.status(400).json({ error: 'Failed to create invitee' });
    }
  });

  // Get invitees for current user
  app.get('/api/invitees', requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const invitees = await storage.getInviteesByUser(user.role);
      
      // Get RSVP status for each invitee
      const inviteesWithRsvp = await Promise.all(
        invitees.map(async (invitee) => {
          const rsvp = await storage.getRsvpByInviteeId(invitee.id);
          return {
            ...invitee,
            rsvpStatus: rsvp ? 'confirmed' : 'pending',
            rsvp: rsvp || null
          };
        })
      );

      res.json(inviteesWithRsvp);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get invitees' });
    }
  });

  // Delete invitee
  app.delete('/api/invitees/:id', requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteInvitee(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Invitee not found' });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete invitee' });
    }
  });

  // Get dashboard stats
  app.get('/api/dashboard/stats', requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const stats = await storage.getStats(user.role);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get stats' });
    }
  });

  // Get invitation data by encrypted ID
  app.get('/api/invitation/:encryptedId', async (req, res) => {
    try {
      const invitee = await storage.getInviteeByEncryptedId(req.params.encryptedId);
      if (!invitee) {
        return res.status(404).json({ error: 'Invitation not found' });
      }

      // Decrypt and validate the invitation data
      const decryptedData = JSON.parse(decrypt(invitee.encryptedId));
      
      // Wedding event details
      const weddingData = {
        groomName: "Vaibhav Arekar",
        groomFather: "Sangeeta Kantaram Arekar",
        brideName: "Dr. Swapnali Dhanmeher",
        brideMother: "Jyoti Nitin Dhanmeher",
        haldiDate: "14th Nov 2025",
        haldiTime: "9AM to 10PM",
        weddingDate: "15th Nov 2025",
        weddingTime: "12:11PM",
        groomHaldiAddress: "466, Arunoday Bungalow, Poha Factory, Dahanu Fort",
        brideHaldiAddress: "D 11/4, Adani Colony, DTPS Nagar, Dahanu",
        weddingVenue: "TTC Hall, Adani Power Station, Dahanu"
      };

      res.json({
        invitee: {
          name: invitee.name,
          allowStay: invitee.allowStay,
          invitedBy: invitee.invitedBy
        },
        weddingData,
        inviteeId: invitee.id
      });
    } catch (error) {
      console.error('Get invitation error:', error);
      res.status(400).json({ error: 'Invalid invitation link' });
    }
  });

  // Check RSVP status by inviteeId (public endpoint)
  app.get('/api/rsvp/check/:inviteeId', async (req, res) => {
    try {
      const inviteeId = req.params.inviteeId;
      const rsvp = await storage.getRsvpByInviteeId(inviteeId);
      
      if (!rsvp) {
        return res.json({ exists: false });
      }
      
      res.json({ exists: true, rsvp });
    } catch (error) {
      console.error('Check RSVP error:', error);
      res.status(500).json({ error: 'Failed to check RSVP' });
    }
  });

  // Submit RSVP
  app.post('/api/rsvp', async (req, res) => {
    try {
      const rsvpData = insertRsvpSchema.parse(req.body);
      
      // Check if RSVP already exists
      const existingRsvp = await storage.getRsvpByInviteeId(rsvpData.inviteeId);
      if (existingRsvp) {
        return res.status(400).json({ error: 'RSVP already submitted' });
      }

      const rsvp = await storage.createRsvp(rsvpData);
      res.json(rsvp);
    } catch (error) {
      console.error('RSVP submission error:', error);
      res.status(400).json({ error: 'Failed to submit RSVP' });
    }
  });

  // Get RSVP by inviteeId (requires authentication)
  app.get('/api/rsvp', requireAuth, async (req, res) => {
    try {
      const inviteeId = req.query.inviteeId as string;
      if (!inviteeId) {
        return res.status(400).json({ error: 'inviteeId is required' });
      }

      const rsvp = await storage.getRsvpByInviteeId(inviteeId);
      if (!rsvp) {
        return res.status(404).json({ error: 'RSVP not found' });
      }

      res.json(rsvp);
    } catch (error) {
      console.error('Get RSVP error:', error);
      res.status(500).json({ error: 'Failed to get RSVP' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
