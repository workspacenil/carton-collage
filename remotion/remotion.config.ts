import {Config} from '@remotion/cli/config';

// Salida pensada para horizontal 1920x1080 (formato principal); la composicion vertical
// 1080x1920 (Shorts / Reels / TikTok) usa la misma configuracion.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(6);
// En Windows con GPU NVIDIA/AMD suele funcionar 'angle' (D3D11). Si falla, usar 'swangle'.
Config.setChromiumOpenGlRenderer('angle');
