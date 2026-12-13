---
layout: default
title: Project architecture at a glance
lang: en
diagrams: true
---

# Project architecture at a glance

[한국어](architecture-diagrams.html) · [Read the architecture](architecture.en.html)

Putting the game screen and all of Azure into one drawing would make both harder to read. This page separates the overview, match traffic and Azure placement. Diagrams start at their original size: on a small screen, scroll inside them or choose **Fit width**. **Open large** opens just the drawing in a new tab.

[Overview](#overview) · [Game traffic](#game-flow) · [Azure placement](#azure-layout) · [Updating](#updating)

In the overview and Azure drawings, **solid lines describe current code or reviewed configuration relationships**. **Dashed lines and “planned” labels are not implemented connections**. Azure placement summarizes records, not live health. Baseline: **2026-12-13**.

<a id="overview"></a>
## 1. Overview — clients draw, the server decides

Godot and the browser send directions to the same server. Positions, coins, scores and time for one room live in server memory, and the server decides the result. The separate lobby HTTP API only exposes health today. The dashed login/matching path is future work.

```mermaid
flowchart TD
  G["Godot client"] <-->|WebSocket + JSON| S["Dedicated game server<br/>Node.js / TypeScript"]
  B["Browser test UI"] <-->|WebSocket + JSON| S
  S --> M["Process memory<br/>One room · 2–8 players · 60 seconds"]
  G -. Planned login / matching .-> L["Lobby HTTP API<br/>Health only today"]
  B -. Planned login / matching .-> L
  L -. Planned sessions / join tickets .-> A["Identity / automatic matching<br/>Planned"]
  A -. Planned server allocation .-> S
  S -. Planned durable results .-> D["Result storage<br/>Planned"]
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class A,D planned
```

Current admission uses a private-test shared token, not accounts or expiring, single-use tickets. Browser Origin is not user authentication either. See [admission protection](security.en.html) and [identity design](identity.en.html).

<a id="game-flow"></a>
## 2. Game traffic — inputs and snapshots have separate clocks

This drawing separates responsibilities in the current code. Transport/admission and game rules run in the same server process. After admission, the server binds its generated ID to the socket; client-submitted positions or scores do not overwrite server state.

```mermaid
sequenceDiagram
  participant C as Godot / browser
  participant T as Transport / admission
  participant G as Game rules
  C->>T: WebSocket connection + credentials
  Note over T: Check Origin, token, capacity, match state / generate ID
  T->>C: Participants and waiting state
  C->>T: Request start (at least 2 players)
  T->>G: Start match
  C->>T: Direction input (target 10Hz)
  Note over T,G: Keep latest input / stop after 300ms without fresh input
  loop Server update — independent of input arrival
    T->>G: Advance using latest valid inputs
    G->>G: Decide movement, bounds, coins, score and time
    G->>T: Server state
    T->>C: Snapshot (target 20Hz)
  end
  G->>T: Finalize result after 60 seconds
  T->>C: Scores and winners
```

10Hz and 20Hz are targets, not network-arrival guarantees. Input sizes, rates and send buffers are also bounded. See the [game server article](game-server.en.html) for the protocol, replay and disconnect behavior.

<a id="azure-layout"></a>
## 3. Azure placement — operator access is not player ingress

This summarizes reviewed resource relationships and placement records. Lines include management, image and secret supply relationships, not every packet route. Actual addresses, resource names and credentials are omitted.

```mermaid
flowchart TD
  O["Operator PC<br/>Approved CLI / VPN / Godot test"]
  R["ACR<br/>Immutable image digest"]
  V["Key Vault<br/>Private access / scoped reads"]
  subgraph AKS["AKS — reviewed placement"]
    subgraph SYSTEM["System node pool"]
      AG["Agones controller"]
    end
    subgraph GAME["Game node pool"]
      L["Lobby Pod<br/>HTTP health"]
      GS["Game Pod<br/>Node.js + Agones SDK"]
    end
    CSI["CSI + workload identity"]
    K["Kubernetes Secret<br/>Environment injection at startup"]
  end
  O -->|Approved manual allocation| API["Kubernetes API"]
  API -->|Agones allocation resources| AG
  O -->|Loopback tunnel match test| GS
  O -->|VPN / private DNS path| V
  R -->|Image pull| L
  R -->|Image pull| GS
  V -->|Pinned secret version| CSI
  CSI --> K
  K --> GS
  AG -->|Fleet / GameServer management| GS
  P["External player WSS/TLS path<br/>Planned"] -.-> GS
  classDef planned fill:#fff7e6,stroke:#8a5a00,stroke-dasharray:6 4
  class P planned
```

Records include workloads/CSI, health/401 through the protected tunnel, two Godot windows, match start and the user's result-screen check. They do not establish Internet WSS, independent server-side final-score/winner/end-time measurements, automatic matching or match-aware retirement. Secret synchronization also does not replace running environment variables or existing connections. See the [Azure journey](azure.en.html) and [remaining operational work](operations.en.html).

<a id="updating"></a>
## Updating the drawings

Edit Mermaid blocks in both language versions of this Markdown in the publication source. Keep node IDs stable and put components/connections on separate lines so Git differences stay readable. Record the reason and supporting code/records in the commit and [documentation WBS](wbs.en.html).

No manual image export is needed. The public repository build uses a pinned Mermaid CLI to generate SVGs and attach zoom controls. Original Markdown is retained; generated files exist only in the site build. Syntax or rendering errors stop publication. This process does not change Azure.

References checked **2026-12-13**: [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli), [GitHub Mermaid support](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams), [Agones overview](https://agones.dev/site/docs/overview/).
