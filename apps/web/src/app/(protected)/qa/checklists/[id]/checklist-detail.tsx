'use client';

import { useState, useActionState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Plus, MoreHorizontal, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { QaChecklistDetail, QaSection, QaItem } from '@qa/types';
import {
  addSectionAction,
  updateSectionAction,
  removeSectionAction,
  addItemAction,
  updateItemAction,
  removeItemAction,
  updateChecklistAction,
} from '@/actions/qa.actions';
import type { ActionState } from '@/actions/qa.actions';

interface ChecklistDetailProps {
  checklist: QaChecklistDetail;
}

// ─── Textarea helper ──────────────────────────────────────────────────────────

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${props.className ?? ''}`}
    />
  );
}

// ─── Add Section dialog ───────────────────────────────────────────────────────

function AddSectionDialog({
  checklistId,
  open,
  onClose,
}: {
  checklistId: string;
  open: boolean;
  onClose: () => void;
}) {
  const boundAction = addSectionAction.bind(null, checklistId);
  const [state, action, isPending] = useActionState<ActionState, FormData>(boundAction, {});

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add section</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="sec-name">Name</Label>
            <Input id="sec-name" name="name" required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sec-desc">
              Description <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <Textarea id="sec-desc" name="description" rows={2} />
          </div>
          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? 'Adding…' : 'Add section'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Section dialog ──────────────────────────────────────────────────────

function EditSectionDialog({
  checklistId,
  section,
  onClose,
}: {
  checklistId: string;
  section: QaSection;
  onClose: () => void;
}) {
  const boundAction = updateSectionAction.bind(null, checklistId, section.id);
  const [state, action, isPending] = useActionState<ActionState, FormData>(boundAction, {});

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit section</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="esec-name">Name</Label>
            <Input id="esec-name" name="name" defaultValue={section.name} required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="esec-desc">Description</Label>
            <Textarea id="esec-desc" name="description" rows={2} defaultValue={section.description ?? ''} />
          </div>
          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add Item dialog ──────────────────────────────────────────────────────────

function AddItemDialog({
  checklistId,
  sectionId,
  open,
  onClose,
}: {
  checklistId: string;
  sectionId: string;
  open: boolean;
  onClose: () => void;
}) {
  const boundAction = addItemAction.bind(null, checklistId, sectionId);
  const [state, action, isPending] = useActionState<ActionState, FormData>(boundAction, {});

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Add item</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="item-name">Name</Label>
            <Input id="item-name" name="name" required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="item-action">
              Call action <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <Input id="item-action" name="callAction" placeholder="INBOUND_CALL" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="item-expected">
              Expected behavior <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <Textarea id="item-expected" name="expectedBehavior" rows={2} placeholder="Call connects within 5s" />
          </div>
          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? 'Adding…' : 'Add item'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Item dialog ─────────────────────────────────────────────────────────

function EditItemDialog({
  checklistId,
  item,
  onClose,
}: {
  checklistId: string;
  item: QaItem;
  onClose: () => void;
}) {
  const boundAction = updateItemAction.bind(null, checklistId, item.id);
  const [state, action, isPending] = useActionState<ActionState, FormData>(boundAction, {});

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit item</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="eitem-name">Name</Label>
            <Input id="eitem-name" name="name" defaultValue={item.name} required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eitem-action">Call action</Label>
            <Input id="eitem-action" name="callAction" defaultValue={item.callAction ?? ''} placeholder="INBOUND_CALL" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eitem-expected">Expected behavior</Label>
            <Textarea id="eitem-expected" name="expectedBehavior" rows={2} defaultValue={item.expectedBehavior ?? ''} />
          </div>
          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Checklist name/description ─────────────────────────────────────────

function EditChecklistDialog({
  checklist,
  onClose,
}: {
  checklist: QaChecklistDetail;
  onClose: () => void;
}) {
  const boundAction = updateChecklistAction.bind(null, checklist.id);
  const [state, action, isPending] = useActionState<ActionState, FormData>(boundAction, {});

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit checklist</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cl-name">Name</Label>
            <Input id="cl-name" name="name" defaultValue={checklist.name} required autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cl-desc">Description</Label>
            <Textarea id="cl-desc" name="description" rows={2} defaultValue={checklist.description ?? ''} />
          </div>
          <input type="hidden" name="isActive" value={String(checklist.isActive)} />
          {state.error && <p className="text-xs text-destructive">{state.error}</p>}
          <DialogFooter>
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ChecklistDetail({ checklist }: ChecklistDetailProps) {
  const router = useRouter();
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [editChecklistOpen, setEditChecklistOpen] = useState(false);
  const [addItemSectionId, setAddItemSectionId] = useState<string | null>(null);
  const [editSection, setEditSection] = useState<QaSection | null>(null);
  const [editItem, setEditItem] = useState<QaItem | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  function toggleSection(id: string) {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDeleteSection(section: QaSection) {
    if (!confirm(`Delete section "${section.name}" and all its items?`)) return;
    const result = await removeSectionAction(checklist.id, section.id);
    if (result.error) alert(result.error);
    else router.refresh();
  }

  async function handleDeleteItem(item: QaItem) {
    if (!confirm(`Delete item "${item.name}"?`)) return;
    const result = await removeItemAction(checklist.id, item.id);
    if (result.error) alert(result.error);
    else router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
            <Link href="/qa/checklists">
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold">{checklist.name}</h1>
              <Badge variant={checklist.isActive ? 'default' : 'secondary'}>
                {checklist.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            {checklist.description && (
              <p className="text-xs text-muted-foreground">{checklist.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditChecklistOpen(true)}>
            Edit
          </Button>
          <Button size="sm" onClick={() => setAddSectionOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add section
          </Button>
        </div>
      </div>

      {/* Sections */}
      {checklist.sections.length === 0 && (
        <div className="rounded border border-border border-dashed py-12 text-center text-sm text-muted-foreground">
          No sections yet — add one to get started
        </div>
      )}

      <div className="space-y-3">
        {checklist.sections.map((section) => {
          const collapsed = collapsedSections.has(section.id);
          return (
            <div key={section.id} className="rounded border border-border bg-card">
              {/* Section header */}
              <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50">
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {collapsed ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </button>
                <span className="text-sm font-medium flex-1">{section.name}</span>
                <span className="text-xs text-muted-foreground">{section.items.length} items</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setEditSection(section)}>
                      Edit section
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setAddItemSectionId(section.id)}>
                      Add item
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onSelect={() => handleDeleteSection(section)}
                    >
                      Delete section
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Items */}
              {!collapsed && (
                <div>
                  {section.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`flex items-start gap-2 px-3 py-2 text-sm ${idx < section.items.length - 1 ? 'border-b border-border/30' : ''}`}
                    >
                      <span className="text-xs text-muted-foreground tabular-nums w-5 shrink-0 pt-0.5">
                        {item.order}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        {item.callAction && (
                          <p className="text-xs text-muted-foreground font-mono">{item.callAction}</p>
                        )}
                        {item.expectedBehavior && (
                          <p className="text-xs text-muted-foreground">{item.expectedBehavior}</p>
                        )}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => setEditItem(item)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onSelect={() => handleDeleteItem(item)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                  <div className="px-3 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground"
                      onClick={() => setAddItemSectionId(section.id)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add item
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Dialogs */}
      <AddSectionDialog
        checklistId={checklist.id}
        open={addSectionOpen}
        onClose={() => setAddSectionOpen(false)}
      />

      {editSection && (
        <EditSectionDialog
          checklistId={checklist.id}
          section={editSection}
          onClose={() => setEditSection(null)}
        />
      )}

      {addItemSectionId && (
        <AddItemDialog
          checklistId={checklist.id}
          sectionId={addItemSectionId}
          open
          onClose={() => setAddItemSectionId(null)}
        />
      )}

      {editItem && (
        <EditItemDialog
          checklistId={checklist.id}
          item={editItem}
          onClose={() => setEditItem(null)}
        />
      )}

      {editChecklistOpen && (
        <EditChecklistDialog
          checklist={checklist}
          onClose={() => setEditChecklistOpen(false)}
        />
      )}
    </div>
  );
}
