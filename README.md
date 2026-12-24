# 방탈출 · 모루 씨, 사망하셨습니다

로그인 없이 누구나 하는 웹 방탈출입니다. 마지막 배달지가 자기 빈소였던 배달부 모루의 하룻밤을 따라가는 시즌 1, 모두 10편이 들어 있습니다. 한 편은 10~30분이고, 편마다 이어하기와 순위표가 따로 있습니다.

화면(React)과 API를 Cloudflare Workers 하나가 함께 내보내고, 이어하기 저장과 기록은 D1에 둡니다.

## 어떻게 돌아가나

- **계정이 없습니다.** 처음 들어온 브라우저에 서명된 쿠키 하나를 주고, 그 브라우저의 저장과 기록을 그 쿠키로 알아봅니다. 같은 브라우저의 다른 탭에서도 이어서 할 수 있습니다.
- **시간은 서버가 잽니다.** 기록은 서버 시각으로 계산하고, 힌트 하나에 30초가 더해집니다. 사람이 낼 수 없는 빠르기의 기록은 받지 않습니다.
- **정답은 서버에만 있습니다.** 답을 맞히는 코드와 힌트(`worker/cases/`)는 브라우저로 내려가지 않습니다. 다만 저장소를 공개해 두면 소스에서는 누구나 읽을 수 있습니다.
- **주소는 하나입니다.** 맨 위 주소(`/`)가 곧 게임이고, 다른 주소로 들어오면 그리로 돌려보냅니다. API는 `/api/escape`와 `/api/health` 둘뿐입니다.

## 폴더

| 폴더 | 내용 |
| --- | --- |
| `src/` | 화면. `src/escape/house/`에 편마다의 장면·대사·지도가 있습니다 |
| `worker/` | API. `worker/cases/`에 편마다의 정답 판정과 힌트가 있습니다 |
| `shared/` | 화면과 서버가 함께 쓰는 것: 편 목록(`season.ts`), 주고받는 모양(`escape.ts`), 퍼즐 규칙(`case.ts`, `puzzles/`) |
| `migrations/` | D1 표 |
| `public/` | 그림·소리(`escape/`), 글꼴(`fonts/`), 응답 헤더(`_headers`) |
| `tests/` | 단위 테스트(`*.test.ts`)와 브라우저 테스트(`e2e/`) |
| `docs/` | 그림·소리를 만든 기록과 출처 |

## 로컬에서 실행

Node 22.12 이상이 필요합니다.

```bash
npm install
```

```bash
npm run db:migrate
```

```bash
npm run dev
```

브라우저에서 `http://localhost:5173`을 엽니다. `npm run dev`는 먼저 한 번 빌드한 뒤 Vite(5173)와 로컬 Worker(8787)를 함께 띄웁니다. 화면을 고치면 Vite가, 서버를 고치면 Wrangler가 바로 반영합니다. 로컬 D1은 `.wrangler/state`에 남고 Git에는 올라가지 않습니다. 쿠키 서명에는 개발용 값이 들어가므로 따로 넣을 비밀값은 없습니다.

배포될 모습 그대로(빌드된 파일을 Worker가 내보내는 모습) 보려면 `npm run build` 뒤에 `npm run preview`를 실행하고 `http://localhost:8787`을 엽니다.

## 테스트

```bash
npm run check
```

타입 검사, 단위 테스트, 빌드를 차례로 돌립니다.

```bash
npm run test:e2e
```

화면을 빌드하고 실제 Worker와 함께 로컬에 띄운 뒤 Chromium으로 10편을 끝까지 풉니다(10~15분쯤 걸립니다). 처음이라면 `npx playwright install chromium`으로 브라우저를 먼저 받습니다. 이미 설치된 Chromium을 쓰려면 `CHROMIUM_PATH`에 실행 파일 경로를 넣습니다.

GitHub에서는 PR과 `main`에 올라온 변경마다 같은 검사가 돕니다(`.github/workflows/check.yml`).

## 배포

배포에 필요한 것은 D1 데이터베이스 하나와 비밀값 하나입니다. 아래는 처음 한 번 하는 순서입니다. 이 사이트의 계정에서는 2~5번을 이미 마쳤고(2026-12-24), `wrangler.jsonc`에는 그 데이터베이스의 ID가 적혀 있습니다. 다른 계정에 올릴 때만 처음부터 따라 합니다.

1. Cloudflare에 로그인합니다.

   ```bash
   npx wrangler login
   ```

2. D1 데이터베이스를 만듭니다. 설정 파일에 대신 넣어 줄지 물으면 "아니오"를 고릅니다(연결은 이미 적혀 있습니다).

   ```bash
   npx wrangler d1 create escape-room
   ```

3. 출력된 `database_id`를 `wrangler.jsonc`의 `database_id`와 바꾸고 커밋합니다. 이 ID는 비밀이 아닙니다. 계정에 없는 ID가 적혀 있으면 배포가 `D1 binding 'DB' references database ... which was not found`(10181)로 실패합니다. 다른 이름으로 만들었다면 `database_name`도 함께 바꿉니다. ID를 바꾸면 로컬 D1도 새 파일로 시작하므로, 로컬에서는 `npm run db:migrate`를 한 번 더 실행합니다.

4. 표를 만듭니다. 배포는 표를 만들지 않으므로, 처음 한 번과 `migrations/`가 바뀔 때마다 실행합니다.

   ```bash
   npm run db:migrate:remote
   ```

5. 쿠키 서명에 쓸 비밀값을 넣습니다. 32자 이상의 무작위 문자열을 쓰고(예: `openssl rand -hex 32`의 출력), 저장소나 설정 파일에는 적지 않습니다. Worker가 아직 없어서 새로 만들지 물으면 "예"를 고릅니다.

   ```bash
   npx wrangler secret put GUEST_COOKIE_SECRET
   ```

6. 올리기 전에 꾸러미를 확인하고 배포합니다.

   ```bash
   npm run deploy:check
   ```

   ```bash
   npm run deploy
   ```

7. 배포된 주소 뒤에 `/api/health`를 붙여 엽니다. `{"ok":true}`가 나오면 비밀값과 표가 모두 준비된 것입니다. 비밀값이 없으면 `NOT_READY`(503)가 나오고, 그동안은 아무도 게임을 시작할 수 없습니다.

### GitHub에 연결해 자동으로 배포하기

Cloudflare 대시보드의 Workers & Pages에서 이 저장소를 연결하면 `main`에 푸시할 때마다 배포됩니다.

- Worker 이름은 `wrangler.jsonc`의 `name`(`escape-room`)과 같아야 합니다.
- Build command는 `npm run build`, Deploy command는 `npx wrangler deploy`입니다.
- 위의 3~5번(ID 넣기, 표 만들기, 비밀값)은 이때도 직접 해야 합니다. 비밀값은 대시보드의 Worker > Settings > Variables and Secrets에서 넣어도 됩니다.
- 자동 배포도 표는 만들지 않습니다. `migrations/`가 바뀐 변경은 `main`에 올리기 전에 `npm run db:migrate:remote`를 먼저 실행합니다.

### 주소를 정할 때

쿠키는 주소(도메인)마다 따로입니다. 연 뒤에 주소를 바꾸면 순위표의 기록은 남지만, 하던 사람들의 이어하기와 "내 기록"은 새 주소로 따라오지 않습니다. 쓸 주소를 먼저 정하고 여는 편이 좋습니다.

## 운영

**새 게임 멈추기.** 아래를 실행하면 아무도 새 게임을 시작할 수 없습니다. 이미 시작한 게임은 끝까지 할 수 있습니다.

```bash
npx wrangler d1 execute DB --remote --command "UPDATE switches SET enabled = 0 WHERE name = 'new_games'"
```

다시 열 때는 `enabled = 1`로 바꿔 실행합니다.

**순위표의 이름 고치기.** 이름은 한글·영문·숫자·밑줄 1~12자로 하는 사람이 직접 적습니다. 지워야 할 이름이 올라오면 이렇게 바꿉니다.

```bash
npx wrangler d1 execute DB --remote --command "UPDATE bests SET name = '손님' WHERE name = '바꿀이름'"
```

**저절로 되는 청소.** 한 시간에 한 번(Cron) 30일 동안 아무도 건드리지 않은 이어하기 저장과 기한이 지난 시작 횟수 기록을 지웁니다. 순위표의 기록은 지우지 않습니다.

**새 게임 횟수 제한.** 같은 인터넷(IPv6는 /64 단위)에서 한 시간에 새 게임을 100번까지 시작할 수 있습니다.

**비밀값을 바꾸면.** 그때까지 나눠 준 쿠키가 모두 무효가 되어, 모든 브라우저가 처음 온 손님이 됩니다. 순위표의 기록은 남지만 이어하기는 끊깁니다. 새어 나갔을 때만 바꿉니다.

## 저장하는 것

| 표 | 내용 | 지워지는 때 |
| --- | --- | --- |
| `runs` | 브라우저와 편마다 이어하기 저장 하나 | 30일 동안 손대지 않으면 |
| `bests` | 브라우저와 편마다 가장 좋은 기록 하나(적어 낸 이름, 시간, 힌트 수) | 지우지 않음 |
| `start_limits` | 새 게임을 시작한 횟수 | 한 시간 뒤 |
| `switches` | 새 게임을 받을지 | - |

계정, 이메일, 연락처는 받지 않습니다. 브라우저는 쿠키 값의 해시로만 남아서 표에서 쿠키를 되살릴 수 없습니다. IP 주소는 그대로 저장하지 않고, 시작 횟수를 세는 데 쓰는 해시로만 한 시간 동안 둡니다. 쿠키는 이 사이트의 `/api/escape`에만 보내지고 스크립트에서는 읽을 수 없습니다.

## 그림·소리·글꼴

출처와 쓰는 조건은 [`docs/assets.md`](docs/assets.md)에 있습니다. 그림과 소리를 만든 프롬프트는 [`docs/escape-image-prompts.md`](docs/escape-image-prompts.md)(1~3편과 공통)와 [`docs/escape-image-prompts-ep04-10.md`](docs/escape-image-prompts-ep04-10.md)(4~10편)에 있습니다.

## 작업 규칙

이 저장소에서 작업할 때의 규칙은 [`CLAUDE.md`](CLAUDE.md)에, 그동안 바뀐 것은 [`WORKLOG.md`](WORKLOG.md)에 있습니다.
