// The runtime's globals that both a OneJS app and an OJPlay cart declare for
// themselves, so the package typechecks alone. A file that uses any other
// global declares it, or a cart that imports onejs-ui does not typecheck
// (tsconfig.loose.json).

// Runtime scheduling globals (QuickJSBootstrap)
declare function requestAnimationFrame(callback: (time: number) => void): number
declare function cancelAnimationFrame(id: number): void
