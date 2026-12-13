---
layout: default
title: Azure 구성 여정
lang: ko
---

[English](azure.en.html) · [프로젝트 소개](index.html)

# Azure 구성 여정

작성일·공식 문서 확인일: **2026-12-13**.
이 글은 학습 순서와 검증 경계를 설명하며, 아래 모든 단계를 완료했다는 배포 기록이 아닙니다.
실제 구독·리소스 이름·주소·권한·운영 로그는 공개하지 않습니다.

## 1. 게임과 인프라 분리

로컬 게임을 실행하는 것과 Azure 리소스를 만드는 것은 별개입니다.
클러스터·컨테이너 레지스트리·네트워크·ID를 준비한 뒤에도 이미지 배포,
Pod 배치, 게임 서버 할당과 실제 경기 검증이 필요합니다.

## 2. 안전한 접속과 DNS

VPN은 사설 네트워크로 가는 경로를 만들고, DNS는 서비스 이름을 주소로 해석합니다.
둘 중 하나만 맞아도 접속은 실패할 수 있습니다.

Windows의 NRPT는 지정한 도메인의 DNS 조회를 지정한 DNS 서버로 보낼 수 있습니다.
Azure VPN Client에서 Entra 인증을 사용할 때는 프로필의 DNS 설정이 NRPT로 적용되므로
`ipconfig /all`만 보지 않고 `Get-DnsClientNrptPolicy`도 확인합니다.
DNS 설정은 사용자 인증이나 서비스 접근 권한을 대신하지 않습니다.

## 3. AKS와 Agones

AKS는 Kubernetes 실행 환경이고 Agones는 전용 게임 서버의 관리·할당을 돕습니다.
선언 파일이 받아들여지는 것, 실제 Pod가 준비되는 것, 서버가 할당되는 것,
클라이언트가 끝까지 경기를 마치는 것을 서로 다른 관문으로 검증합니다.

## 4. 운영과 비용

이미지 변경·서버 종료·노드 축소가 진행 중인 경기에 미치는 영향을 확인해야 합니다.
예산 알림은 지출을 자동 차단하는 장치가 아닙니다. 생성한 리소스의 실제 비용과
종료·철거 범위를 따로 검토합니다.

문서 게시 파이프라인은 Azure에 로그인하거나 리소스를 만들지 않습니다.
이 사이트의 HTTPS도 게임 서버의 WSS 설정을 대신하지 않습니다.

## 공식 참고 자료

- [AKS 소개](https://learn.microsoft.com/en-us/azure/aks/what-is-aks)
- [Agones 공식 문서](https://agones.dev/site/docs/overview/)
- [Azure VPN Client의 DNS·NRPT 설정](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations)
