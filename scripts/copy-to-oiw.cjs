'use strict';
// node scripts/copy-to-oiw.cjs "D:\Projects"
// 两份源都复制并核对后才切换目录。旧版本保留在打印的备份路径。
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createInterface } = require('node:readline/promises');

const excludeDirs = new Set(['node_modules', '.git', 'dist', 'build', '.cache', '.temp']);
const excludeFiles = ['.log', '.DS_Store', 'Thumbs.db'];
const stat = p => fs.lstatSync(p, { throwIfNoEntry: false });
function checkDirectory(p) {
    if (!stat(p)?.isDirectory()) throw new Error('需要真实目录，不能使用文件或链接：' + p);
    fs.readdirSync(p);
}
function checksum(file) {
    const fd = fs.openSync(file, 'r');
    const block = Buffer.allocUnsafe(1024 * 1024);
    const hash = createHash('sha256');
    try {
        let n;
        while ((n = fs.readSync(fd, block, 0, block.length, null))) hash.update(block.subarray(0, n));
        return hash.digest('hex');
    } finally {
        fs.closeSync(fd);
    }
}
function snapshot(source, dest) {
    const files = new Map();
    function visit(rel) {
        const directory = path.join(source, rel);
        if (dest) fs.mkdirSync(path.join(dest, rel));
        files.set(rel, null);
        for (const name of fs.readdirSync(directory).sort()) {
            const item = path.join(rel, name);
            const from = path.join(source, item);
            const info = fs.lstatSync(from);
            if (info.isDirectory()) {
                if (!excludeDirs.has(name)) visit(item);
            } else if (info.isFile()) {
                if (excludeFiles.some(ext => name.endsWith(ext))) continue;
                if (dest) fs.copyFileSync(from, path.join(dest, item), fs.constants.COPYFILE_EXCL);
                files.set(item, checksum(from));
            } else {
                throw new Error('不复制链接或特殊文件：' + from);
            }
        }
    }
    visit('');
    return files;
}
function verify(expected, directory) {
    const actual = snapshot(directory);
    if (actual.size !== expected.size || [...expected].some(([k, h]) => actual.get(k) !== h)) {
        throw new Error('文件列表或内容已变化：' + directory);
    }
}
async function main() {
    const input = process.argv[2];
    if (!input || !path.isAbsolute(input) || /[*?]/.test(input) ||
        (process.platform === 'win32' && !/^[A-Za-z]:[\\/]/.test(input))) {
        throw new Error('请指定本地绝对父目录，例如 D:\\Projects');
    }
    checkDirectory(input);
    const root = fs.realpathSync(input);
    if (root === path.parse(root).root) throw new Error('不能使用根目录');
    const base = path.join(root, 'OIW网站');
    const items = [['codex', 'workarea'], ['AdminS', 'AdminS']].map(([src, name]) => ({
        source: path.join(root, src), target: path.join(base, name), name,
    }));
    for (const item of items) checkDirectory(item.source);
    if (!stat(base)) fs.mkdirSync(base);
    checkDirectory(base);
    const lock = path.join(base, '.copy-to-oiw.lock');
    fs.mkdirSync(lock);
    let transaction;
    let retain = false;
    try {
        for (const item of items) {
            item.prior = stat(item.target);
            if (item.prior) checkDirectory(item.target);
        }
        if (process.argv.includes('--confirm') && items.some(i => i.prior)) {
            const rl = createInterface({ input: process.stdin, output: process.stdout });
            try {
                const answer = await rl.question('将备份并替换 ' + base + ' 下两个项目，继续？[y/N] ');
                if (!/^y$/i.test(answer.trim())) return;
            } finally { rl.close(); }
        }
        transaction = fs.mkdtempSync(path.join(base, '.copy-'));
        for (const item of items) {
            item.staged = path.join(transaction, 'new-' + item.name);
            item.backup = path.join(transaction, 'old-' + item.name);
            item.files = snapshot(item.source, item.staged);
            verify(item.files, item.staged);
        }
        for (const item of items) {
            verify(item.files, item.source);
            const current = stat(item.target);
            if (current?.ino !== item.prior?.ino || current?.dev !== item.prior?.dev) {
                throw new Error('复制中目标发生变化：' + item.target);
            }
        }
        try {
            for (const item of items) {
                if (item.prior) {
                    fs.renameSync(item.target, item.backup);
                    item.saved = true;
                    retain = true;
                }
                fs.renameSync(item.staged, item.target);
                item.installed = true;
            }
        } catch (error) {
            const failures = [];
            for (const item of [...items].reverse()) {
                try {
                    if (item.installed) fs.renameSync(item.target, item.staged);
                    if (item.saved) fs.renameSync(item.backup, item.target);
                } catch (rollback) { failures.push(rollback.message); }
            }
            retain = failures.length > 0;
            if (retain) throw new Error(error.message + '\n恢复未完成，保留目录：' + transaction + '\n' + failures.join('\n'));
            throw error;
        }
        for (const item of items) {
            const count = [...item.files.values()].filter(Boolean).length;
            console.log(item.name + ' 已核对并复制 ' + count + ' 个文件');
            if (item.saved) console.log('旧版本：' + item.backup);
        }
    } finally {
        try {
            // 只清理本次创建的暂存区。仅在没有旧版本或已完整恢复时执行。
            if (transaction && !retain) fs.rmSync(transaction, { recursive: true, force: true });
        } finally { fs.rmdirSync(lock); }
    }
}
main().catch(error => {
    console.error('复制失败：' + error.message);
    process.exitCode = 1;
});
