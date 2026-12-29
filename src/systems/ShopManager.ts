import type { InventoryItem } from './PlayerState';

export interface ShopItem extends InventoryItem {
  price: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'steel_sword', name: '青锋剑', quantity: 1, type: 'weapon', attack: 10, price: 80 },
  { id: 'leather_armor', name: '软猬甲', quantity: 1, type: 'armor', defense: 4, price: 60 },
  { id: 'healing_herb', name: '金疮药', quantity: 1, type: 'consumable', heal: 25, price: 15 },
];

export class ShopManager {
  getItems(): ShopItem[] {
    return SHOP_ITEMS.map((item) => ({ ...item }));
  }
}
