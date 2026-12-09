import { createContext } from 'react';

// Bản phát (production) chỉ mở menu cheat cho tài khoản có app_metadata.kabigon_role = 'giver'.
// Role do Supabase cấp phía máy chủ; người chơi không tự sửa được.
export const CheatAccess = createContext(false);
