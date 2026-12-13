import { AlertTriangle, LoaderCircle, Trash2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type ConfirmDeleteDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    processing?: boolean;
    onConfirm: () => void;
};

export function ConfirmDeleteDialog({
    open,
    onOpenChange,
    title,
    description,
    processing = false,
    onConfirm,
}: ConfirmDeleteDialogProps) {
    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => !processing && onOpenChange(nextOpen)}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader className="items-center text-center sm:items-start sm:text-left">
                    <div className="mb-1 flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300">
                        <AlertTriangle className="size-6" aria-hidden="true" />
                    </div>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={() => onOpenChange(false)}
                        className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={onConfirm}
                        className="transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {processing ? (
                            <LoaderCircle className="size-4 animate-spin" />
                        ) : (
                            <Trash2 className="size-4" />
                        )}
                        {processing ? 'Deleting…' : 'Delete'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
