import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db";

export const analyticsRouter = router({
  getCreatorAnalytics: protectedProcedure
    .input(
      z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const startDate = input.startDate ? new Date(input.startDate) : undefined;
      const endDate = input.endDate ? new Date(input.endDate) : undefined;

      const analytics = await db.getCreatorAnalytics(ctx.user.id, startDate, endDate);

      return analytics;
    }),

  getCreatorStats: protectedProcedure.query(async ({ ctx }) => {
    const stats = await db.getCreatorStats(ctx.user.id);
    return stats;
  }),
});
