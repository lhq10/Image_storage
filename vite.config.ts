
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Thay 'ten-repository' bằng tên repository của bạn trên GitHub
  // Nếu bạn dùng tên repo là 'my-moments' thì base sẽ là '/my-moments/'
  // Để an toàn và linh hoạt nhất, ta dùng './'
  base: './Image_storage/',
});
