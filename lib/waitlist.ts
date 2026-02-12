import { prisma } from "@/lib/prisma";
import { generateReferralCode } from "@/lib/utils";

export async function createUniqueWaitlistEntry(userId: string) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await prisma.waitlistEntry.create({
        data: {
          userId,
          referralCode: generateReferralCode(),
        },
      });
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }

  throw new Error("Unable to generate unique referral code");
}
