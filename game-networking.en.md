---
layout: default
title: Game networking — protocols and synchronization algorithms
lang: en
diagrams: true
---

# Game networking — protocols and synchronization algorithms

[한국어](game-networking.html) · [Architecture diagrams](architecture-diagrams.en.html) · [Server implementation](game-server.en.html)

Putting TCP, WSS, RPC and prediction in one list makes game networking confusing. They are not alternatives at the same layer. Separate **how data is transported**, **how messages are exchanged**, and **how delayed state is displayed**.

[Connection paths](#routes) · [Protocol layers](#protocols) · [Current messages](#messages) · [Synchronization algorithms](#algorithms) · [Engines and MMORPGs](#engines) · [Official Unreal synchronization docs](#unreal-sync) · [Verification](#validation) · [Official sources](#references)

Diagrams support **Fit width**, zoom controls and **Open large**. **In the connection-path diagram, solid lines describe reviewed current code/connection records; dotted lines and "future" labels describe unimplemented designs.** The protocol diagram shows layer relationships; the final algorithm diagram is entirely a future concept. Algorithm examples are not new features added to this game.

<a id="routes"></a>
## 1. Connection paths at a glance

The current game server is a Node.js WebSocket server. Godot uses `WebSocketPeer`, the browser uses its native `WebSocket` API, and both send JSON messages. Godot high-level multiplayer RPC is not directly compatible with this Node.js server.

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

The two local paths are alternatives: connect directly to the local server, or use an operator-authenticated tunnel to the AKS Pod. Lines after the API describe logical port-forwarding, not every platform management port. The browser test UI also requires an allowed Origin and credentials appropriate to its environment.

**The Internet-facing WSS path for ordinary players is not configured.** TLS could be handled directly by the server or terminated at a gateway; no such endpoint has yet been selected, implemented and verified. A game hostPort range does not grant Internet access. See the [Azure network diagram](architecture-diagrams.en.html#azure-network) for detailed boundaries. GitHub Pages HTTPS belongs to the documentation website, not the game connection.

<a id="protocols"></a>
## 2. TCP and WSS are not the same layer

| Layer / method | Responsibility | What matters for games |
| --- | --- | --- |
| TCP | Ordered byte stream and loss retransmission | Message boundaries need a separate rule; recovery after disconnection belongs to the application |
| UDP | Datagram delivery | No built-in delivery, ordering or duplicate-removal guarantee; higher layers must design required reliability, congestion control and protection |
| WS | Persistent messages over TCP | Provides message boundaries; supports binary as well as text, but this game accepts only JSON text |
| WSS | WebSocket protected by TLS | Adds encryption to the TCP-based WebSocket described here; retransmission delays remain |
| HTTPS API | Encrypted HTTP requests/responses | Can serve login, matchmaking or shop operations; a different role from the persistent game connection |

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

TCP can also be protected by TLS; encryption does not require WebSocket. WSS is not a faster transport layer than TCP. If TCP data is lost, later data may wait for retransmission before reaching the application. Perceived game latency also depends on input cadence, server processing, buffers and rendering.

**Encryption and admission are separate.** Today's shared token is a private-test credential, not an account or expiring single-use ticket. Godot uses an Authorization header. Browsers cannot set arbitrary Authorization headers, so the test UI uses a credential-bearing subprotocol. Actual credentials do not belong in URLs, documentation, source or logs. See [admission protection](security.en.html) and [identity design](identity.en.html).

<a id="messages"></a>
## 3. What the current game actually exchanges

The server generates a participant ID and binds it to the socket. Clients submit start requests and movement directions, not positions, scores or winners.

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

The loops separate configured send cadences; they do not mean the server waits for all inputs before sending any state.

- **Configured input 10Hz, state broadcast 20Hz:** 100ms and 50ms intervals, not guaranteed frame rates or Internet latency.
- **Server authority:** the server normalizes direction and computes speed, arena bounds, coin collection, scores and the 60-second finish. Godot draws positions from validated snapshots.
- **Time handling:** uses `performance.now()`. Game calculation also runs during input handling/state reads, so this is not a strict fixed 20Hz physics simulation. Each movement calculation applies at most 100ms of elapsed time.
- **Stale input:** directions not refreshed for over 300ms stop contributing to movement. This is not unlimited stall catch-up or automatic reconnection.
- **Match completion:** the server judges the finish boundary before sending results; clients are not guaranteed to receive that state at exactly 60 seconds.

Input messages are limited to 1KiB and 30 messages per connection per fixed one-second counting window. Slow connections close when queued outgoing data plus the next message exceeds 64KiB; ping/pong removes unresponsive sockets. WebSocket compression is disabled. Godot validates inbound shape, size and numbers; the browser is not described as having identical inbound limits.

The current server **broadcasts full room state to every participant**. Input sequence numbers, processed-input ACKs, snapshot ticks, prediction, interpolation, delta updates and interest filtering are absent. Simplicity was chosen; MMORPG-scale efficiency has not been demonstrated.

<a id="algorithms"></a>
## 4. Algorithms for latency and synchronization

**These are methods to consider during expansion, separate from the implemented server authority and snapshot broadcasts.** Enabling WSS does not add them automatically.

### Your character: prediction and reconciliation

Client prediction moves your character locally immediately after input, reducing the wait for a server response. It does not make the client authoritative.

Server reconciliation returns to authoritative server state, then reapplies your inputs that the server has not yet processed. It needs input sequence numbers, retained history, processed-input ACKs and compatible simulation rules. Visual correction smoothing and resimulation CPU cost also need evaluation.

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

Today's server rejects extra input fields and does not include processed-input ACKs in state. Do not append these sequence fields to current messages. Actual adoption would require coordinated server, Godot, browser and test changes.

### Other characters: interpolation and extrapolation

Interpolation smoothly displays a point between two slightly older snapshots. For positions `p0`, `p1`, an example is `p = (1-a) × p0 + a × p1`, `0 ≤ a ≤ 1`, with `a` derived from rendering time and the two snapshot times. Buffering hides jitter but intentionally adds display latency.

Extrapolation briefly estimates ahead from the last position/velocity when the next state is late. Dead reckoning may use a richer motion model. Turns and collisions can invalidate the estimate, so it needs a maximum prediction horizon and correction policy, not endless movement. This differs from resimulating your own gameplay inputs.

### Judgement: lag compensation

Lag compensation queries retained server position/collision history to judge a hit against the view a player saw. It does not remove network latency. A maximum rewind window, validation of client timing, missing-history handling and fairness policy are required. The current coin game judges at input receipt/server calculation time and does not rewind collision history.

### Scale: interest management and delta updates

Area of interest (AOI/interest management) selects nearby entities, regions or party information needed by a player. The server retains global authority while reducing per-connection replication. Radius checks can grow into spatial grids, trees or zone partitioning, but information permissions and enter/leave/spawn/despawn handling must not be omitted.

Delta updates send changed fields relative to a baseline both ends know. They can reduce traffic but need baseline identification/agreement, deletion representation and full resynchronization after baseline loss or reconnection. Binary encoding, compression and delta transmission are distinct optimizations. This game currently sends full JSON state.

### A possible evaluation order

First measure RTT, jitter, traffic, slow connections and server processing, and check whether movement actually feels poor. Evaluate remote-character interpolation separately from local prediction/reconciliation. Consider AOI/deltas as rooms or worlds grow, and design lag compensation when combat needs historical hit judgement. This is an evaluation order, not a committed schedule or completed feature list.

<a id="engines"></a>
## 5. Unreal, Unity and large MMORPGs

- **Unreal:** default game replication uses a UDP-based driver and Replication/RPC. Reliable RPC adds required retransmission at the engine layer; "Reliable" does not mean TCP. Custom drivers or separate servers can change the transport.
- **Unity:** official Unity Transport supports UDP/WebSocket and optional reliability/ordering pipelines. Browser Unity Transport uses client WebSocket connections. Not every Unity game uses the same library or protocol.
- **Godot:** offers ENet, WebRTC and WebSocket options. This project uses `WebSocketPeer` and JSON to match the existing Node.js server. High-level RPC adoption would require separate compatibility work.
- **Large MMORPGs:** engine names and genres do not identify a transport. Guild Wars 2 support documents TCP 80/443/6112, but that table does not establish its internal message format, every service's communication or WSS use.

"Large games always use UDP", "MMORPGs use WSS" and "TCP cannot be used for games" are not sound selection rules. Consider platform constraints, responsiveness, delivery guarantees and server scale together. Other engines' algorithm documentation is a comparison of principles, not packages installed in this project.

<a id="unreal-sync"></a>
### Unreal synchronization flow and official documentation

**Gameplay replication using Unreal's default IP network driver is UDP-based.** Marking an important RPC Reliable does not switch it to a TCP connection: the engine handles acknowledgements (ACKs) and retransmission. This does not mean an entire Unreal game avoids TCP. Login, downloads and separate services can use HTTPS/TCP; games with custom drivers or servers need individual verification.

In the default client/server model, players do not directly exchange all state with each other. The server maintains authoritative state and replicates relevant Actor state to each client. Character movement can combine local prediction for responsiveness with server validation/corrections.

Read these Epic documents in order:

1. [Detailed Actor replication flow](https://dev.epicgames.com/documentation/unreal-engine/detailed-actor-replication-flow-in-unreal-engine): how the server NetDriver selects relevant Actors per connection and handles priorities and changed properties.
2. [Remote Procedure Calls](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine): Server/Client/NetMulticast calls and Reliable/Unreliable delivery, including retransmission until acknowledgement.
3. [Networked movement in the Character Movement Component](https://dev.epicgames.com/documentation/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine): local prediction/SavedMoves, server validation/movement corrections and network smoothing for other characters.

These are comparison references for understanding Unreal synchronization, not Unreal replication or movement prediction added to the current Node.js/Godot game.

<a id="validation"></a>
## 6. What to verify during implementation

1. **Connection and access:** independently check valid TLS certificates/hostnames, rejection of invalid credentials/Origins and blocking of disallowed remote plaintext WS.
2. **Messages and authority:** validate shape, size, rate and finite numbers; test position/score manipulation, diagonal speed, stale input and the match-end boundary.
3. **Synchronization:** reproduce delay, jitter, packet loss, duplication, reordering and reconnection as applicable to the transport. TCP orders bytes, but loss-induced delays and disconnections still need tests.
4. **New algorithms:** check prediction error/resimulation cost, interpolation buffer starvation, rewind limits, AOI information exposure, lost delta baselines and full recovery.
5. **Load:** measure real concurrency and server/client costs. A configured 20Hz or unit tests do not demonstrate large-MMORPG performance.

This article compares code, existing connection records and official sources. Publishing it does not mean new game load tests, remote WSS tests, Godot runs or Azure changes were performed. See [local verification scope](local-development.en.html) and [remaining operations work](operations.en.html).

<a id="references"></a>
## Official sources and verification scope

Checked **2026-12-14**. Current behavior was documented by reading server networking/game/admission code and Godot/browser send/receive code. Azure connections use existing records, not a fresh live-status query. The engine references below describe their own implementations, not proof of equivalent features in this game.

- [WebSocket specification · handshake/message framing over TCP](https://www.rfc-editor.org/rfc/rfc6455.html)
- [Godot WebSocket · TCP, WS/WSS, native/web support](https://docs.godotengine.org/en/stable/tutorials/networking/websocket.html)
- [Godot high-level multiplayer · transport/platform differences](https://docs.godotengine.org/en/stable/tutorials/networking/high_level_multiplayer.html)
- [Unity Transport · UDP/WebSocket and optional reliability](https://docs.unity3d.com/Packages/com.unity.transport@7.0/manual/index.html)
- [Unity prediction, authoritative correction and resimulation](https://docs.unity3d.com/Packages/com.unity.netcode@7.1/manual/intro-to-prediction.html)
- [Unity interpolation, buffering and extrapolation](https://docs.unity3d.com/Packages/com.unity.netcode@1.4/manual/interpolation.html)
- [Unity physics history and lag compensation](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/physics.html)
- [Unity relevancy and replication optimization](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/optimizations.html)
- [Unity snapshots, delta compression and RPC roles](https://docs.unity3d.com/Packages/com.unity.netcode@1.0/manual/ghost-snapshots.html)
- [Epic networking · Replication and reliable/unreliable RPC](https://dev.epicgames.com/documentation/unreal-engine/networking-overview-for-unreal-engine)
- [Epic detailed Actor replication flow](https://dev.epicgames.com/documentation/unreal-engine/detailed-actor-replication-flow-in-unreal-engine)
- [Epic RPC and delivery reliability](https://dev.epicgames.com/documentation/unreal-engine/remote-procedure-calls-in-unreal-engine)
- [Epic Character Movement prediction, server corrections and smoothing](https://dev.epicgames.com/documentation/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine)
- [Guild Wars 2 official TCP port requirements](https://help.guildwars2.com/hc/en-us/articles/115015788327-Configuring-your-Router-and-Firewall-Ports)
