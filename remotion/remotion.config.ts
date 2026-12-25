import {Config} from '@remotion/cli/config';

// Salida pensada para vertical 1080x1920 (Shorts / Reels / TikTok).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(6);
// En Windows con GPU NVIDIA/AMD suele funcionar 'angle' (D3D11). Si falla, usar 'swangle'.
Config.setChromiumOpenGlRenderer('angle');
