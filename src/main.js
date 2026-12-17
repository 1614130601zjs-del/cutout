import { removeBackground } from '@imgly/background-removal';
import './style.css';

const app = document.querySelector('#app');
let sourceUrl = '';
let resultUrl = '';
let currentName = 'cutout.png';
let busy = false;

app.innerHTML = `
  <main class="shell">
    <header class="topbar"><a class="brand" href="/">CUTOUT<span>.</span></a><span class="local-tag">LOCAL PROCESSING</span></header>
    <section class="intro">
      <p class="eyebrow">SIMPLE AI TOOL</p>
      <h1>去掉背景，<span>留下主体。</span></h1>
      <p class="sub">简单、快速的 AI 一键抠图。图片在当前设备的浏览器中处理。</p>
    </section>
    <section class="workspace">
      <div class="upload" id="dropzone">
        <input id="file" type="file" accept="image/png,image/jpeg,image/webp" hidden />
        <div class="upload-mark">＋</div>
        <strong>选择一张图片</strong>
        <span>也可以将图片拖到这里</span>
        <button class="button primary" id="choose">上传图片</button>
        <small>支持 JPG、PNG、WebP</small>
      </div>
      <div class="editor hidden" id="editor">
        <div class="preview-grid">
          <div class="preview-card"><div class="preview-head">原图</div><div class="preview image-stage"><img id="original" alt="原始图片" /></div></div>
          <div class="preview-card"><div class="preview-head">抠图结果</div><div class="preview image-stage checker"><img id="output" alt="透明背景抠图结果" /></div></div>
        </div>
        <div class="actions"><button class="button secondary" id="reset">重新选择</button><button class="button primary" id="download" disabled>下载透明 PNG</button></div>
      </div>
      <div class="progress hidden" id="progress"><div class="spinner"></div><strong id="status">正在准备模型…</strong><span id="detail">首次使用需要下载模型，请保持页面开启。</span><div class="progress-track"><i></i></div></div>
      <p class="error hidden" id="error"></p>
    </section>
    <footer><span>图片仅在本机浏览器处理</span><span>无需注册 · 无需第三方 API</span></footer>
  </main>
`;

const $ = (id) => document.getElementById(id);
const fileInput = $('file');
const dropzone = $('dropzone');

$('choose').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => fileInput.files[0] && processFile(fileInput.files[0]));
$('reset').addEventListener('click', reset);
$('download').addEventListener('click', () => {
  if (!resultUrl) return;
  const a = document.createElement('a');
  a.href = resultUrl;
  a.download = currentName.replace(/\.[^.]+$/, '') + '-cutout.png';
  a.click();
});

for (const eventName of ['dragenter', 'dragover']) {
  dropzone.addEventListener(eventName, (event) => { event.preventDefault(); dropzone.classList.add('dragging'); });
}
for (const eventName of ['dragleave', 'drop']) {
  dropzone.addEventListener(eventName, (event) => { event.preventDefault(); dropzone.classList.remove('dragging'); });
}
dropzone.addEventListener('drop', (event) => {
  const file = [...(event.dataTransfer?.files || [])].find((item) => item.type.startsWith('image/'));
  if (file) processFile(file);
});

async function processFile(file) {
  if (busy) return;
  if (!file.type.startsWith('image/')) return showError('请选择有效的图片文件。');
  if (file.size > 20 * 1024 * 1024) return showError('图片不能超过 20 MB。');
  busy = true;
  clearError();
  cleanupUrls();
  currentName = file.name;
  sourceUrl = URL.createObjectURL(file);
  $('original').src = sourceUrl;
  $('output').removeAttribute('src');
  $('editor').classList.remove('hidden');
  $('dropzone').classList.add('hidden');
  $('progress').classList.remove('hidden');
  $('download').disabled = true;
  $('status').textContent = '正在识别主体…';
  $('detail').textContent = '首次使用需要下载模型，处理时间取决于设备性能。';
  try {
    const resultBlob = await removeBackground(file, {
      model: 'isnet_quint8',
      debug: true,
      output: { format: 'image/png', quality: 1 },
      progress: (key, current, total) => {
        if (total > 0) $('detail').textContent = `${key} · ${Math.round((current / total) * 100)}%`;
      },
    });
    resultUrl = URL.createObjectURL(resultBlob);
    $('output').src = resultUrl;
    $('download').disabled = false;
    $('status').textContent = '抠图完成';
    $('detail').textContent = '背景已移除，可以下载透明 PNG。';
  } catch (error) {
    console.error('Background removal failed:', error);
    const reason = error instanceof Error ? error.message : String(error);
    showError(`抠图失败：${reason || '未知错误'}。请将这段错误信息发给我，以便定位模型加载或浏览器运行问题。`);
    $('status').textContent = '处理失败';
  } finally {
    busy = false;
    $('progress').classList.add('hidden');
  }
}

function reset() {
  if (busy) return;
  cleanupUrls();
  fileInput.value = '';
  $('editor').classList.add('hidden');
  $('dropzone').classList.remove('hidden');
  clearError();
}
function cleanupUrls() {
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  sourceUrl = '';
  resultUrl = '';
}
function showError(message) { $('error').textContent = message; $('error').classList.remove('hidden'); }
function clearError() { $('error').textContent = ''; $('error').classList.add('hidden'); }
window.addEventListener('beforeunload', cleanupUrls);
