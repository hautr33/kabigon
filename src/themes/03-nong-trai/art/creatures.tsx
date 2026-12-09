import type { NpcId } from '../data';
import { chickPortrait, npcPortrait, type MascotMood } from '../pixel/portraits';

export type { MascotMood };

const mascotUrls = new Map<MascotMood, string>();
const npcUrls = new Map<NpcId, string>();

export function Mascot({ mood = 'happy', className = '' }: { mood?: MascotMood; className?: string }) {
    let url = mascotUrls.get(mood);
    if (!url) {
        url = chickPortrait(mood).toDataURL();
        mascotUrls.set(mood, url);
    }
    return <img src={url} alt="" className={`fm-mascot fm-preview-pixel ${className}`} />;
}

export function NpcPortrait({ npc, className = 'fm-npc' }: { npc: NpcId; className?: string }) {
    let url = npcUrls.get(npc);
    if (!url) {
        url = npcPortrait(npc).toDataURL();
        npcUrls.set(npc, url);
    }
    return <img src={url} alt="" className={`${className} fm-preview-pixel`} />;
}
