#!/usr/bin/env bash
# Run from any directory with Bun and Zig 0.17.1 on PATH.
set -euo pipefail
repo=$(cd "$(dirname "$0")/.." && pwd)
[[ $(zig version) == 0.17.1 ]]
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
zig init --minimal >/dev/null

generate() {
  bun "$repo/apps/cli/src/main.ts" --stdin --format "$1" --target "$2" \
    --root Document --with-parser --with-tests --with-build-snippet "${@:3}"
}
printf '%s\n' '{"name":"Alice"}' | generate json serde-zig --strings mut > mutable.zig
printf 'name: main\nreplicas: 3\n' | generate yaml serde-zig > settings.zig
printf 'port = 3000\n' | generate toml serde-zig > config.zig
printf '%s\n' '{"name":"plain"}' | generate json plain > plain.zig

# Consume the generated installation URL without evaluating it as shell code.
url=$(sed -n 's|^//   zig fetch --save ||p' mutable.zig)
[[ "$url" == https://github.com/OrlovEvgeny/serde.zig/archive/refs/tags/v1.3.1.tar.gz ]]
curl -fsSL --retry 2 "$url" -o serde.tar.gz

cat > checks.zig <<'ZIG'
const std = @import("std");
test "generated consumers parse actual field values" {
    const alloc = std.testing.allocator;
    var mutable = try @import("mutable.zig").parseDocument(alloc, "{\"name\":\"Alice\"}");
    defer mutable.deinit();
    mutable.value.name[0] = 'a';
    try std.testing.expectEqualStrings("alice", mutable.value.name);
    var settings = try @import("settings.zig").parseDocument(alloc, "name: main\nreplicas: 3\n");
    defer settings.deinit();
    try std.testing.expectEqualStrings("main", settings.value.name);
    try std.testing.expectEqual(@as(i64, 3), settings.value.replicas);
    var config = try @import("config.zig").parseDocument(alloc, "port = 3000\n");
    defer config.deinit();
    try std.testing.expectEqual(@as(i64, 3000), config.value.port);
}
ZIG

cat > build.zig <<'ZIG'
const std = @import("std");
pub fn build(b: *std.Build) void {
    const target = b.standardTargetOptions(.{});
    const optimize = b.standardOptimizeOption(.{});
    const test_step = b.step("test", "Run generated consumers");
    for ([_][]const u8{ "checks.zig", "plain.zig" }) |file| {
        const exe = b.addTest(.{ .root_module = b.createModule(.{
            .root_source_file = b.path(file), .target = target, .optimize = optimize,
        }) });
        if (std.mem.eql(u8, file, "checks.zig")) {
            const serde_dep = b.dependency("serde", .{ .target = target, .optimize = optimize });
            exe.root_module.addImport("serde", serde_dep.module("serde"));
        }
        test_step.dependOn(&b.addRunArtifact(exe).step);
    }
}
ZIG
zig fetch --save ./serde.tar.gz
grep -Fq 'serde-1.3.1-1DszT71LGwAq6lvqBJPIH9w6cl61PdZI6mabJ39yfk9O' build.zig.zon
zig build test --summary all -j2
