import React, { useState } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { Campaign } from '../types';

interface PdfViewerViewProps {
  campaign: Campaign;
}

const B2_BOOKMARKS = [
  { label: 'Cover & Title', page: 1 },
  { label: 'Caves of Chaos Map', page: 2 },
  { label: 'DM Notes & Rules', page: 4 },
  { label: 'Background & Start', page: 8 },
  { label: 'Rumor Table (1–20)', page: 9 },
  { label: 'Areas of the Keep (1–27)', page: 10 },
  { label: 'Wilderness Encounters', page: 14 },
  { label: 'Caves of Chaos Start', page: 16 },
  { label: 'Wilderness Map', page: 17 },
  { label: 'Map of the Keep', page: 18 },
  { label: 'Combat & Price Tables', page: 19 },
  { label: 'Spells & Wandering Monsters', page: 20 },
  { label: 'Kobolds, Orcs & Goblins (A–D)', page: 21 },
  { label: 'Ogre & Hobgoblins (E–F)', page: 23 },
  { label: 'Shunned Cavern & Bugbears (G–H)', page: 24 },
  { label: 'Minotaur & Gnolls (I–J)', page: 26 },
  { label: 'Shrine of Evil Chaos (K)', page: 27 },
  { label: 'Pre-Gen NPCs & Floor Plans', page: 30 },
  { label: 'Guild House Floor Plan', page: 32 },
];

export const PdfViewerView: React.FC<PdfViewerViewProps> = ({ campaign }) => {
  const [page, setPage] = useState<number>(1);

  if (!campaign.pdfUrl) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2">
        <FileText className="w-8 h-8 text-slate-400 mx-auto" />
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">No source PDF attached</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          This custom campaign does not include an attached PDF booklet.
        </p>
      </div>
    );
  }

  const iframeSrc = `${campaign.pdfUrl}#page=${page}`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <aside className="xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">Original Booklet Index</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Jump directly to any section of the uploaded 35-page TSR B2 PDF.
          </p>
        </div>

        <div className="space-y-1 max-h-[58vh] overflow-y-auto pr-1">
          {B2_BOOKMARKS.map((bm) => (
            <button
              key={bm.page}
              type="button"
              onClick={() => setPage(bm.page)}
              className={`w-full text-left px-3 py-2 text-xs rounded-lg transition-colors flex items-center justify-between gap-2 ${
                page === bm.page
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-medium'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="truncate">{bm.label}</span>
              <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">p.{bm.page}</span>
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
          <a
            href={campaign.pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Full PDF in New Tab
          </a>
          <a
            href={campaign.pdfUrl}
            download="Dungeon_Module_B2_The_Keep_on_the_Borderlands.pdf"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download Module PDF
          </a>
        </div>
      </aside>

      <div className="xl:col-span-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-900 dark:text-slate-100">
            Dungeon Module B2: The Keep on the Borderlands (PDF)
          </span>
          <span className="font-mono tabular-nums">Page {page} of 35</span>
        </div>
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title="Dungeon Module B2 PDF Viewer"
          className="w-full h-[76vh] bg-slate-100 dark:bg-slate-950"
        />
      </div>
    </div>
  );
};
