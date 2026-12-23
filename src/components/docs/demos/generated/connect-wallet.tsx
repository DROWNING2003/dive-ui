"use client";

import { useState } from "react";
import { ConnectWalletView } from "@/registry/default/blocks/connect-wallet";

const DEMO_ACCOUNT = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" as const;

const WALLETS = [
  { id: "io.metamask", name: "MetaMask", description: "Installed" },
  { id: "io.rabby", name: "Rabby", description: "Installed" },
  { id: "com.coinbase.wallet", name: "Coinbase Wallet", description: "Passkey & extension" },
];

export default function ConnectWalletDemo() {
  const [isConnected, setIsConnected] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3 p-4">
      <ConnectWalletView
        connectors={WALLETS}
        isConnected={isConnected}
        address={isConnected ? DEMO_ACCOUNT : undefined}
        chainId={8453}
        name="vitalik.eth"
        isPending={pendingId !== null}
        pendingConnectorId={pendingId}
        onConnect={(id) => {
          setPendingId(id);
          setTimeout(() => {
            setPendingId(null);
            setIsConnected(true);
          }, 500);
        }}
        onDisconnect={() => setIsConnected(false)}
      />
      <p className="text-muted-foreground text-xs">
        {isConnected
          ? "Connected on Base · click the wallet pill to inspect or disconnect"
          : "Click Connect wallet to pick a wallet"}
      </p>
    </div>
  );
}
