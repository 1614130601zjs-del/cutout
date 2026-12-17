# Cutout

轻量级浏览器 AI 抠图工具。图片在用户设备的浏览器中完成推理，不会上传到本项目的服务器，也不需要自建推理 API。

## 本地开发

```bash
npm install
npm run dev
```

## Cloudflare Pages

- Framework preset: `Vite`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

连接 GitHub 仓库后，推送到 `main` 即可触发部署。

## 使用说明

首次使用会从 IMG.LY 的静态资源 CDN 下载 ONNX/WASM 模型文件（约数十 MB），浏览器会缓存这些文件。图片推理在本地设备执行；首次加载模型需要网络连接。

当前使用 `@imgly/background-removal` 的量化模型配置，导出格式为支持透明通道的 PNG。手机性能和可用内存会影响处理速度；超大图片可能需要更强的设备。

## 许可说明

本项目使用的 `@imgly/background-removal` 采用 AGPL-3.0 许可。使用、修改或公开部署时，请一并遵守其许可条款，并查看模型及相关资源的各自许可。
