"use client";

import { useState } from "react";
import { Copy, Link2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface PartnerInviteProps {
  inviteCode: string | null;
  onGenerate: () => Promise<void>;
  onJoin: (code: string) => Promise<{ error?: string }>;
  isOwner: boolean;
  partnerName?: string | null;
}

export function PartnerInvite({
  inviteCode,
  onGenerate,
  onJoin,
  isOwner,
  partnerName,
}: PartnerInviteProps) {
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copyCode = () => {
    if (inviteCode) {
      navigator.clipboard.writeText(inviteCode);
      setMessage("Code copied!");
      setTimeout(() => setMessage(null), 2000);
    }
  };

  const handleJoin = async () => {
    setLoading(true);
    setError(null);
    const result = await onJoin(joinCode.trim().toUpperCase());
    if (result.error) setError(result.error);
    else setMessage("Connected! You will receive notifications when enabled.");
    setLoading(false);
  };

  if (!isOwner) {
    return (
      <Card>
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-blush-deep" />
          <div>
            <p className="font-semibold">Partner mode</p>
            <p className="text-sm text-muted">
              You are linked as a supportive partner. Enable notifications in
              Settings to get updates.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Link2 className="h-5 w-5 text-blush-deep" />
          <h3 className="font-bold">Invite your person</h3>
        </div>
        <p className="mb-4 text-sm text-muted">
          Share this code so they can connect and receive gentle notifications
          when you log (only what you allow).
        </p>
        {inviteCode ? (
          <div className="flex items-center gap-2">
            <div className="flex-1 rounded-2xl bg-blush/40 px-4 py-3 text-center text-2xl font-bold tracking-widest text-blush-deep">
              {inviteCode}
            </div>
            <Button variant="secondary" size="icon" onClick={copyCode}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button onClick={onGenerate} className="w-full">
            Generate invite code
          </Button>
        )}
        {partnerName && (
          <p className="mt-3 text-sm text-mint">
            Connected with {partnerName}
          </p>
        )}
        {message && <p className="mt-2 text-sm text-blush-deep">{message}</p>}
      </Card>

      <Card>
        <h3 className="mb-2 font-bold">Have a code?</h3>
        <p className="mb-3 text-sm text-muted">Join as a partner</p>
        <div className="flex gap-2">
          <Input
            placeholder="6-char code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={8}
          />
          <Button onClick={handleJoin} disabled={loading || !joinCode}>
            Join
          </Button>
        </div>
        {error && <p className="mt-2 text-sm text-coral">{error}</p>}
      </Card>
    </div>
  );
}
