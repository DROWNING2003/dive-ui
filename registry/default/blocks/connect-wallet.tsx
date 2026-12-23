"use client";

import { LogOutIcon, WalletIcon } from "lucide-react";
import type { Address } from "viem";
import { useConnect, useConnection, useDisconnect } from "wagmi";
import { cn } from "@/lib/utils";
import { AddressIdentity } from "@/registry/default/blocks/address-identity";
import {
  ConnectorList,
  type ConnectorOption,
} from "@/registry/default/blocks/connector-list";
import { WalletButton } from "@/registry/default/blocks/wallet-button";
import { useAvailableConnectors } from "@/registry/default/hooks/use-available-connectors";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu";

type ProbedConnector = ReturnType<
  typeof useAvailableConnectors
>["connectors"][number];

export interface ConnectWalletProps {
  /** Label for the disconnected trigger. Default: "Connect wallet" */
  label?: string | undefined;
  /** Show the network mark on the connected pill. Default: true */
  showNetwork?: boolean | undefined;
  /** Visual size. Default: "default" */
  size?: "sm" | "default" | undefined;
  /** Called when a connection attempt fails */
  onError?: ((error: Error) => void) | undefined;
  /** Applied to the trigger */
  className?: string | undefined;
  /** Applied to the menu */
  contentClassName?: string | undefined;
}

export interface ConnectWalletViewProps
  extends Omit<ConnectWalletProps, "onError"> {
  /** Connected EVM address when active */
  address?: Address | undefined;
  /** Connected chain id */
  chainId?: number | null | undefined;
  /** Optional resolved name override (e.g. "vitalik.eth") */
  name?: string | null | undefined;
  /** Optional avatar URL override */
  avatarUrl?: string | null | undefined;
  /** Whether a wallet is currently connected */
  isConnected?: boolean | undefined;
  /** Available wallet options for the connector menu */
  connectors: ConnectorOption[];
  /** Whether wallet discovery is still probing */
  isProbing?: boolean | undefined;
  /** Whether a connection request is in flight */
  isPending?: boolean | undefined;
  /** Connector id currently connecting */
  pendingConnectorId?: string | null | undefined;
  /** Called when a user picks a wallet connector */
  onConnect: (connectorId: string) => void;
  /** Called when a user clicks Disconnect */
  onDisconnect: () => void;
}

const triggerSizes = {
  sm: "h-7 gap-1.5 px-2 text-xs",
  default: "h-8 gap-2 px-2.5 text-[0.8rem]",
} as const;

function toOption(connector: ProbedConnector): ConnectorOption {
  return {
    id: connector.uid,
    name: connector.id === "injected" ? "Browser wallet" : connector.name,
    icon: connector.icon,
  };
}

/**
 * Pure Props-driven wallet connection control (transport-agnostic).
 * Works with any wallet SDK or plain React state.
 */
export function ConnectWalletView({
  label = "Connect wallet",
  showNetwork = true,
  size = "default",
  className,
  contentClassName,
  address,
  chainId,
  name,
  avatarUrl,
  isConnected = false,
  connectors,
  isProbing = false,
  isPending = false,
  pendingConnectorId = null,
  onConnect,
  onDisconnect,
}: ConnectWalletViewProps) {
  const triggerClassName = cn(
    "inline-flex shrink-0 items-center rounded-lg border border-border bg-background font-medium whitespace-nowrap",
    "transition-colors duration-150 outline-none",
    "hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
    triggerSizes[size],
    className,
  );

  if (isConnected && address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <WalletButton
              address={address}
              chainId={chainId}
              name={name}
              avatarUrl={avatarUrl}
              showNetwork={showNetwork}
              size={size}
              className={className}
            />
          }
        />
        <DropdownMenuContent
          align="end"
          className={cn("w-56", contentClassName)}
        >
          <div className="px-2 py-1.5">
            <AddressIdentity
              address={address}
              chainId={chainId}
              name={name}
              avatarUrl={avatarUrl}
            />
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDisconnect}>
            <LogOutIcon />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const [onlyConnector] = connectors;
  if (!isProbing && connectors.length === 1 && onlyConnector) {
    return (
      <button
        type="button"
        disabled={isPending}
        onClick={() => onConnect(onlyConnector.id)}
        className={triggerClassName}
      >
        <WalletIcon className="size-4" aria-hidden="true" />
        {isPending ? "Connecting…" : label}
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isProbing || isPending}
        className={triggerClassName}
      >
        <WalletIcon className="size-4" aria-hidden="true" />
        {isPending ? "Connecting…" : label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn("w-60", contentClassName)}>
        <ConnectorList
          connectors={connectors}
          onSelect={onConnect}
          pendingId={pendingConnectorId}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Wagmi-connected wallet button and connector dropdown.
 */
export function ConnectWallet({
  label = "Connect wallet",
  showNetwork = true,
  size = "default",
  onError,
  className,
  contentClassName,
}: ConnectWalletProps) {
  const { address, chainId, isConnected } = useConnection();
  const connect = useConnect();
  const disconnect = useDisconnect();
  const { connectors, isProbing } = useAvailableConnectors();

  const handleConnect = (connectorId: string) => {
    const connector = connectors.find((entry) => entry.uid === connectorId);
    if (!connector) return;

    connect.mutate({ connector }, { onError: (error) => onError?.(error) });
  };

  const pendingConnector = connect.isPending
    ? connect.variables?.connector
    : undefined;
  const pendingConnectorId =
    pendingConnector && "uid" in pendingConnector ? pendingConnector.uid : null;

  return (
    <ConnectWalletView
      label={label}
      showNetwork={showNetwork}
      size={size}
      className={className}
      contentClassName={contentClassName}
      address={address}
      chainId={chainId}
      isConnected={isConnected}
      connectors={connectors.map(toOption)}
      isProbing={isProbing}
      isPending={connect.isPending}
      pendingConnectorId={pendingConnectorId}
      onConnect={handleConnect}
      onDisconnect={() => disconnect.mutate()}
    />
  );
}
