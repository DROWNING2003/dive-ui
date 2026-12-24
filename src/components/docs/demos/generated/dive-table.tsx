"use client";

import { ChevronRightIcon } from "lucide-react";
import type { DiveColumnDef as ColumnDef } from "@/registry/default/blocks/dive-table";
import {
  TableBody,
  TableCell,
  TableColumnHeader,
  TableHead,
  TableHeader,
  TableHeaderGroup,
  TableProvider,
  TableRow,
} from "@/registry/default/blocks/dive-table";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";
import { DIVE_FEATURES } from "../dive-roadmap-data";

type FeatureRow = (typeof DIVE_FEATURES)[number];

export default function DiveTableDemo() {
  const columns: ColumnDef<FeatureRow>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Feature" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <div className="relative shrink-0">
            <Avatar className="size-6 bg-zinc-900 dark:bg-muted">
              <AvatarImage
                alt={row.original.owner.name}
                className="object-contain p-0.5"
                src={row.original.owner.image}
              />
              <AvatarFallback>
                {row.original.owner.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div
              className="absolute right-0 bottom-0 size-2 rounded-full ring-2 ring-background"
              style={{
                backgroundColor: row.original.status.color,
              }}
            />
          </div>
          <div className="min-w-0">
            <span className="font-medium text-foreground">
              {row.original.name}
            </span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>{row.original.product.name}</span>
              <ChevronRightIcon size={12} />
              <span>{row.original.group.name}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "startAt",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Start" />
      ),
      cell: ({ row }) =>
        new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
        }).format(row.original.startAt),
    },
    {
      accessorKey: "endAt",
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Target" />
      ),
      cell: ({ row }) =>
        new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
        }).format(row.original.endAt),
    },
    {
      id: "release",
      accessorFn: (row) => row.release.id,
      header: ({ column }) => (
        <TableColumnHeader column={column} title="Release" />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.release.name}
        </span>
      ),
    },
  ];

  return (
    <TableProvider columns={columns} data={DIVE_FEATURES}>
      <TableHeader>
        {({ headerGroup }) => (
          <TableHeaderGroup headerGroup={headerGroup} key={headerGroup.id}>
            {({ header }) => <TableHead header={header} key={header.id} />}
          </TableHeaderGroup>
        )}
      </TableHeader>
      <TableBody>
        {({ row }) => (
          <TableRow key={row.id} row={row}>
            {({ cell }) => <TableCell cell={cell} key={cell.id} />}
          </TableRow>
        )}
      </TableBody>
    </TableProvider>
  );
}
