import { KeyRound, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import {
    showActionFeedback,
    showFormError,
} from '@/components/action-feedback';
import type { Passkey } from '@/types/auth';

type Props = {
    passkey: Passkey;
    onDelete: (
        id: number,
        callbacks: {
            onError: (errors: Record<string, string>) => void;
            onSuccess: () => void;
            onFinish: () => void;
        },
    ) => void;
};

export default function PasskeyItem({ passkey, onDelete }: Props) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);

    const handleDelete = () => {
        if (isDeleting) return;
        setIsDeleting(true);
        onDelete(passkey.id, {
            onError: showFormError,
            onSuccess: () => {
                setDialogOpen(false);
                showActionFeedback('success', 'Passkey removed successfully.');
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <div className="flex items-center justify-between border-b p-4 last:border-b-0">
            <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                    <KeyRound className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                        <p className="font-medium tracking-tight">
                            {passkey.name}
                        </p>
                        {passkey.authenticator && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase ring-1 ring-border ring-inset">
                                {passkey.authenticator}
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Added {passkey.created_at_diff}
                        {passkey.last_used_at_diff && (
                            <>
                                <span className="mx-1 text-muted-foreground/50">
                                    /
                                </span>
                                Last used {passkey.last_used_at_diff}
                            </>
                        )}
                    </p>
                </div>
            </div>

            <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="rounded-md p-2 text-destructive transition-all duration-150 hover:scale-[1.05] hover:bg-destructive/10 active:scale-[0.97]"
                aria-label={`Remove ${passkey.name} passkey`}
            >
                <Trash2 className="size-4" />
            </button>
            <ConfirmDeleteDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                title="Remove this passkey?"
                description={`The “${passkey.name}” passkey will be removed and can no longer be used to sign in.`}
                processing={isDeleting}
                onConfirm={handleDelete}
            />
        </div>
    );
}
