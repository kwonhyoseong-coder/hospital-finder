# Publication policy

## Original source code

Hospital Finder's original code remains copyrighted by its applicable rights holder. Making the
repository public does not itself grant a general open-source license. No MIT, Apache 2.0, GPL, or
other software license is asserted by this artifact. The rights holder's exact legal name must be
confirmed by the PO before a notice requiring that name is finalized.

GitHub's platform terms separately govern use of GitHub features, including the permissions needed
to view and fork a public repository. See the official
[GitHub Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)
and GitHub's explanation of
[repository visibility](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).
This policy does not attempt to contradict those platform permissions.

## Third-party software and materials

Third-party dependencies retain their own license, copyright, attribution, source-disclosure, and
NOTICE requirements. The separately reviewed notice inventory is the authority for those duties.
No dependency version or runtime behavior is changed by this policy document.

The favicon and dormant map-provider implementation remain excluded because their publication
rights or current product scope were not approved. No font, provider archive, CSV, ZIP, database
dump, or hospital row data is included.

## Public data

Public-data terms are independent of the source-code copyright policy. When the service presents
HIRA-derived information, applicable source attribution—including conditions of Korea Open
Government License Type 1 where verified—must remain visible and accurate. This repository does
not grant broader rights in that data and does not include the original data files. Production
data publication remains a separate release gate.

The reviewed source catalog is
[건강보험심사평가원 병원정보서비스, 공공데이터포털 15051059](https://www.data.go.kr/data/15051059/fileData.do).
The applicable attribution framework must be checked against the official
[공공누리 제1유형 안내](https://www.kogl.or.kr/info/licenseType1.do) at release time. If the hosted
service is independently proven to use that reviewed file, the release owner may adapt this
placeholder without overstating freshness:

> 출처: 건강보험심사평가원, 건강보험심사평가원 병원정보서비스(공공데이터포털 15051059),
> 자료 기준일 2026-09-30, 검증 참조일 2026-11-25, 공공누리 제1유형.

This placeholder records the reviewed evidence only. It does not assert that any hosted database
contains that file, that its coordinates are approved, or that the data remains current.

## Operational boundary

This artifact contains a static browser application only. It excludes service-role, ETL, staging,
ledger, lease, recovery, admission, and administrator database contracts. It does not authorize a
deployment, enable GitHub Actions, configure a remote, or approve a Production data load.

The public TypeScript database projection includes only fields selected or filtered by the browser
repositories, the two public RPC signatures, and their public enums. Generated RPC nullability is
not treated as sufficient validation: the existing repository schemas continue to validate every
response before the UI uses it.
