---
layout: default
title: Game networking — protocols and synchronization algorithms
lang: en
diagrams: true
---

# Game networking — protocols and synchronization algorithms

[한국어](game-networking.html) · [Architecture diagrams](architecture-diagrams.en.html) · [Server implementation](game-server.en.html)

**Lab 02 companion — goal:** inspect messages, then distinguish implemented
snapshots from future synchronization algorithms. **Prerequisites:** the
[two-tab lab](browser-client.en.html), or public diagrams for reading only.

[Connection paths](#routes) · [Protocol layers](#protocols) · [Current messages](#messages) · [Synchronization algorithms](#algorithms) · [Engines and MMORPGs](#engines) · [Official Unreal synchronization docs](#unreal-sync) · [Verification](#validation) · [Official sources](#references)

Use **Fit width**, 100%–400% zoom and **Open large**. Drag to pan enlarged
drawings; touch/keyboard scrolling remains available. Fit may go below 100%.
Solid connection lines describe reviewed code/records; dotted/future paths are
design. The final algorithm diagram is entirely **unimplemented**.

<a id="routes"></a>
## 1. Connection paths at a glance

**1. Trace** Godot `WebSocketPeer` and browser `WebSocket` to the same Node JSON
server. Neither uses Godot high-level RPC.

```mermaid
---
config:
  layout: dagre
  flowchart:
    wrappingWidth: 180
---
flowchart TB
  subgraph PC["Developer PC · local testing"]
    C["Godot / browser<br/>Send input · display state"]
    L["Local game server<br/>WebSocket · TCP 7654"]
    T["kubectl port-forward<br/>loopback TCP 17654"]
    C <-->|WS + JSON · local 7654| L
    C <-->|WS + JSON · local 17654| T
  end
  API["AKS API<br/>HTTPS 443 · operator auth/RBAC"]
  S["AKS game Pod<br/>Game process TCP 7654"]
  T <-->|Authenticated API tunnel| API
  API <-->|port-forward · delivery to Pod 7654| S
  P["Ordinary player<br/>Internet access"]
  H["HTTPS login / matchmaking<br/>Future"]
  W["Public WSS endpoint<br/>TLS / admission / routing · future"]
  P -. Future HTTPS API .-> H
  H -. Future address / join ticket .-> P
  P -. Future WSS game connection .-> W
  W -. Future game-server connection .-> S
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class P,H,W planned
```

Expected: local connection and approved operator tunnel are distinct paths.
The historical diagram's future WSS label refers to **remote player ingress**:
optional direct Node TLS exists locally, but does not establish a deployed remote
endpoint. HostPorts/Pages HTTPS do not supply Internet WSS.

<a id="protocols"></a>
## 2. TCP and WSS are not the same layer

| Layer / method | Responsibility | Exercise |
| --- | --- | --- |
| TCP | Ordered bytes/retransmission | Explain why retransmission can delay state |
| UDP | Datagrams | Not the transport used here |
| WS | Messages over TCP | This game accepts JSON text only |
| WSS | WS protected by TLS | Separate trust from admission |
| HTTPS API | Encrypted request/response | Lobby health is not game traffic/login |

```mermaid
flowchart TB
  DATA["Game meaning<br/>Movement input · state · scores"]
  JSON["Current representation<br/>JSON text"]
  WS["WebSocket<br/>Message framing · persistent connection"]
  PLAIN["WS · current local path<br/>No separate TLS"]
  TLS["WSS · remote path design<br/>TLS encryption · future"]
  TCP["TCP<br/>Ordered bytes · loss retransmission"]
  DATA --> JSON --> WS
  WS --> PLAIN --> TCP
  WS -. Future remote connection .-> TLS
  TLS --> TCP
  ALT["Other games' alternative<br/>Custom messages + UDP transport"]
  DATA -. Different implementation from this server .-> ALT
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class TLS,ALT planned
```

**2. Explain** why WSS does not remove TCP delays. Then identify admission:
native Authorization versus browser token subprotocol. A shared private-test
token is not login or an expiring ticket. Never copy credentials/headers into logs.
[Admission exercise](security.en.html).

<a id="messages"></a>
## 3. What the current game actually exchanges

**3. Inspect** DevTools WebSocket **message frames only**, not credential-bearing
handshake headers. These JSON examples belong on an admitted socket, not in
PowerShell. IDs, positions, scores and winners remain server-owned.

```json
{"type":"start"}
```

```json
{"type":"input","x":0,"y":1}
```

| Direction | Message | Meaning |
| --- | --- | --- |
| Client → server | `start` | Request a match; the server checks phase and participant count |
| Client → server | `input`, `x`, `y` | Finite direction axes from -1 to 1; the server normalizes diagonal speed |
| Server → client | `welcome`, `playerId` | Server-generated participant ID |
| Server → client | `room`, `players`, `maxPlayers` | Connected IDs and room capacity |
| Server → client | `state` | Full state containing `phase`, `durationMs`, `remainingMs`, `arena`, `players`, `coins`, `winners` |
| Server → client | `error`, `message` | Expected failures such as invalid input or a rejected start |

```mermaid
sequenceDiagram
  participant C as Godot / browser
  participant N as Server networking
  participant G as Server game rules
  C->>N: WebSocket connection + environment credentials
  N->>N: Check Origin / token / readiness / capacity
  N-->>C: welcome + room + state
  C->>N: start
  N->>G: Check players / phase and start
  N-->>C: Full state
  par Independent input send cadence
    loop Match input · configured 100ms interval
      C->>N: input(x,y) · no position or score
      N->>N: Check size / rate / JSON / shape / numbers
      N->>G: Apply direction to the socket-bound ID
    end
  and Independent state broadcast cadence
    loop Full-state broadcast · configured 50ms interval
      N->>G: Monotonic-time calculation / snapshot
      G-->>N: Positions / coins / scores / time / winners
      N-->>C: Full state
      C->>C: Update display from server state
    end
  end
  Note over N,G: Judge results at the 60-second match boundary
  N-->>C: state(phase=results,winners)
```

Expected: input targets 10 Hz; full-state broadcast targets 20 Hz. These are not
arrival guarantees or a strict fixed-step physics clock. Server monotonic time
ends the match at 60 seconds; movement catch-up is capped at 100 ms and input
expires after 300 ms. Limits: 1 KiB inbound, 30 messages/second/connection,
64 KiB outbound queue including next message. Godot/browser receive validation
is not identical. No sequence ACKs, prediction, interpolation, AOI or deltas exist.

<a id="algorithms"></a>
## 4. Algorithms for latency and synchronization

**4. DESIGN exercise:** choose one method and write its required protocol fields
and failure case. Do not send proposed fields to the current strict parser.

### Your character: prediction and reconciliation

Specify input sequence/history and processed-input ACKs before replaying local
inputs after a server correction. The client never becomes authoritative.

```mermaid
sequenceDiagram
  participant C as Your client · future
  participant S as Authoritative server · future
  participant R as Other player's display · future
  Note over C,R: Concept only · current protocol has no seq/ACK
  C->>C: Retain input 101 + predict movement
  C->>S: Input sequence 101 and direction
  C->>C: Retain / predict next input 102
  S->>S: Validate input + authoritative simulation
  S-->>C: Authoritative state + processed sequence 101
  C->>C: Drop inputs through 101, restore server state
  C->>C: Reapply unacknowledged inputs from 102
  S-->>R: Snapshots with time / tick
  R->>R: Buffer snapshots + interpolate display
```

Expected design output: coordinated server/Godot/browser/test changes, not a
claim that the pictured algorithm runs today.

### Other characters: interpolation and extrapolation

Interpolate between older states: `p = (1-a)*p0 + a*p1`, `0 ≤ a ≤ 1`.
Choose a buffer and measure added delay. Bound extrapolation when updates stop.

### Judgement: lag compensation

Design a bounded server-history rewind and timing validation. Current coin
collection does not rewind collision history.

### Scale: interest management and delta updates

Specify AOI visibility/enter/leave rules and delta baseline recovery. Current
implementation sends full JSON state to everyone; binary/compression is separate.

### A possible evaluation order

Measure RTT/jitter/traffic first, then compare one change at a time. No
MMORPG-scale performance or algorithm adoption is established by this exercise.

<a id="engines"></a>
## 5. Unreal, Unity and large MMORPGs

**5. Compare principles, not engine labels.** Unreal/Unity networking is not
installed here. A genre or port table does not identify a game's protocol.
Write down platform, delivery and latency requirements before choosing transport.

<a id="unreal-sync"></a>
### Unreal synchronization flow and official documentation

Optional comparison: [Epic RPC documentation](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine).
Explain why reliable engine RPC need not mean TCP; do not infer compatibility
with this project's Node JSON protocol.

<a id="validation"></a>
## 6. What to verify during implementation

**6. Run** in the authorized source root after Lab 00's build:

```powershell
node --test --test-name-pattern="server bounds movement|WebSocket start/input" tests\smoke.test.mjs
```

Expect selected cases to pass. Record observed message types and server authority;
do not equate this with engine/load/remote WSS/AKS verification.
Cleanup: close your tabs and stop your own servers.
[Next: Lab 03](godot-client.en.html).

<a id="references"></a>
## Official sources and verification scope

Source review and pinned Godot reference check: **2026-12-15**. Diagrams retain
reviewed historical topology, not a fresh live-state query. Engine comparisons
are optional reference exercises, not implementations or newly executed tests.

- [WebSocket specification · handshake/message framing over TCP](https://www.rfc-editor.org/rfc/rfc6455.html)
- [Godot 4.7 WebSocketPeer](https://docs.godotengine.org/en/4.7/classes/class_websocketpeer.html)
