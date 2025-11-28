import { COOKIE_NAME } from "@shared/const";
import { mlRouter } from "./routers/ml";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { TRPCError } from "@trpc/server";
import { chatbotRouter } from './routers/chatbot';
import { consentRouter } from './routers/consent';
import { sessionsRouter } from './routers/sessions';
import { mfaRouter } from "./routers/mfa";
import { analyticsRouter } from "./routers/analytics";
import { dashboardRouter } from "./routers/dashboards";
import { batchModerationRouter } from "./routers/batch-moderation";
import { emailNotificationRouter } from "./routers/email-notifications";
import { recommendationFeedbackRouter } from "./routers/recommendation-feedback";

export const appRouter = router({
  system: systemRouter,
  chatbot: chatbotRouter,
  sessions: sessionsRouter,
  consent: consentRouter,
  mfa: mfaRouter,
  analytics: analyticsRouter,
  dashboards: dashboardRouter,
  ml: mlRouter,
  batchModeration: batchModerationRouter,
  emailNotifications: emailNotificationRouter,
  recommendationFeedback: recommendationFeedbackRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    becomeCreator: protectedProcedure
      .input(z.object({ storeName: z.string().min(1) }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserCreatorStatus(ctx.user.id, true, input.storeName);
        return { success: true };
      }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPublishedProducts();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        // Increment view count
        await db.incrementProductViews(input.id);
        return product;
      }),

    myProducts: protectedProcedure.query(async ({ ctx }) => {
      return await db.getProductsByCreator(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        price: z.number().min(0),
        categoryId: z.number().optional(),
        coverImage: z.string().optional(),
        tags: z.string().optional(),
        status: z.enum(['draft', 'published', 'archived']).default('draft'),
      }))
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserById(ctx.user.id);
        if (!user?.isCreator) {
          throw new TRPCError({ 
            code: 'FORBIDDEN', 
            message: 'You must be a creator to create products' 
          });
        }

        await db.createProduct({
          ...input,
          creatorId: ctx.user.id,
          currency: 'USD',
          pricingType: 'one-time',
        });

        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        categoryId: z.number().optional(),
        coverImage: z.string().optional(),
        tags: z.string().optional(),
        status: z.enum(['draft', 'published', 'archived']).optional(),
        fileKey: z.string().optional(),
        fileUrl: z.string().optional(),
        fileSize: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        
        // Verify ownership
        const product = await db.getProductById(id);
        if (!product || product.creatorId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        await db.updateProduct(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // Verify ownership
        const product = await db.getProductById(input.id);
        if (!product || product.creatorId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }

        await db.deleteProduct(input.id);
        return { success: true };
      }),
  }),

  purchases: router({
    myPurchases: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPurchasesByBuyer(ctx.user.id);
    }),

    mySales: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPurchasesByCreator(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }

        // Check if already purchased
        const alreadyPurchased = await db.checkUserPurchase(ctx.user.id, input.productId);
        if (alreadyPurchased) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'You have already purchased this product' 
          });
        }

        // Create purchase record
        await db.createPurchase({
          buyerId: ctx.user.id,
          productId: input.productId,
          creatorId: product.creatorId,
          amount: product.price,
          currency: product.currency,
          status: 'completed',
        });

        // Increment purchase count
        await db.incrementProductPurchases(input.productId);

        return { success: true };
      }),

    hasPurchased: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.checkUserPurchase(ctx.user.id, input.productId);
      }),
  }),

  reviews: router({
    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getReviewsByProduct(input.productId);
      }),

    getAverageRating: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getAverageRating(input.productId);
      }),

    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check if user has purchased the product
        const hasPurchased = await db.checkUserPurchase(ctx.user.id, input.productId);
        if (!hasPurchased) {
          throw new TRPCError({ 
            code: 'FORBIDDEN', 
            message: 'You must purchase the product before reviewing it' 
          });
        }

        await db.createReview({
          ...input,
          userId: ctx.user.id,
        });

        return { success: true };
      }),
  }),

  creator: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user?.isCreator) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not a creator' });
      }

      return await db.getCreatorStats(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
