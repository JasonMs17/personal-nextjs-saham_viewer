import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({
  region: process.env.AWS_REGION,
});

export async function getBearerToken() {
  try {
    const command = new GetParameterCommand({
      Name: "stockbit-bearer-token",
      WithDecryption: true,
    });

    const response = await ssm.send(command);

    if (!response.Parameter?.Value) {
      throw new Error("Bearer token not found in SSM Parameter Store");
    }

    return response.Parameter.Value;
  } catch (error) {
    console.error("Error fetching bearer token from SSM:", error);
    throw new Error("Failed to retrieve bearer token");
  }
}

export async function getParameter(parameterName: string, decrypt = true) {
  try {
    const command = new GetParameterCommand({
      Name: parameterName,
      WithDecryption: decrypt,
    });

    const response = await ssm.send(command);

    if (!response.Parameter?.Value) {
      throw new Error(`Parameter ${parameterName} not found in SSM Parameter Store`);
    }

    return response.Parameter.Value;
  } catch (error) {
    console.error(`Error fetching parameter ${parameterName} from SSM:`, error);
    throw error;
  }
}
