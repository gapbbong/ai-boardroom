# KlaTalk

카카오톡처럼, AI 친구와 옆에 있는 진짜 친구를 한 화면에서 직접 대화할 수 있는 프로토타입 채팅앱입니다. (Next.js App Router + Tailwind CSS)

## 특징

- **AI 채팅방**: "클로드 (AI)" 방에서 메시지를 보내면 서버(`/api/chat`)가 답장을 생성합니다.
  - `ANTHROPIC_API_KEY` 환경변수를 설정하면 실제 Claude API로 응답합니다.
  - 키가 없으면 데모용 규칙 기반 응답으로 동작해 별도 설정 없이 바로 써볼 수 있습니다.
- **친구 채팅방**: "옆친구" 방은 실제 사람과 같은 화면/기기에서 대화를 시뮬레이션합니다.
  헤더의 "옆친구(으)로 입력하기" 체크박스로 입력 주체를 바꿔가며 대화를 주고받을 수 있습니다.
- 대화 내용은 브라우저 `localStorage`에 저장되어 새로고침해도 유지됩니다 (기기/브라우저별로 독립적).

## 시작하기

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) 접속.

실제 Claude 응답을 받으려면:

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

## 다음 단계 (제대로 된 앱으로 확장하려면)

이 버전은 빠른 프로토타입으로, 로그인/DB/실시간 동기화가 없습니다. 실제 여러 사람이 서로 다른 기기에서 쓰는 서비스로 확장하려면:

- 사용자 인증 (예: NextAuth)
- 메시지 영구 저장소 (예: Postgres, Supabase)
- 기기 간 실시간 동기화 (WebSocket 또는 Server-Sent Events, 예: Pusher/Ably/Supabase Realtime)

가 필요합니다.
