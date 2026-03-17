import { getBearerToken } from "@/lib/aws/ssm";
import type { NextApiRequest, NextApiResponse } from "next";

type ResponseData = {
  data?: unknown;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Get the bearer token from SSM Parameter Store
    const bearerToken = await getBearerToken();

    // Extract query parameters (e.g., stock code)
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: "Stock code parameter is required" });
    }

    // Call Stockbit API directly from Next.js backend
    // Token is never exposed to frontend
    const stockbitResponse = await fetch(
      `https://ws-api.stockbit.com/v1/stocks/${code}`,
      {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!stockbitResponse.ok) {
      return res
        .status(stockbitResponse.status)
        .json({ error: "Failed to fetch stock data from Stockbit" });
    }

    const data = await stockbitResponse.json();

    return res.status(200).json({ data });
  } catch (error) {
    console.error("Error in /api/stocks:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
}
