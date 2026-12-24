"use client";

import { GripVerticalIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar";
import { Button } from "@/registry/default/ui/button";
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
} from "@/registry/default/ui/kanban";

interface Task {
  id: string;
  code: string;
  title: string;
  priority: "low" | "medium" | "high";
  assignee: string;
  assigneeAvatar: string;
  dueDate: string;
}

const COLUMN_TITLES: Record<string, string> = {
  backlog: "Backlog",
  inProgress: "In Progress",
  done: "Done",
};

const PRIORITY_STYLES: Record<Task["priority"], string> = {
  high: "bg-red-500/12 text-red-600 dark:text-red-400",
  medium: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  low: "bg-foreground/[0.06] text-muted-foreground",
};

interface TaskCardProps
  extends Omit<ComponentProps<typeof KanbanItem>, "value" | "children"> {
  task: Task;
  asHandle?: boolean;
  isOverlay?: boolean;
}

function TaskCard({ task, asHandle, isOverlay, ...props }: TaskCardProps) {
  const cardContent = (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-xl bg-card p-3 ring-1 ring-border/75",
        "shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[box-shadow,border-color] duration-150",
        "hover:ring-foreground/25",
        isOverlay && "shadow-lg ring-foreground/30",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-mono text-[10px] text-muted-foreground/75">
            {task.code}
          </p>
          <p className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
            {task.title}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium capitalize",
            PRIORITY_STYLES[task.priority],
          )}
        >
          {task.priority}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/45 pt-2 text-[11px] text-muted-foreground">
        <div className="flex min-w-0 items-center gap-1.5">
          <Avatar className="size-4 shrink-0 bg-zinc-900 dark:bg-muted">
            <AvatarImage
              alt={task.assignee}
              className="object-contain p-0.5"
              src={task.assigneeAvatar}
            />
            <AvatarFallback>{task.assignee.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="truncate">{task.assignee}</span>
        </div>
        <time className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground/80">
          {task.dueDate}
        </time>
      </div>
    </div>
  );

  return (
    <KanbanItem value={task.id} {...props}>
      {asHandle && !isOverlay ? (
        <KanbanItemHandle>{cardContent}</KanbanItemHandle>
      ) : (
        cardContent
      )}
    </KanbanItem>
  );
}

interface TaskColumnProps
  extends Omit<ComponentProps<typeof KanbanColumn>, "children"> {
  tasks: Task[];
  isOverlay?: boolean;
}

function TaskColumn({ value, tasks, isOverlay, ...props }: TaskColumnProps) {
  return (
    <KanbanColumn className="min-w-0" value={value} {...props}>
      <div className="flex h-full flex-col gap-2.5 rounded-2xl bg-black/[0.035] p-2.5 ring-1 ring-border/70 dark:bg-white/[0.035]">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-medium text-foreground">
              {COLUMN_TITLES[value]}
            </span>
            <span className="rounded-full bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
              {tasks.length}
            </span>
          </div>
          <KanbanColumnHandle
            render={(handleProps) => (
              <Button
                {...handleProps}
                aria-label={`Drag ${COLUMN_TITLES[value]} column`}
                className="text-muted-foreground hover:text-foreground"
                size="icon-xs"
                variant="ghost"
              >
                <GripVerticalIcon />
              </Button>
            )}
          />
        </div>

        <KanbanColumnContent className="flex flex-1 flex-col gap-2" value={value}>
          {tasks.map((task) => (
            <TaskCard
              asHandle={!isOverlay}
              isOverlay={isOverlay}
              key={task.id}
              task={task}
            />
          ))}
        </KanbanColumnContent>
      </div>
    </KanbanColumn>
  );
}

export default function KanbanDemo() {
  const [columns, setColumns] = useState<Record<string, Task[]>>({
    backlog: [
      {
        id: "1",
        code: "DIVE-101",
        title: "Add OAuth PKCE flow",
        priority: "high",
        assignee: "Alex",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 10",
      },
      {
        id: "2",
        code: "DIVE-104",
        title: "Expose MCP search tool",
        priority: "medium",
        assignee: "Sarah",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 15",
      },
      {
        id: "3",
        code: "DIVE-109",
        title: "Audit keyboard focus rings",
        priority: "low",
        assignee: "Michael",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 20",
      },
    ],
    inProgress: [
      {
        id: "4",
        code: "DIVE-112",
        title: "Base UI Collapsible motion",
        priority: "high",
        assignee: "Emma",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 12",
      },
      {
        id: "5",
        code: "DIVE-115",
        title: "Dark mode contrast pass",
        priority: "medium",
        assignee: "David",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 18",
      },
    ],
    done: [
      {
        id: "7",
        code: "DIVE-098",
        title: "Publish @dive registry",
        priority: "high",
        assignee: "Aron",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 04",
      },
      {
        id: "8",
        code: "DIVE-099",
        title: "Migrate Radix primitives",
        priority: "low",
        assignee: "James",
        assigneeAvatar: "/brand/dive-helmet-dark.png",
        dueDate: "Jan 06",
      },
    ],
  });

  return (
    <div className="w-full overflow-x-auto pb-1">
      <Kanban
        getItemValue={(item) => item.id}
        onValueChange={setColumns}
        value={columns}
      >
        <KanbanBoard className="grid min-w-[660px] auto-rows-fr grid-cols-3 gap-3">
          {Object.entries(columns).map(([columnValue, tasks]) => (
            <TaskColumn key={columnValue} tasks={tasks} value={columnValue} />
          ))}
        </KanbanBoard>
        <KanbanOverlay className="rounded-xl border border-dashed border-foreground/25 bg-foreground/[0.04]" />
      </Kanban>
    </div>
  );
}
