import React, { useState } from 'react';
import { BookOpen, Castle, Compass, FileText, Map, Play, Plus, Shield, Trash2 } from 'lucide-react';
import { Campaign, LocationStatus, SessionNote } from '../types';

interface OverviewViewProps {
  campaign: Campaign;
  locationStatuses: Record<string, LocationStatus>;
  revealedRumors: number[];
  sessionNotes: SessionNote[];
  onAddSessionNote: (title: string, content: string) => void;
  onDeleteSessionNote: (id: string) => void;
  onNavigate: (tab: string, mapId?: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  campaign,
  locationStatuses,
  revealedRumors,
  sessionNotes,
  onAddSessionNote,
  onDeleteSessionNote,
  onNavigate,
}) => {
  const [readAloudTab, setReadAloudTab] = useState<'background' | 'start' | 'caves'>('background');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const keepLocations = campaign.locations.filter((l) => l.region === 'keep');
  const wildLocations = campaign.locations.filter((l) => l.region === 'wilderness');
  const caveLocations = campaign.locations.filter((l) => l.region === 'caves');

  const keepExplored = keepLocations.filter((l) => locationStatuses[l.id] && locationStatuses[l.id] !== 'unexplored').length;
  const wildExplored = wildLocations.filter((l) => locationStatuses[l.id] && locationStatuses[l.id] !== 'unexplored').length;
  const cavesCleared = caveLocations.filter((l) => locationStatuses[l.id] === 'cleared').length;
  const totalCaveRooms = caveLocations.reduce((acc, loc) => acc + (loc.subRooms?.length || 0), 0);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    onAddSessionNote(noteTitle.trim() || `Session ${sessionNotes.length + 1}`, noteBody.trim());
    setNoteTitle('');
    setNoteBody('');
  };

  return (
    <div className="space-y-8">
      {/* Hero Masthead Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span>{campaign.code}</span>
              <span aria-hidden="true">·</span>
              <span>{campaign.author}</span>
              <span aria-hidden="true">·</span>
              <span>{campaign.system}</span>
              <span aria-hidden="true">·</span>
              <span>{campaign.levelRange}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
              {campaign.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {campaign.subtitle}. Designed for {campaign.partySize}. Base your adventurers inside the fortified Keep before launching expeditions across the Borderlands wilderness into the eleven monster complexes of the Caves of Chaos.
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('story')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Play Story Adventure
            </button>
            <button
              type="button"
              onClick={() => onNavigate('atlas', 'map-caves')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Map className="w-4 h-4" />
              Interactive Atlas
            </button>
            <button
              type="button"
              onClick={() => onNavigate('keep-roster')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Castle className="w-4 h-4" />
              Keep Roster &amp; Lore
            </button>
            <button
              type="button"
              onClick={() => onNavigate('locations')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4" />
              Browse All Rooms
            </button>
            {campaign.pdfUrl && (
              <button
                type="button"
                onClick={() => onNavigate('pdf')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" />
                View Source PDF
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          {campaign.heroArtUrl ? (
            <div className="relative flex-1 min-h-[220px] bg-slate-100 dark:bg-slate-950 overflow-hidden">
              <img
                src={campaign.heroArtUrl}
                alt={`Original artwork from ${campaign.title}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover dark:opacity-90"
              />
            </div>
          ) : (
            <div className="flex-1 min-h-[220px] flex items-center justify-center bg-slate-100 dark:bg-slate-800/50 p-6">
              <BookOpen className="w-10 h-10 text-slate-400" />
            </div>
          )}
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Original Module Illustration · Jim Roslof</span>
            <span className="font-mono tabular-nums">{totalCaveRooms} Dungeon Rooms</span>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Campaign Progress Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Keep Areas Visited</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
            {keepExplored} <span className="text-sm font-normal text-slate-400">/ {keepLocations.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Outer Bailey, Inner Bailey & Fortress</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Wilderness Sites</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
            {wildExplored} <span className="text-sm font-normal text-slate-400">/ {wildLocations.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Fens, Forest, Hills & Ravine</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cave Complexes Cleared</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
            {cavesCleared} <span className="text-sm font-normal text-slate-400">/ {caveLocations.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Areas A–K ({totalCaveRooms} keyed rooms)</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Rumors Shared</p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
            {revealedRumors.length} <span className="text-sm font-normal text-slate-400">/ {campaign.rumors.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tavern & starting rumors revealed</p>
        </div>
      </section>

      {/* Read-Aloud Narration & Essential DM Notes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Read-Aloud Introductions</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Opening passages from Gary Gygax&apos;s module booklet to read directly to players
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setReadAloudTab('background')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  readAloudTab === 'background'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Background
              </button>
              <button
                type="button"
                onClick={() => setReadAloudTab('start')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  readAloudTab === 'start'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                At the Gate
              </button>
              {campaign.cavesReadAloud && (
                <button
                  type="button"
                  onClick={() => setReadAloudTab('caves')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    readAloudTab === 'caves'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Caves Ravine
                </button>
              )}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
              {readAloudTab === 'background' && campaign.backgroundReadAloud}
              {readAloudTab === 'start' && campaign.startReadAloud}
              {readAloudTab === 'caves' && campaign.cavesReadAloud}
            </p>
          </div>

          <div className="pt-2 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              Key Dungeon Master Guidelines
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              {campaign.dmOverviewNotes.map((note, idx) => (
                <li key={idx} className="flex gap-3 leading-relaxed">
                  <span className="font-mono text-xs text-slate-400 tabular-nums pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Session Journal */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Campaign Session Log</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Track party decisions, surviving monsters, and world changes between sessions
            </p>
          </div>

          <form onSubmit={handleSaveNote} className="space-y-3 pb-5 border-b border-slate-200 dark:border-slate-800">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder={`Session ${sessionNotes.length + 1} headline (e.g., Kobold Lair Raid)`}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            />
            <textarea
              rows={3}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Record monsters defeated, prisoners rescued, retainers hired, or factions alerted..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40 resize-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Save Entry
            </button>
          </form>

          <div className="mt-4 space-y-3 flex-1 overflow-y-auto max-h-[320px] pr-1">
            {sessionNotes.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
                No session entries yet. Log your first session after the party arrives at the Keep gate.
              </p>
            ) : (
              sessionNotes.map((entry) => (
                <div
                  key={entry.id}
                  className="py-3 border-b border-slate-100 dark:border-slate-800/80 last:border-0 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">Session {entry.sessionNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.date}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{entry.title}</p>
                    {entry.content && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {entry.content}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteSessionNote(entry.id)}
                    aria-label="Delete session entry"
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
