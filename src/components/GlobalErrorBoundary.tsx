import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class GlobalErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-[50vh] flex-col items-center justify-center p-4 text-center">
                    <div className="rounded-3xl bg-rose-500/10 p-6 text-rose-200">
                        <h2 className="mb-2 text-lg font-bold">Something went wrong</h2>
                        <p className="mb-4 text-sm font-mono opacity-80">
                            {this.state.error?.message ?? 'Unknown error'}
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                        >
                            Reload App
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
