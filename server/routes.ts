import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPostSchema, insertTemplateSchema, insertSocialAccountSchema, approvalRequestSchema, approvalResponseSchema } from "@shared/schema";
import { generatePostSuggestions } from "./services/gemini";
import { postToSocialMedia } from "./services/ayrshare";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get user posts
  app.get("/api/posts", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const posts = await storage.getPosts(userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  // Create new post
  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      const userId = req.body.userId as string;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const post = await storage.createPost({ ...validatedData, userId });
      res.json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Publish post to social media
  app.post("/api/posts/:id/publish", async (req, res) => {
    try {
      const postId = req.params.id;
      const post = await storage.getPost(postId);
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }

      // Update status to publishing
      await storage.updatePost(postId, { status: "publishing" });

      try {
        // Post to social media via Ayrshare
        const ayrshareResponse = await postToSocialMedia({
          post: post.content,
          platforms: post.platforms,
          mediaUrls: post.mediaUrl ? [post.mediaUrl] : undefined,
          scheduleDate: post.scheduledAt ? new Date(post.scheduledAt) : undefined,
        });

        // Update post with success status
        const updatedPost = await storage.updatePost(postId, {
          status: "published",
          publishedAt: new Date(),
          ayrshareResponse,
        });

        res.json(updatedPost);
      } catch (publishError) {
        // Update post with failure status
        await storage.updatePost(postId, { 
          status: "failed",
          ayrshareResponse: { error: String(publishError) }
        });
        throw publishError;
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to publish post" });
    }
  });

  // Get AI suggestions for post content
  app.post("/api/ai/suggestions", async (req, res) => {
    try {
      const { content, category } = req.body;
      
      if (!content) {
        return res.status(400).json({ error: "Content is required" });
      }

      const suggestions = await generatePostSuggestions(content, category);
      res.json({ suggestions });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate AI suggestions" });
    }
  });

  // Get templates
  app.get("/api/templates", async (req, res) => {
    try {
      const category = req.query.category as string;
      const templates = await storage.getTemplates(category);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // Apply template (increment usage count)
  app.post("/api/templates/:id/apply", async (req, res) => {
    try {
      const templateId = req.params.id;
      const template = await storage.getTemplate(templateId);
      
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }

      await storage.incrementTemplateUsage(templateId);
      res.json(template);
    } catch (error) {
      res.status(500).json({ error: "Failed to apply template" });
    }
  });

  // Get social media accounts
  app.get("/api/social-accounts", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const accounts = await storage.getSocialAccounts(userId);
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch social accounts" });
    }
  });

  // Add social media account
  app.post("/api/social-accounts", async (req, res) => {
    try {
      const validatedData = insertSocialAccountSchema.parse(req.body);
      const userId = req.body.userId as string;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const account = await storage.createSocialAccount({ ...validatedData, userId });
      res.json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create social account" });
    }
  });

  // Request approval for post
  app.post("/api/posts/:id/request-approval", async (req, res) => {
    try {
      const postId = req.params.id;
      const validatedData = approvalRequestSchema.parse(req.body);
      
      const updatedPost = await storage.requestApproval(postId, validatedData);
      
      if (!updatedPost) {
        return res.status(404).json({ error: "Post not found" });
      }

      res.json(updatedPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to request approval" });
    }
  });

  // Approve or reject post
  app.post("/api/posts/:id/approve", async (req, res) => {
    try {
      const postId = req.params.id;
      const validatedData = approvalResponseSchema.parse(req.body);
      const approverId = req.body.approverId as string;
      
      if (!approverId) {
        return res.status(400).json({ error: "Approver ID is required" });
      }

      const updatedPost = await storage.approvePost(
        postId, 
        approverId, 
        validatedData.approved, 
        validatedData.notes
      );
      
      if (!updatedPost) {
        return res.status(404).json({ error: "Post not found" });
      }

      res.json(updatedPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to process approval" });
    }
  });

  // Get pending approvals
  app.get("/api/approvals/pending", async (req, res) => {
    try {
      const approverId = req.query.approverId as string;
      const pendingApprovals = await storage.getPendingApprovals(approverId);
      res.json(pendingApprovals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending approvals" });
    }
  });

  // Get users by role (for finding approvers)
  app.get("/api/users/by-role/:role", async (req, res) => {
    try {
      const role = req.params.role;
      const users = await storage.getUsersByRole(role);
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users by role" });
    }
  });

  // Dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const posts = await storage.getPosts(userId, 100);
      const publishedPosts = posts.filter(p => p.status === "published");
      const pendingApprovals = posts.filter(p => p.approvalStatus === "pending");
      const totalPosts = posts.length;
      const successfulPosts = publishedPosts.length;
      
      // Mock engagement data for now
      const totalReach = publishedPosts.reduce((sum, post) => {
        return sum + Math.floor(Math.random() * 1000) + 100;
      }, 0);
      
      const totalEngagement = publishedPosts.reduce((sum, post) => {
        return sum + Math.floor(Math.random() * 50) + 5;
      }, 0);

      res.json({
        totalPosts,
        successfulPosts,
        totalReach,
        totalEngagement,
        pendingApprovals: pendingApprovals.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
