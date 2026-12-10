#!/usr/bin/env bash
# Usage : PGHOST=... PGPORT=... bash supabase/tests/run.sh  — recrée une base vierge, applique les migrations, lance les tests
set -euo pipefail
cd "$(dirname "$0")/.."
P="psql -U ${PGUSER:-postgres} -v ON_ERROR_STOP=1 -q -t"
$P -c "drop database if exists vl_test" -c "create database vl_test" >/dev/null
for f in tests/supabase_stub.sql migrations/*.sql; do $P -d vl_test -f "$f" >/dev/null; done
$P -d vl_test -f tests/security_test.sql 2>&1 | sed "s/^psql:[^:]*:[0-9]*: //" | grep -vE "^\s*$"
