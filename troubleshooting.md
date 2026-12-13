---
layout: default
title: "VPN·DNS·NRPT 문제를 나눠 해결하기"
lang: ko
---

# VPN·DNS·NRPT 문제를 나눠 해결하기

[English](troubleshooting.en.html) · [전체 가이드](development.html)

기준일·공식 자료 확인일: **2026-12-13**. 실제 주소·앱 ID·프로필·원본 로그는 공개하지 않습니다.

## 증상: VPN은 연결됐는데 서비스가 열리지 않는다

“연결됨”은 VPN 세션의 상태일 뿐입니다. 이름 해석, 라우팅, TLS, 서비스 네트워크 정책, 로그인·권한은 별도입니다. 공용 접속을 막은 서비스 이름이 계속 공용 주소로 해석되면, VPN이 연결되어 있어도 원하는 사설 경로를 사용하지 못합니다.

이 프로젝트에서는 기본 조회와 사설 Resolver를 지정한 조회의 차이를 확인하고, 프로필 DNS 설정과 재가져오기를 통해 연결 후 해석을 다시 확인한 기록이 있습니다. 인증을 끄거나 서비스의 공용 접근을 다시 여는 방식으로 해결하지 않았습니다.

## NRPT는 무엇인가

NRPT(Name Resolution Policy Table)는 Windows가 이름 해석에 적용하는 정책입니다. 선택한 도메인 조회를 특정 DNS 서버로 보내는 데 사용할 수 있습니다. 예를 들어 `.vault.azure.net`에 대해서만 VPN으로 접근 가능한 사설 Resolver를 사용하도록 할 수 있습니다.

이 설정은 **DNS 문의의 목적지**를 정합니다. VPN은 해당 네트워크로 가는 **경로**를 제공하고, 사설 DNS 영역과 연결된 Resolver는 알맞은 **응답**을 제공해야 합니다. 어느 하나만으로 나머지가 대체되지 않습니다.

## 누가 등록했는가

이 사례에서 AI는 VPN 프로필 DNS 설정과 확인 절차를 도왔고, 사용자가 GUI에서 프로필을 가져오고 연결했습니다. 적용 주체는 해당 설정을 읽은 **Azure VPN Client**입니다. AI가 수동 NRPT 등록 명령을 직접 실행한 것처럼 설명하지 않습니다.

Entra 인증을 쓰는 Azure VPN Client는 DNS 설정을 NRPT로 적용하므로 `ipconfig /all`의 어댑터 DNS 표시만으로 미적용이라고 판단하지 않습니다. 설치된 클라이언트 버전이 지원하지 않는 CLI 가져오기 대신 공식 GUI 흐름을 사용한 점도 중요합니다.

## 읽기 전용 확인 순서

아래는 **실제 값으로 바꿔 사용하는 예시**이며 이번 글에서 다시 실행한 명령이 아닙니다. 출력의 주소·정책·계정 정보는 공개 로그에 붙이지 않습니다.

```powershell
Get-DnsClientNrptPolicy
$serviceName = '<vault-name>.vault.azure.net'
Resolve-DnsName $serviceName
Resolve-DnsName $serviceName -Server '<private-resolver-ip>'
Test-NetConnection $serviceName -Port 443
```

| 결과 | 다음에 볼 것 | 잘못 내리기 쉬운 결론 |
| --- | --- | --- |
| 지정 Resolver만 사설 응답 | 프로필·NRPT·suffix·캐시 | 비밀번호 문제라고 단정 |
| 사설 응답인데 TCP 실패 | VPN 경로·NSG·서비스 경계 | DNS만 맞추면 끝 |
| TCP 성공, TLS 실패 | 이름·CA·검사 프록시·시각 | 인증서 검증 끄기 |
| TLS 후 401/403 | 올바른 신원·데이터 권한·네트워크 거절 이유 | 모든 403을 같은 원인으로 취급 |
| API 성공 | 의도한 범위·실제 애플리케이션 동작 | 전체 배포 성공으로 확대 |

TLS·실제 API 확인은 자격을 출력하지 않는 승인된 방법을 사용합니다. TCP 성공이나 HTTP 401만으로 권한 있는 작업이 성공했다고 말하지 않습니다.

## AI에게 도움이 되는 문제 설명

재사용 요청 예시: “VPN 연결 여부, 기본 DNS 응답, 지정 Resolver 응답, TCP/TLS/API 결과를 분리해 원인을 좁혀 주세요. 공용 접근과 보안 정책은 바꾸지 말고 필요한 GUI 단계는 제가 수행하게 알려 주세요.”

가설과 실행 결과를 표로 유지하면 동일한 명령을 반복하거나 접근 정책을 불필요하게 넓히는 일을 줄일 수 있습니다. 로그에 나타난 행위만으로 조직 정책이나 중지 주체를 추정하지 않는 것도 같은 원칙입니다.

## 한계와 다음 단계

NRPT는 사용자 인증·서비스 권한·게임 WSS 설정이 아닙니다. 운영자 PC에서 Vault를 열 수 있어도 Pod의 신원·DNS·CSI 접근을 별도로 확인해야 합니다. 이 글의 역사적 DNS 해결 사례가 현재 연결 상태를 보장하지 않습니다.

공식 근거: [Azure VPN Client 선택 설정·DNS·NRPT](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations), [Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview).

[Azure 구성](azure.html) · [비밀과 권한](security.html) · [AI 상호 작용 사례](ai-collaboration.html)
