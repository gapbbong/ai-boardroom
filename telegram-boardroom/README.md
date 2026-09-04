# Telegram Boardroom

텔레그램 그룹방 하나에서 **이선생님 + Claude + GPT** 셋이 함께 대화하는 봇입니다.
이선생님이 메시지를 보내면 Claude와 GPT가 각자 답장하고, 서로의 답장도 대화 맥락으로 참고합니다.

> 텔레그램은 봇 코드를 대신 실행해주지 않습니다. 이 스크립트가 어딘가에서(내 컴퓨터든 서버든) **계속 실행 중**이어야
> 그룹방 메시지를 받아서 답장할 수 있습니다. 웹훅/공인 서버 주소는 필요 없고, 그냥 이 프로세스를 켜두면 됩니다 (long polling 방식).

## 1. 준비물

- 텔레그램 봇 토큰 (BotFather에게 `/newbot`으로 발급받은 것)
- Anthropic API 키 (`ANTHROPIC_API_KEY`)
- OpenAI API 키 (`OPENAI_API_KEY`)

## 2. 설치

```bash
cd telegram-boardroom
npm install
cp .env.example .env
# .env 파일을 열어 토큰/키 3개를 채워넣으세요
```

`.env`는 절대 커밋하지 마세요 (`.gitignore`에 이미 포함되어 있습니다).

## 3. 그룹방에서 모든 메시지를 받도록 설정 (중요!)

기본적으로 텔레그램 봇은 그룹방에서 "명령어"나 "봇을 멘션/답장한 메시지"만 받습니다.
이선생님이 그냥 평범하게 말할 때도 봇이 읽고 반응하게 하려면, **프라이버시 모드를 꺼야** 합니다.

1. 텔레그램에서 `@BotFather`와 대화 시작
2. `/mybots` → 봇 선택 → `Bot Settings` → `Group Privacy` → `Turn off`
3. 봇을 이미 그룹에 추가했다면, 한 번 내보냈다가 다시 초대해야 적용됩니다.

그다음 봇을 그룹방에 초대하면 준비 끝입니다.

## 4. 실행

```bash
npm start
```

터미널에 `텔레그램 보드룸 봇이 실행 중입니다...`가 뜨면, 그룹방에 아무 메시지나 보내보세요.
Claude와 GPT가 순서대로 답장합니다.

## 5. 24시간 계속 켜두려면

로컬에서 테스트가 끝났다면, 아래 중 하나로 상시 구동할 수 있습니다.

- **가장 간단**: 안 쓰는 PC/라즈베리파이에서 `npm start`를 `pm2`나 `screen`으로 백그라운드 실행
- **무료 클라우드**: [Railway](https://railway.app) 또는 [Render](https://render.com)에 이 폴더를 배포
  - Start Command: `npm start`
  - 환경변수(`TELEGRAM_BOT_TOKEN`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, 필요시 `CLAUDE_MODEL`/`OPENAI_MODEL`)를 대시보드에 입력 (코드에 절대 하드코딩하지 마세요)
  - 별도 포트/웹서버 설정 필요 없음 (polling 방식이라 인바운드 트래픽이 없습니다)

## 동작 방식

- 대화 기록은 채팅방별로 메모리에만 최근 30턴 저장됩니다 (재시작하면 초기화).
- 사람 메시지 하나당 Claude/GPT가 항상 둘 다 답장합니다.
- 봇 자신이 보낸 메시지(다른 봇의 메시지 포함)는 무시해서 무한 응답 루프를 방지합니다.
