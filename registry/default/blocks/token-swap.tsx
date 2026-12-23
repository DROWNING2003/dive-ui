"use client";

import { ArrowUpDownIcon } from "lucide-react";
import { useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { cn } from "@/lib/utils";
import { AssetInput } from "@/registry/default/blocks/asset-input";
import {
  ChainSelect,
  type ChainSelectOption,
} from "@/registry/default/blocks/chain-select";
import { TokenLogo } from "@/registry/default/blocks/token-logo";
import { Button } from "@/registry/default/ui/button";

export interface SwapTokenMeta {
  symbol: string;
  name?: string;
  decimals: number;
  balance?: string;
  address?: string;
  src?: string;
  isNative?: boolean;
}

export interface TokenSwapProps {
  /** Supported chains for the network switcher */
  chains?: ChainSelectOption[];
  /** Initial chain id. Default: 1 (Ethereum) */
  defaultChainId?: number;
  /** Initial sell token */
  defaultSellToken?: SwapTokenMeta;
  /** Initial receive token */
  defaultBuyToken?: SwapTokenMeta;
  /** Exchange rate (1 sellToken = `rate` buyToken). Default: 2500 */
  rate?: number;
  /** Initial sell amount. Default: "0.25" */
  defaultAmount?: string;
  /** Callback invoked when Swap is submitted */
  onSwap?: (payload: {
    chainId: number;
    sellToken: SwapTokenMeta;
    buyToken: SwapTokenMeta;
    sellAmount: string;
    buyAmount: string;
  }) => void;
  /** Applied to the card container */
  className?: string;
}

const DEFAULT_CHAINS: ChainSelectOption[] = [
  { id: 1, name: "Ethereum" },
  { id: 8453, name: "Base" },
  { id: 42161, name: "Arbitrum" },
  { id: 10, name: "Optimism" },
];

const DEFAULT_SELL: SwapTokenMeta = {
  symbol: "ETH",
  name: "Ethereum",
  decimals: 18,
  balance: "1.5",
  isNative: true,
};

const DEFAULT_BUY: SwapTokenMeta = {
  symbol: "USDC",
  name: "USD Coin",
  decimals: 6,
  balance: "1250.00",
  address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
  src: "https://assets.coingecko.com/coins/images/6319/large/USD_Coin_icon.png",
};

function computeQuote(
  amount: string,
  sellDecimals: number,
  buyDecimals: number,
  effectiveRate: number,
): string {
  if (!amount || amount === "." || Number(amount) === 0) return "";
  try {
    const rateScaled = BigInt(Math.max(1, Math.round(effectiveRate * 1_000_000)));
    const rawIn = parseUnits(amount, sellDecimals);
    const scaleDiff = sellDecimals + 6 - buyDecimals;
    const rawOut =
      scaleDiff >= 0
        ? (rawIn * rateScaled) / BigInt(10) ** BigInt(scaleDiff)
        : rawIn * rateScaled * BigInt(10) ** BigInt(-scaleDiff);
    const formatted = formatUnits(rawOut, buyDecimals);
    const [intPart, fracPart] = formatted.split(".");
    if (!fracPart) return intPart;
    const trimmed = fracPart.slice(0, Math.min(buyDecimals, 6)).replace(/0+$/, "");
    return trimmed ? `${intPart}.${trimmed}` : intPart;
  } catch {
    return "";
  }
}

export function TokenSwap({
  chains = DEFAULT_CHAINS,
  defaultChainId = 1,
  defaultSellToken = DEFAULT_SELL,
  defaultBuyToken = DEFAULT_BUY,
  rate = 2500,
  defaultAmount = "0.25",
  onSwap,
  className,
}: TokenSwapProps) {
  const [chainId, setChainId] = useState<number>(defaultChainId);
  const [flipped, setFlipped] = useState(false);
  const [amount, setAmount] = useState(defaultAmount);

  const sellToken = flipped ? defaultBuyToken : defaultSellToken;
  const buyToken = flipped ? defaultSellToken : defaultBuyToken;
  const effectiveRate = flipped ? 1 / rate : rate;

  const received = computeQuote(
    amount,
    sellToken.decimals,
    buyToken.decimals,
    effectiveRate,
  );

  const numericAmount = Number(amount || "0");
  const numericBalance = sellToken.balance ? Number(sellToken.balance) : Infinity;
  const insufficient = numericAmount > numericBalance;

  const handleFlip = () => {
    setFlipped((prev) => !prev);
    setAmount(received || "");
  };

  return (
    <div
      data-slot="token-swap"
      className={cn(
        "w-full max-w-md rounded-2xl border bg-card p-4 text-card-foreground shadow-xs",
        className,
      )}
    >
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <span className="font-medium text-sm">Swap</span>
        <ChainSelect
          chains={chains}
          value={chainId}
          onSelect={setChainId}
          size="sm"
          align="end"
        />
      </div>

      <AssetInput
        label="Sell"
        value={amount}
        onValueChange={setAmount}
        decimals={sellToken.decimals}
        error={
          insufficient
            ? `Insufficient ${sellToken.symbol} balance.`
            : undefined
        }
        asset={
          <span className="flex items-center gap-2 font-medium text-sm">
            <TokenLogo
              chainId={chainId}
              isNative={sellToken.isNative}
              address={sellToken.address}
              src={sellToken.src}
              symbol={sellToken.symbol}
              size="sm"
            />
            {sellToken.symbol}
          </span>
        }
        footer={
          sellToken.balance ? (
            <>
              <span>
                Balance: {sellToken.balance} {sellToken.symbol}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="ml-auto"
                onClick={() => setAmount(sellToken.balance ?? "")}
              >
                Max
              </Button>
            </>
          ) : undefined
        }
      />

      <div className="relative z-10 -my-2 flex justify-center">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Flip tokens"
          onClick={handleFlip}
          className="rounded-lg bg-background shadow-xs"
        >
          <ArrowUpDownIcon className="size-3.5" />
        </Button>
      </div>

      <AssetInput
        label="Receive"
        value={received}
        readOnly
        asset={
          <span className="flex items-center gap-2 font-medium text-sm">
            <TokenLogo
              chainId={chainId}
              isNative={buyToken.isNative}
              address={buyToken.address}
              src={buyToken.src}
              symbol={buyToken.symbol}
              size="sm"
            />
            {buyToken.symbol}
          </span>
        }
        description={`1 ${sellToken.symbol} ≈ ${effectiveRate >= 1 ? effectiveRate.toLocaleString() : effectiveRate.toFixed(6)} ${buyToken.symbol}`}
      />

      <Button
        type="button"
        className="mt-3.5 w-full"
        disabled={!amount || numericAmount <= 0 || insufficient}
        onClick={() =>
          onSwap?.({
            chainId,
            sellToken,
            buyToken,
            sellAmount: amount,
            buyAmount: received,
          })
        }
      >
        {insufficient
          ? `Insufficient ${sellToken.symbol}`
          : !amount || numericAmount <= 0
            ? "Enter an amount"
            : `Swap ${sellToken.symbol} for ${buyToken.symbol}`}
      </Button>
    </div>
  );
}
