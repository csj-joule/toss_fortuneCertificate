import React from "react";
import ReactDOM from "react-dom/client";
import TodayFortunePage from "./pages/index";

// 로컬 프리뷰 전용 진입점입니다.
// 실제 앱인토스(create-ait-app) 프로젝트는 Granite 프레임워크가 라우팅/엔트리를 자동 구성하므로
// 이 파일은 옮기지 않고, src/pages/index.tsx 만 그대로 붙여넣으면 됩니다.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TodayFortunePage />
  </React.StrictMode>
);
