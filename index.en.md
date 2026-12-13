---
layout: default
title: From a small multiplayer game to Azure operations
lang: en
---

[한국어](index.html)

# From a small multiplayer game to Azure operations

AKS Multiplayer Lab explores building a small game and learning deployment and
operations on Azure. This website publishes **deliberately authored public
documentation only**, not game source, internal operations documents, account
information or credentials.

## What are we building?

Two to eight players collect coins in a room during a 60-second match. Clients
send movement directions; the server decides positions, coin collection, scores,
match completion and winners. The Godot/GDScript game client and browser test
client share a TCP WebSocket/JSON protocol.

## Reading order

1. [Game development and local verification](development.en.html): authoritative
   decisions and client responsibilities.
2. [The Azure journey](azure.en.html): separating infrastructure, access,
   deployment and operational verification.
3. [Public documentation WBS](wbs.en.html): planned articles, updates and
   publication acceptance criteria.

## Implementation versus goals

The local match prototype and lobby health endpoint exist. User login, automatic
matchmaking, persistent results and production match lifecycle handling remain
separate development and verification tasks. Provisioned infrastructure is not
proof of a working game service.

HTTPS on this website protects **documentation browsing**. It does not demonstrate
game-server WSS or a successful AKS-hosted match. Subsequent articles will record
their verification dates, actual checks and remaining limitations separately.

Initial documentation date: **2026-12-13**. This is a starting point for public
development, configuration and troubleshooting articles, not a publication of
the entire development history.
