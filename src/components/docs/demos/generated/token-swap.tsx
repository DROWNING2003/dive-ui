"use client";

import { toast } from "sonner";
import { TokenSwap } from "@/registry/default/blocks/token-swap";

export default function TokenSwapDemo() {
  return (
    <div className="flex w-full justify-center p-2">
      <TokenSwap
        onSwap={({ sellAmount, sellToken, buyAmount, buyToken }) => {
          toast.success(`Swapped ${sellAmount} ${sellToken.symbol} → ${buyAmount} ${buyToken.symbol}`);
        }}
      />
    </div>
  );
}
