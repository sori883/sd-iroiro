# SD-Iroiro

CivitAI からメタデータ・モデルを取得し、Stable Diffusion Forge で画像生成を行うツールです。
Ollama によるプロンプト調整機能付き（使用後 VRAM 即解放）。

## 構成

```
sd-iroiro/
├── backend/                        # API サーバー (Hono + Node.js)
├── frontend/                       # Web UI (Vue 3 + Vite)
├── stable-diffusion-webui-forge/   # Forge 本体（install.ps1 で取得）
├── ollama-models/                  # Ollama モデル保存先
├── install.ps1                     # 初回セットアップ
├── start.bat                       # 一括起動（ダブルクリック）
└── start.ps1                       # 起動スクリプト本体
```

## 前提条件

- Windows 10/11
- NVIDIA GPU + ドライバ
- [Git](https://git-scm.com)
- [Python 3.10+](https://www.python.org)
- [Node.js 18+](https://nodejs.org)
- [pnpm](https://pnpm.io)

## インストール

```powershell
.\install.ps1
```

以下がセットアップされます：

| ツール | 概要 |
|--------|------|
| Stable Diffusion Forge | `stable-diffusion-webui-forge/` にクローン |
| Ollama | システムにインストール + phi4-mini を pull |

## 設定

### backend/.env

`backend/.env.example` をコピーして作成：

```
CIVITAI_API_KEY=your_api_key_here
FORGE_INSTALL_DIR=../stable-diffusion-webui-forge
FORGE_API_URL=http://localhost:7860
OLLAMA_API_URL=http://localhost:11434
METADATA_DIR=./civitai-metadata
PORT=3100
```

| 変数 | 説明 |
|------|------|
| `CIVITAI_API_KEY` | CivitAI の API キー |
| `FORGE_INSTALL_DIR` | Forge のインストールパス（相対 or 絶対） |
| `FORGE_API_URL` | Forge API の URL |
| `OLLAMA_API_URL` | Ollama API の URL |
| `METADATA_DIR` | メタデータ JSON の保存先 |
| `PORT` | バックエンドのポート |

### frontend/.env（任意）

Vite proxy 使用時は不要です。直接バックエンドに接続する場合：

```
VITE_API_BASE_URL=http://localhost:3100
```

## 起動

```powershell
.\start.bat
```

4 サービスが起動します。Enter で全て停止します。

| サービス | URL |
|---------|-----|
| Ollama | http://localhost:11434 |
| Stable Diffusion Forge | http://localhost:7860 |
| Backend API | http://localhost:3100 |
| Frontend | http://localhost:5173 |

**初回起動時**は Forge の依存関係ダウンロードに時間がかかります。

## 機能

### Extract
CivitAI の画像 URL からメタデータを取得し、使用されている Checkpoint / LoRA / VAE 等を自動ダウンロードします。

### Metadata
取得済みメタデータの一覧・詳細表示。メタデータを選択して Generate 画面に引き継げます。

### Generate
メタデータのプロンプト・パラメータで Forge に画像生成リクエストを送信します。
- Checkpoint / LoRA の選択・weight 調整
- Sampler / Scheduler / CFG Scale 等のパラメータ設定
- バッチ生成（n_iter）
- Ollama によるプロンプト調整（使用後 VRAM 即解放）

### Gallery
Forge の `outputs/` フォルダ内の生成画像を一覧表示します。

## API エンドポイント

| Method | Path | 概要 |
|--------|------|------|
| POST | `/api/images/extract` | CivitAI メタデータ取得 + モデル DL |
| GET | `/api/downloads/:id` | ダウンロード進捗 |
| GET | `/api/metadata` | メタデータ一覧 |
| GET | `/api/metadata/:imageId` | メタデータ詳細 |
| POST | `/api/generate` | Forge txt2img プロキシ |
| POST | `/api/generate/prompt-adjust` | Ollama プロンプト調整 |
| GET | `/api/generate/progress` | 生成進捗 |
| GET | `/api/forge/models` | SD モデル一覧 |
| GET | `/api/forge/loras` | LoRA 一覧 |
| GET | `/api/forge/samplers` | サンプラー一覧 |
| GET | `/api/gallery` | 生成画像一覧 |
| GET | `/api/gallery/image/*` | 画像配信 |
| GET | `/api/health` | ヘルスチェック |
