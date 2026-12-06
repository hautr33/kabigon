import { Icon, ProgressStar } from '../../ui/Icon';
import { TREE } from './data';
import { useFarm } from './store';

// Tách khỏi FarmGame để trang home không phải tải cả game nông trại (FarmGame tải lười khi bé bấm vào)
export const FARM_LEVEL_ID = 'nong-trai';

// Tiến độ dưới ảnh polaroid ở home: số trái tim đã hái trên Cây Thương Thương (6 mùa · 36 trái; đủ 6 trái đầu thì có ngôi sao)
export function FarmProgress() {
    const n = useFarm((s) => Math.min(s.tree.picked, TREE.total));
    return (
        <span className="pol-hearts">
            <Icon name="heart" />{n}/{TREE.total}
            {n >= TREE.hearts && <span className="pol-stars"><ProgressStar filled /></span>}
        </span>
    );
}
