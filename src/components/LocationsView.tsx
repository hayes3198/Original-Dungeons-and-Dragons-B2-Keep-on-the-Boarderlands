import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Search, Swords } from 'lucide-react';
import { Campaign, CreatureStatBlock, LocationRegion, LocationStatus } from '../types';

interface LocationsViewProps {
  campaign: Campaign;
  locationStatuses: Record<string, LocationStatus>;
  locationNotes: Record<string, string>;
  onUpdateStatus: (locationId: string, status: LocationStatus) => void;
  onUpdateLocationNote: (locationId: string, note: string) => void;
  onAddCreaturesToCombat: (creatures: CreatureStatBlock[], sourceLabel: string) => void;
  onJumpToMap: (mapId: string) => void;
}

export const LocationsView: React.FC<LocationsViewProps> = ({
  campaign,
  locationStatuses,
  locationNotes,
  onUpdateStatus,
  onUpdateLocationNote,
  onAddCreaturesToCombat,
  onJumpToMap,
}) => {
  const [regionFilter, setRegionFilter] = useState<'all' | LocationRegion>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LocationStatus>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(campaign.locations[0]?.id || '');
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaign.locations.filter((loc) => {
      if (regionFilter !== 'all' && loc.region !== regionFilter) return false;
      const st = locationStatuses[loc.id] || 'unexplored';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        loc.code,
        loc.name,
        loc.zoneLabel,
        loc.description,
        loc.treasure || '',
        loc.trapsOrSecrets || '',
        loc.dmNotes || '',
        ...(loc.creatures?.map((c) => `${c.name} ${c.notes || ''}`) || []),
        ...(loc.subRooms?.map((r) => `${r.code} ${r.name} ${r.summary} ${r.treasure || ''} ${r.trapsOrSecrets || ''}`) ||
          []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [campaign.locations, regionFilter, statusFilter, locationStatuses, query]);

  const activeLocation = useMemo(
    () => filteredLocations.find((l) => l.id === selectedId) || filteredLocations[0],
    [filteredLocations, selectedId]
  );

  const handleCombatAdd = (creatures: CreatureStatBlock[], label: string) => {
    onAddCreaturesToCombat(creatures, label);
    setAddedKey(label);
    setTimeout(() => setAddedKey(null), 2000);
  };

  const regionLabel = (region: LocationRegion) => {
    if (region === 'keep') return 'The Keep';
    if (region === 'wilderness') return 'Wilderness';
    return 'Caves of Chaos';
  };

  return (
    <div className="space-y-4">
      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: `All (${campaign.locations.length})` },
                { id: 'keep', label: 'The Keep' },
                { id: 'wilderness', label: 'Wilderness' },
                { id: 'caves', label: 'Caves of Chaos' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  regionFilter === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by exploration status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | LocationStatus)}
            className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
          >
            <option value="all">All Statuses</option>
            <option value="unexplored">Unexplored</option>
            <option value="explored">Explored</option>
            <option value="cleared">Cleared</option>
          </select>
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rooms, monsters, loot (e.g. Medusa, 7b, Wand)..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40"
          />
        </div>
      </div>

      {/* Master-Detail Split */}
      {filteredLocations.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">No matching locations found</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Clear your search filter or switch regions to browse all keyed areas.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRegionFilter('all');
              setStatusFilter('all');
            }}
            className="mt-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Index List */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden lg:max-h-[76vh] lg:overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredLocations.map((loc) => {
              const status = locationStatuses[loc.id] || 'unexplored';
              const isSelected = activeLocation?.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedId(loc.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                        {loc.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{regionLabel(loc.region)}</span>
                      {loc.subRooms && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{loc.subRooms.length} rooms</span>
                        </>
                      )}
                    </div>
                    <p
                      className={`text-sm font-medium mt-0.5 truncate ${
                        isSelected ? 'text-blue-950 dark:text-blue-100' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {loc.name}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-medium capitalize shrink-0 pt-0.5 ${
                      status === 'cleared'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : status === 'explored'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {status}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Room Dossier */}
          {activeLocation && (
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                      Area {activeLocation.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{regionLabel(activeLocation.region)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLocation.zoneLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Threat: {activeLocation.dangerLevel}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{activeLocation.name}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeLocation.mapId && (
                    <button
                      type="button"
                      onClick={() => onJumpToMap(activeLocation.mapId!)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      View on Map
                    </button>
                  )}
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    {(['unexplored', 'explored', 'cleared'] as LocationStatus[]).map((st) => {
                      const active = (locationStatuses[activeLocation.id] || 'unexplored') === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateStatus(activeLocation.id, st)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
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
              </div>

              {activeLocation.readAloud && (
                <div className="bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">Read Aloud to Players</p>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeLocation.readAloud}
                  </p>
                </div>
              )}

              <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeLocation.description}
              </p>

              {activeLocation.trapsOrSecrets && (
                <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 rounded-lg p-4 space-y-1">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">Traps & Secrets</p>
                  <p className="text-sm text-amber-900 dark:text-amber-100 leading-relaxed">
                    {activeLocation.trapsOrSecrets}
                  </p>
                </div>
              )}

              {/* Direct Creatures Table */}
              {activeLocation.creatures && activeLocation.creatures.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Creatures & NPCs ({activeLocation.creatures.length} groups)
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        handleCombatAdd(activeLocation.creatures!, `${activeLocation.code}. ${activeLocation.name}`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {addedKey === `${activeLocation.code}. ${activeLocation.name}` ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Added to Combat
                        </>
                      ) : (
                        <>
                          <Swords className="w-3.5 h-3.5" />
                          Send All to Combat
                        </>
                      )}
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2.5 px-3 font-medium">Creature</th>
                          <th className="py-2.5 px-2 font-medium text-right">Qty</th>
                          <th className="py-2.5 px-2 font-medium text-right">AC</th>
                          <th className="py-2.5 px-2 font-medium">HD/Lvl</th>
                          <th className="py-2.5 px-2 font-medium text-right">HP</th>
                          <th className="py-2.5 px-2 font-medium">Damage</th>
                          <th className="py-2.5 px-2 font-medium text-right">ML</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {activeLocation.creatures.map((c, idx) => (
                          <tr key={idx} className="align-top">
                            <td className="py-2.5 px-3">
                              <p className="font-medium text-slate-900 dark:text-slate-100">{c.name}</p>
                              {c.notes && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{c.notes}</p>
                              )}
                            </td>
                            <td className="py-2.5 px-2 font-mono tabular-nums text-right">{c.count}</td>
                            <td className="py-2.5 px-2 font-mono tabular-nums text-right">{c.ac}</td>
                            <td className="py-2.5 px-2 font-mono tabular-nums">{c.hdOrLevel}</td>
                            <td className="py-2.5 px-2 font-mono tabular-nums text-right">{c.hpNote || c.hp}</td>
                            <td className="py-2.5 px-2 font-mono tabular-nums">{c.damage}</td>
                            <td className="py-2.5 px-2 font-mono tabular-nums text-right">{c.morale}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeLocation.treasure && (
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Treasure & Rewards</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeLocation.treasure}
                  </p>
                </div>
              )}

              {/* Keyed Sub-Rooms (for Caves of Chaos A-K) */}
              {activeLocation.subRooms && activeLocation.subRooms.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    Keyed Dungeon Rooms ({activeLocation.subRooms.length})
                  </h3>

                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {activeLocation.subRooms.map((room) => (
                      <div key={room.id} className="py-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400 mr-2">
                              Room {room.code}.
                            </span>
                            {room.name}
                          </h4>
                          {room.creatures && room.creatures.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleCombatAdd(room.creatures!, `Room ${room.code}: ${room.name}`)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-md transition-colors whitespace-nowrap shrink-0"
                            >
                              {addedKey === `Room ${room.code}: ${room.name}` ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  Added to Combat
                                </>
                              ) : (
                                <>
                                  <Swords className="w-3.5 h-3.5" />
                                  Send to Combat
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{room.summary}</p>

                        {room.creatures && room.creatures.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {room.creatures.map((c, ci) => (
                              <div
                                key={ci}
                                className="flex flex-wrap items-baseline justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-950/60 px-3 py-2 rounded-md border border-slate-200/70 dark:border-slate-800"
                              >
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                  {c.count}× {c.name}
                                  {c.notes ? (
                                    <span className="font-normal text-slate-500 dark:text-slate-400"> — {c.notes}</span>
                                  ) : null}
                                </span>
                                <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
                                  AC {c.ac} · {c.hdOrLevel} · HP {c.hpNote || c.hp} · Dmg {c.damage} · ML {c.morale}
                                  {c.xpEach ? ` · ${c.xpEach} XP` : ''}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {room.trapsOrSecrets && (
                          <p className="text-xs text-amber-800 dark:text-amber-300">
                            <span className="font-semibold">Trap / Secret:</span> {room.trapsOrSecrets}
                          </p>
                        )}
                        {room.treasure && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">Treasure:</span>{' '}
                            {room.treasure}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeLocation.dmNotes && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Module Tactical Notes</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeLocation.dmNotes}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                <label
                  htmlFor="loc-custom-notes"
                  className="block text-xs font-semibold text-slate-900 dark:text-slate-100"
                >
                  Personal DM Notes for Area {activeLocation.code}
                </label>
                <textarea
                  id="loc-custom-notes"
                  rows={3}
                  value={locationNotes[activeLocation.id] || ''}
                  onChange={(e) => onUpdateLocationNote(activeLocation.id, e.target.value)}
                  placeholder="Write changes to monster numbers, traps sprung, or alliances made..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/40 resize-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
