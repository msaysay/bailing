import '@fontsource/noto-sans-sc/chinese-simplified-400.css';
import '@fontsource/noto-sans-sc/chinese-simplified-700.css';
import '@fontsource/noto-sans-sc/chinese-simplified-900.css';
import '@fontsource/noto-sans-sc/latin-400.css';
import '@fontsource/noto-sans-sc/latin-700.css';
import '@fontsource/zcool-qingke-huangyou/chinese-simplified-400.css';
import '@fontsource/zcool-qingke-huangyou/latin-400.css';
import '@fontsource/ma-shan-zheng/chinese-simplified-400.css';
import '@fontsource/ma-shan-zheng/latin-400.css';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/oswald/latin-700.css';
import '@fontsource/orbitron/latin-500.css';
import {useEffect} from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';

// 中文字体按 unicode-range 分片：页面上用到的字才会下载。
// 因此每一帧布局后都等一次 document.fonts.ready，避免新出现的字用回退字体渲染。
export const useFontsReady = () => {
  const frame = useCurrentFrame();
  useEffect(() => {
    const h = delayRender('fonts@' + frame);
    void document.body.offsetHeight;
    const t = setTimeout(() => {
      document.fonts.ready.then(() => continueRender(h), () => continueRender(h));
    }, 0);
    return () => { clearTimeout(t); continueRender(h); };
  }, [frame]);
};
