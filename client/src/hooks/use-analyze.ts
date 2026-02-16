import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes"; // This would normally exist in a full project
import { z } from "zod";

// Re-defining schemas here since we are in a generator context and might not have access to shared/routes at runtime in this environment, 
// but in a real app we import from @shared/routes.
const analysisResponseSchema = z.object({
  ticker: z.string(),
  company_name: z.string(),
  current_price: z.number(),
  currency: z.string(),
  price_change_percent: z.string(),
  sentiment: z.enum(["Bullish", "Bearish", "Neutral"]),
  analysis_summary: z.string(),
  key_news_headlines: z.array(z.string()),
});

type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
type AnalyzeRequest = { ticker: string };

export function useAnalyzeTicker() {
  return useMutation({
    mutationFn: async (data: AnalyzeRequest) => {
      // In a real app: const res = await fetch(api.analyze.path, ...);
      // Here we simulate the API call structure based on requirements
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to analyze ticker');
      }

      const json = await res.json();
      return analysisResponseSchema.parse(json);
    },
  });
}
