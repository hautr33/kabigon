import { daysBetween, today } from '../../core/dates';
import { qaParam } from '../../core/qa';
import { SECRETS, type CropId, type DecorId } from './data';

// 6 mùa của nông trại, theo lịch thật: mùa 1 mở ngày 06/12/2026 (tròn 6 tháng), cứ mùng 6 tháng sau mở mùa kế tiếp.
// 06/06/2027 là tròn 1 năm: mọi mùa đã mở, có thư tròn 1 năm.
// Mỗi mùa mở: một loại cây mới, một món trang trí theo mùa, một lá thư, 6 trái tim mới trên Cây Thương Thương
// và một mục tiêu mùa (thu hoạch đủ cây của mùa đó).
//
// Thử nghiệm qua URL:  ?farmseason=3  → giả làm đang ở mùa 4 (đếm từ 0)  ·  ?date=2027-02-06 cũng được
export const SEASON_COUNT = 6;
const FIRST = { year: 2026, month: 12, day: 6 };

export type SeasonId = 'winter' | 'tet' | 'spring' | 'sunny' | 'fruit' | 'summer';
export type Weather = 'snow' | 'mai' | 'peach' | 'none';
export type SeasonDef = {
    id: SeasonId;
    crop: CropId;
    decor: DecorId;
    weather: Weather;
    goal: number; // thu hoạch đủ bấy nhiêu cây của mùa → nhận thưởng mùa
    reward: { coins: number; hearts: number };
};

export const SEASONS: SeasonDef[] = [
    { id: 'winter', crop: 'cabbage', decor: 'xmas', weather: 'snow', goal: 30, reward: { coins: 600, hearts: 6 } },
    { id: 'tet', crop: 'mum', decor: 'mai', weather: 'mai', goal: 30, reward: { coins: 900, hearts: 6 } },
    { id: 'spring', crop: 'tulip', decor: 'balloons', weather: 'peach', goal: 30, reward: { coins: 1200, hearts: 6 } },
    { id: 'sunny', crop: 'blueberry', decor: 'bike', weather: 'none', goal: 40, reward: { coins: 1500, hearts: 6 } },
    { id: 'fruit', crop: 'pineapple', decor: 'hammock', weather: 'none', goal: 24, reward: { coins: 2000, hearts: 6 } },
    { id: 'summer', crop: 'lavender', decor: 'telescope', weather: 'none', goal: 30, reward: { coins: 2500, hearts: 12 } },
];

const fs = qaParam('farmseason'); // chỉ dev / build QA
const FORCE_SEASON = fs !== null && fs !== '' && Number.isFinite(Number(fs)) ? Math.max(0, Math.min(SEASON_COUNT, Math.floor(Number(fs)))) : null;

// Ngày mở mùa k (k = 6 là tròn 1 năm)
export const seasonStart = (k: number) => new Date(FIRST.year, FIRST.month - 1 + k, FIRST.day);

// Đã tới mùa nào (0..5). Trước ngày mở nông trại vẫn tính là mùa 0.
export function seasonIndex(now: Date = today()): number {
    if (FORCE_SEASON !== null) return Math.min(FORCE_SEASON, SEASON_COUNT - 1);
    let k = 0;
    for (let i = 1; i < SEASON_COUNT; i++) if (daysBetween(seasonStart(i), now) >= 0) k = i;
    return k;
}

// Đã tròn 1 năm chưa (06/06/2027)
export function yearDone(now: Date = today()): boolean {
    if (FORCE_SEASON !== null) return FORCE_SEASON >= SEASON_COUNT;
    return daysBetween(seasonStart(SEASON_COUNT), now) >= 0;
}

// Ngày thứ mấy của mùa hiện tại (1..) và còn bao nhiêu ngày nữa tới mùa sau (0 = mùa cuối đã xong)
export function seasonProgress(now: Date = today()) {
    const k = seasonIndex(now);
    const start = seasonStart(k), next = seasonStart(k + 1);
    return { k, day: Math.max(1, daysBetween(start, now) + 1), length: daysBetween(start, next), left: Math.max(0, daysBetween(now, next)) };
}

// Số ngày đã bên nông trại (kể từ 06/12/2026, ngày đầu = 1)
export const farmDay = (now: Date = today()) => Math.max(1, daysBetween(seasonStart(0), now) + 1);

// Mùa mở cây trồng / đồ trang trí (undefined = có sẵn từ đầu)
export const seasonOfCrop = (c: CropId) => { const k = SEASONS.findIndex((s) => s.crop === c); return k < 0 ? undefined : k; };
export const seasonOfDecor = (d: DecorId) => { const k = SEASONS.findIndex((s) => s.decor === d); return k < 0 ? undefined : k; };

// Tết (trứng màu): 0 = đêm giao thừa, 1..3 = mùng 1..3; -1 = không phải Tết. ?date=2027-02-05 để thử.
export function tetDay(now: Date = today()): number {
    const [y, m, d] = SECRETS.tet.eve;
    const k = daysBetween(new Date(y, m - 1, d), now);
    return k >= 0 && k < SECRETS.tet.days ? k : -1;
}

// ---------------- Số ngẫu nhiên theo ngày (cùng một ngày luôn ra cùng kết quả) ----------------
export function seededRand(key: string) {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    return () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    };
}

// ---------------- Thời tiết trong ngày ----------------
// Mưa: tự tưới cả ruộng. Mùa Đông ít mưa hơn (đã có tuyết rơi). ?farmweather=rain để thử.
export type DayWeather = 'sunny' | 'cloudy' | 'rain';
const FW = qaParam('farmweather'); // chỉ dev / build QA
export function dayWeather(day: string, season: number, chance: { rain: number; cloudy: number }): DayWeather {
    if (FW === 'sunny' || FW === 'cloudy' || FW === 'rain') return FW;
    const r = seededRand(`weather-${day}`)();
    const rain = season === 0 ? chance.rain / 2 : chance.rain;
    return r < rain ? 'rain' : r < rain + chance.cloudy ? 'cloudy' : 'sunny';
}
