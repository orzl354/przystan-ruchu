# Przystań Ruchu: fizjoterapia w Sopocie (portfolio)

Strona demonstracyjna fikcyjnej firmy. Statyczny HTML + CSS + vanilla JS, bez kroku budowania.
Hosting: Cloudflare Pages (auto-deploy z `main`).

- Formularz: Web3Forms (tutaj `access_key = DEMO`, czyli nic nie wysyła)
- `_headers`: `X-Robots-Tag: noindex`, bo firma jest fikcyjna (u klienta usunąć)
- Czcionki: hostowane lokalnie w `fonts/`, licencja SIL OFL (plik w tym samym folderze)

Lokalnie: `python3 -m http.server 8080` i wejdź na http://127.0.0.1:8080

Lighthouse (mobile, lokalnie, 26.12.2026): wydajność 100, dostępność 100, najlepsze praktyki 100, SEO 100 (LCP 1,7 s, CLS 0). SEO mierzone bez nagłówka `noindex` z `_headers`.
