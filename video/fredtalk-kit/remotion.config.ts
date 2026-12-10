import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(4);
// 如果本机没有自动下载的 Chrome，可用环境变量指定：REMOTION_CHROME=/path/to/chrome
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
