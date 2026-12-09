#!/usr/bin/env bash
set -euo pipefail
script=$(cd "$(dirname "$0")" && pwd)/publish.sh
fixture=$(mktemp -d /tmp/mindcheck-frontend-rollback-XXXXXXXX)
trap 'rm -rf -- "$fixture"' EXIT
anterior=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
novo=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
root="$fixture/app"
mkdir -p "$root/releases/$anterior" "$root/releases/$novo" "$fixture/home" "$fixture/bin"
printf 'pagina anterior\n' > "$root/releases/$anterior/index.html"
printf 'pagina nova\n' > "$root/releases/$novo/index.html"
cat > "$fixture/bin/flock" <<'MOCK'
#!/usr/bin/env bash
exit 0
MOCK
chmod +x "$fixture/bin/flock"
export PATH="$fixture/bin:$PATH"
export HOME="$fixture/home"
bash "$script" "$root" "$novo"
test "$(cd "$root/current" && pwd -P)" = "$root/releases/$novo"
bash "$script" "$root" "$anterior"
test "$(cd "$root/current" && pwd -P)" = "$root/releases/$anterior"
cmp "$root/releases/$anterior/index.html" <(printf 'pagina anterior\n')
cmp "$root/releases/$novo/index.html" <(printf 'pagina nova\n')
echo "Rollback no fixture: SHA anterior $anterior; SHA publicado $novo; SHA depois $anterior."
