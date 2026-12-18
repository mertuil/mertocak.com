# CLAUDE.md

@AGENTS.md

## Yalnız Claude Code için

- Kurallar yukarıda içe aktarılan `AGENTS.md` dosyasındadır; buraya kural yazılmaz.
- Bulut oturumunda sistem sana `claude/…` adlı bir dal atadıysa ya da `kaslar-calisma` dalına doğrudan itemiyorsan: dalını `origin/kaslar-calisma` üzerinden aç, işini oraya it, tabanı `kaslar-calisma` olan çekme isteği aç ve aynı oturumda birleştir. Oturum bitmeden iş `origin/kaslar-calisma` dalında olmalıdır.
- Kas simülatörü işinde çekme isteğinin tabanı `kaslar-calisma`'dır. Tabanı `main` olan çekme isteği yalnız "yayınla" denince birleştirilir, o da "merge commit" ile.
