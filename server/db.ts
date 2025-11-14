import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, categories, purchases, reviews, InsertProduct, InsertCategory, InsertPurchase, InsertReview } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "storeName", "storeDescription", "storeLogo"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (user.isCreator !== undefined) {
      values.isCreator = user.isCreator;
      updateSet.isCreator = user.isCreator;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserCreatorStatus(userId: number, isCreator: boolean, storeName?: string) {
  const db = await getDb();
  if (!db) return;

  await db.update(users)
    .set({ isCreator, storeName: storeName || null })
    .where(eq(users.id, userId));
}

// Product functions
export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(products).values(product);
  return result;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProductsByCreator(creatorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products)
    .where(eq(products.creatorId, creatorId))
    .orderBy(desc(products.createdAt));
}

export async function getAllPublishedProducts() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products)
    .where(eq(products.status, 'published'))
    .orderBy(desc(products.createdAt));
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(products).where(eq(products.id, id));
}

export async function incrementProductViews(id: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(products)
    .set({ viewCount: sql`${products.viewCount} + 1` })
    .where(eq(products.id, id));
}

export async function incrementProductPurchases(id: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(products)
    .set({ purchaseCount: sql`${products.purchaseCount} + 1` })
    .where(eq(products.id, id));
}

// Category functions
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(categories);
}

export async function createCategory(category: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(categories).values(category);
}

// Purchase functions
export async function createPurchase(purchase: InsertPurchase) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(purchases).values(purchase);
  return result;
}

export async function getPurchasesByBuyer(buyerId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(purchases)
    .where(eq(purchases.buyerId, buyerId))
    .orderBy(desc(purchases.purchasedAt));
}

export async function getPurchasesByCreator(creatorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(purchases)
    .where(eq(purchases.creatorId, creatorId))
    .orderBy(desc(purchases.purchasedAt));
}

export async function checkUserPurchase(buyerId: number, productId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db.select().from(purchases)
    .where(and(
      eq(purchases.buyerId, buyerId),
      eq(purchases.productId, productId),
      eq(purchases.status, 'completed')
    ))
    .limit(1);

  return result.length > 0;
}

export async function incrementDownloadCount(purchaseId: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(purchases)
    .set({ downloadCount: sql`${purchases.downloadCount} + 1` })
    .where(eq(purchases.id, purchaseId));
}

// Review functions
export async function createReview(review: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(reviews).values(review);
}

export async function getReviewsByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews)
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt));
}

export async function getAverageRating(productId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select({
    avg: sql<number>`AVG(${reviews.rating})`
  })
  .from(reviews)
  .where(eq(reviews.productId, productId));

  return result[0]?.avg || 0;
}

// Analytics functions for creators
export async function getCreatorStats(creatorId: number) {
  const db = await getDb();
  if (!db) return null;

  const totalProducts = await db.select({ count: sql<number>`COUNT(*)` })
    .from(products)
    .where(eq(products.creatorId, creatorId));

  const totalSales = await db.select({ 
    count: sql<number>`COUNT(*)`,
    revenue: sql<number>`SUM(${purchases.amount})`
  })
    .from(purchases)
    .where(and(
      eq(purchases.creatorId, creatorId),
      eq(purchases.status, 'completed')
    ));

  return {
    totalProducts: totalProducts[0]?.count || 0,
    totalSales: totalSales[0]?.count || 0,
    totalRevenue: totalSales[0]?.revenue || 0
  };
}
