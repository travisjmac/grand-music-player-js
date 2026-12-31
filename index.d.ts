export interface PlayerOptions {
 audio?: HTMLAudioElement | HTMLVideoElement;
 target?: HTMLElement;
 askToPlayOnLoad?: boolean;
 startMusicMessage?: string;
}
export interface Beat { count: number; strength: number; time: number; }
export interface Player {
 audio: HTMLAudioElement | HTMLVideoElement;
 play(file: Blob, options?: {autoplay?: boolean}): Promise<boolean>;
 clear(): void;
 getAnalyser(): AnalyserNode | null;
 onBeat(callback: (beat: Beat) => void): () => void;
 destroy(): void;
}
export declare function GrandMusicPlayer(options?: PlayerOptions): Player;
export declare namespace GrandMusicPlayer { const version: string; }
export default GrandMusicPlayer;
