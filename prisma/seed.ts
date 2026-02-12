import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { generateReferralCode } from "../lib/utils";

const prisma = new PrismaClient();

async function main() {
  const creatorPassword = await hash("CreatorPass123!", 12);
  const brandPassword = await hash("BrandPass123!", 12);

  const creator = await prisma.user.upsert({
    where: { email: "creator@statroom.dev" },
    update: {
      passwordHash: creatorPassword,
      role: Role.CREATOR,
      profile: {
        upsert: {
          update: { displayName: "Demo Creator" },
          create: { displayName: "Demo Creator" },
        },
      },
    },
    create: {
      email: "creator@statroom.dev",
      passwordHash: creatorPassword,
      role: Role.CREATOR,
      profile: { create: { displayName: "Demo Creator" } },
    },
  });

  const brand = await prisma.user.upsert({
    where: { email: "brand@statroom.dev" },
    update: {
      passwordHash: brandPassword,
      role: Role.BRAND,
      profile: {
        upsert: {
          update: { displayName: "Demo Brand Admin", brandName: "Demo Brand" },
          create: { displayName: "Demo Brand Admin", brandName: "Demo Brand" },
        },
      },
    },
    create: {
      email: "brand@statroom.dev",
      passwordHash: brandPassword,
      role: Role.BRAND,
      profile: { create: { displayName: "Demo Brand Admin", brandName: "Demo Brand" } },
    },
  });

  await prisma.waitlistEntry.upsert({
    where: { userId: brand.id },
    update: {},
    create: {
      userId: brand.id,
      referralCode: generateReferralCode(),
    },
  });

  console.log("Seed complete", { creatorId: creator.id, brandId: brand.id });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
