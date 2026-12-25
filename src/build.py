"""把 page.html、core.js、ball.js 和姿態模型打包成單一的 ../index.html

先取得模型：在 src 資料夾執行
  npm pack @mediapipe/pose && mkdir -p pose && tar xzf mediapipe-pose-*.tgz -C pose --strip 1
再執行：python3 build.py
"""
import base64, gzip, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda f: open(f, encoding='utf8').read()
FILES = ['pose.js', 'pose_solution_packed_assets_loader.js', 'pose_solution_packed_assets.data',
         'pose_solution_simd_wasm_bin.js', 'pose_solution_simd_wasm_bin.wasm', 'pose_web.binarypb',
         'pose_landmark_full.tflite', 'pose_landmark_lite.tflite']
out = ['<!-- 動作辨識使用 MediaPipe Pose (c) The MediaPipe Authors, Apache License 2.0 -->']
for f in FILES:
    data = gzip.compress(open('pose/' + f, 'rb').read(), 9, mtime=0)
    out.append(f'<script type="text/plain" data-asset="{f}">{base64.b64encode(data).decode()}</script>')
page = read('page.html')
for k, v in (('<!--ASSETS-->', '\n'.join(out)), ('/*CORE*/', read('core.js')), ('/*BALL*/', read('ball.js'))):
    page = page.replace(k, v, 1)
open('../index.html', 'w', encoding='utf8').write(page)
print(round(len(page.encode()) / 1e6, 1), 'MB')
