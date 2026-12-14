import { Link } from '@inertiajs/react';
import { Wallet } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const isLoginOrRegister =
        title === 'Log in to your account' || title === 'Create an account';

    return (
        <div
            className={`flex ${isLoginOrRegister ? 'h-dvh overflow-hidden' : 'min-h-svh'} items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 p-4 sm:p-6`}
        >
            <div className="w-full max-w-sm">
                <div className="rounded-2xl border border-orange-200 bg-white p-4 shadow-xl shadow-orange-950/5 sm:p-6">
                    <div className="mb-5 flex flex-col items-center gap-3 sm:mb-6">
                        <Link
                            href={home()}
                            className="flex items-center gap-2 font-semibold text-stone-900 transition-colors hover:text-orange-700"
                        >
                            <div className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                                <Wallet className="size-5" aria-hidden="true" />
                            </div>
                            <span className="text-lg">BudgetWise</span>
                        </Link>

                        <div className="space-y-1 text-center">
                            <h1 className="text-xl font-semibold tracking-tight text-stone-900">
                                {title}
                            </h1>
                            <p className="text-sm text-stone-600">
                                {description}
                            </p>
                        </div>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
