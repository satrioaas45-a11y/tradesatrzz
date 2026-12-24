import { useAuth } from '../../context/AuthContext';
import Login, { ResetPassword } from '../../pages/Login';

function FullScreenMessage({ title, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas px-4 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
      <p className="text-sm font-medium text-foreground">{title}</p>
      {children}
    </div>
  );
}

// Shows the login page until the user signs in, then shows the app
export default function AuthGate({ children }) {
  const { user, loading, syncing, syncError, recovering, switching, signOut } = useAuth();

  if (switching) return <FullScreenMessage title="Switching account..." />;
  if (loading) return <FullScreenMessage title="Loading..." />;
  if (recovering && user) return <ResetPassword />;
  if (!user) return <Login />;

  if (syncError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas px-4 text-center">
        <p className="text-sm font-medium text-foreground">Could not load your cloud data</p>
        <p className="max-w-md text-xs text-muted-foreground">{syncError}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-secondary"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (syncing) return <FullScreenMessage title="Syncing your data..." />;
  return children;
}