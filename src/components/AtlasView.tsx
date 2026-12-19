import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Maximize2,
  RotateCcw,
  Swords,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Campaign, CreatureStatBlock, LocationArea, LocationStatus } from '../types';

interface AtlasViewProps {
  campaign: Campaign;
  initialMapId?: string;
  locationStatuses: Record<string, LocationStatus>;
  locationNotes: Record<string, string>;
  onUpdateStatus: (locationId: string, status: LocationStatus) => void;
  onUpdateLocationNote: (locationId: string, note: string) => void;
  onAddCreaturesToCombat: (creatures: CreatureStatBlock[], sourceLabel: string) => void;
}

export const AtlasView: React.FC<AtlasViewProps> = ({
  campaign,
  initialMapId,
  locationStatuses,
  locationNotes,
  onUpdateStatus,
  onUpdateLocationNote,
  onAddCreaturesToCombat,
}) => {
  const [selectedMapId, setSelectedMapId] = useState<string>(
    initialMapId && campaign.maps.some((m) => m.id === initialMapId)
      ? initialMapId
      : campaign.maps[0]?.id || ''
  );
  const [zoom, setZoom] = useState<number>(1);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  const activeMap = useMemo(
    () => campaign.maps.find((m) => m.id === selectedMapId) || campaign.maps[0],
    [campaign.maps, selectedMapId]
  );

  const mapLocations = useMemo(
    () => campaign.locations.filter((loc) => loc.mapId === activeMap?.id && loc.pin),
    [campaign.locations, activeMap]
  );

  const selectedLocation: LocationArea | undefined = useMemo(() => {
    if (selectedLocationId) {
      const found = mapLocations.find((l) => l.id === selectedLocationId);
      if (found) return found;
    }
    return mapLocations[0];
  }, [mapLocations, selectedLocationId]);

  const handleSelectMap = (mapId: string) => {
    setSelectedMapId(mapId);
    setZoom(1);
    setSelectedLocationId(null);
  };

  const handleSendToCombat = (creatures: CreatureStatBlock[], label: string) => {
    onAddCreaturesToCombat(creatures, label);
    setAddedFeedback(label);
    setTimeout(() => setAddedFeedback(null), 2000);
  };

  const getPinStyle = (loc: LocationArea, isSelected: boolean) => {
    const status = locationStatuses[loc.id] || 'unexplored';
    if (isSelected) {
      return 'bg-blue-700 text-white ring-4 ring-blue-500/35 scale-110 z-20';
    }
    if (status === 'cleared') {
      return 'bg-emerald-700 text-white hover:bg-emerald-600 z-10';
    }
    if (status === 'explored') {
      return 'bg-amber-600 text-white hover:bg-amber-500 z-10';
    }
    return 'bg-slate-900/90 text-white hover:bg-blue-700 z-10';
  };

  if (!activeMap) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">No maps attached to this campaign yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Atlas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {campaign.maps.map((map) => (
            <button
              key={map.id}
              type="button"
              onClick={() => handleSelectMap(map.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeMap.id === map.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {map.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPins((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {showPins ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showPins ? 'Pins On' : 'Pins Off'}
          </button>

          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
              aria-label="Zoom out"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 select-none">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
              aria-label="Zoom in"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="p-2 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Map Canvas + Right Room Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-900 dark:text-slate-100">{activeMap.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activeMap.scale}</span>
            </div>
            <div className="flex items-center gap-3">
              <span>Unexplored: Dark</span>
              <span aria-hidden="true">·</span>
              <span>Explored: Amber</span>
              <span aria-hidden="true">·</span>
              <span>Cleared: Green</span>
            </div>
          </div>

          <div className="overflow-auto max-h-[72vh] bg-slate-100 dark:bg-slate-950 p-3">
            <div
              className="relative inline-block origin-top-left transition-transform duration-150"
              style={{ width: `${zoom * 100}%`, minWidth: '100%' }}
            >
              <img
                src={activeMap.imageUrl}
                alt={activeMap.name}
                referrerPolicy="no-referrer"
                className="w-full h-auto block rounded select-none"
              />

              {showPins &&
                mapLocations.map((loc) => {
                  const isSelected = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setSelectedLocationId(loc.id)}
                      title={`${loc.code}. ${loc.name}`}
                      style={{ left: `${loc.pin!.x}%`, top: `${loc.pin!.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[26px] h-[26px] px-1.5 rounded-full font-mono text-[11px] font-semibold tabular-nums shadow-md border border-white/80 transition-transform cursor-pointer flex items-center justify-center ${getPinStyle(
                        loc,
                        isSelected
                      )}`}
                    >
                      {loc.code}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>{activeMap.description}</span>
            <a
              href={activeMap.imageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 ml-3"
            >
              <Maximize2 className="w-3 h-3" />
              Full Image
            </a>
          </div>
        </div>

        {/* Inspector Drawer */}
        <aside className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5 xl:max-h-[82vh] xl:overflow-y-auto">
          {!selectedLocation ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{activeMap.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Reference floor plan for Keep Area 16 (Guild House). Switch to the Keep, Wilderness, or Caves of Chaos maps to inspect clickable encounter pins.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Area {selectedLocation.code} · {selectedLocation.zoneLabel}
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    Threat: {selectedLocation.dangerLevel}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">{selectedLocation.name}</h2>

                <div className="flex items-center gap-1 pt-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['unexplored', 'explored', 'cleared'] as LocationStatus[]).map((st) => {
                    const active = (locationStatuses[selectedLocation.id] || 'unexplored') === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onUpdateStatus(selectedLocation.id, st)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedLocation.readAloud && (
                <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Read Aloud</p>
                  {selectedLocation.readAloud}
                </div>
              )}

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedLocation.description}
              </p>

              {selectedLocation.trapsOrSecrets && (
                <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 rounded-lg p-3.5 text-xs leading-relaxed text-amber-950 dark:text-amber-200">
                  <p className="font-semibold mb-1">Traps & Secrets</p>
                  {selectedLocation.trapsOrSecrets}
                </div>
              )}

              {selectedLocation.creatures && selectedLocation.creatures.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Inhabitants</h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleSendToCombat(selectedLocation.creatures!, `${selectedLocation.code}. ${selectedLocation.name}`)
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md transition-colors whitespace-nowrap"
                    >
                      {addedFeedback === `${selectedLocation.code}. ${selectedLocation.name}` ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Added
                        </>
                      ) : (
                        <>
                          <Swords className="w-3.5 h-3.5" />
                          Send to Combat
                        </>
                      )}
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                    {selectedLocation.creatures.map((c, i) => (
                      <div key={i} className="py-2.5 space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {c.count}× {c.name}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                            AC {c.ac} · {c.hdOrLevel} · HP {c.hpNote || c.hp}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          AT {c.attacks} · Dmg {c.damage} · ML {c.morale}
                        </p>
                        {c.notes && <p className="text-xs text-slate-600 dark:text-slate-300">{c.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedLocation.treasure && (
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Treasure</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedLocation.treasure}
                  </p>
                </div>
              )}

              {selectedLocation.subRooms && selectedLocation.subRooms.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Keyed Rooms ({selectedLocation.subRooms.length})
                  </h3>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {selectedLocation.subRooms.map((room) => (
                      <div key={room.id} className="py-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400 mr-1.5">
                              #{room.code}
                            </span>
                            {room.name}
                          </span>
                          {room.creatures && room.creatures.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSendToCombat(room.creatures!, `Room ${room.code}: ${room.name}`)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                            >
                              {addedFeedback === `Room ${room.code}: ${room.name}` ? 'Added' : '+ Combat'}
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{room.summary}</p>
                        {room.treasure && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">Treasure:</span>{' '}
                            {room.treasure}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedLocation.dmNotes && (
                <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Module DM Notes</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedLocation.dmNotes}
                  </p>
                </div>
              )}

              <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label
                  htmlFor="atlas-dm-note"
                  className="block text-xs font-semibold text-slate-900 dark:text-slate-100"
                >
                  Your Campaign Notes
                </label>
                <textarea
                  id="atlas-dm-note"
                  rows={3}
                  value={locationNotes[selectedLocation.id] || ''}
                  onChange={(e) => onUpdateLocationNote(selectedLocation.id, e.target.value)}
                  placeholder="Track survivors, looted chests, or player reputation here..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40 resize-none"
                />
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
