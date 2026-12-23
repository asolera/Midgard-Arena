import { AlertTriangle, Coins, X } from 'lucide-react';
import { ITEMS_DB } from '../database';
import { formatItemWithRefine } from '../formulas';
import { ItemDef, PlayerCharacter } from '../types';

export interface PendingSellRequest {
  itemId: number;
  quantity: number;
  refine?: number;
  cards?: number[];
}

export function requiresSellConfirmation(item: ItemDef | undefined): boolean {
  if (!item) return false;
  return item.category === 'equip' || item.category === 'card';
}

function getItemKindLabel(item: ItemDef): string {
  if (item.category === 'card') return 'Carta';
  if (item.equipSlot === 'ammo') return 'Flechas';
  if (item.equipSlot === 'weapon') return 'Arma';
  return 'Equipamento';
}

interface SellConfirmModalProps {
  pending: PendingSellRequest | null;
  characters: PlayerCharacter[];
  overchargePct?: number;
  onCancel: () => void;
  onConfirm: (itemId: number, quantity: number, refine?: number, cards?: number[]) => void;
}

export function SellConfirmModal({
  pending,
  characters,
  overchargePct = 0,
  onCancel,
  onConfirm,
}: SellConfirmModalProps) {
  if (!pending) return null;
  const item = ITEMS_DB[pending.itemId];
  if (!item) return null;

  const unitSellPrice =
    overchargePct > 0 ? Math.floor((item.sellPrice * (100 + overchargePct)) / 100) : item.sellPrice;
  const totalZeny = unitSellPrice * pending.quantity;
  const kindLabel = getItemKindLabel(item);
  const socketedCards = pending.cards ?? [];
  const equippedAsAmmoBy =
    item.equipSlot === 'ammo'
      ? characters.filter((c) => c.equipment.ammo === item.id).map((c) => c.name)
      : [];

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-lg border-2 border-amber-400/80 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center justify-between border-b border-amber-500/40 bg-gradient-to-r from-[#332012] via-[#472a15] to-[#332012] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            <h3 className="font-display text-xs font-bold tracking-widest text-[#fff3d6]">
              CONFIRMAR VENDA DE {kindLabel.toUpperCase()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[#c8a15a]/40 bg-[#241b13] p-1 text-[#e2cfa9] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <p className="text-xs text-[#e2cfa9]">
            Tem certeza que deseja vender este item? Esta ação não pode ser desfeita.
          </p>

          <div className="flex items-center gap-3 rounded border border-[#c8a15a]/35 bg-[#130f0c] p-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#f0c774]/45 bg-[#1f1812]">
              <img
                src={item.icon}
                alt={item.name}
                className="h-7 w-7 [image-rendering:pixelated]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-sm font-extrabold text-[#fff5e2]">
                  {formatItemWithRefine(item.name, pending.refine, socketedCards)}
                </span>
                <span className="font-mono-num rounded bg-[#2a2016] px-1.5 py-0.5 text-[10px] font-extrabold text-[#fde68a]">
                  x{pending.quantity}
                </span>
                <span className="rounded bg-amber-950/85 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                  {kindLabel}
                </span>
                {item.category === 'equip' && (
                  <span className="font-mono-num rounded border border-[#c8a15a]/35 bg-[#221a12] px-1.5 py-0.5 text-[9px] font-bold text-[#d6c29f]">
                    Nv Mín {item.reqLevel ?? 1}
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-num text-xs font-bold text-[#fde68a]">
                <Coins className="h-3.5 w-3.5 text-amber-300" />
                Valor total: +{totalZeny.toLocaleString()} Zeny
                {overchargePct > 0 && (
                  <span className="rounded bg-emerald-950/90 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-300">
                    Overcharge +{overchargePct}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {socketedCards.length > 0 && (
            <div className="flex items-start gap-2 rounded border border-purple-500/55 bg-purple-950/45 px-3 py-2 text-[11px] text-purple-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-300" />
              <span>
                <strong>Cartas equipadas:</strong>{' '}
                {socketedCards.map((cid) => ITEMS_DB[cid]?.name ?? `Card #${cid}`).join(', ')} serão perdidas ao vender!
              </span>
            </div>
          )}

          {equippedAsAmmoBy.length > 0 && (
            <div className="flex items-start gap-2 rounded border border-red-500/55 bg-red-950/55 px-3 py-2 text-[11px] text-red-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
              <span>
                <strong>Atenção:</strong> esta flecha está atualmente equipada por{' '}
                <strong>{equippedAsAmmoBy.join(', ')}</strong>!
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md border border-[#c8a15a]/45 bg-[#231b14] py-2 text-xs font-bold text-[#d5c3a4] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() =>
                onConfirm(pending.itemId, pending.quantity, pending.refine, pending.cards)
              }
              className="flex items-center justify-center gap-1.5 rounded-md border-2 border-amber-300 bg-gradient-to-b from-amber-600 to-amber-800 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:brightness-110 cursor-pointer"
            >
              <Coins className="h-3.5 w-3.5" />
              Vender (+{totalZeny.toLocaleString()}z)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
