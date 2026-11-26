import { spawn } from "node:child_process";

const procs = [];

function start(name, cmd, args) {
  const child = spawn(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  });
  child.on("exit", (code) => {
    if (code !== 0 && code !== null) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  procs.push(child);
  return child;
}

start("api", "node", ["server/index.mjs"]);
start("vite", "npx", ["vite"]);

function shutdown() {
  for (const child of procs) {
    try {
      child.kill();
    } catch {
      // ignore
    }
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
