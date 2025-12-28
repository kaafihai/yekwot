import { type ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash } from "lucide-react";
import { format } from "date-fns";

type Subscriber = {
  id?: number;
  created_at?: string;
  updated_at?: string;
  uuid?: string;
  email?: string;
  name?: string;
  attribs?: {
    [key: string]: unknown;
  };
  status?: string;
  lists?: {
    subscription_status?: string;
    id?: number;
    uuid?: string;
    name?: string;
    type?: string;
    tags?: string[];
    created_at?: string;
    updated_at?: string;
  }[];
};

export const columns: ColumnDef<Subscriber>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => {
      const email = row.getValue("email") as string;
      return <div className="font-medium">{email}</div>;
    },
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => {
      const name = row.getValue("name") as string;
      return <div>{name || "-"}</div>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <div className="flex items-center">
          <span
            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
              status === "enabled"
                ? "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20"
                : status === "blocklisted"
                  ? "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20"
                  : "bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-600/20"
            }`}
          >
            {status}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "lists",
    header: "Lists",
    cell: ({ row }) => {
      const lists = row.getValue("lists") as Subscriber["lists"];
      if (!lists || lists.length === 0) return <div>-</div>;

      return (
        <div className="flex flex-wrap gap-1">
          {lists.slice(0, 3).map((list) => (
            <span
              key={list.id}
              className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10"
            >
              {list.name}
            </span>
          ))}
          {lists.length > 3 && (
            <span className="text-xs text-muted-foreground">
              +{lists.length - 3} more
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => {
      const date = row.getValue("created_at") as string;
      if (!date) return <div>-</div>;
      return (
        <div className="text-sm">{format(new Date(date), "MMM d, yyyy")}</div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const subscriber = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => {
                if (subscriber.email) {
                  navigator.clipboard.writeText(subscriber.email);
                }
              }}
            >
              Copy email
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Pencil />
              Edit subscriber
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Trash />
              Delete subscriber
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
