---
layout: default
title: "VPN·DNS·NRPT 문제를 나눠 해결하기"
lang: ko
---

# VPN·DNS·NRPT 문제를 나눠 해결하기

[English](troubleshooting.en.html) · [전체 가이드](development.html)

VPN은 연결됐는데 Key Vault에는 접근하지 못했다. 이때 먼저 살펴본 것이 이름 해석이었다. 같은 이름을 조회해도 기본 DNS와 사설 Resolver가 서로 다른 답을 주고 있었다.

## 증상: VPN은 연결됐는데 서비스가 열리지 않는다

VPN 클라이언트의 “연결됨” 표시는 세션이 연결됐다는 뜻이다. 서비스 이름이 공용 주소로 풀리고 있다면 의도한 사설 경로로 가고 있지 않을 수 있다. 서비스의 공용 접근을 막아둔 환경에서는 특히 이 차이가 중요하다.

작업 기록에서는 두 조회 결과를 비교한 뒤 VPN 프로필의 DNS 설정을 반영하고 다시 가져와 연결 후 해석을 확인했다. 인증을 끄거나 공용 접근을 다시 여는 쪽으로 해결하지는 않았다.

## NRPT는 무엇인가

이 과정에서 나온 이름이 NRPT(Name Resolution Policy Table)다. Windows의 이름 해석 정책으로, 특정 도메인의 조회를 정해진 DNS 서버로 보낼 수 있다. 예를 들면 `.vault.azure.net` 조회만 VPN으로 접근 가능한 사설 Resolver에 맡기는 식이다.

VPN이 길을 만들어 준다면 NRPT는 이름을 어디에 물을지 정하는 쪽이다. 사설 DNS 영역과 연결된 Resolver도 맞는 답을 줘야 한다. 길, 질문할 곳, 답 중 하나만 맞아서는 서비스에 도착할 수 없다.

## 누가 등록했는가

프로필의 DNS 설정과 확인 절차는 AI의 도움을 받았다. 프로필을 GUI에서 가져오고 연결한 것은 사용자였고, 그 내용을 읽어 NRPT를 적용한 것은 Azure VPN Client였다. AI가 별도의 수동 등록 명령으로 넣은 규칙은 아니었다.

Entra 인증을 쓰는 Azure VPN Client는 DNS 설정을 NRPT로 적용한다. 그래서 `ipconfig /all`의 어댑터 DNS만 보고 설정이 빠졌다고 판단하면 놓칠 수 있다. 당시 설치 버전에서 CLI 가져오기를 지원하지 않아 공식 GUI 흐름을 사용한 점도 작업 순서에 영향을 줬다.

## 다음에 같은 문제가 생긴다면

먼저 기본 조회와 Resolver 지정 조회를 비교한다. 아래 이름과 주소는 실제 환경의 값으로 바꿔야 한다. 출력에는 사설 주소와 정책이 나올 수 있으므로 공개 로그에 그대로 붙이지 않는다.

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

TCP 다음에는 자격을 출력하지 않는 승인된 방법으로 TLS와 실제 API를 확인한다. 포트가 열렸다는 것과 권한 있는 작업이 성공했다는 것은 다르다. 401도 서비스에 도달했다는 단서는 될 수 있지만 성공 응답은 아니다.

원인 후보와 실제 응답을 나눠 적어두면 같은 명령을 반복하거나 불필요하게 접근 범위를 넓히는 일을 줄일 수 있다. 로그 하나만 보고 조직 정책이나 중지 주체를 추정하지 않는 것도 같은 원칙이다.

운영자 PC에서 Vault에 접근한 다음에는 Pod의 신원·DNS·CSI 경로를 따로 확인해야 한다. NRPT는 사용자 인증도 게임 WSS 설정도 아니다.

이 글은 **2026-12-13**의 작업 기록과 공식 자료를 바탕으로 정리했다. 실제 주소·앱 ID·프로필·원본 로그는 제외했고, 위 명령을 글 작성 중 다시 실행한 것은 아니다.

참고 자료: [Azure VPN Client의 DNS·NRPT 설정](https://learn.microsoft.com/en-us/azure/vpn-gateway/azure-vpn-client-optional-configurations), [Private Resolver](https://learn.microsoft.com/en-us/azure/dns/dns-private-resolver-overview).

[Azure 구성](azure.html) · [비밀과 권한](security.html) · [AI 상호 작용 사례](ai-collaboration.html)
