import type {Player} from './index.js';
export interface InterfaceOptions {
 target?: string | HTMLElement;
 layout?: 'standard' | 'classic' | 'slimline' | 'coverflow';
 placement?: 'floating' | 'inline' | 'left' | 'right' | 'bottom';
 minimized?: boolean; autoHide?: boolean; ignoreUserConfig?: boolean;
 askToPlayOnLoad?: boolean; startMusicMessage?: string;
 theme?: 'classic' | 'ocean' | 'ember' | 'violet' | 'day';
 textSize?: number; highlight?: string; lyricPlacement?: string;
 volume?: number; muted?: boolean; loop?: boolean;
 allowedLayouts?: string[];
 controls?: {playlist?: boolean; settings?: boolean; visualizations?: boolean};
 /** 'auto' conservatively finds main content; an explicit selector takes priority. */
 contentTarget?: 'auto' | (string & {}); contentBackdropOpacity?: number;
 playlist?: Array<{url: string; name?: string; coverUrl?: string; lyrics?: string}>;
 visualizations?: {
   milkdrop?: {enabled?: boolean; mix?: 'solo'|'blend'|'cycle'; preset?: string; mode?: 'manual'|'timer'|'beat'; seconds?: number; beats?: number; morph?: number; order?: 'random'|'next'};
   enabled?: boolean; placement?: 'background' | 'foreground'; background?: object; renderResolution?: string; preset?: string; controls?: Record<string,string|number>};
}
export interface MountedPlayer {
 audio: Player['audio']; player: Player; root: ShadowRoot;
 setLayout(layout: string): Promise<boolean>; setPlacement(placement: string): boolean;
 configure(options: Partial<InterfaceOptions>): object;
 openVisualizations(): void; destroy(): void;
 readonly configuration: object;
 readonly contentTarget: HTMLElement | null;
 readonly contentDetectionReason: string;
 refreshContentTarget(): void;
}
export declare function mount(options?: InterfaceOptions): Promise<MountedPlayer>;
declare const ui: {mount: typeof mount; version: string};
export default ui;
