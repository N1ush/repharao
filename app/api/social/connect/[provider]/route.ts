import { auth } from "@/auth";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

const providerEnvMap: Record<string, [string, string]> = {
  instagram: ["INSTAGRAM_CLIENT_ID", "INSTAGRAM_CLIENT_SECRET"],
  tiktok: ["TIKTOK_CLIENT_ID", "TIKTOK_CLIENT_SECRET"],
  youtube: ["YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET"],
  linkedin: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"],
};

export async function POST(
  _request: Request,
  { params }: { params: { provider: string } },
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== Role.CREATOR) {
    return NextResponse.json({ error: "Only creators can connect social accounts." }, { status: 403 });
  }

  const provider = params.provider.toLowerCase();
  if (!(provider in providerEnvMap)) {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  const [clientIdVar, clientSecretVar] = providerEnvMap[provider];
  const configured = Boolean(process.env[clientIdVar] && process.env[clientSecretVar]);

  if (!configured) {
    return NextResponse.json({
      message: `OAuth for ${provider} is not configured yet.`,
      todo: [
        `Set ${clientIdVar} and ${clientSecretVar} in your environment`,
        "Add provider in auth.ts with approved scopes and callback URL",
        "Complete provider review and policy compliance requirements",
      ],
    });
  }

  // TODO: Add provider-specific OAuth initiation once API credentials and scopes are finalized.
  return NextResponse.json({ message: `${provider} is configured, integration route scaffolded.` });
}
