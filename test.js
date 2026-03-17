import dotenv from "dotenv";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

dotenv.config();

async function testSSM() {
  const client = new SSMClient({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });

  const command = new GetParameterCommand({
    Name: "stockbit-bearer-token",
    WithDecryption: true,
  });

  const response = await client.send(command);

  console.log("✅ Token:", response.Parameter.Value);
}

testSSM();