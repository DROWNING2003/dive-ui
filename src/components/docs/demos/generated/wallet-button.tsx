"use client";

import { WalletButton } from "@/registry/default/blocks/wallet-button";

const DEMO_ACCOUNT = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" as const;

export default function WalletButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-4">
      <WalletButton address={DEMO_ACCOUNT} name="vitalik.eth" chainId={1} />
      <WalletButton address={DEMO_ACCOUNT} chainId={8453} size="sm" />
      <WalletButton address={DEMO_ACCOUNT} chainId={42161} isPending />
    </div>
  );
}
