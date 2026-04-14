import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireDashboardUser } from "@/lib/auth/guards";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = {
  title: `Settings · ${siteConfig.name}`,
};

export default async function SettingsPage() {
  const sessionUser = await requireDashboardUser("/dashboard/settings");
  const profile = await prisma.userProfile.findUnique({
    where: { userId: sessionUser.id },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Settings</h1>
        <p className="text-[var(--muted-foreground)]">
          Profile forms, API tokens, and notification preferences land here alongside Auth.js session
          data.
        </p>
      </div>

      <Card className="border-[var(--border)] shadow-[var(--shadow-sm)]">
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Manage your profile and security settings.</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsClient
            email={sessionUser.email ?? ""}
            role={sessionUser.role ?? "USER"}
            initialName={sessionUser.name ?? ""}
            initialDisplayName={profile?.displayName ?? ""}
            initialTimezone={profile?.timezone ?? "UTC"}
          />
        </CardContent>
      </Card>
    </div>
  );
}
