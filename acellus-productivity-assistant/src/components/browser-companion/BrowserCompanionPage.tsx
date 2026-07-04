import { useEffect, useState } from 'react';
import { Camera, ExternalLink, Highlighter, ShieldCheck, XCircle } from 'lucide-react';
import { useBrowserCompanionStore } from '@/store/browserCompanionStore';

export function BrowserCompanionPage(): JSX.Element {
  const status = useBrowserCompanionStore((s) => s.status);
  const busy = useBrowserCompanionStore((s) => s.busy);
  const downloads = useBrowserCompanionStore((s) => s.downloads);
  const lastScreenshotPath = useBrowserCompanionStore((s) => s.lastScreenshotPath);
  const open = useBrowserCompanionStore((s) => s.open);
  const navigate = useBrowserCompanionStore((s) => s.navigate);
  const highlightSelection = useBrowserCompanionStore((s) => s.highlightSelection);
  const screenshot = useBrowserCompanionStore((s) => s.screenshot);
  const close = useBrowserCompanionStore((s) => s.close);
  const refreshStatus = useBrowserCompanionStore((s) => s.refreshStatus);
  const refreshDownloads = useBrowserCompanionStore((s) => s.refreshDownloads);

  const [url, setUrl] = useState('https://www.acellus.com');
  const [highlightMessage, setHighlightMessage] = useState<string | null>(null);

  useEffect(() => {
    void refreshStatus();
    void refreshDownloads();
  }, [refreshStatus, refreshDownloads]);

  async function handleHighlight(): Promise<void> {
    const highlighted = await highlightSelection('#fde047');
    setHighlightMessage(
      highlighted ? 'Highlighted your selection.' : 'Select some text on the page first.',
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Browser Companion</h1>
        <p className="text-sm text-slate-500">
          Open and navigate your coursework in a controlled browser window.
        </p>
      </div>

      <div className="panel flex items-start gap-3 p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        <p className="text-sm text-slate-400">
          This companion only navigates to pages you choose, highlights text you&rsquo;ve already
          selected, takes screenshots, and files downloads into folders. It never reads quiz
          content, selects answers, or completes assignments for you.
        </p>
      </div>

      <div className="panel space-y-3 p-4">
        <div className="flex gap-2">
          <input
            className="input flex-1"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.acellus.com"
          />
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => void (status.running ? navigate(url) : open(url))}
          >
            <ExternalLink size={15} />
            {status.running ? 'Navigate' : 'Open'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">
            Status: {status.running ? `open · ${status.currentUrl ?? ''}` : 'closed'}
          </span>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              className="btn-secondary"
              disabled={!status.running}
              onClick={() => void handleHighlight()}
            >
              <Highlighter size={14} />
              Highlight selection
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!status.running}
              onClick={() => void screenshot()}
            >
              <Camera size={14} />
              Screenshot
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!status.running}
              onClick={() => void close()}
            >
              <XCircle size={14} />
              Close
            </button>
          </div>
        </div>

        {highlightMessage && <p className="text-xs text-slate-500">{highlightMessage}</p>}
        {lastScreenshotPath && (
          <p className="text-xs text-slate-500">Saved screenshot to {lastScreenshotPath}</p>
        )}
      </div>

      <div className="panel p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-300">Downloads</h2>
          <button
            type="button"
            className="btn-ghost text-xs"
            onClick={() => void refreshDownloads()}
          >
            Refresh
          </button>
        </div>
        {downloads.length === 0 ? (
          <p className="text-sm text-slate-500">No downloads yet.</p>
        ) : (
          <ul className="space-y-1">
            {downloads.map((entry) => (
              <li key={entry.filePath} className="flex items-center justify-between text-sm">
                <span className="truncate text-slate-200">{entry.fileName}</span>
                <span className="text-xs text-slate-500">{entry.category}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
