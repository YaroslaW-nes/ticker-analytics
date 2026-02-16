import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import fetch from "node-fetch";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.analyze.path, async (req, res) => {
    try {
      const input = api.analyze.input.parse(req.body);
      const ticker = input.ticker.toUpperCase();

      // Log the search (fire and forget)
      storage.logSearch({ ticker });

      console.log(`Analyzing ticker: ${ticker}`);
      
      // Call n8n webhook
      // The user provided URL: https://yarnes.app.n8n.cloud/webhook/analyze
      // We'll send the ticker in the body.
      const n8nUrl = "https://yarnes.app.n8n.cloud/webhook/analyze";
      
      // We assume n8n expects { "ticker": "AAPL" } based on typical usage, 
      // or query param. Let's try body first as it's a POST.
      const response = await fetch(n8nUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ticker }),
      });

      if (!response.ok) {
        throw new Error(`n8n webhook failed with status: ${response.status}`);
      }

      const data = await response.json();

      // Validate response against our schema to ensure frontend doesn't break
      // We use safeParse to handle potential schema mismatches gracefully if needed
      // but strictly adhering to user's schema is better.
      const validatedData = api.analyze.responses[200].parse(data);

      res.json(validatedData);

    } catch (err) {
      console.error("Analysis error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: "Validation failed",
          field: err.errors[0].path.join('.'),
        });
      }
      
      res.status(500).json({ 
        message: err instanceof Error ? err.message : "Internal server error during analysis" 
      });
    }
  });

  return httpServer;
}
