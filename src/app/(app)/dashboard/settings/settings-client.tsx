"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  email: string;
  role: string;
  initialName: string;
  initialDisplayName: string;
  initialTimezone: string;
};

export function SettingsClient({
  email,
  role,
  initialName,
  initialDisplayName,
  initialTimezone,
}: Props) {
  const [name, setName] = React.useState(initialName);
  const [displayName, setDisplayName] = React.useState(initialDisplayName);
  const [timezone, setTimezone] = React.useState(initialTimezone);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [savingPassword, setSavingPassword] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function saveProfile() {
    setSavingProfile(true);
    setMessage(null);
    setError(null);
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, displayName, timezone }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setSavingProfile(false);
    if (!res.ok || !data.ok) {
      setError(data.error ?? "Failed to save profile");
      return;
    }
    setMessage("Profile saved.");
  }

  async function savePassword() {
    setSavingPassword(true);
    setMessage(null);
    setError(null);
    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setSavingPassword(false);
    if (!res.ok || !data.ok) {
      setError(data.error ?? "Failed to update password");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMessage("Password updated.");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={email} disabled />
        </div>
        <div className="space-y-2">
          <Label>Role</Label>
          <Input value={role} disabled />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="displayName">Display name</Label>
          <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="timezone">Timezone</Label>
        <Input id="timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
      </div>
      <Button onClick={saveProfile} disabled={savingProfile}>
        {savingProfile ? "Saving..." : "Save profile"}
      </Button>

      <div className="space-y-3 border-t border-[var(--border)] pt-6">
        <h3 className="text-sm font-semibold">Change password</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
        </div>
        <Button variant="outline" onClick={savePassword} disabled={savingPassword}>
          {savingPassword ? "Updating..." : "Update password"}
        </Button>
      </div>
      {error ? <p className="text-sm text-[var(--destructive)]">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
    </div>
  );
}
