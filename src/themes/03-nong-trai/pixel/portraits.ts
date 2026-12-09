import type { NpcId } from '../data';
import { px, type Pix } from './art';

export type MascotMood = 'happy' | 'wow' | 'love' | 'wink';

const ink = '#493544', cream = '#fff2dd', pink = '#e99faa';
const eye = (p: Pix, x: number, y: number) => {
    p.ell(x, y, 1.5, 2.1, ink).dot(x, y - 1, '#fff9f0');
};
const cheeks = (p: Pix, y: number, color = pink) => {
    p.ell(11, y, 2.3, 1.1, color).ell(28, y, 2.3, 1.1, color);
};
const smile = (p: Pix, y: number) => {
    p.rows(16, y, ['s.....s', '.ss.ss.', '...s...'], { s: ink });
};
const eyes = (p: Pix, y: number) => { eye(p, 14, y); eye(p, 25, y); };

export function chickPortrait(mood: MascotMood) {
    return px(40, 40, p => {
        p.ell(13, 36, 2.5, 1.2, '#d68d47').ell(26, 36, 2.5, 1.2, '#d68d47');
        p.ell(9, 28, 4, 5, '#edac50').ell(30, 28, 4, 5, '#edac50');
        p.ell(20, 25, 13, 11, '#efb44f').ell(19, 23, 11, 10, '#ffda70');
        p.rect(12, 19, 8, 1, '#fff2a2').dot(11, 20, '#fff2a2');
        const mouth = mood === 'wow';
        p.ell(20, 28, mouth ? 2 : 3, mouth ? 2.8 : 1.7, '#b87148');
        p.rect(18, 27, 4, 1, '#ffb55f');
        cheeks(p, 27);
        if (mood === 'love') {
            for (const x of [12, 23]) p.rows(x, 22, ['h.h', 'hhh', '.h.'], { h: '#c96782' });
        } else if (mood === 'wink') {
            eye(p, 14, 23);
            p.rows(24, 22, ['.ee.', 'e..e'], { e: ink });
        } else eyes(p, 23);

        // Nón lá, hai lớp nan tre và dây vải.
        for (let y = 3; y <= 17; y++) {
            const half = Math.floor((y - 2) * 0.88);
            p.rect(19 - half, y, half * 2 + 1, 1, y > 14 ? '#dba66e' : '#eed397');
            p.dot(19 - half, y, '#af8257');
        }
        p.line(18, 5, 13, 14, '#fff2bd').line(21, 6, 26, 14, '#d7aa73');
        p.ell(20, 16, 14, 2.2, '#bb865a');
        p.rect(9, 15, 22, 1, '#ffe4a9').rect(12, 17, 16, 1, '#d79e66');
        p.line(11, 18, 10, 22, '#c69363').line(29, 18, 30, 22, '#c69363');
        p.dot(33, 15, '#dba66e');
    });
}

const drawNpc: Record<NpcId, (p: Pix) => void> = {
    bear: p => {
        p.ell(9, 11, 5, 5, '#a7705a').ell(30, 11, 5, 5, '#a7705a');
        p.ell(9, 11, 2.5, 2.7, '#e6b390').ell(30, 11, 2.5, 2.7, '#e6b390');
        p.ell(20, 23, 15, 13, '#ad785d').ell(19, 21, 13, 11, '#d69a6b');
        p.rect(14, 13, 10, 1, '#e7b585').dot(12, 14, '#e7b585');
        p.ell(20, 27, 7, 5, '#efd0ab').ell(20, 24, 2.5, 1.6, ink);
        eyes(p, 20); cheeks(p, 25, '#d89480'); smile(p, 27);
    },
    rabbit: p => {
        p.ell(12, 11, 4.2, 9, '#dac2b1').ell(27, 11, 4, 9, '#dac2b1');
        p.ell(12, 10, 3.5, 7.6, cream).ell(27, 10, 3, 7.4, cream);
        p.ell(12, 10, 1.6, 5.6, pink).ell(27, 10, 1.6, 5.6, pink);
        p.ell(20, 25, 13, 11, '#dfc6b6').ell(19, 24, 12, 9, cream);
        p.rect(14, 17, 8, 1, '#fff9ed');
        eyes(p, 23); cheeks(p, 27); smile(p, 28);
        p.rect(19, 25, 2, 1, '#c67c89');
        p.rows(27, 16, ['c...c', 'ccccc', 'c...c'], { c: '#d78da6' }).dot(29, 17, '#f5bfd2');
    },
    cat: p => {
        for (let y = 6; y < 19; y++) {
            p.rect(7, y, Math.floor((y - 4) * 0.8), 1, '#5b4963');
            p.rect(33 - Math.floor((y - 4) * 0.8), y, Math.floor((y - 4) * 0.8), 1, '#4a4054');
        }
        p.line(9, 10, 12, 16, '#b77b97').line(30, 10, 27, 16, '#b77b97');
        p.ell(20, 24, 14, 12, '#423749').ell(19, 22, 12, 9, '#584963');
        p.rect(14, 15, 9, 1, '#6f5974');
        for (const x of [14, 25]) p.ell(x, 22, 2.5, 2.8, '#c8d98a').rect(x, 20, 1, 5, ink).dot(x + 1, 21, '#fff6d4');
        p.dot(20, 26, pink);
        p.line(8, 26, 11, 27, '#bba3ba').line(8, 29, 11, 29, '#bba3ba');
        p.line(28, 27, 31, 26, '#bba3ba').line(28, 29, 31, 29, '#bba3ba');
        smile(p, 29);
    },
    duck: p => {
        p.ell(20, 24, 13, 12, '#dccbc6').ell(19, 22, 12, 10, cream);
        p.ell(19, 12, 13, 5, '#bc6a79').ell(18, 11, 12, 4.2, '#de8c98');
        p.rect(10, 14, 18, 1, '#f7c3b9').dot(13, 10, '#fff0dc').dot(19, 9, '#fff0dc').dot(25, 10, '#fff0dc');
        eyes(p, 22); cheeks(p, 26);
        p.ell(20, 28, 6, 3, '#ce864e').ell(19, 27, 5, 2, '#ffb862');
        p.rect(16, 28, 8, 1, '#dc9456');
    },
    kabigon: p => {
        for (let y = 5; y < 17; y++) {
            const w = Math.floor((y - 3) * 0.75);
            p.rect(7, y, w, 1, '#6a91a5').rect(32 - w, y, w, 1, '#63859e');
        }
        p.ell(20, 23, 15, 13, '#5e829a').ell(18, 21, 12, 11, '#78a3b8');
        p.ell(20, 26, 11, 8, '#dbc7af').ell(19, 25, 10, 6, cream);
        for (const x of [12, 23]) p.rows(x, 23, ['s...s', '.sss.'], { s: ink });
        cheeks(p, 27, '#db9d9b'); smile(p, 28);
    },
    corgi: p => {
        for (let y = 4; y < 18; y++) {
            const w = Math.floor((y - 2) * 0.8);
            p.rect(8, y, w, 1, '#c38765').rect(32 - w, y, w, 1, '#c38765');
        }
        p.line(10, 8, 13, 15, pink).line(30, 8, 26, 16, pink);
        p.ell(20, 24, 14, 12, '#c88b66').ell(19, 22, 12, 10, '#efb782');
        p.ell(20, 29, 10, 6, cream).ell(19, 19, 2.3, 5, cream);
        eyes(p, 22); cheeks(p, 27);
        p.ell(20, 27, 2.1, 1.2, ink).ell(20, 30, 2, 1.3, '#db8999');
    },
};

export const npcPortrait = (npc: NpcId) => px(40, 40, drawNpc[npc]);
