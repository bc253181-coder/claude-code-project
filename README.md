# claude-code-project

用代码做的短片：画面由 WebGL 着色器和 Canvas 逐帧计算，配乐由 Python 直接合成波形。没有用视频或图片生成模型。与 AI（Claude）合作完成。

## 短片

| 短片 | 画面 | 配乐 | 渲染 |
|---|---|---|---|
| 我是Claude | `engine.js`、`sh/` | `audio.py` | `render.js` |
| 四城 | `engine2.js`、`c/` | `audio2.py` | `full.sh` |
| 亚洲国旗（A/B 版） | `engine3.js`、`flags/` | `audio3.py` | `full3.sh` |
| 谁影响了世界（A/B 版） | `engine4.js`、`ppl/` | `audio4.py 0`、`audio4.py 1` | `full5.sh` |
| AI有多快 | `engine5.js` | `audio5.py` | `full5b.sh` |
| 巨碑 | `engine6.js` | `audio6.py` | `full6.sh` |
| 影子没有国籍 | `engine7.js`、`sim7.js` | `audio7.py` | `full7.sh` |

源文件都在 `film/`，发布文案在 `docs/`。成片和逐帧图片是渲染产物，不在仓库里。

## 运行

需要 Node.js、Playwright（带 Chromium）、Python 3（numpy）、ffmpeg。

```bash
cd film && npm ci && mkdir -p out out2 out3 out4 out5 out6 out7 ../dist
```

以《影子没有国籍》为例，先模拟人群，再渲染全片，成片输出到 `dist/`：

```bash
node sim7.js && bash full7.sh
```

只看某几秒的样张：

```bash
bash sheet7.sh 5.5 47.9 56.6 80
```

《亚洲国旗》要先准备旗面：

```bash
cd flags && npm ci && mkdir -p src out && node prep.js
```

《AI有多快》《巨碑》的 `full5b.sh`、`full6.sh` 会读取限幅后的 `s5.wav`、`s6.wav`，先运行对应的 `audio*.py`，再执行（以 6 为例）：

```bash
ffmpeg -y -i score6.wav -af "aresample=192000,alimiter=limit=0.84:level=false:attack=3:release=60,aresample=48000" s6.wav
```

《AI有多快》在 `aresample=192000` 前面还要加 `volume=2.5dB,`。

## 照片署名

《谁影响了世界》的人像来自 Wikimedia Commons，已去背景并调色。每张的原始页面和授权见 `film/ppl/lic/meta.json`。

- Steve Jobs：Matthew Yohe，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0)（`ppl/jobs.png` 同样以此授权）
- Mark Zuckerberg：Anthony Quintano，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- Sam Altman：TechCrunch，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- Xi Jinping：Palácio do Planalto，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0)
- Vladimir Putin：Presidential Press Service of Russia，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0)
- Donald Trump：Daniel Torok；Elon Musk：U.S. Air Force / Trevor Cokley；Bill Gates：U.S. HHS；George W. Bush：Eric Draper。均为公有领域

字体为思源宋体、思源黑体和 JetBrains Mono（SIL OFL）。旗面来自 flag-icons 和 svg-country-flags，部分按新版修改。
