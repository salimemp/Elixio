import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";

export const chatbotRouter = router({
  sendMessage: publicProcedure
    .input(
      z.object({
        message: z.string(),
        language: z.string(),
        conversationHistory: z.array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
          })
        ).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { message, language, conversationHistory = [] } = input;

      // System prompt tailored to the marketplace
      const systemPrompt = `You are an AI assistant for Elixio, a digital marketplace platform. 
You help users with:
- Finding and discovering digital products
- Understanding how to buy and sell on the platform
- Navigating the marketplace features
- Answering questions about creator tools and analytics
- Providing information about security and payments

Respond in ${language} language. Be helpful, friendly, and concise. If you don't know something specific about the platform, be honest about it.`;

      // Build message history
      const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: systemPrompt },
        ...conversationHistory.map(msg => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
        { role: "user", content: message },
      ];

      try {
        const response = await invokeLLM({ messages });
        
        const messageContent = response.choices[0]?.message?.content;
        const assistantMessage = typeof messageContent === 'string' 
          ? messageContent 
          : "I'm sorry, I couldn't process that request.";

        return {
          success: true,
          message: assistantMessage,
        };
      } catch (error) {
        console.error("[Chatbot] Error:", error);
        return {
          success: false,
          message: "I'm having trouble responding right now. Please try again later.",
        };
      }
    }),
});
