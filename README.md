# 自贸港跨境商品溯源与存证系统（suyuanxitong2402）

基于自研区块链的跨境商品溯源与存证全栈项目，按课程要求划分为四个目录：

| 目录 | 说明 | 默认端口 |
| --- | --- | --- |
| `contracts/` | 区块链端：自研联盟链节点，P2P TCP 网络、工作量证明、本地账本持久化、节点 HTTP API | P2P 2727/2728/2729，API 3001/3002/3003 |
| `backend/` | 业务后端：节点巡检、商品档案、Ed25519 角色签名、流转事件路由上链、电子单证存证与验真 | 4000 |
| `frontend/` | 前端：Vue 3 + Element Plus 校园管理端，节点监控、跨境流转与存证、扫码溯源与验真 | 5173 |
| `wendang/` | 报告：实验报告、AI 协同项目实践考核报告 | — |

## 一、环境要求

- Node.js 18+（推荐 20/22）
- npm 9+

## 二、启动步骤

### 1. 启动区块链端 3 个节点

打开 3 个终端，依次执行（先启动海外供应商，再启动物流仓与海关）：

```bash
cd contracts
npm install

# 终端 1：海外供应商（P2P 2727 / API 3001）
npm run node:gongyingshang

# 终端 2：保税物流仓（P2P 2728 / API 3002）
npm run node:wuliu

# 终端 3：自贸港海关（P2P 2729 / API 3003）
npm run node:haiguan
```

> 首次启动会在 `contracts/data/` 生成 `chain-2727.json`、`chain-2728.json`、`chain-2729.json` 三个本地账本文件。

交互式命令行上链演示（可选）：

```bash
cd contracts
npm run shuru
```

### 2. 启动业务后端

新开一个终端：

```bash
cd backend
npm install
npm run start
```

后端启动成功后会输出：`业务后端已启动: http://127.0.0.1:4000`。
首次启动会自动在 `backend/keys/` 生成 3 个角色的 Ed25519 密钥对，并同步公钥白名单到 `contracts/keys/gongyaoBaimingdan.json`。

后端接口冒烟测试（可选，需先启动 3 个链节点）：

```bash
# 只读巡检
npm run ceshi

# 完整业务闭环：建档 -> 单证存证 -> 三环节签名上链 -> 时间轴查询 -> 单证验真
npm run ceshi -- --full
```

### 3. 启动前端

新开一个终端：

```bash
cd frontend
npm install
npm run dev
```

浏览器访问：<http://127.0.0.1:5173>

## 三、功能说明

### 1. 联盟链节点监控（`/jiankong`）

- 并发巡检海外供应商、保税物流仓、自贸港海关 3 个节点的在线状态、块高、邻居数、最新哈希与整链校验结果
- 节点账本被篡改时精确定位异常区块，并支持一键触发 `/sync` 从健康邻居同步恢复
- 区块链账本浏览器：按块高倒序浏览区块，支持关键词筛选、展开查看完整 JSON 业务数据与哈希链

### 2. 跨境流转与存证（`/luru`）

- 商品批次建档：自动生成不重复的 `FTP-年份-序号` 溯源码，避免与链上历史冲突
- 电子单证存证：上传原件保存至 `backend/uploads/`，计算 SHA-256 指纹供后续上链
- 流转事件上链：选择商品批次、操作角色（供应商 / 物流仓 / 海关）与角色有权提交的流转环节，后端自动使用 Ed25519 私钥签名并路由到对应节点出块广播

### 3. 扫码溯源与验真（`/chaxun`）

- 输入溯源码聚合查询链下商品档案与链上完整流转时间轴
- 逐条展示并验证 Ed25519 数字签名、单证指纹、区块高度与前后区块哈希
- 上传电子单证原件，重算 SHA-256 与链上存证指纹比对，实现防伪验真

## 四、主要接口一览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/jiankang` | 后端健康检查 |
| GET | `/api/jiedian/zhuangtai` | 3 节点状态巡检与全网一致性校验 |
| POST | `/api/jiedian/tongbu/:juese` | 触发指定角色节点向邻居同步恢复 |
| GET | `/api/jiedian/qukuai` | 从健康节点读取完整区块链账本 |
| GET / POST | `/api/shangpin` | 查询 / 新建商品批次档案 |
| POST | `/api/suyuan/shijian` | 提交流转事件（自动签名并路由上链） |
| GET | `/api/suyuan/:suyuanMa` | 聚合查询商品溯源时间轴 |
| GET | `/api/danzheng` | 查询链下已存证单证列表 |
| POST | `/api/danzheng/shangchuan` | 上传电子单证原件并生成 SHA-256 指纹 |
| GET | `/api/danzheng/xiazai/:danzhengBianhao` | 下载单证原件 |
| POST | `/api/danzheng/heyan` | 上传原件进行指纹验真 |

## 五、演示数据

| 项目 | 值 |
| --- | --- |
| 商品 | 澳洲进口 A2 成人奶粉（900g/罐，批次 AU20261201） |
| 溯源码 | `FTP-2026-0001` |
| 单证 | 澳洲原产地证明.pdf、国际海运提单.pdf |
| 链上记录 | 7 条流转事件，区块 #1~#7，链高 8，三节点账本一致 |

## 六、交付文档

`wendang/` 目录下为本课程要求的两份报告：

- `实验报告-区块链技术与设计-2402-赖振华.docx`
- `ai协同项目实践考核报告-区块链技术与设计-2402-赖振华.docx`

## 七、目录结构

```text
suyuanxitong2402/
├── contracts/                  # 区块链端（自研联盟链）
│   ├── Block.js                # 区块数据结构与创世区块
│   ├── Blockchain.js           # 区块链核心：PoW 挖矿、整链校验、账本持久化
│   ├── P2p.js                  # P2P TCP 网络与区块同步
│   ├── messages.js / messages-type.js
│   ├── bendiCunchu.js          # 本地账本读写
│   ├── jiedianFuwu.js          # 节点 HTTP API
│   ├── cli.js / index.js       # 交互 CLI 与多节点启动入口
│   ├── shuruShangLian.js       # 交互式溯源信息录入工具
│   └── package.json
├── backend/                    # 业务后端
│   ├── gongju/                 # 链下存储、签名工具、链节点客户端
│   ├── luyou/                  # 节点、商品、溯源、单证路由
│   ├── peizhi/                 # 3 个角色节点与环节权限配置
│   ├── index.js
│   ├── ceshiBackend.js         # 联调冒烟测试脚本
│   └── package.json
├── frontend/                   # 前端（Vue 3）
│   ├── src/api/                # 后端接口封装
│   ├── src/gongju/             # 格式化与状态工具
│   ├── src/components/         # 侧边栏、节点卡片、区块浏览器
│   ├── src/pages/              # 节点监控、流转存证、溯源验真页面
│   └── package.json
├── wendang/                    # 实验报告与 AI 协同实践报告
└── README.md
```