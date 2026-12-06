"use client";

import { EyeIcon, MoreVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/**
 * @component ProductActions
 * @description Three-dot menu on a product card with View, Edit and Delete. It only reports the choice; the page owns the dialogs.
 * @param productName Used for the trigger's accessible label.
 */
export const ProductActions = ({ productName, onView, onEdit, onDelete }: { productName: string; onView: () => void; onEdit: () => void; onDelete: () => void }) => (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="secondary" size="icon-sm" className="rounded-full shadow-xs" aria-label={`Actions for ${productName}`} />}>
      <MoreVerticalIcon />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-44">
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={onView}>
          <EyeIcon />
          View product
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onEdit}>
          <PencilIcon />
          Edit product
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2Icon />
          Delete product
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
);
