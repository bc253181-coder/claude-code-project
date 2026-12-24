# 挂科预报

单页网页：填 6 项课程情况，模型预测这门课会不会挂，并给出把握。页面还展示第一版模型看错的一条真实记录、原因、修复方法和前后准确率。

直接用浏览器打开 `index.html`（中文）或 `index.en.html`（英文）就能用，预测在本地计算。

| 文件 | 作用 |
|---|---|
| `build.py` | 从 OULAD 原始表生成课程上到三分之一时的特征表 `feat.csv` |
| `compare.py` | 只用旧届数据比较候选特征，选定修复方案 |
| `train.py` | 训练第一版和修复版，在 2014 年 10 月届上计分，写出 `model.json` |
| `sleep_test.py` | 在 CMU 数据上检验睡眠时长能否改善预测 |
| `page.tpl.html`、`page.en.tpl.html` | 中文和英文页面模板，各自维护 |
| `make_page.py` | 把 `model.json` 填进两个模板，生成 `index.html` 和 `index.en.html` |
| `ref.py`、`check.js` | 核对浏览器和 Python 的预测是否一致 |
| `verify_en.js` | 核对英文页的样本数、概率与把握、手机顺序、图表零起点和页脚 |

## 重新计算

需要 Python 3（pandas、numpy、scikit-learn）。先把两份数据放进 `raw/`：

- `raw/oulad.zip`：<https://archive.ics.uci.edu/dataset/349/open+university+learning+analytics+dataset>
- `raw/cmu-sleep.csv`：<https://github.com/cmustatistics/data-repository>

```bash
python3 build.py raw/oulad.zip && python3 compare.py && python3 train.py && python3 sleep_test.py && python3 make_page.py
```

## 样本数

32,593 条选课记录，减去开课后才注册的 234 条和三分之一前退课的 6,848 条，剩 25,511 条合格。其中 1,097 条旧届记录属于同时出现在考试届的 1,049 名学生，为避免泄漏而剔除，剩 24,414 条：训练 15,995 条，考试 8,419 条（8,129 名学生）。

## 结果

考试届 8,419 条记录，没有参与训练：

| | 准确率 | AUC |
|---|---|---|
| 猜所有人都过 | 64.0% | |
| 第一版 | 70.7% | 0.744 |
| 修复版 | 76.6% | 0.813 |

修复版漏掉的未通过学生从 1,168 人增加到 1,311 人，冤枉的从 1,296 人减少到 657 人。“不计分作业混进平均分”的问题是看过考试届的异常后才发现的，修复方案只用旧届选定，但成绩可能略偏乐观。

## 数据来源

- Kuzilek, Hlosta & Zdrahal, *Open University Learning Analytics dataset*, Scientific Data 4:170171 (2017), doi:10.1038/sdata.2017.171，CC BY 4.0。`index.html`、`index.en.html` 和 `model.json` 内含由它计算出的逐人特征（作业、分数、学习天数等，已打乱顺序），不含编号和人口信息。
- Creswell 等，PNAS (2023)，doi:10.1073/pnas.2209123120。仓库只含检验结果，不含原始数据。
