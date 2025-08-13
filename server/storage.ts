import { 
  type User, 
  type InsertUser, 
  type Post, 
  type InsertPost,
  type Template,
  type InsertTemplate,
  type AiSuggestion,
  type SocialAccount,
  type InsertSocialAccount,
  type ApprovalRequest,
  type ApprovalResponse
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;

  // Post methods
  getPosts(userId: string, limit?: number): Promise<Post[]>;
  getPost(id: string): Promise<Post | undefined>;
  createPost(post: InsertPost & { userId: string }): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;
  getPostsByStatus(status: string): Promise<Post[]>;
  getPostsByApprovalStatus(approvalStatus: string): Promise<Post[]>;

  // Template methods
  getTemplates(category?: string): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  incrementTemplateUsage(id: string): Promise<void>;

  // AI Suggestion methods
  createAiSuggestion(suggestion: Omit<AiSuggestion, 'id' | 'createdAt'>): Promise<AiSuggestion>;
  getAiSuggestions(postId: string): Promise<AiSuggestion[]>;

  // Social Account methods
  getSocialAccounts(userId: string): Promise<SocialAccount[]>;
  createSocialAccount(account: InsertSocialAccount & { userId: string }): Promise<SocialAccount>;
  getSocialAccountsByPlatform(userId: string, platform: string): Promise<SocialAccount[]>;

  // Approval methods
  requestApproval(postId: string, approvalData: Partial<ApprovalRequest>): Promise<Post | undefined>;
  approvePost(postId: string, approverId: string, approved: boolean, notes?: string): Promise<Post | undefined>;
  getPendingApprovals(approverId?: string): Promise<Post[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private templates: Map<string, Template>;
  private aiSuggestions: Map<string, AiSuggestion>;
  private socialAccounts: Map<string, SocialAccount>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.templates = new Map();
    this.aiSuggestions = new Map();
    this.socialAccounts = new Map();
    
    // Initialize with default data
    this.initializeDefaultTemplates();
    this.initializeDefaultUsers();
  }

  private initializeDefaultTemplates() {
    const defaultTemplates: (InsertTemplate & { id: string; isActive: boolean; usageCount: number; createdAt: Date })[] = [
      {
        id: randomUUID(),
        title: "แจ้งการปรับปรุงน้ำประปา",
        content: "📢 ประกาศจาก{organization}\n\n🚰 การปรับปรุงระบบน้ำประปาในเขตพื้นที่\n📅 วันที่ {date}\n⏰ เวลา {time}\n\nพื้นที่ที่ได้รับผลกระทบ:\n• {area1}\n• {area2}\n• {area3}\n\nขออภัยในความไม่สะดวก 🙏\n\n#บริการประชาชน #น้ำประปา",
        category: "water",
        icon: "fas fa-tint",
        description: "เทมเพลตสำหรับแจ้งการหยุดให้บริการน้ำประปา",
        isActive: true,
        usageCount: 0,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "ประกาศจัดเก็บภาษีป้าย",
        content: "📋 ประกาศจาก{organization}\n\n🏪 การจัดเก็บภาษีป้ายประจำปี {year}\n📅 ระยะเวลา: {startDate} - {endDate}\n🏢 สถานที่: {location}\n\nเอกสารที่ต้องนำมา:\n✅ ใบอนุญาตประกอบการ\n✅ สำเนาบัตรประชาชน\n✅ สำเนาทะเบียนบ้าน\n\nสอบถามข้อมูลเพิ่มเติม: {phone}\n\n#ภาษีป้าย #บริการประชาชน",
        category: "tax",
        icon: "fas fa-store",
        description: "เทมเพลตแจ้งการจัดเก็บภาษีป้ายประจำปี",
        isActive: true,
        usageCount: 0,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        title: "กิจกรรมชุมชน",
        content: "🎉 เชิญร่วมกิจกรรม {eventName}\n\n📅 วันที่: {date}\n⏰ เวลา: {time}\n📍 สถานที่: {location}\n\n🎯 วัตถุประสงค์:\n• {objective1}\n• {objective2}\n• {objective3}\n\n📝 สมัครได้ที่: {registrationPlace}\n📞 สอบถามข้อมูล: {phone}\n\nมาร่วมสร้างชุมชนที่แข็งแกร่งไปด้วยกัน! 💪\n\n#กิจกรรมชุมชน #ชุมชนเข้มแข็ง",
        category: "event",
        icon: "fas fa-calendar-check",
        description: "เทมเพลตสำหรับประกาศกิจกรรมต่างๆ",
        isActive: true,
        usageCount: 0,
        createdAt: new Date(),
      }
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  private initializeDefaultUsers() {
    const defaultUsers: User[] = [
      {
        id: "user-1",
        username: "staff001",
        password: "password",
        organization: "เทศบาลนครเชียงใหม่",
        name: "นางสาวอรุณี สว่างใส",
        role: "supervisor",
      },
      {
        id: "user-2", 
        username: "supervisor001",
        password: "password",
        organization: "เทศบาลนครเชียงใหม่",
        name: "นายสมชาย ใจดี",
        role: "supervisor",
      },
      {
        id: "user-3",
        username: "manager001", 
        password: "password",
        organization: "เทศบาลนครเชียงใหม่",
        name: "นายประสิทธิ์ อำนวยการ",
        role: "manager",
      },
      {
        id: "user-4",
        username: "staff002",
        password: "password",
        organization: "เทศบาลนครเชียงใหม่", 
        name: "นางสาววันดี ทำงาน",
        role: "staff",
      }
    ];

    defaultUsers.forEach(user => {
      this.users.set(user.id, user);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "user" 
    };
    this.users.set(id, user);
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  // Post methods
  async getPosts(userId: string, limit = 10): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter(post => post.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async createPost(postData: InsertPost & { userId: string }): Promise<Post> {
    const id = randomUUID();
    const now = new Date();
    const post: Post = {
      ...postData,
      id,
      status: "draft",
      approvalStatus: "none",
      approvalChannel: postData.approvalChannel || null,
      approverUserId: null,
      approvedAt: null,
      approvalNotes: null,
      platforms: postData.platforms || [],
      mediaUrl: postData.mediaUrl || null,
      mediaType: postData.mediaType || null,
      scheduledAt: postData.scheduledAt || null,
      ayrshareResponse: null,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates, updatedAt: new Date() };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }

  async getPostsByStatus(status: string): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(post => post.status === status);
  }

  async getPostsByApprovalStatus(approvalStatus: string): Promise<Post[]> {
    return Array.from(this.posts.values()).filter(post => post.approvalStatus === approvalStatus);
  }

  // Template methods
  async getTemplates(category?: string): Promise<Template[]> {
    let templates = Array.from(this.templates.values()).filter(t => t.isActive);
    if (category) {
      templates = templates.filter(t => t.category === category);
    }
    return templates.sort((a, b) => b.usageCount - a.usageCount);
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    return this.templates.get(id);
  }

  async createTemplate(templateData: InsertTemplate): Promise<Template> {
    const id = randomUUID();
    const template: Template = {
      ...templateData,
      id,
      isActive: true,
      usageCount: 0,
      createdAt: new Date(),
    };
    this.templates.set(id, template);
    return template;
  }

  async incrementTemplateUsage(id: string): Promise<void> {
    const template = this.templates.get(id);
    if (template) {
      template.usageCount += 1;
      this.templates.set(id, template);
    }
  }

  // AI Suggestion methods
  async createAiSuggestion(suggestionData: Omit<AiSuggestion, 'id' | 'createdAt'>): Promise<AiSuggestion> {
    const id = randomUUID();
    const suggestion: AiSuggestion = {
      ...suggestionData,
      id,
      createdAt: new Date(),
    };
    this.aiSuggestions.set(id, suggestion);
    return suggestion;
  }

  async getAiSuggestions(postId: string): Promise<AiSuggestion[]> {
    return Array.from(this.aiSuggestions.values())
      .filter(suggestion => suggestion.postId === postId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Social Account methods
  async getSocialAccounts(userId: string): Promise<SocialAccount[]> {
    return Array.from(this.socialAccounts.values())
      .filter(account => account.userId === userId && account.isActive);
  }

  async createSocialAccount(accountData: InsertSocialAccount & { userId: string }): Promise<SocialAccount> {
    const id = randomUUID();
    const account: SocialAccount = {
      ...accountData,
      id,
      isActive: true,
      accessToken: accountData.accessToken || null,
      createdAt: new Date(),
    };
    this.socialAccounts.set(id, account);
    return account;
  }

  // Approval methods
  async requestApproval(postId: string, approvalData: Partial<ApprovalRequest>): Promise<Post | undefined> {
    const post = this.posts.get(postId);
    if (!post) return undefined;
    
    const updatedPost = { 
      ...post, 
      approvalStatus: "pending" as const,
      approvalChannel: approvalData.approvalChannel || post.approvalChannel,
      approvalNotes: approvalData.approvalNotes || null,
      status: "pending_approval" as const,
      updatedAt: new Date() 
    };
    this.posts.set(postId, updatedPost);
    return updatedPost;
  }

  async approvePost(postId: string, approverId: string, approved: boolean, notes?: string): Promise<Post | undefined> {
    const post = this.posts.get(postId);
    if (!post) return undefined;
    
    const updatedPost = { 
      ...post, 
      approvalStatus: approved ? "approved" as const : "rejected" as const,
      approverUserId: approverId,
      approvedAt: new Date(),
      approvalNotes: notes || null,
      status: approved ? "approved" as const : "rejected" as const,
      updatedAt: new Date() 
    };
    this.posts.set(postId, updatedPost);
    return updatedPost;
  }

  async getPendingApprovals(approverId?: string): Promise<Post[]> {
    let pendingPosts = Array.from(this.posts.values()).filter(post => post.approvalStatus === "pending");
    
    // If specific approver ID is provided, filter by posts that need approval from that user
    if (approverId) {
      // For now, return all pending posts - in a real system you'd check approval workflows
      pendingPosts = pendingPosts.filter(post => !post.approverUserId || post.approverUserId === approverId);
    }
    
    return pendingPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getSocialAccountsByPlatform(userId: string, platform: string): Promise<SocialAccount[]> {
    return Array.from(this.socialAccounts.values())
      .filter(account => account.userId === userId && account.platform === platform && account.isActive);
  }
}

export const storage = new MemStorage();
