import { eq, and, desc, sql, gte, lte, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, categories, purchases, reviews } from "../drizzle/schema";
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

    const textFields = ["name", "email", "loginMethod"] as const;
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

// Product functions
export async function getProducts(filters?: { categoryId?: number; creatorId?: number; searchQuery?: string }) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(products);

  if (filters?.categoryId) {
    query = query.where(eq(products.categoryId, filters.categoryId)) as any;
  }
  if (filters?.creatorId) {
    query = query.where(eq(products.creatorId, filters.creatorId)) as any;
  }

  const results = await query;
  return results;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createProduct(product: typeof products.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(products).values(product);
  return result;
}

export async function updateProduct(id: number, updates: Partial<typeof products.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(products).set(updates).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(products).where(eq(products.id, id));
}

// Category functions
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(categories);
}

// Purchase functions
export async function createPurchase(purchase: typeof purchases.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(purchases).values(purchase);
  return result;
}

export async function getPurchasesByBuyer(buyerId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(purchases).where(eq(purchases.buyerId, buyerId));
}

export async function getPurchasesByCreator(creatorId: number) {
  const db = await getDb();
  if (!db) return [];

  // Get all purchases for products created by this creator
  const result = await db
    .select({
      purchase: purchases,
      product: products,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .where(eq(products.creatorId, creatorId));

  return result;
}

// Review functions
export async function createReview(review: typeof reviews.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(reviews).values(review);
  return result;
}

export async function getReviewsByProduct(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(reviews).where(eq(reviews.productId, productId));
}

// Analytics functions
export async function getCreatorAnalytics(creatorId: number, startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Build date filter conditions
  const dateConditions = [];
  if (startDate) {
    dateConditions.push(gte(purchases.purchasedAt, startDate));
  }
  if (endDate) {
    dateConditions.push(lte(purchases.purchasedAt, endDate));
  }

  // Get total revenue and sales count
  const revenueQuery = db
    .select({
      totalRevenue: sql<number>`COALESCE(SUM(${purchases.amount}), 0)`,
      totalSales: sql<number>`COUNT(${purchases.id})`,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .where(
      and(
        eq(products.creatorId, creatorId),
        ...dateConditions
      )
    );

  const [revenueData] = await revenueQuery;

  // Get revenue by date (for trend chart)
  const revenueByDateQuery = db
    .select({
      date: sql<string>`DATE(${purchases.purchasedAt})`,
      revenue: sql<number>`SUM(${purchases.amount})`,
      sales: sql<number>`COUNT(${purchases.id})`,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .where(
      and(
        eq(products.creatorId, creatorId),
        ...dateConditions
      )
    )
    .groupBy(sql`DATE(${purchases.purchasedAt})`)
    .orderBy(sql`DATE(${purchases.purchasedAt})`);

  const revenueByDate = await revenueByDateQuery;

  // Get top products by revenue
  const topProductsQuery = db
    .select({
      productId: products.id,
      productName: products.title,
      productImage: products.coverImage,
      revenue: sql<number>`SUM(${purchases.amount})`,
      sales: sql<number>`COUNT(${purchases.id})`,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .where(
      and(
        eq(products.creatorId, creatorId),
        ...dateConditions
      )
    )
    .groupBy(products.id, products.title, products.coverImage)
    .orderBy(desc(sql`SUM(${purchases.amount})`))
    .limit(10);

  const topProducts = await topProductsQuery;

  // Get sales by category
  const salesByCategoryQuery = db
    .select({
      categoryId: categories.id,
      categoryName: categories.name,
      sales: sql<number>`COUNT(${purchases.id})`,
      revenue: sql<number>`SUM(${purchases.amount})`,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(products.creatorId, creatorId),
        ...dateConditions
      )
    )
    .groupBy(categories.id, categories.name);

  const salesByCategory = await salesByCategoryQuery;

  // Calculate average order value
  const avgOrderValue = revenueData.totalSales > 0 
    ? revenueData.totalRevenue / revenueData.totalSales 
    : 0;

  return {
    totalRevenue: revenueData.totalRevenue,
    totalSales: revenueData.totalSales,
    avgOrderValue,
    revenueByDate,
    topProducts,
    salesByCategory,
  };
}

export async function getCreatorProductCount(creatorId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(products)
    .where(eq(products.creatorId, creatorId));

  return result[0]?.count || 0;
}

// Additional helper functions
export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getAverageRating(productId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result = await db
    .select({ avg: sql<number>`AVG(${reviews.rating})` })
    .from(reviews)
    .where(eq(reviews.productId, productId));

  return result[0]?.avg || 0;
}

export async function checkUserPurchase(userId: number, productId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(purchases)
    .where(and(eq(purchases.buyerId, userId), eq(purchases.productId, productId)))
    .limit(1);

  return result.length > 0;
}

export async function getCreatorStats(creatorId: number) {
  const db = await getDb();
  if (!db) return { totalProducts: 0, totalSales: 0, totalRevenue: 0 };

  const productCount = await getCreatorProductCount(creatorId);

  const salesData = await db
    .select({
      totalSales: sql<number>`COUNT(${purchases.id})`,
      totalRevenue: sql<number>`COALESCE(SUM(${purchases.amount}), 0)`,
    })
    .from(purchases)
    .innerJoin(products, eq(purchases.productId, products.id))
    .where(eq(products.creatorId, creatorId));

  return {
    totalProducts: productCount,
    totalSales: salesData[0]?.totalSales || 0,
    totalRevenue: salesData[0]?.totalRevenue || 0,
  };
}

export async function getAllPublishedProducts() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products).where(eq(products.status, 'published'));
}

export async function getProductsByCreator(creatorId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products).where(eq(products.creatorId, creatorId));
}

export async function incrementProductViews(productId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(products)
    .set({ viewCount: sql`${products.viewCount} + 1` })
    .where(eq(products.id, productId));
}

export async function incrementProductPurchases(productId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(products)
    .set({ purchaseCount: sql`${products.purchaseCount} + 1` })
    .where(eq(products.id, productId));
}

export async function updateUserCreatorStatus(userId: number, isCreator: boolean, storeName?: string, storeDescription?: string) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ isCreator, storeName, storeDescription })
    .where(eq(users.id, userId));
}

export async function getAllCategories() {
  return getCategories();
}
