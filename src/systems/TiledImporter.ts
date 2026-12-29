import Phaser from 'phaser';
export interface TiledObject { id: number; x: number; y: number; width: number; height: number; name?: string; type?: string; }
export interface TiledLayer { name: string; type: string; objects?: TiledObject[]; }
export interface TiledMapData { type: string; width: number; height: number; tilewidth: number; tileheight: number; layers: TiledLayer[]; }

export function getCollisionRects(map: TiledMapData): Phaser.Geom.Rectangle[] {
  return map.layers
    .filter((layer) => layer.type === 'objectgroup' && layer.name === 'collision')
    .flatMap((layer) => (layer.objects ?? []).map((object) => new Phaser.Geom.Rectangle(object.x, object.y, object.width, object.height)));
}

