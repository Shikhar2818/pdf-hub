import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function upsertUser(email, planTier, role, name) {
  const passwordHash = await hash("Passw0rd!123", 10);
  const { rows } = await pool.query(
    `
    INSERT INTO "User" ("id", "email", "name", "role", "planTier", "passwordHash", "createdAt", "updatedAt")
    VALUES ($1, $2, $3, $4::"UserRole", $5::"PlanTier", $6, NOW(), NOW())
    ON CONFLICT ("email")
    DO UPDATE SET
      "name" = EXCLUDED."name",
      "role" = EXCLUDED."role",
      "planTier" = EXCLUDED."planTier",
      "passwordHash" = EXCLUDED."passwordHash",
      "updatedAt" = NOW()
    RETURNING "id"
    `,
    [randomUUID(), email, name, role, planTier, passwordHash],
  );
  return rows[0];
}

async function main() {
  const freeUser = await upsertUser("free-demo@pdfhub.local", "FREE", "USER", "Free Demo");
  const premiumUser = await upsertUser("pro-demo@pdfhub.local", "PREMIUM", "PRO", "Premium Demo");

  await pool.query(
    `
    INSERT INTO "UserProfile" ("id", "userId", "displayName", "timezone", "createdAt", "updatedAt")
    VALUES ($1, $2, $3, 'UTC', NOW(), NOW())
    ON CONFLICT ("userId")
    DO UPDATE SET
      "displayName" = EXCLUDED."displayName",
      "timezone" = EXCLUDED."timezone",
      "updatedAt" = NOW()
    `,
    [randomUUID(), freeUser.id, "Free Demo"],
  );

  await pool.query(
    `
    INSERT INTO "UserProfile" ("id", "userId", "displayName", "timezone", "createdAt", "updatedAt")
    VALUES ($1, $2, $3, 'UTC', NOW(), NOW())
    ON CONFLICT ("userId")
    DO UPDATE SET
      "displayName" = EXCLUDED."displayName",
      "timezone" = EXCLUDED."timezone",
      "updatedAt" = NOW()
    `,
    [randomUUID(), premiumUser.id, "Premium Demo"],
  );

  console.log("Seeded demo users:");
  console.log(" - free-demo@pdfhub.local / Passw0rd!123");
  console.log(" - pro-demo@pdfhub.local / Passw0rd!123");
}

main()
  .catch((err) => {
    console.error("Seed failed", err);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
