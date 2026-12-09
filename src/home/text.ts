// Toàn bộ chữ của màn hình home — sửa lời ở đây.
//   \n : xuống dòng     [[...]] : chữ nổi bật (vàng, phát sáng)     :heart: : icon (tên xem trong src/ui/Icon.tsx)

export const TITLE = { before: 'Mùng ', six: '6', after: 'Của Trăm' };

// Lời chào theo giờ trong ngày (giờ bắt đầu → câu chào). Lấy mốc gần nhất ≤ giờ hiện tại.
export const GREETINGS: [hour: number, text: string][] = [
    [0, 'Khuya gòi đó, bé ngủ sớm nhaaa :moon:'],
    [5, 'Chúc bé một ngày siu may mắn nàaa :sun:'],
    [11, 'Chúc bé buổi trưa ăn ngon nàaa :rice:'],
    [14, 'Chúc bé buổi chìu thiệt chill nàaa :cloud-sun:'],
    [18, 'Bé zề nhà chưaaa, nhớ cẩn thận nha :sunset:'],
    [22, 'Khuya gòi đó, bé ngủ sớm nhaaa :moon:'],
];

export function greeting(hour: number) {
    let text = GREETINGS[0][1];
    for (const [h, t] of GREETINGS) if (hour >= h) text = t;
    return text;
}

// Dòng đếm ngày. {days}: số ngày bên nhau, {left}: số ngày tới mùng 6, {months}: số tháng tròn
export const COUNTER = {
    normal: 'Bên nhau [[{days}]] ngày gòi nè · còn [[{left}]] ngày nữa là tới mùng 6 :heart:',
    tomorrow: 'Bên nhau [[{days}]] ngày gòi nè · [[mai]] là mùng 6 gòi đóoo :heart:',
    mung6: 'Tròn [[{months}]] tháng bên nhau gòi · [[{days}]] ngày thương bé lunnn :heart:',
};

// ---------------- Chế độ mùng 6 ----------------
export const MUNG6 = {
    banner: ':firework: Nay mùng 6 gòi nèee :firework:',
    envelope: 'Thư mùng 6 anh gửi bé nè',
    music: 'bgm.mp3', // đặt file nhạc riêng vào public/assets/audio/ rồi đổi tên ở đây
};

// Thư riêng cho từng tháng: khoá là "năm-tháng". Tháng nào chưa viết thì dùng LETTER_DEFAULT.
export const LETTERS: Record<string, { title: string; body: string }> = {
    // Tròn 6 tháng — dẫn bé tới món quà ở chương 3 (thư dài hơn nằm trong nông trại: src/themes/03-nong-trai/dialogue.ts)
    '2026-12': {
        title: 'Tròn 6 tháng gòi nè :heart-gold:',
        body: 'Mới đó mà tụi mình yêu nhau tròn [[6 tháng]] òi nàaa.\nCảm ơn bé đã ở cạnh anh suốt nửa năm qua nha :heart:\n\nMùng 6 này anh có làm quà cho bé nè :>>\nBé bấm vô [[Nông Trại Của Trăm]] để mở quà nhaaa.',
    },
};

export const LETTER_DEFAULT = {
    title: 'Mùng 6 zui zẻ nhaaa :heart-gold:',
    body: 'Thêm một tháng nữa anh được ở cạnh [[bé Trăm]] gòi nè.\nCảm ơn bé đã luôn ở đây,\ncùng anh đi qua mấy ngày nhỏ xíu xiu.\n\nNay có màn mới đó, bé chơi thử nhaaa :sparkles:',
    button: 'Yêu anhhh :heart-gold:',
};

// ---------------- Easter egg: bấm 6 lần vào chữ "6" ----------------
export const SECRET = {
    title: 'Ơ... bị bé phát hiện gòi :shy:',
    body: 'Số 6 là số anh thích nhất á,\nvì đó là ngày [[tụi mình bắt đầu]].\n\nCứ mỗi mùng 6 là anh lại thương bé thêm một chút nữa lunnn.',
    button: 'Biết rồi nhaaa :hearts:',
};

// ---------------- Ảnh polaroid theme sắp tới ----------------
export const TEASER = {
    title: 'Chương tiếp theo nè',
    soon: 'Mở vào mùng 6 · {date}',
    preparing: 'Anh đang làm nè :twinkle:',
};

// ---------------- Mở màn chơi bị lỗi (mất mạng lúc tải code màn) ----------------
export const LOAD_FAIL = {
    title: 'Ui, màn này chưa tải xong :<',
    body: 'Mạng hơi chập chờn nè bé. Mọi thứ bé đã chơi vẫn được giữ nguyên nha.',
    reload: 'Tải lại',
    home: 'Về nhà',
};

export const CLOUD_SAVE = {
    title: 'Bản lưu trò chơi',
    intro: 'Bé đăng nhập để vào Kabigon và tiếp tục bản lưu của mình nhé.',
    authUnavailable: 'Kabigon chưa kết nối được với dịch vụ đăng nhập.',
    username: 'Tên đăng nhập',
    password: 'Mật khẩu',
    signIn: 'Đăng nhập',
    signOut: 'Đăng xuất',
    signInFailed: 'Chưa đăng nhập được. Bé kiểm tra tên đăng nhập, mật khẩu và kết nối rồi thử lại nhé.',
    signOutFailed: 'Chưa đăng xuất được. Bé thử lại nhé.',
    loading: 'Đang kết nối…',
    loadingSave: 'Đang tìm bản lưu của bé…',
    first: 'Tài khoản này chưa có bản lưu. Bé có thể nhập tiến độ trên máy này hoặc bắt đầu chơi từ đầu.',
    import: 'Dùng bản lưu trên máy',
    newFarm: 'Bắt đầu chơi từ đầu',
    ready: 'Bản lưu của bé đã sẵn sàng.',
    play: 'Tiếp tục chơi',
    conflict: 'Bản trên máy và bản đã đồng bộ có tiến độ khác nhau. Bé chọn bản muốn tiếp tục. Bản còn lại sẽ được giữ dự phòng trên máy này.',
    useCloud: 'Dùng bản đã đồng bộ',
    useLocal: 'Dùng bản trên máy',
    fetchFailed: 'Chưa tải được bản lưu tài khoản. Bé thử lại sau khi kiểm tra kết nối nhé.',
    localFailed: 'Chưa ghi được bản lưu vào trình duyệt. Bé kiểm tra dung lượng lưu trữ rồi thử lại nhé.',
    localOnly: 'Đã lưu trên máy. Đang chờ đồng bộ.',
    missing: 'Bản lưu đã đồng bộ hiện không còn trên máy chủ. Tiến độ gần nhất vẫn còn trên thiết bị này.',
    retry: 'Thử lại',
    account: 'Tài khoản và bản lưu',
    accountTitle: (name: string) => `Bản lưu của ${name}`,
    giverHome: (name: string) => `Về góc của ${name}`,
    giverPlay: 'Vào game của anh',
    accountRole: 'Vai trò tài khoản',
    roles: { recipient: 'Bé', giver: 'Anh', unassigned: 'Chưa thiết lập' },
    mergeChapters: 'Nhập mốc hoàn thành từ máy này',
    deviceChapters: 'Máy này có các màn đã hoàn thành chưa được lưu vào tài khoản.',
    mergeHint: 'Các màn đã hoàn thành trên tài khoản sẽ được giữ trong cả hai trường hợp.',
};
