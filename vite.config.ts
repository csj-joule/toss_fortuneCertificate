import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// 로컬 프리뷰 전용 설정입니다. 실제 앱인토스(create-ait-app) 프로젝트에는
// Granite 프레임워크의 자체 번들 설정을 사용하므로 이 파일은 옮기지 않아도 됩니다.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
