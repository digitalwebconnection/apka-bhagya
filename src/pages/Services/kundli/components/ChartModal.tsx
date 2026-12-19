import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useLenisLock } from "../../../../lib/lenisRegistry";

interface ChartModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerBadge?: ReactNode;
  maxWidthClassName?: string;
  children: ReactNode;
}

export default function ChartModal({
  open,
  onClose,
  title,
  subtitle,
  headerBadge,
  maxWidthClassName = "max-w-xl",
  children,
}: ChartModalProps) {
  useLenisLock(open);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const openRef = useRef(open);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    openRef.current = open;
    onCloseRef.current = onClose;
  }, [open, onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without declarative <dialog closedby="any"> support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;

    const handlePointerDown = (e: PointerEvent) => {
      if (!dialog.open) return;
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!dialog.open) return;
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const handleNativeClose = () => {
    if (openRef.current) {
      onCloseRef.current();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border border-(--tone-border) bg-(--tone-card) p-5 text-(--tone-text) shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:p-6 ${maxWidthClassName}`.trim()}
    >
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-(--tone-border) pb-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              id={titleId}
              className="font-heading text-xl font-semibold text-(--tone-text)"
            >
              {title}
            </h1>
            {headerBadge}
          </div>
          {subtitle && (
            <p className="mt-1 text-sm text-(--tone-body)">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-(--tone-border) text-(--tone-text) transition-colors hover:border-gold hover:text-gold"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {open ? children : null}
    </dialog>
  );
}
