import { createContext } from 'react';

// Vai trò tài khoản đang chơi (app_metadata.kabigon_role, do Supabase cấp phía máy chủ; người chơi không tự sửa được).
// null = chưa đăng nhập / chưa có vai trò / chạy dev không có tài khoản.
// giver: mở menu cheat trên bản phát + tạo mã quà online. recipient: đổi được mã quà online.
export type AccountRoleId = 'recipient' | 'giver';
export const AccountRole = createContext<AccountRoleId | null>(null);
