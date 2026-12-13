import { CheckCircle2, CircleAlert, X, type LucideIcon } from 'lucide-react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';

type FeedbackType = 'success' | 'error';

const feedbackStyles: Record<
    FeedbackType,
    { icon: LucideIcon; accent: string; title: string }
> = {
    success: {
        icon: CheckCircle2,
        accent: 'border-green-500/30 bg-green-50 text-green-800 dark:bg-green-950/80 dark:text-green-200',
        title: 'Success!',
    },
    error: {
        icon: CircleAlert,
        accent: 'border-red-500/30 bg-red-50 text-red-800 dark:bg-red-950/80 dark:text-red-200',
        title: 'Please check your details',
    },
};

export function showActionFeedback(
    type: FeedbackType,
    message: string,
    title = feedbackStyles[type].title,
) {
    const style = feedbackStyles[type];
    const Icon = style.icon;

    toast.custom(
        (id) => {
            const notification = (
                <div
                    role={type === 'error' ? 'alert' : 'status'}
                    style={
                        type === 'error'
                            ? {
                                  position: 'fixed',
                                  top: '50%',
                                  left: '50%',
                                  transform: 'translate(-50%, -50%)',
                                  zIndex: 9999,
                                  width: 'min(24rem, calc(100vw - 2rem))',
                              }
                            : undefined
                    }
                    className={`flex animate-in items-start gap-3 rounded-xl border p-4 shadow-lg duration-200 fade-in ${type === 'error' ? '' : 'w-[min(24rem,calc(100vw-2rem))] slide-in-from-bottom-2'} ${style.accent}`}
                >
                    <Icon
                        className="mt-0.5 size-5 shrink-0"
                        aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold">{title}</p>
                        <p className="mt-1 text-sm opacity-90">{message}</p>
                    </div>
                    <button
                        type="button"
                        className="rounded p-1 opacity-70 transition hover:opacity-100"
                        onClick={() => toast.dismiss(id)}
                        aria-label="Dismiss notification"
                    >
                        <X className="size-4" />
                    </button>
                </div>
            );

            return type === 'error'
                ? createPortal(notification, document.body)
                : notification;
        },
        { duration: 5000 },
    );
}

export function showFormError(errors: Record<string, string>) {
    const firstError = Object.values(errors)[0];

    if (firstError) {
        showActionFeedback('error', firstError);
    }
}

export function showRequestFailure() {
    showActionFeedback(
        'error',
        'The request could not be completed. Please try again.',
        'Something went wrong',
    );
}
