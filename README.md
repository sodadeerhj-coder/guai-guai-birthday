# 乖乖的粒子蛋糕派对

一个手机端优先的 H5 生日互动小游戏。页面使用 Canvas 绘制蓝色粒子蛋糕、蜡烛、水波、星空和成功后的爱心/星星/水花粒子；手势识别使用本地相对路径引入的 MediaPipe Hands，没有后端。

## 文件结构

```text
.
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    └── vendor/
        ├── mediapipe/
        └── qrcode/
```

## 电脑如何运行

建议用本地静态服务器打开，不要直接双击 `index.html`：

```bash
python -m http.server 5173
```

然后在电脑浏览器访问：

```text
http://localhost:5173
```

首页底部会显示当前访问地址和“手机访问二维码”。如果电脑是用局域网 IP 打开的，例如 `http://192.168.1.8:5173`，手机和电脑在同一个 Wi-Fi 下时，可以扫码或输入同一地址访问。

## 手机如何访问

推荐流程：

1. 电脑启动静态服务：`python -m http.server 5173`。
2. 查询电脑局域网 IP，例如 `192.168.1.8`。
3. 电脑访问 `http://192.168.1.8:5173`，首页会生成这个地址的二维码。
4. 手机连接同一个 Wi-Fi 后，扫码或输入同一地址。

如果电脑当前打开的是 `http://localhost:5173`，这个地址只对电脑自己有效。手机要访问，需要把 `localhost` 换成电脑局域网 IP，例如：

```text
http://192.168.1.8:5173
```

## 摄像头和 HTTPS 说明

局域网 `http://192.168.x.x` 地址可以测试页面、粒子动画和触摸滑动模式，但手机摄像头手势通常需要 HTTPS。

原因是浏览器把摄像头视为敏感权限，`getUserMedia` 通常只允许在安全上下文运行：

- `https://` 线上页面
- `http://localhost`
- 部分浏览器认可的本机调试地址

如果摄像头权限失败或当前环境不支持摄像头，页面不会报错，会自动切换到触摸模式。触摸模式在手机端按住屏幕左右滑动 3 秒，也可以吹灭蜡烛并触发生日祝福。

## 部署到 GitHub Pages

1. 新建一个 GitHub 仓库。
2. 上传 `index.html`、`style.css`、`script.js`、`README.md` 和整个 `assets/` 文件夹。
3. 进入仓库 `Settings`。
4. 打开 `Pages`。
5. Source 选择 `Deploy from a branch`。
6. Branch 选择 `main` 和 `/root`。
7. 保存后等待 Pages 生成 HTTPS 地址。

GitHub Pages 提供 HTTPS，适合手机摄像头手势识别。

## 部署到 Vercel

1. 登录 Vercel。
2. 新建 Project，并导入这个项目目录或 Git 仓库。
3. Framework Preset 选择 `Other`。
4. Build Command 留空。
5. Output Directory 留空或填写 `.`。
6. 部署完成后访问 Vercel 提供的 HTTPS 地址。

## 如何修改名字、生日和祝福语

打开 `script.js` 顶部的 `CONFIG`：

```js
const CONFIG = {
  girlfriendName: "乖乖",
  birthdayDate: "1993-06-29",
  titleLines: ["Happy Birthday", "FOR 乖乖"],
  wishLines: [
    "乖乖，生日快乐",
    "愿你永远自由、明亮、温柔、、像小朋友也没有关系~",
  ],
};
```

首页标题、成功祝福和最终生日信都会从这里或 `index.html` 的占位文案中读取，后续替换即可。

## 如何替换照片

当前版本没有放正式照片，只保留粒子蛋糕和占位文案。后续可以：

1. 把照片放到 `assets/images/`。
2. 在 `index.html` 的最终惊喜页添加图片：

```html
<img class="gift-photo" src="./assets/images/photo-01.jpg" alt="生日照片" />
```

3. 在 `style.css` 里补充 `.gift-photo` 的样式。

所有图片路径都建议使用 `./assets/...` 这种相对路径。

## 如何修改生日信

最终惊喜页文案在 `index.html`：

```html
<p id="finalGiftText">
  这里先留给真正的生日信。等我写好之后，就把最想说的话放在这里。
</p>
```

直接替换成正式生日信即可。如果内容较长，可以拆成多个 `<p>`。

## 玩法说明

- 张开手掌：粒子蛋糕聚合。
- 左右挥手约 3 秒：逐根吹灭蜡烛。
- 摄像头不可用时：自动进入触摸模式，左右滑动 3 秒吹灭蜡烛。
- 成功后：蛋糕炸开成星星、水花、爱心粒子，并出现生日祝福。

## 性能说明

`script.js` 会根据屏幕尺寸、CPU 核心数和设备内存自动调整粒子数量。手机上粒子数量会更保守，桌面浏览器会显示更丰富的粒子效果。
