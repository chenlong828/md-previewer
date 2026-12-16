#!/bin/bash
# SwiftLint 质量门禁入口：build.sh 与本地单跑共用，规则配置在仓库根 .swiftlint.yml。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SWIFTLINT="${SWIFTLINT:-swiftlint}"
if ! command -v "$SWIFTLINT" >/dev/null 2>&1; then
    echo "check-swiftlint: 未找到 swiftlint，请先安装（macOS: brew install swiftlint）" >&2
    exit 1
fi

# 缓存放仓库内 .build，避免不同机器/沙箱下依赖用户目录权限；
# --strict 把所有 warning 提升为失败，确保违反规则会中断构建。
"$SWIFTLINT" lint --strict --quiet \
    --config "$ROOT/.swiftlint.yml" \
    --cache-path "$ROOT/.build/swiftlint-cache"
