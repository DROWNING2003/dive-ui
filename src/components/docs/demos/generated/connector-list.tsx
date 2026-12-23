"use client";

import { useState } from "react";
import { ConnectorList } from "@/registry/default/blocks/connector-list";

const WALLETS = [
  { id: "io.metamask", name: "MetaMask", description: "Installed" },
  { id: "io.rabby", name: "Rabby", description: "Installed" },
  { id: "com.coinbase.wallet", name: "Coinbase Wallet", description: "Scan or passkey" },
];

export default function ConnectorListDemo() {
  const [pendingId, setPendingId] = useState<string | null>(null);

  return (
    <div className="w-64 rounded-xl border bg-card p-1.5">
      <ConnectorList
        connectors={WALLETS}
        pendingId={pendingId}
        onSelect={(id) => {
          setPendingId(id);
          setTimeout(() => setPendingId(null), 1200);
        }}
      />
    </div>
  );
}
